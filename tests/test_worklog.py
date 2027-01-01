#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Проверка WORKLOG (AI Memory/tools/worklog.py): сборка выжимки, добавление, лимит.

Изолированный тест: временная папка AI Memory, реальные файлы не затрагиваются.

Запуск: runtime\\python\\python.exe tests\\test_worklog.py
"""
from __future__ import annotations

import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

WORK = pathlib.Path(__file__).resolve().parent.parent
FAILED: list[str] = []
MAX_MD = 6500


def check(cond: bool, msg: str) -> None:
    if cond:
        print("  OK  " + msg)
    else:
        print("  FAIL " + msg)
        FAILED.append(msg)


def find_script() -> pathlib.Path | None:
    candidates = []
    override = os.environ.get("AIW_WORKLOG")
    if override:
        candidates.append(pathlib.Path(override))
    candidates.append(WORK.parent / "AI Memory" / "tools" / "worklog.py")
    for item in candidates:
        if item.is_file():
            return item
    return None


def run(script: pathlib.Path, memory: pathlib.Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(script), *args, "--memory-dir", str(memory)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=60,
    )


def make_entry(title: str, ts: str, lessons=None, did=None) -> dict:
    return {
        "ts": ts,
        "agent": "AIW",
        "title": title,
        "ask": "вопрос " + title,
        "did": did or ["шаг 1", "шаг 2"],
        "files": ["web/app.js"],
        "checked": "тест",
        "result": "ок",
        "lessons": lessons or [],
    }


def main() -> int:
    script = find_script()
    if script is None:
        print("  ПРОПУСК: worklog.py не найден рядом с репозиторием")
        return 0

    tmp = pathlib.Path(tempfile.mkdtemp(prefix="aiw-worklog-"))
    try:
        memory = tmp / "AI Memory"
        memory.mkdir(parents=True)
        log = memory / "WORKLOG.jsonl"

        entries = [
            make_entry("Первая задача", "2027-01-01T10:00:00+05:00",
                       lessons=["Урок один", "Урок два"]),
            make_entry("Вторая задача", "2027-01-01T11:00:00+05:00",
                       lessons=["Урок три", "Урок один"]),
        ]
        log.write_text("\n".join(json.dumps(e, ensure_ascii=False) for e in entries) + "\n",
                       encoding="utf-8")

        done = run(script, memory, "build")
        check(done.returncode == 0, "build завершился без ошибки")
        md_path = memory / "WORKLOG.md"
        check(md_path.is_file(), "создан WORKLOG.md")
        md = md_path.read_text(encoding="utf-8")
        check(len(md) <= MAX_MD, f"WORKLOG.md в лимите ({len(md)} ≤ {MAX_MD})")
        check("## Как читать" in md, "есть раздел «Как читать» — инструкция для телефона и Mint")
        check("## Последние записи" in md and "## Уроки (сводка)" in md, "есть записи и сводка уроков")
        check("Вторая задача" in md and "Первая задача" in md, "обе записи попали в выжимку")
        check(md.index("Вторая задача") < md.index("Первая задача"), "свежие записи сверху")
        check("## Уроки (сводка)" in md, "сводка уроков присутствует")
        summary = md.split("## Уроки (сводка)", 1)[1] if "## Уроки (сводка)" in md else ""
        check(summary.count("Урок один") == 1, "одинаковые уроки не дублируются в сводке")
        check(summary.count("Урок три") == 1, "урок из другой записи в сводке один раз")
        check("Урок три" in md, "уроки из всех записей собраны")
        check("lessons" in md and "WORKLOG.jsonl" in md, "объяснено, где подробности (JSONL)")

        extra = tmp / "entry.json"
        extra.write_text(json.dumps(
            make_entry("Третья задача", "2027-01-01T12:00:00+05:00",
                       lessons=["Урок четыре"]), ensure_ascii=False), encoding="utf-8")
        done = run(script, memory, "add", str(extra))
        check(done.returncode == 0, "add завершился без ошибки")
        lines = [ln for ln in log.read_text(encoding="utf-8").splitlines() if ln.strip()]
        check(len(lines) == 3, "add дописал запись в WORKLOG.jsonl")
        md = md_path.read_text(encoding="utf-8")
        check("Третья задача" in md, "add сразу пересобрал WORKLOG.md")

        done = run(script, memory, "check")
        check(done.returncode == 0, "check: корректный файл — код 0")

        # битая строка: build не падает, но сообщает об ошибке
        with open(log, "a", encoding="utf-8") as handle:
            handle.write("{битый json\n")
        done = run(script, memory, "build")
        check(done.returncode == 1, "build вернул код 1 на битой строке")
        check(md_path.is_file() and "Третья задача" in md_path.read_text(encoding="utf-8"),
              "build всё равно собрал WORKLOG.md из корректных записей")
        done = run(script, memory, "check")
        check(done.returncode == 1, "check вернул код 1 на битой строке")

        # лимит: много записей и длинных уроков — файл остаётся в пределах MAX_MD
        with open(log, "a", encoding="utf-8") as handle:
            for n in range(40):
                item = make_entry(
                    f"Длинная задача номер {n}",
                    f"2027-01-01T12:{n:02d}:00+05:00",
                    lessons=[("Очень длинный урок " + str(n) + " ") * 8],
                    did=[("шаг " + str(n) + " ") * 10, ("ещё шаг " + str(n) + " ") * 10],
                )
                handle.write(json.dumps(item, ensure_ascii=False) + "\n")
        done = run(script, memory, "build")
        md = md_path.read_text(encoding="utf-8")
        check(done.returncode == 1, "build предупредил о битой строке (код 1)")
        check(len(md) <= MAX_MD, f"при переполнении WORKLOG.md остаётся ≤ {MAX_MD} ({len(md)})")
        check("## Уроки (сводка)" in md, "уроки не потеряны при переполнении")
        check(md.endswith("\n"), "файл заканчивается переводом строки")
        check("… ещё" in md or len(md) <= MAX_MD, "при обрезке есть пометка об остатке или влезло всё")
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
