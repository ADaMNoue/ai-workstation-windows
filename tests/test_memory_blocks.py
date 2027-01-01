#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Проверка подбора блоков памяти по запросу (ядро + каталог + blocks).

Изолированный тест: временная папка данных и временная рабочая папка,
реальные данные пользователя не затрагиваются.

Запуск: runtime\\python\\python.exe tests\\test_memory_blocks.py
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


INDEX_MD = """# Каталог блоков памяти

| Блок | О чём | Когда читать (ключи) | Знаков | Обновлён |
|---|---|---|---:|---|
| `aiw-ui` | интерфейс AI WorkStation | виджет, кнопка, тема оформления, прокрутка, шапка | 100 | 01.01.2027 |
| `aiw-build` | сборка и обновление | сборка, установка, обновление, перезапуск, тест | 100 | 01.01.2027 |
| `github` | PR и ревью | гитхаб, github, pr, ревью, замечания, merged | 100 | 01.01.2027 |
| `device-phone` | телефон AIWM | телефон, aiwm, rclone, opencode | 100 | 01.01.2027 |
| `balance` | баланс и финансы | баланс, расход, приход, неделя | 100 | 01.01.2027 |
"""

BLOCK_TMPL = "# {id} — {title}\n\nкогда: см. каталог\nобновлён: 01.01.2027\n\nТЕЛО БЛОКА {id}\n"


def build_memory(root: pathlib.Path) -> pathlib.Path:
    memory = root / "AI Memory"
    blocks = memory / "blocks"
    blocks.mkdir(parents=True, exist_ok=True)
    (memory / "INDEX.md").write_text(INDEX_MD, encoding="utf-8")
    (memory / "MEMORY.md").write_text("# Ядро\n\nКороткое ядро памяти.\n", encoding="utf-8")
    for block_id, title in (
        ("aiw-ui", "интерфейс"),
        ("aiw-build", "сборка"),
        ("github", "PR"),
        ("device-phone", "телефон"),
        ("balance", "баланс"),
    ):
        (blocks / f"{block_id}.md").write_text(
            BLOCK_TMPL.format(id=block_id, title=title), encoding="utf-8"
        )
    return memory


def load_server(tmp: pathlib.Path):
    os.environ["AIW_DATA_DIR"] = str(tmp / "data")
    os.environ.setdefault("PYTHONDONTWRITEBYTECODE", "1")
    spec = importlib.util.spec_from_file_location("aiw_server_test", WORK / "server.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main() -> int:
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="aiw-memtest-"))
    try:
        memory = build_memory(tmp)
        server = load_server(tmp)

        catalog = server._memory_block_catalog(memory)
        check(len(catalog) == 5, f"каталог прочитан: блоков {len(catalog)}")
        check(catalog[0]["id"] == "aiw-ui", "первый блок каталога — aiw-ui")
        check("виджет" in catalog[0]["keys"], "ключи блока разобраны")

        got = server._memory_match_blocks(memory, "проверь замечания на гитхабе")
        ids = [b[0] for b in got]
        check(ids[:1] == ["github"], f"«замечания на гитхабе» → github (получено {ids})")

        got = server._memory_match_blocks(memory, "почему прокручивает чат при открытии окна")
        ids = [b[0] for b in got]
        check("aiw-ui" in ids, f"«прокручивает чат» → aiw-ui (получено {ids})")

        got = server._memory_match_blocks(memory, "нужно обновление, перезапусти приложение")
        ids = [b[0] for b in got]
        check("aiw-build" in ids, f"«обновление/перезапуск» → aiw-build (получено {ids})")

        got = server._memory_match_blocks(memory, "что там с телефоном и rclone")
        ids = [b[0] for b in got]
        check("device-phone" in ids, f"«телефон/rclone» → device-phone (получено {ids})")

        got = server._memory_match_blocks(memory, "привет, как дела")
        check(got == [], f"нейтральный запрос не тянет блоки (получено {[b[0] for b in got]})")

        got = server._memory_match_blocks(memory, "виджет баланс кнопка тема сборка гитхаб телефон")
        check(len(got) <= 3, f"не больше 3 блоков за раз (получено {len(got)})")

        # Сборка контекста: ядро + каталог + подобранный блок
        ctx = server.shared_memory_context({"agentWorkspace": str(tmp)}, "проверь замечания на гитхабе")
        check("Короткое ядро памяти" in ctx, "ядро в контексте")
        check("КАТАЛОГ БЛОКОВ ПАМЯТИ" in ctx, "каталог всегда в контексте")
        check("БЛОК ПАМЯТИ github" in ctx, "нужный блок подгружен")
        check("БЛОК ПАМЯТИ balance" not in ctx, "ненужный блок не подгружен")
        check("ТЕЛО БЛОКА github" in ctx, "содержимое блока попало в контекст")

        ctx2 = server.shared_memory_context({"agentWorkspace": str(tmp)}, "привет")
        check("БЛОК ПАМЯТИ" not in ctx2, "на «привет» блоки не подгружаются")
        check("КАТАЛОГ БЛОКОВ ПАМЯТИ" in ctx2, "каталог есть и на «привет»")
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
