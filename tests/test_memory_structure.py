#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Проверка структур работы с памятью (tools/memory-structure.py + связка в server.py и клиентах).

Изолированный тест: временная папка AI Memory, реальные данные не затрагиваются.
Проверяет: сборку MEMORY_TEAM.md из *_memory_structure.md, лимит размера, идемпотентность,
команду check, а также интеграцию: обмен в облачной папке AI Team, подключение в контекст,
пересборку автопилотом, файлы и инструкции клиентов (телефон и Mint).

Запуск: runtime\\python\\python.exe tests\\test_memory_structure.py
"""
from __future__ import annotations

import pathlib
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


def find_tool(name: str) -> pathlib.Path | None:
    for item in (WORK.parent / "AI Memory" / "tools" / name, WORK / "AI Memory" / "tools" / name):
        if item.is_file():
            return item
    return None


def sample(agent: str, updated: str = "01.01.2027") -> str:
    body = "\n\n".join(
        f"## Раздел {n}\n\n" + ("Как агент работает с памятью и бережёт контекст. " * 10)
        for n in range(1, 8)
    )
    return (
        f"# {agent}_memory_structure — как {agent} работает с памятью\n\n"
        f"агент: {agent}\nустройство: тест\nобновлён: {updated}\n\n" + body + "\n"
    )


def run(script: pathlib.Path, memory: pathlib.Path, *extra: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(script), *extra, "--memory-dir", str(memory)],
        capture_output=True,
        text=True,
        timeout=60,
    )


def read(path: pathlib.Path) -> str:
    try:
        return path.read_text(encoding="utf-8-sig")
    except Exception:
        return ""


def main() -> int:
    tool = find_tool("memory-structure.py")
    check(tool is not None, "инструмент memory-structure.py на месте")
    if tool is None:
        return 1

    with tempfile.TemporaryDirectory() as tmp:
        memory = pathlib.Path(tmp)

        done = run(tool, memory, "build")
        check(done.returncode == 0, "build без структур завершается кодом 0")
        team = memory / "MEMORY_TEAM.md"
        check(team.is_file(), "MEMORY_TEAM.md создан даже без файлов")
        check("Файлов `*_memory_structure.md` пока нет" in read(team), "пустая сводка поясняет, чего нет")

        (memory / "Aiw_memory_structure.md").write_text(sample("AIW"), encoding="utf-8")
        (memory / "Aiwm_memory_structure.md").write_text(sample("AIWM"), encoding="utf-8")
        (memory / "Mint_memory_structure.md").write_text(sample("AIWL"), encoding="utf-8")
        # Структура работы не должна попадать в сводку про память.
        (memory / "Aiw_work_structure.md").write_text(sample("AIW"), encoding="utf-8")

        done = run(tool, memory, "build")
        check(done.returncode == 0, "build трёх структур памяти — код 0")
        text = read(team)
        check(len(text) <= 6000, f"сводка ≤ 6000 знаков (сейчас {len(text)})")
        check("MEMORY_TEAM" in text and "Как этим пользоваться" in text, "шапка сводки на месте")
        check("AIW — как AIW работает с памятью" in text, "AIW попал в сводку")
        check("AIWM — как AIWM работает с памятью" in text, "телефон попал в сводку")
        check("AIWL — как AIWL работает с памятью" in text, "Mint попал в сводку")
        check(text.count("файл: Aiw_work_structure.md") == 0, "структура работы не попадает в MEMORY_TEAM")

        first = text
        run(tool, memory, "build")
        check(read(team) == first, "повторная сборка идемпотентна")

        done = run(tool, memory, "check")
        check(done.returncode == 0, "check по корректным файлам — код 0")

        (memory / "Aiw_memory_structure.md").write_text(
            sample("AIW").replace("обновлён: 01.01.2027\n", ""), encoding="utf-8"
        )
        done = run(tool, memory, "check")
        check(done.returncode == 1, "check ловит файл без строки «обновлён:»")

        check(len(first) <= 6000, "сводка укладывается в лимит с тремя агентами")

    # Интеграция в server.py (тестовая копия)
    server = read(WORK / "server.py")
    check("SHARED_MEMORY_GUIDE_SUFFIX = \"_memory_structure.md\"" in server,
          "server.py: суффикс файлов работы с памятью")
    check("SHARED_MEMORY_GUIDE_FILE = \"MEMORY_TEAM.md\"" in server,
          "server.py: имя сводки MEMORY_TEAM.md")
    check("SHARED_MEMORY_OWN_GUIDE_FILE = \"Aiw_memory_structure.md\"" in server,
          "server.py: свой файл памяти AIW")
    check("rel.name.endswith((SHARED_MEMORY_STRUCTURE_SUFFIX, SHARED_MEMORY_GUIDE_SUFFIX))" in server,
          "server.py: файлы памяти не зеркалятся в облачную AI Memory")
    check("own_families.append((SHARED_MEMORY_OWN_STRUCTURE_FILE, SHARED_MEMORY_STRUCTURE_SUFFIX))" in server
          and "own_families.append((SHARED_MEMORY_OWN_GUIDE_FILE, SHARED_MEMORY_GUIDE_SUFFIX))" in server,
          "server.py: обмен в AI Team забирает обе семьи, каждая — по своей настройке")
    check("def _memory_learning_enabled" in server and '"memoryLearning": "on"' in server,
          "server.py: настройка memoryLearning («обучение работе с памятью»)")
    check("if _memory_learning_enabled(cfg)" in server,
          "server.py: MEMORY_TEAM.md в контексте только при включённом обучении работе с памятью")
    check("\"memory-structure.py\"" in server, "server.py: пересборка MEMORY_TEAM.md")
    check("SHARED_MEMORY_GUIDE_MAX_CHARS" in server, "server.py: лимит MEMORY_TEAM.md в контексте")
    check("КАК АГЕНТЫ РАБОТАЮТ С ПАМЯТЬЮ И ОПТИМИЗИРУЮТ ЕЁ" in server,
          "server.py: MEMORY_TEAM.md подключается в контекст")

    # Автопилот
    autopilot_path = find_tool("memory-autopilot.py")
    autopilot = read(autopilot_path) if autopilot_path else ""
    check("MEMORY_TEAM_SCRIPT = \"memory-structure.py\"" in autopilot,
          "автопилот: пересобирает MEMORY_TEAM.md")

    # Клиенты
    for path in (
        WORK.parent / "clients" / "phone" / "Aiwm" / "tools" / "sync_memory.py",
        WORK.parent / "clients" / "mint" / "AIWL" / "tools" / "sync_memory.py",
    ):
        text = read(path)
        check("GUIDE_FILE = " in text and "_memory_structure.md" in text,
              f"{path.parent.parent.name}: свой файл работы с памятью")
        check("def write_memory_structure()" in text, f"{path.parent.parent.name}: write_memory_structure")
        check("\"--include\", \"*_memory_structure.md\"" in text,
              f"{path.parent.parent.name}: забирает чужие *_memory_structure.md")
        check("write_memory_structure()\n" in text, f"{path.parent.parent.name}: вызывается в sync_once")
        check("def memory_learning_enabled()" in text and "memoryLearning" in text,
              f"{path.parent.parent.name}: настройка memoryLearning в синхронизации")

    phone_server = read(WORK.parent / "clients" / "phone" / "Aiwm" / "server.py")
    mint_tool = read(WORK.parent / "clients" / "mint" / "AIWL" / "tools" / "enable_memory.py")
    check("~/AI Memory/MEMORY_TEAM.md" in phone_server, "телефон: MEMORY_TEAM.md в instructions")
    check("~/AI Memory/MEMORY_TEAM.md" in mint_tool, "Mint: MEMORY_TEAM.md в instructions")

    print()
    if FAILED:
        print(f"ПРОВАЛЕНО: {len(FAILED)}")
        return 1
    print("ALL MEMORY STRUCTURE TESTS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
