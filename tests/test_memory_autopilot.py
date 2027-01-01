#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Проверка автопилота блоков памяти (tools/memory-autopilot.py).

Изолированный тест: временная папка AI Memory, реальные данные не затрагиваются.

Запуск: runtime\\python\\python.exe tests\\test_memory_autopilot.py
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


def find_autopilot() -> pathlib.Path | None:
    candidates = []
    override = os.environ.get("AIW_MEMORY_AUTOPILOT")
    if override:
        candidates.append(pathlib.Path(override))
    candidates.append(WORK.parent / "AI Memory" / "tools" / "memory-autopilot.py")
    for item in candidates:
        if item.is_file():
            return item
    return None


def make_memory(root: pathlib.Path) -> pathlib.Path:
    memory = root / "AI Memory"
    blocks = memory / "blocks"
    (memory / "tools").mkdir(parents=True, exist_ok=True)
    blocks.mkdir(parents=True, exist_ok=True)
    (memory / "MEMORY.md").write_text("# Ядро\n\nКороткое ядро памяти.\n", encoding="utf-8")
    (blocks / "small.md").write_text(
        "# small — малый блок\n\nкогда: малый, блок\nобновлён: 01.01.2027\n\nТекст.\n",
        encoding="utf-8",
    )
    sections = []
    for n in range(1, 9):
        sections.append(f"## Раздел номер {n}\n\n" + ("Текст раздела. " * 60))
    big = (
        "# big — большой блок\n\n"
        "когда: большой, блок, проверка\n"
        "обновлён: 01.01.2027\n\n"
        + "\n\n".join(sections)
        + "\n"
    )
    (blocks / "big.md").write_text(big, encoding="utf-8")
    return memory


def run(script: pathlib.Path, memory: pathlib.Path, *extra: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(script), "--memory-dir", str(memory), *extra],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=60,
    )


def main() -> int:
    script = find_autopilot()
    if script is None:
        print("  ПРОПУСК: memory-autopilot.py не найден рядом с репозиторием")
        return 0

    tmp = pathlib.Path(tempfile.mkdtemp(prefix="aiw-autopilot-"))
    try:
        memory = make_memory(tmp)
        blocks = memory / "blocks"
        (memory / "tools" / "build-memory-index.py").write_text(
            (script.parent / "build-memory-index.py").read_text(encoding="utf-8-sig"),
            encoding="utf-8",
        )

        # 1. dry-run: показал, но ничего не создал
        done = run(script, memory, "--dry-run")
        check(done.returncode == 0, "dry-run завершился без ошибки")
        check("big-2" in done.stdout, "dry-run сообщил, что блок будет разбит")
        check(not (blocks / "big-2.md").exists(), "dry-run не создал файл части")
        check("## Части блока" not in (blocks / "big.md").read_text(encoding="utf-8-sig"),
              "dry-run не изменил родителя")

        # 2. настоящий запуск
        done = run(script, memory)
        check(done.returncode == 0, "автопилот завершился без ошибки")
        check((blocks / "big-2.md").is_file(), "создана часть big-2.md")
        check(not (blocks / "small.md.bak").exists(), "малый блок не тронут")
        check((blocks / "big.md").stat().st_size > 0, "родитель на месте")

        parent = (blocks / "big.md").read_text(encoding="utf-8-sig")
        part = (blocks / "big-2.md").read_text(encoding="utf-8-sig")
        check("## Части блока" in parent, "в родителе есть указатель частей")
        check("`big-2`" in parent, "указатель ссылается на big-2")
        check(part.startswith("# big-2 — большой блок (часть 2)"), "заголовок части с id и номером")
        check("когда: большой, блок, проверка" in part, "часть наследует ключи «когда»")
        check("обновлён: 01.01.2027" in part, "часть наследует строку «обновлён»")
        check(len(parent) <= 6000, f"родитель остался ≤ 6000 знаков ({len(parent)})")
        check(len(part) <= 6000, f"часть ≤ 6000 знаков ({len(part)})")

        index = (memory / "INDEX.md").read_text(encoding="utf-8-sig")
        check("`big-2`" in index, "каталог INDEX.md показывает часть big-2")
        check("`big`" in index, "каталог INDEX.md показывает родителя")
        check("`small`" in index, "каталог INDEX.md показывает малый блок")

        stats = memory / "tools" / "memory-stats.json"
        check(stats.is_file(), "статистика записана в tools/memory-stats.json")

        # 3. повторный запуск ничего не ломает
        done = run(script, memory)
        check("разбивать нечего" in done.stdout, "повторный запуск: разбивать нечего")
        check(not (blocks / "big-3.md").exists(), "повторный запуск не создал лишних частей")

        # 4. блок без разделов «##» режется по абзацам
        no_sections = (
            "# nosect — блок без разделов\n\n"
            "когда: без разделов\n"
            "обновлён: 01.01.2027\n\n"
            + "\n\n".join(("Абзац текста. " * 30) for _ in range(18))
            + "\n"
        )
        (blocks / "nosect.md").write_text(no_sections, encoding="utf-8")
        done = run(script, memory)
        check((blocks / "nosect-2.md").is_file(), "блок без «##» тоже разбит (по абзацам)")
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
