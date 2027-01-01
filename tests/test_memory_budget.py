#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Проверка бюджета контекста общей памяти (лимиты, приоритеты, запросы с конца).

Изолированный тест: временная папка данных и временная AI Memory.

Запуск: runtime\\python\\python.exe tests\\test_memory_budget.py
"""
from __future__ import annotations

import importlib.util
import os
import pathlib
import shutil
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


def load_server(tmp: pathlib.Path):
    os.environ["AIW_DATA_DIR"] = str(tmp / "data")
    os.environ.setdefault("PYTHONDONTWRITEBYTECODE", "1")
    spec = importlib.util.spec_from_file_location("aiw_server_budget", WORK / "server.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


INDEX_TMPL = """# Каталог блоков памяти

| Блок | О чём | Когда читать (ключи) | Знаков | Обновлён |
|---|---|---|---:|---|
| `ui` | интерфейс | виджет, кнопка, прокрутка | {size} | 01.01.2027 |
| `github` | PR и ревью | гитхаб, github, ревью, замечания | 100 | 01.01.2027 |
"""


def make_memory(root: pathlib.Path, big: bool) -> pathlib.Path:
    memory = root / "AI Memory"
    blocks = memory / "blocks"
    blocks.mkdir(parents=True, exist_ok=True)

    core = "# Ядро памяти\n\n" + ("Ядро. " * (1450 if big else 10))
    (memory / "MEMORY.md").write_text(core, encoding="utf-8")

    index = INDEX_TMPL.format(size=100)
    if big:
        index += "\n" + ("Каталог. " * 750)
    (memory / "INDEX.md").write_text(index, encoding="utf-8")

    ui = "# ui — интерфейс\n\nкогда: виджет, кнопка, прокрутка\nобновлён: 01.01.2027\n\n"
    ui += ("Тело блока ui. " * (420 if big else 5))
    (blocks / "ui.md").write_text(ui, encoding="utf-8")
    (blocks / "github.md").write_text(
        "# github — PR и ревью\n\nкогда: гитхаб, github, ревью, замечания\nобновлён: 01.01.2027\n\n"
        "ТЕЛО БЛОКА github\n",
        encoding="utf-8",
    )

    journal = "# Журнал\n\n" + "\n".join(f"- запись журнала {n}" for n in range(1, 120))
    journal += "\n- ПОСЛЕДНЯЯ ЗАПИСЬ ЖУРНАЛА\n"
    (memory / "JOURNAL.md").write_text(journal, encoding="utf-8")

    latest = "# Последние обмены\n\n" + "\n".join(f"обмен {n}" for n in range(1, 80))
    latest += "\nПОСЛЕДНИЙ ОБМЕН\n"
    (memory / "DSH-LATEST.md").write_text(latest, encoding="utf-8")

    requests = "# Запросы\n\nПЕРВЫЙ ЗАПРОС-МАРКЕР\n\n"
    requests += "\n".join(f"## {n}. запрос номер {n}" for n in range(2, 120))
    requests += "\n\n## 999. САМЫЙ НОВЫЙ ЗАПРОС-МАРКЕР\n"
    (memory / "DSH-REQUESTS.md").write_text(requests, encoding="utf-8")

    (memory / "PHONE-LATEST.md").write_text("# Телефон\n\n" + ("телефон. " * 300) + "\n", encoding="utf-8")
    (memory / "MINT-LATEST.md").write_text("# Mint\n\n" + ("минт. " * 300) + "\n", encoding="utf-8")
    return memory


def main() -> int:
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="aiw-budget-"))
    try:
        server = load_server(tmp)

        # --- лимит чтения файла не превышается ни спереди, ни с конца ---
        mem_small = make_memory(tmp / "small", big=False)
        got = server._read_shared_memory_file(mem_small, "DSH-REQUESTS.md", 1800, from_end=True)
        check(len(got) <= 1800, f"чтение с конца укладывается в лимит ({len(got)})")
        check("САМЫЙ НОВЫЙ ЗАПРОС-МАРКЕР" in got, "при чтении с конца виден самый новый запрос")
        check("ПЕРВЫЙ ЗАПРОС-МАРКЕР" not in got, "старый запрос отрезан (читаем с конца)")

        got_head = server._read_shared_memory_file(mem_small, "JOURNAL.md", 500)
        check(len(got_head) <= 500, f"чтение с начала укладывается в лимит ({len(got_head)})")

        # --- маленькая память: всё влезает, пометки об обрезке нет ---
        ctx_small = server.shared_memory_context({"agentWorkspace": str(tmp / "small")}, "виджет кнопка")
        check("=== ОБЩАЯ ПАМЯТЬ" in ctx_small, "ядро в контексте")
        check("КАТАЛОГ БЛОКОВ ПАМЯТИ" in ctx_small, "каталог в контексте")
        check("БЛОК ПАМЯТИ ui" in ctx_small, "подобран нужный блок ui")
        check("ПОСЛЕДНИЙ ОБМЕН" in ctx_small, "последние обмены DSH подмешаны")
        check("ПОСЛЕДНЯЯ ЗАПИСЬ ЖУРНАЛА" in ctx_small, "хвост журнала подмешан")
        check("САМЫЙ НОВЫЙ ЗАПРОС-МАРКЕР" in ctx_small, "новые запросы DSH видны")
        check("не показано из-за лимита" not in ctx_small, "при маленькой памяти ничего не выброшено")
        check(
            len(ctx_small) <= server.SHARED_MEMORY_TOTAL_MAX_CHARS + 400,
            f"контекст в бюджете ({len(ctx_small)} ≤ {server.SHARED_MEMORY_TOTAL_MAX_CHARS})",
        )

        # --- большая память: бюджет соблюдён, часть «хвостов» отброшена с пометкой ---
        big_root = tmp / "big"
        make_memory(big_root, big=True)
        ctx_big = server.shared_memory_context({"agentWorkspace": str(big_root)}, "виджет кнопка")
        check("БЛОК ПАМЯТИ ui" in ctx_big, "обязательный блок остался в контексте")
        check("КАТАЛОГ БЛОКОВ ПАМЯТИ" in ctx_big, "каталог остался в контексте")
        check("не показано из-за лимита" in ctx_big, "лишнее отброшено с пометкой")
        check("PHONE-LATEST.md" in ctx_big.split("не показано из-за лимита")[-1]
              or "MINT-LATEST.md" in ctx_big.split("не показано из-за лимита")[-1]
              or "DSH-REQUESTS.md" in ctx_big.split("не показано из-за лимита")[-1],
              "пометка перечисляет отброшенные файлы")
        check(
            len(ctx_big) <= server.SHARED_MEMORY_TOTAL_MAX_CHARS + 400,
            f"большой контекст в бюджете ({len(ctx_big)} ≤ {server.SHARED_MEMORY_TOTAL_MAX_CHARS} + запас)",
        )
        check(len(ctx_big) <= server.SHARED_MEMORY_TOTAL_MAX_CHARS + 250,
              f"запас на пометку учтён ({len(ctx_big)})")
        check(len(ctx_big) < 60000, f"вместо прежних ~52 000 знаков теперь {len(ctx_big)}")

        # --- константы бюджета ---
        check(server.SHARED_MEMORY_TOTAL_MAX_CHARS <= 30000, "общий бюджет не больше 30 000 знаков")
        check(server.SHARED_MEMORY_MAX_CHARS <= 8000, "лимит ядра не больше 8 000")
        check(server.SHARED_MEMORY_JOURNAL_MAX_CHARS <= 4000, "хвост журнала не больше 4 000")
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
