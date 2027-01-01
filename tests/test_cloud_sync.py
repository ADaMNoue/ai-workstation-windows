"""Интеграционная проверка облачной синхронизации AI WorkStation (структура 2).

Запуск: python test_cloud_sync.py
Скрипт поднимает изолированные экземпляры server.py на свободных портах,
с временными папками данных и общей облачной папкой. Рабочие данные
пользователя и установленное приложение не затрагиваются.
"""

import copy
import json
import os
from datetime import datetime, timedelta, timezone
import pathlib
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request


WORK = pathlib.Path(__file__).resolve().parent.parent
ROOT = WORK / ".aiw-cloud-test"
SERVER = WORK / "server.py"
RUNNER = ROOT / "runner"
PY = sys.executable
CLOUD_DIR_NAME = "AI WorkStation Cloud"


def check(condition, message):
    if not condition:
        raise AssertionError(message)
    print("  OK  " + message)


USED_PORTS = set()


def free_port():
    for _ in range(100):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.bind(("127.0.0.1", 0))
            port = int(sock.getsockname()[1])
        if port not in USED_PORTS:
            USED_PORTS.add(port)
            return port
    raise RuntimeError("no free ports")


def write_json(path, data):
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, path)


def read_json(path):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8-sig"))


def iso_in(seconds):
    """ISO-время через N секунд от текущего момента (для «более свежих» снимков)."""
    stamp = datetime.now(timezone.utc) + timedelta(seconds=seconds)
    return stamp.strftime("%Y-%m-%dT%H:%M:%S.") + "%03dZ" % (stamp.microsecond // 1000)


def api(port, path, payload=None, method=None, timeout=20):
    data = None
    headers = {}
    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json; charset=utf-8"
    request = urllib.request.Request(
        f"http://127.0.0.1:{port}{path}",
        data=data,
        headers=headers,
        method=method or ("POST" if data is not None else "GET"),
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8", "replace")
            return response.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", "replace")
        try:
            parsed = json.loads(raw) if raw else {}
        except Exception:
            parsed = raw
        return exc.code, parsed


def ok(port, path, payload=None, method=None, timeout=20):
    status, data = api(port, path, payload, method, timeout)
    if status >= 400:
        raise AssertionError(f"HTTP {status} for {path}: {data}")
    return data


class Instance:
    def __init__(self, name, port, env_extra):
        self.name = name
        self.port = port
        self.data_dir = ROOT / name / "data"
        self.workspace = ROOT / name / "workspace"
        self.log_path = ROOT / f"server-{name}.log"
        self.env_extra = dict(env_extra)
        self.proc = None
        self.log = None

    def start(self):
        env = os.environ.copy()
        env.update({
            "AIW_DATA_DIR": str(self.data_dir),
            "AIW_PORT": str(self.port),
            "AIW_MERGE_AUTO": "0",
            "AIW_MERGE_BIND": "127.0.0.1",
            "PYTHONDONTWRITEBYTECODE": "1",
            "PYTHONIOENCODING": "utf-8",
        })
        env.update(self.env_extra)
        self.log = open(self.log_path, "w", encoding="utf-8")
        self.proc = subprocess.Popen(
            [PY, str(RUNNER / "server.py"), "--no-browser"],
            cwd=str(RUNNER),
            env=env,
            stdout=self.log,
            stderr=subprocess.STDOUT,
        )
        deadline = time.time() + 35
        last_error = None
        while time.time() < deadline:
            if self.proc.poll() is not None:
                raise RuntimeError(f"{self.name}: server exited early, log:\n{self.log_tail()}")
            try:
                with urllib.request.urlopen(
                    f"http://127.0.0.1:{self.port}/api/health", timeout=1
                ) as response:
                    data = json.loads(response.read().decode("utf-8", "replace"))
                if data.get("app"):
                    print(f"[{self.name}] started on {self.port}")
                    return self
            except Exception as exc:
                last_error = exc
                time.sleep(0.2)
        raise RuntimeError(f"{self.name}: health timeout ({last_error}), log:\n{self.log_tail()}")

    def log_tail(self, lines=60):
        try:
            if self.log:
                self.log.flush()
            text = self.log_path.read_text(encoding="utf-8", errors="replace")
            return "\n".join(text.splitlines()[-lines:])
        except Exception as exc:
            return f"(log unavailable: {exc})"

    def stop(self):
        if self.proc is None:
            return
        if self.proc.poll() is None:
            try:
                api(self.port, "/api/shutdown", {}, timeout=5)
            except Exception:
                pass
            try:
                self.proc.wait(timeout=8)
            except subprocess.TimeoutExpired:
                self.proc.terminate()
                try:
                    self.proc.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    self.proc.kill()
                    self.proc.wait(timeout=5)
        if self.log:
            try:
                self.log.close()
            except Exception:
                pass
        self.proc = None
        self.log = None
        print(f"[{self.name}] stopped")


def message(mid, role, content, created, **extra):
    value = {"id": mid, "role": role, "content": content, "createdAt": created}
    value.update(extra)
    return value


def convo(cid, title, messages, pinned=False, created="2027-01-01T10:00:00.000Z", updated=None):
    return {
        "id": cid,
        "title": title,
        "pinned": pinned,
        "createdAt": created,
        "updatedAt": updated or (messages[-1]["createdAt"] if messages else created),
        "messages": messages,
    }


def seed_store(path, conversations):
    write_json(path, {"version": 1, "conversations": conversations})


def topics_by_id(port):
    listing = ok(port, "/api/conversations")
    return {item["id"]: item for item in listing.get("conversations", [])}


def conversation(port, cid):
    return ok(port, f"/api/conversations/{cid}")


def custom_presets(port):
    payload = ok(port, "/api/agent/presets")
    return {item["name"]: item for item in payload.get("presets", []) if not item.get("builtin")}


def merge_prefs(port):
    status = ok(port, "/api/merge/status")
    return {key: value.get("value") for key, value in (status.get("prefs") or {}).items()}


def snapshot_files(package):
    return sorted((package / "devices").glob("*.json"))


def find_topic_in_snapshot(path, title):
    data = read_json(path)
    return any(item.get("title") == title for item in data["store"]["conversations"])


def wait_for(predicate, timeout, interval=0.25, what="condition"):
    deadline = time.time() + timeout
    last = None
    while time.time() < deadline:
        try:
            last = predicate()
            if last:
                return last
        except Exception as exc:
            last = exc
        time.sleep(interval)
    raise AssertionError(f"timeout waiting for {what}; last={last!r}")


def assert_store_common(port, expected_topics, expected_messages, label):
    topics = topics_by_id(port)
    check(set(topics) == set(expected_topics), f"{label}: темы {sorted(topics)}")
    total = sum(int(item.get("messageCount") or 0) for item in topics.values())
    check(total == expected_messages, f"{label}: всего сообщений {total} == {expected_messages}")
    return topics


def main():
    if ROOT.exists():
        shutil.rmtree(ROOT)
    ROOT.mkdir(parents=True)
    RUNNER.mkdir()
    shutil.copy2(SERVER, RUNNER / "server.py")
    procs = []

    try:
        print("=== Ручная синхронизация двух устройств ===")
        cloud_parent = ROOT / "cloud"
        cloud_parent.mkdir()
        package = cloud_parent / CLOUD_DIR_NAME

        env_manual = {"AIW_CLOUD_AUTO": "0"}
        a = Instance("A", free_port(), env_manual)
        b = Instance("B", free_port(), env_manual)
        procs.extend([a, b])

        mem_a = a.workspace / "AI Memory"
        (mem_a / "tools").mkdir(parents=True)
        (mem_a / "__pycache__").mkdir()
        (mem_a / "MEMORY.md").write_text("MEM-A-1\n", encoding="utf-8")
        (mem_a / "JOURNAL.md").write_text("JOURNAL-A-1\n", encoding="utf-8")
        (mem_a / "DSH-LATEST.md").write_text("LATEST-A-1\n", encoding="utf-8")
        (mem_a / "tools" / "notes.txt").write_text("TOOLS-NOTE-A\n", encoding="utf-8")
        (mem_a / "__pycache__" / "x.pyc").write_bytes(b"pyc")
        (mem_a / "skip.tmp").write_text("skip", encoding="utf-8")
        b.workspace.mkdir(parents=True)

        secret_a = "sk-test-SECRET-CLOUD-98765"
        secret_b = "sk-test-SECRET-B-12345"
        for inst, secret in ((a, secret_a), (b, secret_b)):
            write_json(inst.data_dir / "config.json", {
                "provider": "deepseek",
                "baseUrl": "https://api.deepseek.com",
                "model": "deepseek-flash",
                "apiKey": secret,
                "agentWorkspace": str(inst.workspace),
                "agentApproval": "ask",
                "agentAutoReview": "off",
                "agentAutoResume": "off",
                "cloudStoragePath": "",
            })

        seed_store(a.data_dir / "conversations.json", [
            convo("general", "ОБЩАЯ", [
                message("a-u1", "user", "A-USER-1", "2027-01-01T10:00:00.000Z"),
                message(
                    "a-a1", "assistant", "A-ASSIST-1", "2027-01-01T10:00:05.000Z",
                    finishReason="stop",
                    steps=[{"id": "step-a", "name": "read_file", "status": "done", "result": "ok"}],
                    attachments=[{"name": "a-note.txt", "size": 12}],
                ),
            ]),
            convo("topic-a", "Тема Windows A", [
                message("a-u2", "user", "A-TOPIC-USER", "2027-01-01T10:01:00.000Z"),
            ], pinned=True),
            convo("shared", "Общая тема", [
                message("shared-u1", "user", "SHARED-QUESTION", "2027-01-01T10:02:00.000Z"),
                message("a-reply", "assistant", "A-REPLY", "2027-01-01T10:02:05.000Z", finishReason="stop"),
            ]),
        ])
        seed_store(b.data_dir / "conversations.json", [
            convo("general", "ОБЩАЯ", [
                message("b-u1", "user", "B-USER-1", "2027-01-01T10:00:30.000Z"),
                message("b-a1", "assistant", "B-ASSIST-1", "2027-01-01T10:00:35.000Z", finishReason="stop"),
            ]),
            convo("topic-b", "Тема Linux B", [
                message("b-u2", "user", "B-TOPIC-USER", "2027-01-01T10:01:30.000Z"),
            ]),
            convo("shared", "Общая тема", [
                message("shared-u1", "user", "SHARED-QUESTION", "2027-01-01T10:02:00.000Z"),
                message("b-reply", "assistant", "B-REPLY", "2027-01-01T10:02:10.000Z", finishReason="stop"),
            ]),
        ])

        a.start()
        b.start()

        ok(a.port, "/api/merge/prefs", {"accent": "g6", "colorMode": "dark", "fontSize": 15.5})
        time.sleep(0.05)
        ok(b.port, "/api/merge/prefs", {"accent": "g2", "colorMode": "light", "fontSize": 14.0})

        presets_a = ok(a.port, "/api/agent/presets", {
            "name": "A Preset", "description": "A desc",
            "instructions": "A instructions v1", "tools": ["read_file", "web_search"],
        })["presets"]
        preset_a_id = next(item["id"] for item in presets_a if item["name"] == "A Preset")
        presets_b = ok(b.port, "/api/agent/presets", {
            "name": "B Preset", "description": "B desc",
            "instructions": "B instructions v1", "tools": ["list_files"],
        })["presets"]
        preset_b_id = next(item["id"] for item in presets_b if item["name"] == "B Preset")
        print(f"  preset ids: {preset_a_id}, {preset_b_id}")

        print("-- A выбирает облачную папку и сразу синхронизируется --")
        selected_a = ok(a.port, "/api/cloud/select", {"path": str(cloud_parent), "moveData": True})
        sync_a1 = selected_a["sync"]
        check(selected_a["path"] == str(package), "A: путь хранилища заканчивается на AI WorkStation Cloud")
        check(sync_a1["ok"] is True and sync_a1["changed"] is False, "A: первый обмен без входящих изменений")
        check(sync_a1["snapshotWritten"] is True and sync_a1["devices"] == 1, "A: записан один снимок")
        check(sync_a1["conversations"] == 3 and sync_a1["messages"] == 5, "A: 3 темы и 5 сообщений")
        check(sync_a1["toCloud"] == 3 and sync_a1["messagesToCloud"] == 5, "A: все данные ушли в облако")
        check(sync_a1["copiedMemory"] == 4, "A: скопированы 4 файла памяти")
        manifest = read_json(package / "aiw-cloud.json")
        check(manifest.get("version") == 2, "манифест: версия 2")
        files = snapshot_files(package)
        check(len(files) == 1, "облако: один файл устройства")
        snap_a = read_json(files[0])
        check(snap_a.get("version") == 2 and snap_a.get("kind") == "aiw-device-snapshot", "снимок A: версия и тип")
        check(str(files[0].name).startswith(str(snap_a["deviceId"])[:12]), "снимок A: имя файла по deviceId")
        snap_text = json.dumps(snap_a, ensure_ascii=False)
        check(secret_a not in snap_text and "apiKey" not in snap_text, "снимок A: API-ключ не попал в облако")
        cloud_mem = package / "AI Memory"
        check((cloud_mem / "MEMORY.md").read_text(encoding="utf-8") == "MEM-A-1\n", "память в облаке: MEMORY.md")
        check((cloud_mem / "JOURNAL.md").is_file(), "память в облаке: JOURNAL.md")
        check((cloud_mem / "DSH-LATEST.md").is_file(), "память в облаке: DSH-LATEST.md")
        check((cloud_mem / "tools" / "notes.txt").read_text(encoding="utf-8") == "TOOLS-NOTE-A\n", "память в облаке: вложенная папка tools")
        check(not (cloud_mem / "skip.tmp").exists(), "память в облаке: .tmp пропущен")
        check(not (cloud_mem / "__pycache__").exists(), "память в облаке: __pycache__ пропущен")

        print("-- B подключает ту же папку без немедленного обмена --")
        selected_b = ok(b.port, "/api/cloud/select", {"path": str(cloud_parent), "moveData": False})
        check(selected_b["sync"] is None, "B: подключение без немедленной синхронизации")
        check(set(topics_by_id(b.port)) == {"general", "topic-b", "shared"}, "B: локальные темы пока не изменились")
        check(len(snapshot_files(package)) == 1, "облако: снимок B ещё не записан")

        print("-- B синхронизируется: получает данные A и отправляет свои --")
        sync_b1 = ok(b.port, "/api/cloud/sync", {})
        print("   ", {key: sync_b1[key] for key in ("fromCloud", "messagesFromCloud", "toCloud", "messagesToCloud", "devices", "conversations", "messages", "changed", "snapshotWritten", "copiedMemory")})
        check(sync_b1["changed"] is True and sync_b1["snapshotWritten"] is True, "B: входящие изменения и новый снимок")
        check(sync_b1["fromCloud"] == 1 and sync_b1["messagesFromCloud"] == 4, "B: получены тема A и 4 сообщения")
        check(sync_b1["toCloud"] == 1 and sync_b1["messagesToCloud"] == 4, "B: в облако ушли тема B и 4 сообщения")
        check(sync_b1["conversations"] == 4 and sync_b1["messages"] == 9 and sync_b1["devices"] == 2, "B: итог 4 темы, 9 сообщений, 2 устройства")
        check(sync_b1["copiedMemory"] == 0, "B: память A осталась в облаке без изменений")
        check((cloud_mem / "MEMORY.md").read_text(encoding="utf-8") == "MEM-A-1\n", "B: облачная память не перезаписана")
        assert_store_common(b.port, ["general", "topic-a", "topic-b", "shared"], 9, "B")
        b_shared = conversation(b.port, "shared")
        check({m["id"] for m in b_shared["messages"]} == {"shared-u1", "a-reply", "b-reply"}, "B: оба ответа на общий вопрос сохранены")
        b_general = conversation(b.port, "general")
        check(len(b_general["messages"]) == 4, "B: в ОБЩЕЙ 4 сообщения (A и B)")
        a_assist = next(m for m in b_general["messages"] if m["id"] == "a-a1")
        check(a_assist.get("finishReason") == "stop", "B: finishReason ответа A сохранён")
        check(a_assist.get("steps", [{}])[0].get("result") == "ok", "B: шаги инструментов A сохранены")
        check(a_assist.get("attachments", [{}])[0].get("name") == "a-note.txt", "B: вложения A сохранены")
        prefs_b = merge_prefs(b.port)
        check(prefs_b == {"accent": "g2", "colorMode": "light", "fontSize": 14.0}, "B: более новые параметры B победили")
        names_b = custom_presets(b.port)
        check(set(names_b) == {"A Preset", "B Preset"}, "B: оба пользовательских пресета на месте")
        check(names_b["A Preset"]["tools"] == ["read_file", "web_search"], "B: инструменты пресета A сохранены")

        print("-- A синхронизируется: получает данные B --")
        sync_a2 = ok(a.port, "/api/cloud/sync", {})
        print("   ", {key: sync_a2[key] for key in ("fromCloud", "messagesFromCloud", "toCloud", "messagesToCloud", "devices", "conversations", "messages", "changed", "snapshotWritten", "copiedMemory")})
        check(sync_a2["changed"] is True and sync_a2["snapshotWritten"] is True, "A: входящие изменения и новый снимок")
        check(sync_a2["fromCloud"] == 1 and sync_a2["messagesFromCloud"] == 4, "A: получены тема B и 4 сообщения")
        check(sync_a2["toCloud"] == 0 and sync_a2["messagesToCloud"] == 0, "A: B уже получил все данные A")
        check(sync_a2["conversations"] == 4 and sync_a2["messages"] == 9 and sync_a2["devices"] == 2, "A: итог 4 темы, 9 сообщений, 2 устройства")
        assert_store_common(a.port, ["general", "topic-a", "topic-b", "shared"], 9, "A")
        check(merge_prefs(a.port) == {"accent": "g2", "colorMode": "light", "fontSize": 14.0}, "A: оформление B стало общим")
        check(set(custom_presets(a.port)) == {"A Preset", "B Preset"}, "A: оба пресета на месте")
        check((package / "AI Memory" / "aiw-conversations.json").is_file(), "A: история AIW скопирована в облачную память")
        check((package / "AI Memory" / "AIW-LATEST.md").is_file(), "A: AIW-LATEST.md скопирован в облачную память")
        leaked = []
        for path in package.rglob("*"):
            if not path.is_file():
                continue
            text = path.read_text(encoding="utf-8", errors="ignore")
            if secret_a in text or secret_b in text:
                leaked.append(str(path.relative_to(package)))
        check(not leaked, "облако: тестовых API-ключей нигде нет " + str(leaked))

        print("-- Повторный обмен: изменений нет, снимки не перезаписываются --")
        sync_a3 = ok(a.port, "/api/cloud/sync", {})
        check(sync_a3["changed"] is False and sync_a3["snapshotWritten"] is False, "A: повторный обмен идемпотентен")
        check(sync_a3["fromCloud"] == 0 and sync_a3["messagesFromCloud"] == 0, "A: ничего нового из облака")
        check(sync_a3["toCloud"] == 0 and sync_a3["messagesToCloud"] == 0 and sync_a3["copiedMemory"] == 0, "A: ничего нового в облако")
        sync_b2 = ok(b.port, "/api/cloud/sync", {})
        check(sync_b2["changed"] is False and sync_b2["snapshotWritten"] is False, "B: повторный обмен идемпотентен")

        print("-- Более позднее изменение пресета на A доходит до B --")
        time.sleep(0.05)
        ok(a.port, "/api/agent/presets", {
            "id": preset_a_id, "name": "A Preset", "description": "A desc",
            "instructions": "A instructions v2", "tools": ["read_file", "web_search"],
        })
        sync_a4 = ok(a.port, "/api/cloud/sync", {})
        check(sync_a4["changed"] is False and sync_a4["snapshotWritten"] is True, "A: свой пресет обновлён, снимок перезаписан")
        sync_b3 = ok(b.port, "/api/cloud/sync", {})
        check(sync_b3["changed"] is True and sync_b3["snapshotWritten"] is True, "B: принял новый пресет A")
        check(custom_presets(b.port)["A Preset"]["instructions"] == "A instructions v2", "B: инструкции пресета A обновлены")

        print("-- Более поздний размер шрифта на A доходит до B, остальные параметры не меняются --")
        time.sleep(0.05)
        ok(a.port, "/api/merge/prefs", {"fontSize": 17.0})
        sync_a5 = ok(a.port, "/api/cloud/sync", {})
        check(sync_a5["changed"] is False and sync_a5["snapshotWritten"] is True, "A: размер шрифта в снимке обновлён")
        check(merge_prefs(a.port) == {"accent": "g2", "colorMode": "light", "fontSize": 17.0}, "A: шрифт 17.0 при оформлении B")
        sync_b4 = ok(b.port, "/api/cloud/sync", {})
        check(sync_b4["changed"] is True and sync_b4["snapshotWritten"] is True, "B: принял новый размер шрифта")
        check(merge_prefs(b.port) == {"accent": "g2", "colorMode": "light", "fontSize": 17.0}, "B: шрифт 17.0, акцент и режим B сохранены")

        print("-- Обновление общей памяти на A зеркалируется в облако --")
        (mem_a / "NEW-NOTE.md").write_text("NEW-NOTE-A\n", encoding="utf-8")
        sync_a6 = ok(a.port, "/api/cloud/sync", {})
        check(sync_a6["copiedMemory"] == 1 and sync_a6["snapshotWritten"] is False and sync_a6["changed"] is False, "A: скопирован только новый файл памяти")
        check((cloud_mem / "NEW-NOTE.md").read_text(encoding="utf-8") == "NEW-NOTE-A\n", "облако: NEW-NOTE.md на месте")
        (mem_a / "MEMORY.md").write_text("MEM-A-2\n", encoding="utf-8")
        sync_a7 = ok(a.port, "/api/cloud/sync", {})
        check(sync_a7["copiedMemory"] == 1, "A: изменённый MEMORY.md скопирован")
        check((cloud_mem / "MEMORY.md").read_text(encoding="utf-8") == "MEM-A-2\n", "облако: MEMORY.md обновлён")
        sync_b5 = ok(b.port, "/api/cloud/sync", {})
        check(sync_b5["copiedMemory"] == 0 and sync_b5["snapshotWritten"] is False, "B: без своей AI Memory не трогает облачную память")
        check((cloud_mem / "MEMORY.md").read_text(encoding="utf-8") == "MEM-A-2\n", "B: MEMORY.md остался версии A")

        print("-- Старый conversations.json в корне мигрирует как тема --")
        write_json(package / "conversations.json", {
            "version": 1,
            "conversations": [convo("legacy-topic", "Устаревшая тема", [
                message("legacy-m1", "user", "LEGACY-QUESTION", "2027-01-01T09:00:00.000Z"),
            ])],
        })
        sync_a8 = ok(a.port, "/api/cloud/sync", {})
        check(sync_a8["fromCloud"] == 1 and sync_a8["messagesFromCloud"] == 1, "A: старая тема импортирована")
        check(sync_a8["changed"] is True and sync_a8["snapshotWritten"] is True, "A: снимок обновлён после миграции")
        check(sync_a8["conversations"] == 5 and sync_a8["messages"] == 10, "A: 5 тем и 10 сообщений после миграции")
        sync_b6 = ok(b.port, "/api/cloud/sync", {})
        check(sync_b6["fromCloud"] == 1 and sync_b6["messagesFromCloud"] == 1, "B: старая тема дошла из снимка A")
        check(conversation(b.port, "legacy-topic")["messages"][0]["content"] == "LEGACY-QUESTION", "B: содержимое старой темы")
        assert_store_common(a.port, ["general", "topic-a", "topic-b", "shared", "legacy-topic"], 10, "A после миграции")

        print("-- Конфликтная копия снимка A читается по более свежему updatedAt --")
        a_main = package / "devices" / f"{snap_a['deviceId']}.json"
        check(a_main.is_file(), "основной снимок A найден по deviceId")
        conflict_path = package / "devices" / f"{snap_a['deviceId']}-conflict.json"
        conflict = read_json(a_main)
        conflict["store"]["conversations"].append(convo("phone-topic", "Тема с телефона", [
            message("phone-m1", "user", "PHONE-QUESTION", "2027-01-01T10:05:00.000Z"),
        ], created="2027-01-01T10:05:00.000Z"))
        conflict["updatedAt"] = iso_in(30)
        write_json(conflict_path, conflict)
        sync_b7 = ok(b.port, "/api/cloud/sync", {})
        check(sync_b7["fromCloud"] == 1 and sync_b7["messagesFromCloud"] == 1, "B: получил тему из конфликтной копии")
        check(sync_b7["changed"] is True and sync_b7["snapshotWritten"] is True, "B: снимок B обновлён")
        check("phone-topic" in topics_by_id(b.port), "B: тема phone-topic на месте")
        check("phone-topic" not in topics_by_id(a.port), "A: пока не получил тему из копии")
        sync_a9 = ok(a.port, "/api/cloud/sync", {})
        check(sync_a9["fromCloud"] == 1 and sync_a9["messagesFromCloud"] == 1, "A: получил тему из снимка B")
        check("phone-topic" in topics_by_id(a.port), "A: тема phone-topic на месте")
        conflict_path.unlink()
        sync_a10 = ok(a.port, "/api/cloud/sync", {})
        check(sync_a10["snapshotWritten"] is True, "A: после удаления копии основной снимок перезаписан")
        main_after = read_json(a_main)
        check(len(main_after["store"]["conversations"]) == 6, "A: основной снимок содержит 6 тем")
        sync_b8 = ok(b.port, "/api/cloud/sync", {})
        print("    DEBUG sync_b8:", {k: sync_b8[k] for k in ("changed", "changedParts", "snapshotWritten", "fromCloud", "toCloud", "messagesFromCloud", "messagesToCloud", "snapshotDeferred")})
        check(sync_b8["changed"] is False and sync_b8["snapshotWritten"] is False, "B: после устранения копии обмен снова идемпотентен")
        assert_store_common(a.port, ["general", "topic-a", "topic-b", "shared", "legacy-topic", "phone-topic"], 11, "A итог")
        assert_store_common(b.port, ["general", "topic-a", "topic-b", "shared", "legacy-topic", "phone-topic"], 11, "B итог")

        print("-- Устаревшая конфликтная копия удаляется автоматически --")
        stale_path = package / "devices" / f"{snap_a['deviceId']} (копия с компьютера HOME-PC).json"
        stale = read_json(a_main)
        stale["updatedAt"] = "2026-12-31T00:00:00.000Z"
        write_json(stale_path, stale)
        check(stale_path.is_file(), "устаревшая копия создана")
        sync_b9 = ok(b.port, "/api/cloud/sync", {})
        check(not stale_path.exists(), "устаревшая копия удалена автоматически")
        check(a_main.is_file(), "основной снимок устройства на месте")
        check(sync_b9["changed"] is False, "удаление копии не меняет данные")

        print("-- Статус облака и ошибки --")
        status_a = ok(a.port, "/api/cloud/status")
        check(status_a.get("selected") is True and status_a.get("ready") is True, "статус A: выбрано и готово")
        check(status_a.get("layout") == 2 and status_a.get("devices") == 2, "статус A: структура 2, два устройства")
        check(status_a.get("conversations") == 6 and status_a.get("messages") == 11, "статус A: 6 тем, 11 сообщений")
        check(status_a.get("lastSync") and status_a.get("error") == "", "статус A: есть время синхронизации, ошибок нет")
        status_code, error_payload = api(a.port, "/api/cloud/select", {"path": str(ROOT / "does-not-exist"), "moveData": False})
        check(status_code == 400 and "error" in error_payload, "несуществующая папка отклонена с ошибкой")
        check(ok(a.port, "/api/cloud/status").get("ready") is True, "после ошибки выбора хранилище A осталось прежним")

        a.stop()
        b.stop()
        procs.clear()

        print("\n=== Автосинхронизация, выключение и догон ===")
        cloud_parent2 = ROOT / "cloud-auto"
        package2 = cloud_parent2 / CLOUD_DIR_NAME
        (package2 / "devices").mkdir(parents=True)
        env_auto = {
            "AIW_CLOUD_AUTO": "1",
            "AIW_CLOUD_AUTO_DELAY": "0.3",
            "AIW_CLOUD_AUTO_INTERVAL": "0.7",
        }
        c = Instance("C", free_port(), env_auto)
        d = Instance("D", free_port(), env_auto)
        procs.extend([c, d])
        mem_c = c.workspace / "AI Memory"
        mem_c.mkdir(parents=True)
        (mem_c / "MEMORY.md").write_text("AUTO-MEM-C\n", encoding="utf-8")
        (mem_c / "JOURNAL.md").write_text("AUTO-JOURNAL-C\n", encoding="utf-8")
        d.workspace.mkdir(parents=True)
        for inst in (c, d):
            write_json(inst.data_dir / "config.json", {
                "provider": "deepseek",
                "baseUrl": "https://api.deepseek.com",
                "model": "deepseek-flash",
                "apiKey": "sk-test-SECRET-AUTO-000",
                "agentWorkspace": str(inst.workspace),
                "agentApproval": "ask",
                "agentAutoReview": "off",
                "agentAutoResume": "off",
                "cloudStoragePath": str(package2),
            })
        seed_store(c.data_dir / "conversations.json", [
            convo("general", "ОБЩАЯ", [
                message("c-u1", "user", "C-AUTO-HELLO", "2027-01-01T10:00:00.000Z"),
            ]),
            convo("auto-c", "Тема C", [
                message("c-m1", "user", "C-TOPIC-MSG", "2027-01-01T10:01:00.000Z"),
            ]),
        ])
        seed_store(d.data_dir / "conversations.json", [
            convo("general", "ОБЩАЯ", [
                message("d-u1", "user", "D-AUTO-HELLO", "2027-01-01T10:00:30.000Z"),
            ]),
            convo("auto-d", "Тема D", [
                message("d-m1", "user", "D-TOPIC-MSG", "2027-01-01T10:01:30.000Z"),
            ]),
        ])
        started = time.time()
        c.start()
        d.start()
        wait_for(lambda: {"auto-c", "auto-d"} <= set(topics_by_id(c.port)), 12, what="C видит тему D")
        wait_for(lambda: {"auto-c", "auto-d"} <= set(topics_by_id(d.port)), 12, what="D видит тему C")
        print(f"    автоматический обмен завершён за {time.time() - started:.1f} с")
        check(len(snapshot_files(package2)) == 2, "авто: в облаке два снимка")
        for inst in (c, d):
            state = read_json(inst.data_dir / "cloud-sync.json")
            check(bool(state.get("lastSync")) and not state.get("lastError"), f"{inst.name}: lastSync заполнен, ошибок нет")
            check(int(state.get("devices") or 0) == 2, f"{inst.name}: в состоянии 2 устройства")
            merge = read_json(inst.data_dir / "merge.json")
            check(bool(merge.get("lastAppliedAt")), f"{inst.name}: lastAppliedAt обновлён для интерфейса")
        check((package2 / "AI Memory" / "MEMORY.md").read_text(encoding="utf-8") == "AUTO-MEM-C\n", "авто: память C в облаке")
        check(not (package2 / "AI Memory" / "__pycache__").exists(), "авто: служебные файлы не скопированы")
        general_c = conversation(c.port, "general")
        check({m["id"] for m in general_c["messages"]} == {"c-u1", "d-u1"}, "авто: C получил сообщение D")
        general_d = conversation(d.port, "general")
        check({m["id"] for m in general_d["messages"]} == {"c-u1", "d-u1"}, "авто: D получил сообщение C")

        print("-- Покой: снимки не переписываются на каждом тике --")
        # снимки пишутся с задержкой (троттлинг), даём им дозаписаться
        time.sleep(2.2)
        before = {p.name: (p.stat().st_mtime_ns, p.read_bytes()) for p in snapshot_files(package2)}
        time.sleep(2.6)
        after = {p.name: (p.stat().st_mtime_ns, p.read_bytes()) for p in snapshot_files(package2)}
        check(before == after, "авто: за несколько тиков покоя снимки не изменились")

        print("-- D выключен: C создаёт тему, после включения D догоняет --")
        d.stop()
        created = ok(c.port, "/api/conversations", {"title": "Тема с ПК"})
        new_id = created["id"]
        wait_for(lambda: find_topic_in_snapshot(package2 / "devices" / f"{read_json(c.data_dir / 'merge.json')['deviceId']}.json", "Тема с ПК"), 12, what="авто-снимок C с новой темой")
        d.start()
        wait_for(lambda: new_id in topics_by_id(d.port), 12, what="D догнал тему, созданную без него")
        check(new_id in topics_by_id(c.port), "C: тема осталась на месте")
        print("    D догнал накопленное после повторного включения")

        print("-- Ошибка автосинхронизации записывается в состояние --")
        cfg_path = c.data_dir / "config.json"
        cfg = read_json(cfg_path)
        cfg["cloudStoragePath"] = str(ROOT / "missing-auto-cloud")
        write_json(cfg_path, cfg)
        wait_for(lambda: bool(read_json(c.data_dir / "cloud-sync.json").get("lastError")), 8, what="lastError после исчезновения папки")
        state_error = read_json(c.data_dir / "cloud-sync.json")
        check("недоступна" in state_error["lastError"], "авто: ошибка недоступной папки записана")
        check(d.proc is not None and d.proc.poll() is None, "D: продолжает работать независимо")
        print("    пример ошибки:", state_error["lastError"][:120])

        c.stop()
        d.stop()
        procs.clear()

        shutil.rmtree(ROOT, ignore_errors=True)
        print("\nALL CLOUD SYNC TESTS PASSED")
        return 0
    finally:
        for inst in procs:
            try:
                inst.stop()
            except Exception as exc:
                print(f"cleanup {inst.name}: {exc}")


if __name__ == "__main__":
    try:
        code = main()
    except Exception as exc:
        print("\nTEST FAILED:", repr(exc))
        code = 1
    sys.exit(code)
