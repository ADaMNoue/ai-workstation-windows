#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Проверка структур работы агентов (tools/team-structure.py + связка в server.py).

Изолированный тест: временная папка AI Memory, реальные данные не затрагиваются.
Проверяет: сборку TEAM.md из *_work_structure.md, лимит размера, идемпотентность,
команду check, а также наличие интеграции в server.py (облачная папка AI Team,
подключение TEAM.md в контекст памяти, пересборка в автопилоте).

Запуск: runtime\\python\\python.exe tests\\test_team_structure.py
"""
from __future__ import annotations

import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

WORK = pathlib.Path(__file__).resolve().parent.parent
FAILED: list[str] = []


def check(cond: bool, msg: str) -> None:
    if cond:
        print("  OK  " + msg)
    else:
        print("  FAIL " + msg)
        FAILED.append(msg)


def find_script(name: str) -> pathlib.Path | None:
    candidates = []
    override = os.environ.get("AIW_MEMORY_DIR")
    if override:
        candidates.append(pathlib.Path(override) / "tools" / name)
    candidates.append(WORK.parent / "AI Memory" / "tools" / name)
    candidates.append(WORK / "AI Memory" / "tools" / name)
    for item in candidates:
        if item.is_file():
            return item
    return None


def sample(agent: str, about: str, updated: str = "01.01.2027") -> str:
    body = "\n\n".join(
        f"## Раздел {n}\n\n" + ("Текст раздела про работу агента. " * 12) for n in range(1, 8)
    )
    return (
        f"# {agent}_work_structure — как работает {agent} ({about})\n\n"
        f"агент: {agent}\nустройство: {about}\nобновлён: {updated}\n\n" + body + "\n"
    )


def run(script: pathlib.Path, memory: pathlib.Path, *extra: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(script), *extra, "--memory-dir", str(memory)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=60,
    )


def main() -> int:
    script = find_script("team-structure.py")
    if script is None:
        print("  ПРОПУСК: team-structure.py не найден рядом с репозиторием")
        return 0

    tmp = pathlib.Path(tempfile.mkdtemp(prefix="aiw-team-"))
    try:
        memory = tmp / "AI Memory"
        memory.mkdir(parents=True)
        (memory / "Aiw_work_structure.md").write_text(sample("Aiw", "AI WorkStation, Windows"), encoding="utf-8")
        (memory / "Aiwm_work_structure.md").write_text(sample("Aiwm", "телефон"), encoding="utf-8")
        (memory / "Mint_work_structure.md").write_text(sample("Mint", "Linux Mint"), encoding="utf-8")

        # 1. сборка
        done = run(script, memory, "build")
        check(done.returncode == 0, "build завершился без ошибки")
        team_path = memory / "TEAM.md"
        check(team_path.is_file(), "создан TEAM.md")
        team = team_path.read_text(encoding="utf-8-sig")
        check(len(team) <= 6000, f"TEAM.md ≤ 6000 знаков ({len(team)})")
        for name in ("Aiw_work_structure.md", "Aiwm_work_structure.md", "Mint_work_structure.md"):
            check(name in team, "TEAM.md ссылается на " + name)
        for name in ("Aiw", "Aiwm", "Mint"):
            check(f"## {name} —" in team, "TEAM.md содержит раздел агента " + name)
        check("Как этим пользоваться" in team, "TEAM.md объясняет, как им пользоваться")
        check("обновлён" in team, "TEAM.md показывает дату обновления структуры")

        # 2. идемпотентность
        first = team
        run(script, memory, "build")
        check((memory / "TEAM.md").read_text(encoding="utf-8-sig") == first, "повторная сборка ничего не меняет")

        # 3. dry-run
        (memory / "TEAM.md").write_text("заглушка", encoding="utf-8")
        done = run(script, memory, "build", "--dry-run")
        check(done.returncode == 0 and "будет собран" in done.stdout, "dry-run сообщает, что будет собран")
        check((memory / "TEAM.md").read_text(encoding="utf-8") == "заглушка", "dry-run не записал TEAM.md")

        # 4. check
        run(script, memory, "build")
        done = run(script, memory, "check")
        check(done.returncode == 0, "check: правильные структуры — без проблем")
        (memory / "Bad_work_structure.md").write_text("# Bad — без даты\n\n## Раздел\n\nтекст\n", encoding="utf-8")
        done = run(script, memory, "check")
        check(done.returncode != 0, "check: файл без «обновлён:» — проблема")

        # 5. нет файлов структур — TEAM.md всё равно собирается
        empty = tmp / "empty"
        empty.mkdir()
        done = run(script, empty, "build")
        check(done.returncode == 0 and (empty / "TEAM.md").is_file(), "без структур всё равно собирается TEAM.md")
        check("пока нет" in (empty / "TEAM.md").read_text(encoding="utf-8-sig"), "TEAM.md сообщает, что структур пока нет")

        # 6. интеграция в server.py
        server_path = WORK / "server.py"
        server = server_path.read_text(encoding="utf-8-sig") if server_path.is_file() else ""
        check(bool(server), "server.py найден")
        for needle in (
            'CLOUD_TEAM_DIR = "AI Team"',
            'SHARED_MEMORY_OWN_STRUCTURE_FILE = "Aiw_work_structure.md"',
            "def _cloud_team_structures",
            "def _run_team_structure",
            "SHARED_MEMORY_STRUCTURE_SUFFIX",
            "SHARED_MEMORY_TEAM_FILE",
            "_cloud_team_structures(package, cfg)",
        ):
            check(needle in server, "server.py: " + needle)
        check("rel.name.endswith((SHARED_MEMORY_STRUCTURE_SUFFIX, SHARED_MEMORY_GUIDE_SUFFIX))" in server
              or "rel.name.endswith(SHARED_MEMORY_STRUCTURE_SUFFIX)" in server,
              "server.py: структуры исключены из зеркала AI Memory (уходят в AI Team)")
        check("SHARED_MEMORY_TEAM_FILE, SHARED_MEMORY_TEAM_MAX_CHARS" in server,
              "server.py: TEAM.md попадает в контекст памяти")
        for needle in (
            '"teamLearning": "on"',
            '"teamCloudPath": ""',
            "def _team_learning_enabled",
            "def _team_storage_root",
            "_sync_team_structures_standalone",
        ):
            check(needle in server, "server.py: режим совместного обучения — " + needle)
        for needle in (
            '"memoryLearning": "on"',
            "def _memory_learning_enabled",
            "own_families.append((SHARED_MEMORY_OWN_GUIDE_FILE, SHARED_MEMORY_GUIDE_SUFFIX))",
        ):
            check(needle in server, "server.py: режим обучения работе с памятью — " + needle)

        autopilot = find_script("memory-autopilot.py")
        if autopilot is not None:
            text = autopilot.read_text(encoding="utf-8-sig")
            check("def rebuild_team" in text and "TEAM_SCRIPT" in text,
                  "memory-autopilot.py: TEAM.md пересобирается автопилотом")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    print()
    if FAILED:
        print(f"ПРОВАЛЕНО: {len(FAILED)}")
        return 1
    print("ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ")
    return 0


if __name__ == "__main__":
    sys.exit(main())
