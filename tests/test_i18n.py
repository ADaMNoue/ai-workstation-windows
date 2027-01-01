# -*- coding: utf-8 -*-
"""Проверка переводов: словарь AIW, телефон и Mint.

Ловит: неполный словарь (строка интерфейса без перевода), строки не из
5 языков, пустые переводы, дубли ключей, рассинхрон словарей клиентов.
"""

import html as htmllib
import io
import json
import pathlib
import re
import sys

WORK = pathlib.Path(__file__).resolve().parent.parent
BASE = WORK.parent
CLIENTS = BASE / "clients"

FAILED = []


def check(cond, msg):
    if cond:
        print("  OK  " + msg)
    else:
        print("  FAIL " + msg)
        FAILED.append(msg)


def cyr(t):
    return bool(re.search(r"[А-Яа-яЁё]", t))


def norm(t):
    return re.sub(r"\s+", " ", t).strip()


def json_span(text, start):
    i, depth, instr, esc = start, 0, False, False
    while i < len(text):
        c = text[i]
        if instr:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                instr = False
        else:
            if c == '"':
                instr = True
            elif c in "[{":
                depth += 1
            elif c in "]}":
                depth -= 1
                if depth == 0:
                    return i + 1, json.loads(text[start:i + 1])
        i += 1
    raise ValueError("не найден конец JSON")


def test_aiw():
    print("== AIW i18n")
    web = WORK / "web"
    i18n = (web / "i18n.js").read_text(encoding="utf-8-sig")
    html = (web / "index.html").read_text(encoding="utf-8-sig")

    langs = re.search(r"const LANGS\s*=\s*\[([^\]]+)\]", i18n)
    check(bool(langs), "список языков объявлен")
    codes = re.findall(r"'([a-z]{2})'", langs.group(1)) if langs else []
    check(codes[:1] == ["ru"] and len(codes) == 6, f"6 языков интерфейса ({','.join(codes)})")

    i = i18n.find("const T = {")
    j = i18n.find("\n  };\n  let lang")
    body = i18n[i + len("const T = {"):j].strip().rstrip(",")
    data = json.loads("{" + body + "}")
    check(len(data) > 300, f"словарь разобран: {len(data)} строк")

    dup = [k for k, v in __import__("collections").Counter(
        re.findall(r'^\s{4}"((?:[^"\\]|\\.)*)"\s*:\s*\[', i18n, re.M)).items() if v > 1]
    check(not dup, f"дублей ключей нет ({len(dup)})")

    bad = [k for k, v in data.items() if len(v) != 5 or any(not str(x).strip() for x in v)]
    check(not bad, f"у каждой строки 5 непустых переводов ({len(bad)} нарушений)")

    texts = set()
    for m in re.finditer(r">([^<>]+)<", html):
        t = norm(htmllib.unescape(m.group(1)))
        if cyr(t):
            texts.add(t)
    for m in re.finditer(r'(?:placeholder|title|aria-label|alt)="([^"]+)"', html):
        t = norm(htmllib.unescape(m.group(1)))
        if cyr(t):
            texts.add(t)
    missing = [t for t in texts if t not in data]
    check(not missing, f"все русские строки интерфейса переведены ({len(texts)} строк, без перевода {len(missing)})")
    for t in missing[:10]:
        print("        нет ключа:", t)

    same = [k for k, v in data.items() if any(x.strip() == k.strip() for x in v)]
    check(not same, f"переводы отличаются от русского текста ({len(same)})")


def test_phone():
    print("== телефон (AIWM)")
    p = CLIENTS / "phone" / "Aiwm" / "app.js"
    if not p.exists():
        print("  пропуск: клиент не найден")
        return
    s = p.read_text(encoding="utf-8-sig")
    i = s.find("const I18N_PAIRS = ")
    start = s.find("[", i)
    _, pairs = json_span(s, start)
    li = s.find("I18N_LANGS = ")
    _, langs = json_span(s, s.find("{", li))
    check(len(pairs) >= 470, f"пар в словаре: {len(pairs)}")
    sizes = {k: len(v) for k, v in langs.items()}
    check(set(sizes) == {"de", "ja", "zh", "fr"}, f"набор языков: {sorted(sizes)}")
    check(len(set(sizes.values())) == 1 and list(sizes.values())[0] == len(pairs),
          f"длины совпадают с числом пар ({sizes})")
    empty = sum(1 for arr in langs.values() for x in arr if not str(x).strip())
    check(empty == 0, f"пустых переводов нет ({empty})")
    keys = set(p[0] for p in pairs)
    for need in ("Режим совместного обучения структуре работы",
                 "Режим совместного обучения работе с памятью",
                 "Совместное обучение работе с памятью",
                 "Сбросить цвет фона"):
        check(need in keys, "есть перевод: " + need)


def test_mint():
    print("== Mint (AIWL)")
    d = CLIENTS / "mint" / "AIWL"
    i18n_p = d / "i18n.js"
    if not i18n_p.exists():
        print("  пропуск: i18n.js Mint не найден")
        return
    s = i18n_p.read_text(encoding="utf-8-sig")
    _, pairs = json_span(s, s.find("[", s.find("const PAIRS = ")))
    _, langs = json_span(s, s.find("{", s.find("const X = ")))
    check(len(pairs) >= 490, f"пар в словаре Mint: {len(pairs)}")
    sizes = {k: len(v) for k, v in langs.items()}
    check(list(sizes.values()) == [len(pairs)] * 4, f"длины языков совпадают ({sizes})")
    empty = sum(1 for arr in langs.values() for x in arr if not str(x).strip())
    check(empty == 0, f"пустых переводов нет ({empty})")
    html = (d / "index.html").read_text(encoding="utf-8-sig")
    check("/i18n.js" in html, "index.html подключает i18n.js")
    check(html.find("/i18n.js") < html.find("/app.js"), "i18n.js подключён до app.js")
    app = (d / "app.js").read_text(encoding="utf-8-sig")
    check("setLang" in app and "AIWL_I18N" in app, "в настройках Mint есть переключатель языка")
    check("window.AIWL_I18N" in s and "function setLanguage" in s, "модуль i18n Mint экспортирует setLanguage")


def main():
    try:
        test_aiw()
        test_phone()
        test_mint()
    except Exception as exc:  # noqa: BLE001
        print("  FAIL исключение: %r" % (exc,))
        FAILED.append(str(exc))
    print()
    if FAILED:
        print("ОШИБКИ (%d):" % len(FAILED))
        for f in FAILED:
            print("  -", f)
        return 1
    print("ALL I18N TESTS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
