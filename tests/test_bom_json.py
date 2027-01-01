"""Регрессия: JSON-файлы данных с UTF-8 BOM должны читаться.

Блокнот и PowerShell при сохранении добавляют BOM (EF BB BF) — раньше
json.loads на строгом utf-8 падал, и терялись темы / данные баланса.
"""

import json
import os
import pathlib
import shutil
import socket
import subprocess
import sys
import time
import urllib.request

WORK = pathlib.Path(__file__).resolve().parent.parent
ROOT = WORK / ".aiw-bom-test"
DATA = ROOT / "data"
SERVER = WORK / "server.py"
PY = sys.executable

BOM = b"\xef\xbb\xbf"
FAILED = []


def check(condition, message):
    if condition:
        print("  OK  " + message)
    else:
        print("  FAIL " + message)
        FAILED.append(message)


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def write_bom(path: pathlib.Path, payload: dict):
    path.write_bytes(BOM + json.dumps(payload, ensure_ascii=False).encode("utf-8"))


def get(port, path, timeout=20):
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}{path}", timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8", "replace")
    except Exception as exc:  # noqa: BLE001
        return 0, str(exc)


def main():
    if ROOT.exists():
        shutil.rmtree(ROOT, ignore_errors=True)
    DATA.mkdir(parents=True)

    ts = "2027-01-01T00:00:00+05:00"
    write_bom(DATA / "conversations.json", {
        "version": 1,
        "conversations": [{
            "id": "general",
            "title": "Тема с BOM",
            "pinned": True,
            "createdAt": ts,
            "updatedAt": ts,
            "messages": [
                {"id": "m1", "role": "user", "content": "привет", "createdAt": ts},
            ],
        }],
    })
    write_bom(DATA / "finance.json", {
        "version": 1,
        "snapshots": [{"t": ts, "cny": 10.5}],
        "lastRate": {"rate": 10.5, "updatedAt": ts},
        "rates": {},
    })
    write_bom(DATA / "config.json", {
        "provider": "deepseek",
        "baseUrl": "https://api.deepseek.com",
        "model": "deepseek-flash",
        "apiKey": "",
        "city": "Москва",
        "systemPrompt": "",
        "language": "ru",
        "agentWorkspace": "",
        "agentApproval": "auto",
        "githubUser": "username",
        "agentPreset": "standard",
    })

    port = free_port()
    env = os.environ.copy()
    env.update({
        "AIW_DATA_DIR": str(DATA),
        "AIW_PORT": str(port),
        "AIW_MERGE_AUTO": "0",
        "AIW_MERGE_BIND": "127.0.0.1",
        "AIW_CLOUD_AUTO": "0",
        "PYTHONDONTWRITEBYTECODE": "1",
        "PYTHONIOENCODING": "utf-8",
    })
    log_path = ROOT / "server.log"
    log = open(log_path, "w", encoding="utf-8")
    proc = subprocess.Popen(
        [PY, str(SERVER), "--no-browser"],
        cwd=str(WORK), env=env, stdout=log, stderr=subprocess.STDOUT,
    )
    try:
        deadline = time.time() + 40
        started = False
        while time.time() < deadline and proc.poll() is None:
            status, _ = get(port, "/api/health", timeout=1)
            if status == 200:
                started = True
                break
            time.sleep(0.25)
        if not started:
            print(log_path.read_text(encoding="utf-8", errors="replace")[-2000:])
            check(False, "сервер поднялся")
            return 1

        status, body = get(port, "/api/conversations")
        conversations = json.loads(body).get("conversations", []) if status == 200 else []
        titles = [c.get("title") for c in conversations]
        check(status == 200 and "Тема с BOM" in titles,
              "conversations.json с BOM прочитан (тема на месте): " + str(titles))

        status, body = get(port, "/api/conversations/general")
        ok = status == 200 and "привет" in body
        check(ok, "сообщение из темы с BOM доступно")

        status, body = get(port, "/api/config")
        cfg = json.loads(body) if status == 200 else {}
        check(cfg.get("city") == "Москва", "config.json с BOM прочитан (город на месте)")
        check(cfg.get("agentApproval") == "auto", "config.json с BOM: режим подтверждений сохранён")

        status, body = get(port, "/api/balance")
        check(status == 200, "GET /api/balance -> 200")

        # сервер не должен ругаться на чтение данных
        time.sleep(0.5)
        log.flush()
        log_text = log_path.read_text(encoding="utf-8", errors="replace")
        for needle in ("finance read failed", "store read failed", "Не удалось прочитать", "BOM"):
            check(needle not in log_text, "в логе нет «" + needle + "»")
    finally:
        try:
            get(port, "/api/shutdown", timeout=5)
        except Exception:
            pass
        try:
            proc.terminate()
            proc.wait(timeout=10)
        except Exception:
            proc.kill()
        log.close()

    print()
    if FAILED:
        print(f"BOM TESTS FAILED: {len(FAILED)}")
        for item in FAILED:
            print(" -", item)
        return 1
    print("ALL BOM TESTS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
