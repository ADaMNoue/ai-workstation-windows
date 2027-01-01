"""Смок-проверка AI WorkStation на копии проекта.

Поднимает server.py в изолированной папке данных и обходит основные
GET-эндпоинты + статику. Рабочие данные пользователя не затрагиваются.
"""

import json
import os
import pathlib
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request

WORK = pathlib.Path(__file__).resolve().parent.parent
ROOT = WORK / ".aiw-smoke-test"
DATA = ROOT / "data"
WORKSPACE = ROOT / "workspace"
SERVER = WORK / "server.py"
PY = sys.executable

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


def get(port, path, timeout=10):
    req = urllib.request.Request(f"http://127.0.0.1:{port}{path}")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read()
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read()
    except Exception as exc:  # noqa: BLE001
        return 0, str(exc).encode("utf-8", "replace")


def main():
    if ROOT.exists():
        shutil.rmtree(ROOT, ignore_errors=True)
    DATA.mkdir(parents=True)
    WORKSPACE.mkdir(parents=True)

    port = free_port()
    env = os.environ.copy()
    env.update({
        "AIW_DATA_DIR": str(DATA),
        "AIW_PORT": str(port),
        "AIW_MERGE_AUTO": "0",
        "AIW_MERGE_BIND": "127.0.0.1",
        "PYTHONDONTWRITEBYTECODE": "1",
        "PYTHONIOENCODING": "utf-8",
    })

    log_path = ROOT / "server.log"
    log = open(log_path, "w", encoding="utf-8")
    proc = subprocess.Popen(
        [PY, str(SERVER), "--no-browser"],
        cwd=str(WORK),
        env=env,
        stdout=log,
        stderr=subprocess.STDOUT,
    )
    try:
        deadline = time.time() + 40
        started = False
        while time.time() < deadline:
            if proc.poll() is not None:
                break
            status, body = get(port, "/api/health", timeout=1)
            if status == 200:
                started = True
                break
            time.sleep(0.25)

        if not started:
            print("сервер не поднялся, лог:")
            print(log_path.read_text(encoding="utf-8", errors="replace")[-3000:])
            return 1

        status, body = get(port, "/api/health")
        health = json.loads(body.decode("utf-8"))
        check(status == 200 and health.get("ok") is True, "health: ok=true")
        print("       версия:", health.get("version"))

        # --- статика ---
        status, body = get(port, "/")
        html = body.decode("utf-8", "replace")
        check(status == 200 and "app.js" in html and "style.css" in html, "index.html отдаётся")
        status, body = get(port, "/style.css")
        css = body.decode("utf-8", "replace").replace("\r\n", "\n")
        check(".half-scroll" in css and "scroll-behavior: auto" in css,
              "CSS: прокрутка чата мгновенная (scroll-behavior: auto)")
        check("scroll-behavior: smooth" not in css, "CSS: нет плавной прокрутки у .half-scroll")
        check("padding: 14px 1cm 12px" in css, "CSS: отступ текста ответов 1 см от края")
        check(".assistant-half .messages.dsh-column { max-width: none; margin: 0; }" in css,
              "CSS: лента ответов на всю ширину")
        check(".msg.assistant + .msg.assistant::before" not in css,
              "CSS: прежний разделитель ::before убран")
        check(".assistant-half .msg-sep" in css and "column-gap: 3mm" in css
              and "margin: 24px calc(3mm - 1cm) 18px" in css,
              "CSS: разделитель — значок и две линии в 3 мм от краёв")
        check(".assistant-half .msg-sep-logo" in css, "CSS: у разделителя значок приложения")
        check("width: 28px; height: 28px" in css,
              "CSS: значок разделителя крупнее в два раза (28px)")
        check(".assistant-half .msg-sep-time" in css and "grid-area: time" in css,
              "CSS: под линией время завершения задачи")
        check("font-size: 15px" in css, "CSS: время под линией крупнее (15px)")
        check(".user-half .msg.user { padding-left: var(--composer-gutter); padding-right: var(--composer-gutter); }" in css,
              "CSS: сообщения пользователя — в границах поля ввода")
        check(".user-half .msg.user .msg-content.user-text { text-align: left; }" in css,
              "CSS: текст сообщений пользователя выровнен по левому краю")
        check(".user-half .half-list { padding-bottom: 58px; }" not in css,
              "CSS: место под кнопки в углах окна чата убрано")
        check(".composer-row" in css and "gap: var(--composer-side-gap)" in css,
              "CSS: строка композера (поле ввода по центру)")
        check(".user-pane-actions" not in css,
              "CSS: блок кнопок в окне «Ваши вопросы» удалён")
        check(".sidebar-agent .agent-toggle {" in css
              and "width: 100%; height: auto; display: flex; align-items: center; justify-content: flex-start;" in css,
              "CSS: кнопка «Агент» — в левой панели, над линией-разделителем")
        check(".sidebar-agent { display: flex; }" in css,
              "CSS: блок кнопки «Агент» над линией-разделителем")
        check(".sidebar-footer .agent-toggle" not in css,
              "CSS: правил старого места кнопки «Агент» не осталось")
        check(".sidebar-agent .agent-toggle.active {" in css,
              "CSS: активный агентный режим подсвечивается в левой панели")
        check(".sidebar-agent .agent-toggle.active {\n  color: var(--accent);\n  background: color-mix(in srgb, var(--accent) 10%, var(--panel-2));\n  border-color: color-mix(in srgb, var(--accent) 28%, var(--border));" in css,
              "CSS: активный агентный режим — прежний вид кнопки, без сплошной заливки")
        check("linear-gradient(135deg, #2fd06a, #16a34a);\n  border-color: #16a34a;" not in css,
              "CSS: зелёной заливки у кнопки «Агент» больше нет")
        check(".sidebar-agent .agent-toggle-indicator {" in css and "margin-left: auto; flex: none;" in css,
              "CSS: индикатор включения — в самой кнопке, справа")
        check(".sidebar-agent .agent-toggle.active .agent-toggle-indicator {\n  background: #2fd06a;" in css,
              "CSS: индикатор зелёный, когда режим включён")
        check('<span class="agent-toggle-indicator" aria-hidden="true"></span>' in html,
              "HTML: в кнопке «Агент» есть элемент индикатора")
        check(html.index('РЕЖИМ Агента</span>') < html.index('agent-toggle-indicator'),
              "HTML: индикатор — справа от подписи внутри кнопки")
        check(".composer .stop-btn {\n  align-self: flex-start;" in css
              and "font-size: 13px; font-weight: 700" in css,
              "CSS: кнопка «СТОП» — внутри рамки поля ввода, по правому верхнему краю, с надписью")
        check("align-self: stretch" not in css,
              "CSS: кнопки больше не растягиваются по высоте поля ввода")
        check("--composer-w: 760px;" in css and "--agent-btn-w" not in css,
              "CSS: поле ввода шире — 760px, кнопки из строки композера убраны")
        check(css.count("max-width: var(--composer-w)") >= 4,
              "CSS: сужение поля тянет за собой все блоки (одна переменная)")
        check("--composer-side-gap: 1cm;" in css,
              "CSS: зазор композера — 1 см")
        check("--composer-gutter: max(34px, calc((100% - var(--composer-w)) / 2));" in css
              and css.count("max-width: var(--composer-w)") >= 4,
              "CSS: ширина композера задана одной переменной")
        check(".agent-toggle-label" in css and "font-size: 12px" in css and "white-space: nowrap" in css,
              "CSS: подпись кнопки в одну строку, шрифт 12px")
        check('<span class="agent-toggle-label">РЕЖИМ Агента</span>' in html,
              "HTML: на кнопке надпись «РЕЖИМ Агента» в одну строку")
        check(".composer .send-btn { align-self: flex-start; }" in css,
              "CSS: кнопка отправки — внутри поля, по правому верхнему краю")
        check("font-size: calc(var(--chat-font) + 1px)" in css,
              "CSS: шрифт в поле ввода увеличен (как в чатах)")
        check("padding: 5px 6px 5px 7px;" in css,
              "CSS: рамка поля ввода тоньше (паддинг 5px)")
        check("width: 34px; height: 34px; flex: none; border-radius: 10px;" in css,
              "CSS: кнопки в поле ввода 34px — пропорционально тоньше")
        check("padding: 5px 4px 5px 2px; line-height: 1.5; font-size: calc(var(--chat-font) + 1px);" in css,
              "CSS: поле ввода тоньше — паддинг 5px и интерлиньяж 1.5")
        check("  width: auto; height: 34px; padding: 0 12px; gap: 6px;" in css,
              "CSS: кнопка «СТОП» — тоже 34px")
        check("linear-gradient(135deg, #2fd06a, #16a34a)" in css,
              "CSS: кнопка отправки зелёная, когда активна")
        check('class="composer-row" id="composerRow"' in html,
              "HTML: композер в строке")
        check('id="userPaneActions"' not in html,
              "HTML: блок кнопок в окне «Ваши вопросы» удалён")
        check(html.index('class="sidebar-agent"') < html.index('id="agentToggleBtn"') < html.index('class="sidebar-footer"') < html.index('id="mergeBtn"'),
              "HTML: кнопка «Агент» — над линией-разделителем, «Слияние» осталось в нижнем блоке")
        check('data-tip="Агентный режим: ИИ сам выполняет задачу' in html,
              "HTML: у кнопки «Агент» есть краткая справка (data-tip)")
        check('title="Агентный режим"' not in html,
              "HTML: стандартный title убран — подсказка своя, без дубля")
        check("Шаги видны в ответе" in html and "Нажмите, чтобы включить или выключить" in html,
              "HTML: справка объясняет, что делает режим и как его переключить")
        check(".sidebar-agent .agent-toggle::after" in css and "content: attr(data-tip)" in css,
              "CSS: подсказка рисуется псевдоэлементом из data-tip")
        check(".sidebar-agent .agent-toggle:hover::after" in css
              and ".sidebar-agent .agent-toggle:focus-visible::after" in css,
              "CSS: подсказка появляется при наведении и с клавиатуры")
        check(".sidebar-agent .agent-toggle { position: relative; }" in css,
              "CSS: кнопка — точка отсчёта для подсказки")
        check("left: calc(100% + 10px)" in css and "opacity: 0; visibility: hidden;" in css,
              "CSS: подсказка скрыта и вынесена справа от кнопки")
        check(html.index('id="composerBox"') < html.index('id="sendBtn"') < html.index('id="stopBtn"') < html.index('class="composer-foot"'),
              "HTML: кнопка «СТОП» — внутри рамки поля ввода, рядом с «Отправить»")
        check('<span class="stop-btn-text">СТОП</span>' in html,
              "HTML: на кнопке остановки надпись СТОП и значок")
        check("border-top: 2px solid var(--dsh-answer-divider)" in css
              and "border-bottom: 2px solid var(--dsh-answer-divider)" in css,
              "CSS: двойная полоса жирная (2px, --dsh-answer-divider)")
        check(css.count("--dsh-answer-divider: #ffffff;") == 2,
              "CSS: разделитель белый в тёмной и светлой теме")
        check("height: 7px;\n  border-top: 2px solid var(--dsh-answer-divider);" in css,
              "CSS: зазор между линиями сохранён (3px)")
        check('h2[data-tone="alert"]' in css and "var(--dsh-heading-alert)" in css,
              "CSS: заголовок «Что нужно от тебя» — красный")
        check('h2[data-tone="ok"]' in css and "var(--dsh-heading-ok)" in css,
              "CSS: заголовок «Проверка» — зелёный")
        status, body = get(port, "/app.js")
        app = body.decode("utf-8", "replace")
        check(status == 200 and "function renderMessages" in app, "app.js отдаётся целиком")
        check("function decorateHeadings" in app and "HEADING_TONES" in app,
              "app.js: подсветка заголовков (decorateHeadings) встроена")
        check("function formatMsgDateTime" in app and "formatMsgDateTime(prevMsg" in app,
              "app.js: разделитель показывает полную дату и время")
        check("second: '2-digit'" in app and "month: '2-digit', year: 'numeric'" in app,
              "app.js: во времени есть секунды и год")
        check(r"(?:что\s+)?нужно\s+от\s+тебя" in app,
              "app.js: «Нужно от тебя» тоже красный (без слова «Что»)")
        check("h1, h2, h3, h4, h5, h6, strong, b" in app,
              "app.js: подсветка работает и для жирного текста (strong, b)")
        check('strong[data-tone="alert"]' in css and 'b[data-tone="alert"]' in css,
              "CSS: жирное «Нужно от тебя» — красный")
        check('strong[data-tone="ok"]' in css and 'b[data-tone="ok"]' in css,
              "CSS: жирная «Проверка» — зелёная")
        check("function collapseSections" in app and "COLLAPSE_SECTIONS" in app,
              "app.js: раздел «Проверка» сворачивается (collapseSections)")
        check("collapseSections(contentEl, msg._mdOpen" in app and "Boolean(msg.streaming)" in app,
              "app.js: раздел рисуется свёрнутым, во время генерации не трогается")
        check("msg._mdOpen" in app and "details[data-md-section]" in app,
              "app.js: раскрытое состояние раздела сохраняется при перерисовке")
        check("details.md-section" in css and ".md-section-caret" in css and ".md-section-title" in css,
              "CSS: стили свёрнутого раздела «Проверка»")
        check("details.md-section[open] .md-section-caret" in css,
              "CSS: бегунок поворачивается при раскрытии")
        check(app.count("поведени[ея]") == 2 and "key: 'behavior'" in app,
              "app.js: раздел «Поведение» сворачивается так же, как «Проверка»")
        check("Разделы «Проверка» и «Поведение»" in app,
              "app.js: оба сворачиваемых раздела описаны в коде")
        check("(?:^|\\s)поведени[ея]" in app and "function sectionHeadLevel" in app,
              "app.js: раздел «Три важных поведения» тоже сворачивается")
        check("qsa('h1, h2, h3, h4, h5, h6, p', root)" in app,
              "app.js: заголовком раздела считается и жирный абзац")
        check("keepChatAtBottom" in app, "app.js: удержание чата внизу встроено")
        check("function buildAnswerSeparator" in app and "buildAnswerSeparator(prevAssistant)" in app,
              "app.js: разделитель вставляется между ответами")
        check("function autocapitalizeComposer" in app and "autocapitalizeComposer();" in app,
              "app.js: первая буква в поле ввода становится заглавной")
        check("toLocaleUpperCase('ru')" in app and "search(/\\S/)" in app,
              "app.js: заглавная буква ищется по первому непробельному символу")
        check("compositionstart" in app and "composerComposing" in app,
              "app.js: ввод через IME не мешает заглавной букве")
        check("button.setAttribute('data-tip'" in app,
              "app.js: у кнопки «Агент» текст подсказки обновляется через data-tip")
        check("button.title = state.agentMode" not in app and "button.removeAttribute('title')" in app,
              "app.js: родной title у кнопки «Агент» не ставится — подсказка одна, без дубля")
        check("Сейчас включён." in app and "Сейчас выключен." in app,
              "app.js: справка показывает состояние режима, пресет и рабочую папку")
        check('<div class="half-head widgets-head">' in html,
              "HTML: у окна виджетов своя строка заголовка (как у чатов)")
        check('<span class="half-title">ВИДЖЕТЫ</span>' in html,
              "HTML: в заголовке окна виджетов написано ВИДЖЕТЫ")
        check(html.index('id="widgetsPanel"') < html.index('class="half-head widgets-head"') < html.index('id="financeCard"'),
              "HTML: строка заголовка — первой внутри окна виджетов")
        check(".widgets-head {\n  position: sticky; top: 0; z-index: 3;\n  margin: 0 -14px;\n  padding: 6px 14px 5px 22px;" in css,
              "CSS: заголовок виджетов на всю ширину и остаётся на месте при прокрутке")
        check("  padding: 0 14px 18px;" in css,
              "CSS: у панели виджетов нет верхнего паддинга — шапка на одной высоте с шапками чатов")
        check("padding: 6px 22px 5px;" in css and "padding: 6px 14px 5px 22px;" in css,
              "CSS: заголовок виджетов выровнен слева по шапкам чатов (22px)")
        check(".widgets-head" in css and "backdrop-filter: blur(8px)" in css,
              "CSS: заголовок виджетов перекрывает карточки при прокрутке")

        check(".dsh-running-bars" in css and "animation: dshRunningBar" in css,
              "CSS: вместо фразы — волна из столбиков (индикатор работы)")
        check("background: linear-gradient(180deg, var(--accent-2), var(--accent))" in css
              and "  color: var(--accent);" in css,
              "CSS: индикатор в цветах выбранной темы (--accent, --accent-2)")
        check("border-radius: var(--radius-pill, 999px)" in css
              and 'html[data-ui-theme="green"] .dsh-running-bars i' in css,
              "CSS: форма индикатора следует теме (скругление --radius-pill, прямые углы у «терминала»)")
        check("dsh-running-text" not in css and "dsh-whale" not in css
              and "Глубокое погружение" not in css,
              "CSS: фразы «Глубокое погружение» и стилей кита больше нет")
        check("Глубокое погружение" not in app and "DSH_WHALE_SVG" not in app,
              "app.js: фраза «Глубокое погружение» и кит удалены")
        check("function updateRunningIndicator" in app and "updateRunningIndicator(runningEl)" in app,
              "app.js: индикатор работы обновляется по таймеру")
        check('<span class="dsh-running-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' in app
              and '<span class="dsh-running-time"' in app,
              "app.js: разметка индикатора — столбики и время работы")

        check('id="settingsTabTeam"' in html and 'data-settings-tab="team"' in html,
              "HTML: в настройках есть вкладка «Обучение»")
        check('id="setTeamLearning"' in html and 'id="setTeamCloudPath"' in html and 'id="teamCloudBrowseBtn"' in html,
              "HTML: поля режима совместного обучения (вкл/выкл и путь к облаку)")
        check("Режим совместного обучения структуре работы" in html,
              "HTML: настройка называется «Режим совместного обучения структуре работы»")
        check("'connection', 'agent', 'presets', 'interface', 'vpn', 'team', 'about'" in app,
              "app.js: вкладка «Обучение» добавлена в список вкладок настроек")
        check("teamLearning: els.setTeamLearning" in app and "teamCloudPath: els.setTeamCloudPath" in app,
              "app.js: настройки режима уходят в /api/config")
        check("function pickTeamCloudFolder" in app and "mode === 'team'" in app,
              "app.js: кнопка «Обзор…» выбирает папку для режима обучения")
        check("def _team_learning_enabled" in SERVER.read_text(encoding="utf-8") and "def _team_storage_root" in SERVER.read_text(encoding="utf-8"),
              "server.py: режим и свой путь облака учитываются в обмене структурами")
        check("_sync_team_structures_standalone" in SERVER.read_text(encoding="utf-8"),
              "server.py: обмен структурами работает и без основного облака (по своему пути)")
        check('id="setMemoryLearning"' in html,
              "HTML: вкладка «Обучение» — поле режима обучения работе с памятью")
        check("Совместное обучение работе с памятью" in html
              and "Режим совместного обучения работе с памятью" in html,
              "HTML: отдельный раздел про обучение работе с памятью")
        check("memoryLearning: els.setMemoryLearning" in app
              and "els.setMemoryLearning.value = cfg.memoryLearning" in app,
              "app.js: настройка memoryLearning читается и уходит в /api/config")
        check("def _memory_learning_enabled" in SERVER.read_text(encoding="utf-8"),
              "server.py: настройка memoryLearning учитывается в обмене")
        # --- описания двух режимов: общие, про «другие устройства», без привязки к телефону и Mint ---
        check("обмениваться структурами с другими устройствами" in html
              and "с телефоном и Mint" not in html,
              "HTML: описание режима обучения — общее (другие устройства, не только телефон и Mint)")
        check(html.count("других устройств с подключённым совместным обучением") >= 2
              and "&lt;имя&gt;_work_structure.md" in html
              and "&lt;имя&gt;_memory_structure.md" in html,
              "HTML: в описаниях обеих функций — файлы любых устройств <имя>_*_structure.md")
        server_text = SERVER.read_text(encoding="utf-8")
        check("как работают агенты (AIW и другие устройства" in server_text
              and "учись у AIW, телефона и Mint" not in server_text
              and "учись у всех устройств, которые обмениваются файлами через AI Team" in server_text,
              "server.py: заголовки сводок в контексте — про AIW и другие устройства")
        tools_dir = WORK.parent / "AI Memory" / "tools"
        for script in ("team-structure.py", "memory-structure.py"):
            script_text = (tools_dir / script).read_text(encoding="utf-8")
            check("другое устройство" in script_text and "<имя>_" in script_text,
                  "tools/" + script + ": описание — любые устройства, своё <имя>_…")
        # --- GET-эндпоинты ---
        endpoints = [
            "/api/config",
            "/api/conversations",
            "/api/agent/presets",
            "/api/merge/status",
            "/api/cloud/status",
            "/api/agent/active",
            "/api/plugins",
            "/api/terminals",
            "/api/system",
            "/api/vpn/status",
            "/api/vpn/config",
            "/api/browser/config",
            "/api/weather",
            "/api/balance",
        ]
        for path in endpoints:
            status, body = get(port, path, timeout=20)
            ok = status == 200
            try:
                payload = json.loads(body.decode("utf-8")) if body else {}
            except Exception:
                payload = {}
            error = payload.get("error") or payload.get("message") or ""
            check(ok, f"GET {path} -> {status}" + (f" ({str(error)[:80]})" if error else ""))

        # --- тема приложения ---
        status, body = get(port, "/api/conversations/general")
        check(status == 200, "GET /api/conversations/general -> 200")
        try:
            conv = json.loads(body.decode("utf-8"))
            msgs = conv.get("messages") or []
            check(isinstance(msgs, list), f"тема general: сообщений {len(msgs)}")
        except Exception as exc:  # noqa: BLE001
            check(False, f"тема general не читается: {exc}")

        # --- настройки по умолчанию ---
        status, body = get(port, "/api/config")
        cfg = json.loads(body.decode("utf-8"))
        check(cfg.get("language") == "ru", "config: язык ru")
        check(cfg.get("agentApproval") in ("auto", "ask", "manual", "always", "never"),
              "config: режим подтверждений корректен -> " + str(cfg.get("agentApproval")))
        check(cfg.get("agentPreset") == "standard", "config: пресет агента standard")
        check(bool(cfg.get("agentWorkspaceResolved")),
              "config: рабочая папка определяется -> " + str(cfg.get("agentWorkspaceResolved")))
        check("apiKey" not in cfg and "hasKey" in cfg,
              "config: API-ключ наружу не отдаётся (только hasKey/apiKeyTail)")
        check(cfg.get("keySource") in ("settings", "env", "DeepSeek Harness", "none"),
              "config: источник ключа корректен -> " + str(cfg.get("keySource")))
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
        print(f"SMOKE FAILED: {len(FAILED)}")
        for item in FAILED:
            print(" -", item)
        return 1
    print("ALL SMOKE TESTS PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
