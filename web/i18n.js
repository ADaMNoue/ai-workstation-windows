(function () {
  'use strict';
  const LANGS = ['ru', 'en', 'de', 'fr', 'zh', 'ja'];
  const LABELS = { ru: 'Русский', en: 'English', de: 'Deutsch', fr: 'Français', zh: '中文', ja: '日本語' };
  const SHORT = { ru: 'RU', en: 'EN', de: 'DE', fr: 'FR', zh: '中', ja: '日' };
  const T = {
    "Темы общения": ["Topics", "Themen", "Sujets", "话题", "トピック"],
    "Новая тема": ["New topic", "Neues Thema", "Nouveau sujet", "新话题", "新しいトピック"],
    "Поиск тем…": ["Search topics…", "Themen suchen…", "Rechercher…", "搜索话题…", "トピックを検索…"],
    "Поиск тем": ["Search topics", "Themen suchen", "Rechercher", "搜索话题", "トピックを検索"],
    "Загрузка тем…": ["Loading topics…", "Themen werden geladen…", "Chargement…", "正在加载话题…", "読み込み中…"],
    "Настройки": ["Settings", "Einstellungen", "Paramètres", "设置", "設定"],
    "Темы": ["Topics", "Themen", "Sujets", "话题", "トピック"],
    "Показать темы": ["Show topics", "Themen anzeigen", "Afficher les sujets", "显示话题", "トピックを表示"],
    "ОБЩАЯ": ["GENERAL", "ALLGEMEIN", "GÉNÉRAL", "通用", "一般"],
    "Встроенный браузер": ["Built-in browser", "Integrierter Browser", "Navigateur intégré", "内置浏览器", "内蔵ブラウザ"],
    "Открыть встроенный браузер": ["Open built-in browser", "Browser öffnen", "Ouvrir le navigateur", "打开内置浏览器", "内蔵ブラウザを開く"],
    "Сделать скриншот чата": ["Screenshot chat", "Chat-Screenshot", "Capture du chat", "截取聊天", "チャットを撮影"],
    "WorkSvpn — включить VPN": ["WorkSvpn — enable VPN", "WorkSvpn — VPN einschalten", "WorkSvpn — activer le VPN", "WorkSvpn — 开启 VPN", "WorkSvpn — VPN を有効化"],
    "Баланс DeepSeek API": ["DeepSeek API balance", "DeepSeek-API-Guthaben", "Solde API DeepSeek", "DeepSeek API 余额", "DeepSeek API 残高"],
    "Баланс: —": ["Balance: —", "Guthaben: —", "Solde : —", "余额：—", "残高：—"],
    "Модель": ["Model", "Modell", "Modèle", "模型", "モデル"],
    "Показать или скрыть виджеты": ["Show or hide widgets", "Widgets ein-/ausblenden", "Afficher/masquer les widgets", "显示或隐藏小组件", "ウィジェットの表示切替"],
    "Виджеты": ["Widgets", "Widgets", "Widgets", "小组件", "ウィジェット"],
    "Сменить тему": ["Toggle theme", "Design wechseln", "Changer de thème", "切换主题", "テーマ切替"],
    "Язык приложения": ["Application language", "Anwendungssprache", "Langue de l'application", "应用语言", "アプリの言語"],
    "AI WorkStation · ответы": ["AI WorkStation · answers", "AI WorkStation · Antworten", "AI WorkStation · réponses", "AI WorkStation · 回答", "AI WorkStation · 回答"],
    "размышления, код и ответы модели": ["reasoning, code and model answers", "Denken, Code und Antworten", "raisonnement, code et réponses", "推理、代码与模型回答", "思考・コード・回答"],
    "Ваши вопросы": ["Your questions", "Ihre Fragen", "Vos questions", "你的问题", "あなたの質問"],
    "ваши сообщения и вложения": ["your messages and attachments", "Ihre Nachrichten und Anhänge", "vos messages et pièces jointes", "你的消息和附件", "メッセージと添付"],
    "Прикрепить изображение": ["Attach image", "Bild anhängen", "Joindre une image", "添加图片", "画像を添付"],
    "Напишите сообщение…": ["Type a message…", "Nachricht schreiben…", "Écrire un message…", "输入消息…", "メッセージを入力…"],
    "Сообщение": ["Message", "Nachricht", "Message", "消息", "メッセージ"],
    "Отправить (Enter)": ["Send (Enter)", "Senden (Enter)", "Envoyer (Entrée)", "发送 (Enter)", "送信 (Enter)"],
    "Отправить": ["Send", "Senden", "Envoyer", "发送", "送信"],
    "Остановить ответ": ["Stop response", "Antwort stoppen", "Arrêter la réponse", "停止回答", "回答を停止"],
    "Enter — отправить · Shift+Enter — новая строка": ["Enter — send · Shift+Enter — new line", "Enter — senden · Shift+Enter — neue Zeile", "Entrée — envoyer · Maj+Entrée — nouvelle ligne", "Enter — 发送 · Shift+Enter — 换行", "Enter — 送信 · Shift+Enter — 改行"],
    "Баланс и расходы": ["Balance & spending", "Guthaben & Ausgaben", "Solde et dépenses", "余额与支出", "残高と支出"],
    "Обновить баланс и расходы": ["Refresh balance and spending", "Guthaben aktualisieren", "Actualiser le solde", "刷新余额和支出", "残高を更新"],
    "Курс CNY → RUB загружается…": ["Loading CNY → RUB rate…", "CNY → RUB-Kurs wird geladen…", "Chargement du taux CNY → RUB…", "正在加载 CNY → RUB 汇率…", "CNY → RUB レートを読み込み中…"],
    "За сутки": ["24 hours", "24 Stunden", "24 heures", "24小时", "24時間"],
    "За неделю": ["Week", "Woche", "Semaine", "本周", "今週"],
    "За месяц": ["Month", "Monat", "Mois", "本月", "今月"],
    "Сегодня": ["Today", "Heute", "Aujourd'hui", "今天", "今日"],
    "На неделе": ["This week", "Diese Woche", "Cette semaine", "本周", "今週"],
    "В месяце": ["This month", "Dieser Monat", "Ce mois", "本月", "今月"],
    "Расход с начала сегодняшнего дня": ["Spending since midnight", "Ausgaben seit Mitternacht", "Dépenses depuis minuit", "今日支出", "今日の支出"],
    "Расход с начала недели (с понедельника)": ["Spending since Monday", "Ausgaben seit Montag", "Dépenses depuis lundi", "本周支出", "今週の支出"],
    "Расход с начала месяца (с 1-го числа)": ["Spending since the 1st of the month", "Ausgaben seit dem 1. des Monats", "Dépenses depuis le 1er du mois", "本月支出", "今月の支出"],
    "Расход считается по истории баланса": ["Spending is estimated from balance history", "Ausgaben aus dem Guthabenverlauf", "Dépenses selon l'historique du solde", "支出按余额历史计算", "残高履歴から支出を算出"],
    "Время": ["Time", "Zeit", "Heure", "时间", "時刻"],
    "Погода": ["Weather", "Wetter", "Météo", "天气", "天気"],
    "Обновить погоду": ["Refresh weather", "Wetter aktualisieren", "Actualiser la météo", "刷新天气", "天気を更新"],
    "Загрузка…": ["Loading…", "Wird geladen…", "Chargement…", "正在加载…", "読み込み中…"],
    "Дела": ["Tasks", "Aufgaben", "Tâches", "待办", "タスク"],
    "Добавить дело…": ["Add task…", "Aufgabe hinzufügen…", "Ajouter une tâche…", "添加待办…", "タスクを追加…"],
    "Новое дело": ["New task", "Neue Aufgabe", "Nouvelle tâche", "新待办", "新しいタスク"],
    "Добавить": ["Add", "Hinzufügen", "Ajouter", "添加", "追加"],
    "Крипто-график": ["Crypto chart", "Krypto-Chart", "Graphique crypto", "加密货币图表", "暗号資産チャート"],
    "Крипто-пара": ["Crypto pair", "Krypto-Paar", "Paire crypto", "交易对", "暗号資産ペア"],
    "Интервал": ["Interval", "Intervall", "Intervalle", "间隔", "間隔"],
    "График курса": ["Price chart", "Kursdiagramm", "Graphique du cours", "价格图表", "価格チャート"],
    "Добавить виджет": ["Add widget", "Widget hinzufügen", "Ajouter un widget", "添加小组件", "ウィジェットを追加"],
    "Подключение к ИИ, виджеты и оформление": ["AI connection, widgets and appearance", "KI-Verbindung, Widgets und Design", "IA, widgets et apparence", "AI连接、组件与外观", "AI接続・ウィジェット・外観"],
    "Закрыть": ["Close", "Schließen", "Fermer", "关闭", "閉じる"],
    "Подключение": ["Connection", "Verbindung", "Connexion", "连接", "接続"],
    "Провайдер": ["Provider", "Anbieter", "Fournisseur", "提供商", "プロバイダー"],
    "OpenAI-совместимый API": ["OpenAI-compatible API", "OpenAI-kompatible API", "API compatible OpenAI", "OpenAI 兼容 API", "OpenAI 互換 API"],
    "Список": ["List", "Liste", "Liste", "列表", "一覧"],
    "Базовый URL API": ["API base URL", "API-Basis-URL", "URL de base API", "API 基础地址", "API ベース URL"],
    "API-ключ": ["API key", "API-Schlüssel", "Clé API", "API 密钥", "API キー"],
    "Введите ключ API": ["Enter API key", "API-Schlüssel eingeben", "Saisir la clé API", "输入 API 密钥", "API キーを入力"],
    "Ключ не задан.": ["No key set.", "Kein Schlüssel.", "Aucune clé.", "未设置密钥。", "キー未設定。"],
    "Забыть сохранённый ключ": ["Forget saved key", "Gespeicherten Schlüssel löschen", "Oublier la clé", "忘记已保存密钥", "保存キーを削除"],
    "Проверить подключение": ["Test connection", "Verbindung testen", "Tester la connexion", "测试连接", "接続テスト"],
    "Виджеты и оформление": ["Widgets & appearance", "Widgets & Design", "Widgets et apparence", "组件与外观", "ウィジェットと外観"],
    "Город для погоды": ["Weather city", "Wetterstadt", "Ville météo", "天气城市", "天気の都市"],
    "Размер текста чата": ["Chat text size", "Chat-Textgröße", "Taille du texte", "聊天字体大小", "チャット文字サイズ"],
    "Тема оформления": ["Appearance theme", "Design-Thema", "Thème", "界面主题", "外観テーマ"],
    "Тёмная": ["Dark", "Dunkel", "Sombre", "深色", "ダーク"],
    "Светлая": ["Light", "Hell", "Clair", "浅色", "ライト"],
    "Виджеты справа": ["Right-side widgets", "Widgets rechts", "Widgets à droite", "右侧小组件", "右側ウィジェット"],
    "Показывать": ["Show", "Anzeigen", "Afficher", "显示", "表示"],
    "Скрыть": ["Hide", "Ausblenden", "Masquer", "隐藏", "非表示"],
    "Системный промпт": ["System prompt", "System-Prompt", "Prompt système", "系统提示词", "システムプロンプト"],
    "(необязательно)": ["(optional)", "(optional)", "(facultatif)", "（可选）", "（任意）"],
    "Скриншоты чата": ["Chat screenshots", "Chat-Screenshots", "Captures du chat", "聊天截图", "チャット撮影"],
    "Папка для сохранения": ["Save folder", "Speicherordner", "Dossier de sauvegarde", "保存文件夹", "保存先"],
    "Изображения (по умолчанию)": ["Pictures (default)", "Bilder (Standard)", "Images (par défaut)", "图片（默认）", "画像（既定）"],
    "Обзор…": ["Browse…", "Durchsuchen…", "Parcourir…", "浏览…", "参照…"],
    "WorkSvpn (встроенный VPN)": ["WorkSvpn (built-in VPN)", "WorkSvpn (integriertes VPN)", "WorkSvpn (VPN intégré)", "WorkSvpn（内置 VPN）", "WorkSvpn（内蔵 VPN）"],
    "Приложения, для которых работает VPN": ["Apps routed through VPN", "Apps über VPN", "Applications via VPN", "通过 VPN 的应用", "VPN 対象アプリ"],
    "Аргументы WorkSVPN": ["WorkSVPN arguments", "WorkSVPN-Argumente", "Arguments WorkSVPN", "WorkSVPN 参数", "WorkSVPN 引数"],
    "(для опытных пользователей)": ["(advanced users)", "(für Fortgeschrittene)", "(utilisateurs avancés)", "（高级用户）", "（上級者向け）"],
    "О программе": ["About", "Über", "À propos", "关于", "このアプリについて"],
    "Поддержать проект (DonationAlerts)": ["Support the project (DonationAlerts)", "Projekt unterstützen (DonationAlerts)", "Soutenir le projet (DonationAlerts)", "支持项目 (DonationAlerts)", "プロジェクトを支援 (DonationAlerts)"],
    "Остановить локальный сервер AI WorkStation": ["Stop local AI WorkStation server", "Lokalen AI-WorkStation-Server stoppen", "Arrêter le serveur local", "停止本地 AI WorkStation 服务器", "ローカルサーバーを停止"],
    "Завершить работу приложения": ["Quit application", "Anwendung beenden", "Quitter l'application", "退出应用", "アプリを終了"],
    "Отмена": ["Cancel", "Abbrechen", "Annuler", "取消", "キャンセル"],
    "Сохранить": ["Save", "Speichern", "Enregistrer", "保存", "保存"],
    "Свой виджет": ["Custom widget", "Eigenes Widget", "Widget personnalisé", "自定义小组件", "カスタムウィジェット"],
    "Название виджета": ["Widget name", "Widget-Name", "Nom du widget", "小组件名称", "ウィジェット名"],
    "Тип виджета": ["Widget type", "Widget-Typ", "Type de widget", "小组件类型", "ウィジェットの種類"],
    "Заметка": ["Note", "Notiz", "Note", "笔记", "メモ"],
    "Системный показатель Windows": ["Windows system metric", "Windows-Systemwert", "Indicateur Windows", "Windows 系统指标", "Windows システム指標"],
    "Что открывать": ["What to open", "Was öffnen", "À ouvrir", "要打开的对象", "開く対象"],
    "Выбрать файл…": ["Choose file…", "Datei wählen…", "Choisir un fichier…", "选择文件…", "ファイルを選択…"],
    "Выбрать папку…": ["Choose folder…", "Ordner wählen…", "Choisir un dossier…", "选择文件夹…", "フォルダーを選択…"],
    "Текст заметки": ["Note text", "Notiztext", "Texte de la note", "笔记内容", "メモ本文"],
    "Показатель": ["Metric", "Messwert", "Indicateur", "指标", "指標"],
    "Загрузка процессора": ["CPU load", "CPU-Auslastung", "Charge CPU", "CPU 占用", "CPU 使用率"],
    "Использование оперативной памяти": ["RAM usage", "RAM-Auslastung", "Utilisation RAM", "内存占用", "メモリ使用率"],
    "Свободное место на диске C:": ["Free space on C:", "Freier Speicher auf C:", "Espace libre sur C:", "C: 盘剩余空间", "C: の空き容量"],
    "Заряд батареи": ["Battery level", "Akkustand", "Niveau de batterie", "电池电量", "バッテリー残量"],
    "Поиск": ["Search", "Suche", "Recherche", "搜索", "検索"],
    "Браузер": ["Browser", "Browser", "Navigateur", "浏览器", "ブラウザ"],
    "Браузер — AI WorkStation": ["Browser — AI WorkStation", "Browser — AI WorkStation", "Navigateur — AI WorkStation", "浏览器 — AI WorkStation", "ブラウザ — AI WorkStation"],
    "Поиск, быстрые ссылки и виджеты внутри AI WorkStation": ["Search, quick links and widgets inside AI WorkStation", "Suche, Schnelllinks und Widgets in AI WorkStation", "Recherche, liens rapides et widgets dans AI WorkStation", "AI WorkStation 内的搜索、快捷链接和小组件", "AI WorkStation 内の検索・クイックリンク・ウィジェット"],
    "Поиск в Яндексе или адрес сайта": ["Search Yandex or enter a site address", "Yandex-Suche oder Website-Adresse", "Rechercher sur Yandex ou saisir une adresse", "在 Yandex 搜索或输入网址", "Yandex 検索またはサイトの URL"],
    "Поиск или адрес сайта": ["Search or site address", "Suche oder Website-Adresse", "Recherche ou adresse", "搜索或网址", "検索または URL"],
    "Найти": ["Search", "Suchen", "Rechercher", "搜索", "検索"],
    "Быстрые ссылки": ["Quick links", "Schnelllinks", "Liens rapides", "快捷链接", "クイックリンク"],
    "+ Добавить сайт": ["+ Add site", "+ Website hinzufügen", "+ Ajouter un site", "+ 添加网站", "+ サイトを追加"],
    "Нажмите «+», чтобы добавить свою ссылку. Ссылки хранятся на этом компьютере.": ["Click “+” to add your link. Links are stored on this computer.", "Klicken Sie auf „+“, um einen Link hinzuzufügen. Links werden lokal gespeichert.", "Cliquez sur « + » pour ajouter un lien. Les liens restent sur cet ordinateur.", "点击“+”添加链接。链接保存在本机。", "「+」でリンクを追加できます。リンクはこの PC に保存されます。"],
    "Встроенный браузер внутри AI WorkStation. Страницы открываются в этой панели, а не в отдельном окне.": ["Built-in browser inside AI WorkStation. Pages open in this panel, not a separate window.", "Integrierter Browser in AI WorkStation. Seiten öffnen sich in diesem Bereich.", "Navigateur intégré dans AI WorkStation. Les pages s'ouvrent dans ce panneau.", "AI WorkStation 内置浏览器，页面在此面板打开。", "AI WorkStation 内蔵ブラウザ。ページはこのパネルで開きます。"],
    "Виджеты стартовой страницы": ["Start page widgets", "Widgets der Startseite", "Widgets de la page d'accueil", "起始页小组件", "スタートページのウィジェット"],
    "Загрузка погоды…": ["Loading weather…", "Wetter wird geladen…", "Chargement de la météo…", "正在加载天气…", "天気を読み込み中…"],
    "Календарь": ["Calendar", "Kalender", "Calendrier", "日历", "カレンダー"],
    "Предыдущий месяц": ["Previous month", "Vorheriger Monat", "Mois précédent", "上个月", "前の月"],
    "Следующий месяц": ["Next month", "Nächster Monat", "Mois suivant", "下个月", "次の月"],
    "Календарь на месяц": ["Monthly calendar", "Monatskalender", "Calendrier mensuel", "月历", "月間カレンダー"],
    "Быстрая заметка…": ["Quick note…", "Schnellnotiz…", "Note rapide…", "快速笔记…", "クイックメモ…"],
    "Быстрая заметка": ["Quick note", "Schnellnotiz", "Note rapide", "快速笔记", "クイックメモ"],
    "Новая быстрая ссылка": ["New quick link", "Neuer Schnelllink", "Nouveau lien rapide", "新建快捷链接", "新しいクイックリンク"],
    "Название": ["Name", "Name", "Nom", "名称", "名前"],
    "Адрес": ["Address", "Adresse", "Adresse", "地址", "アドレス"],
    "Чтобы объединиться, подключите к той же облачной папке приложения на других устройствах (Windows, Linux, телефон) с поддержкой этой версии хранилища. Каждое устройство пишет только свой файл-снимок, поэтому общий файл не перезаписывается. Устройствам нужен интернет и работающий клиент облачного диска; без сети изменения останутся локально и догрузятся при следующей синхронизации. Если этот компьютер выключен, другие устройства продолжают работать со своими копиями и обменяются накопленным, когда он включится.": ["To merge, connect apps on other devices (Windows, Linux, mobile) to the same cloud folder, with support for this storage version. Each device writes only its own snapshot file, so the shared file is never overwritten. Devices need internet and a running cloud drive client; offline, changes stay local and upload on the next sync. If this computer is off, other devices keep working with their copies and exchange everything once it is on.", "Zum Zusammenführen verbinden Sie Apps auf anderen Geräten (Windows, Linux, Mobil) mit demselben Cloud-Ordner, in dieser Speicherversion. Jedes Gerät schreibt nur seine eigene Schnappschussdatei, die gemeinsame Datei wird nie überschrieben. Die Geräte brauchen Internet und einen laufenden Cloud-Client; offline bleiben Änderungen lokal und werden beim nächsten Abgleich geladen. Ist dieser Computer aus, arbeiten andere Geräte mit ihren Kopien weiter und tauschen beim Einschalten alles aus.", "Pour fusionner, connectez l'application d'autres appareils (Windows, Linux, mobile) au même dossier cloud, avec le support de cette version du stockage. Chaque appareil n'écrit que son propre instantané, le fichier commun n'est jamais écrasé. Les appareils ont besoin d'Internet et d'un client cloud actif ; hors ligne, les modifications restent locales et se synchronisent ensuite. Si cet ordinateur est éteint, les autres continuent avec leurs copies et échangeront ensuite.", "要合并，请将其他设备（Windows、Linux、手机）上的应用连接到同一云文件夹，且支持该存储版本。每台设备只写自己的快照文件，公共文件不会被覆盖。设备需要联网并运行云盘客户端；离线时改动保留在本地，下次同步时上传。若本机关闭，其他设备继续用自己的副本工作，开机后再交换积累的内容。", "統合するには、他のデバイス（Windows、Linux、スマートフォン）のアプリを同じクラウド フォルダーへ接続します（このストレージ版に対応したもの）。各デバイスは自分のスナップショット ファイルだけを書き込むため、共有ファイルが上書きされることはありません。各デバイスにはインターネットと動作中のクラウド クライアントが必要です。オフライン時はローカルに保持され、次の同期でアップロードされます。この PC がオフでも、他のデバイスは自分のコピーで作業を続け、電源が入ると交換します。"],
    "На одном устройстве нажмите «Создать уникальный ключ» и «Создать уникальный адрес», затем введите эти ключ и адрес на остальных устройствах. Устройства должны быть в одной локальной сети или в одной VPN. После подключения история, выбранная тема оформления и пользовательские пресеты агента синхронизируются автоматически, пока приложение открыто; удаления не переносятся. API-ключи, пароли, рабочая папка и другие локальные пути не передаются — ключ API нужно один раз указать на каждом устройстве.": ["On one device click “Create a unique key” and “Create a unique address”, then enter that key and address on the other devices. Devices must be on the same local network or VPN. Once connected, history, the chosen appearance theme and custom agent presets sync automatically while the app is open; deletions are not carried over. API keys, passwords, the working folder and other local paths are not sent — the API key must be entered once on each device.", "Klicken Sie auf einem Gerät auf „Eindeutigen Schlüssel erstellen“ und „Eindeutige Adresse erstellen“ und geben Sie Schlüssel und Adresse auf den anderen Geräten ein. Die Geräte müssen im selben lokalen Netz oder VPN sein. Nach dem Verbinden werden Verlauf, gewähltes Design und eigene Agenten-Presets automatisch synchronisiert, solange die App offen ist; Löschungen werden nicht übertragen. API-Schlüssel, Passwörter, Arbeitsordner und lokale Pfade werden nicht gesendet — der API-Schlüssel muss einmal auf jedem Gerät eingetragen werden.", "Sur un appareil, cliquez sur « Créer une clé unique » et « Créer une adresse unique », puis saisissez cette clé et cette adresse sur les autres appareils. Les appareils doivent être sur le même réseau local ou VPN. Une fois connectés, l'historique, le thème choisi et les préréglages personnalisés se synchronisent automatiquement tant que l'application est ouverte ; les suppressions ne sont pas transférées. Les clés API, mots de passe, dossier de travail et autres chemins locaux ne sont pas envoyés — la clé API doit être saisie une fois sur chaque appareil.", "在一台设备上点击“生成唯一密钥”和“生成唯一地址”，然后在其他设备上输入该密钥与地址。设备需处于同一局域网或同一 VPN。连接后，历史、所选外观主题和自定义代理预设会在应用打开期间自动同步；删除操作不会传递。API 密钥、密码、工作文件夹及其他本地路径不会发送——API 密钥需在每台设备上各填写一次。", "1 台のデバイスで「固有キーを作成」と「固有アドレスを作成」を押し、そのキーとアドレスを他のデバイスに入力します。各デバイスは同じローカル ネットワークまたは同じ VPN にいる必要があります。接続後は、アプリが開いている間、履歴・選択中の外観テーマ・カスタム プリセットが自動同期されます（削除は反映されません）。API キー、パスワード、作業フォルダーなどのローカル パスは送られません。API キーは各デバイスで一度ずつ入力してください。"],
    "Ключ даёт доступ к вашей истории и агенту, поэтому передавайте его только своим устройствам. Для связи через интернет нужна общая VPN (например, Tailscale или WireGuard): без неё адрес работает только в локальной сети. При первом создании адреса Windows может запросить доступ брандмауэра — разрешите его для частных сетей. Другие устройства (мобильные, Linux) смогут присоединиться, когда у них появится клиент с поддержкой слияния AI WorkStation.": ["The key grants access to your history and the agent, so share it only with your own devices. For internet connections you need a shared VPN (e.g. Tailscale or WireGuard): without it the address works only on the local network. When the address is first created, Windows may ask for firewall access — allow it for private networks. Other devices (mobile, Linux) can join once they have a client supporting AI WorkStation merging.", "Der Schlüssel gewährt Zugriff auf Verlauf und Agenten — geben Sie ihn nur an eigene Geräte weiter. Für Verbindungen über das Internet ist ein gemeinsames VPN nötig (z. B. Tailscale oder WireGuard): ohne es gilt die Adresse nur im lokalen Netz. Beim ersten Erstellen kann Windows eine Firewall-Abfrage zeigen — für private Netze erlauben. Andere Geräte (mobil, Linux) können beitreten, sobald ein Client mit AI WorkStation-Zusammenführung verfügbar ist.", "La clé donne accès à votre historique et à l'agent : ne la partagez qu'avec vos appareils. Pour passer par Internet, un VPN commun est nécessaire (ex. Tailscale ou WireGuard) : sans lui l'adresse ne fonctionne que sur le réseau local. Lors de la première création, Windows peut demander l'accès au pare-feu — autorisez-le pour les réseaux privés. Les autres appareils (mobiles, Linux) pourront se connecter dès qu'un client compatible fusion AI WorkStation existera.", "密钥可访问你的历史与代理，因此只应传递给你自己的设备。跨互联网连接需要共同 VPN（如 Tailscale 或 WireGuard）：没有它地址只在局域网内可用。首次生成地址时 Windows 可能请求防火墙权限——请为专用网络允许。其他设备（移动端、Linux）在拥有支持 AI WorkStation 合并的客户端后即可加入。", "キーは履歴とエージェントへのアクセス権を持つため、自分のデバイスにのみ渡してください。インターネット経由の接続には共通の VPN（Tailscale、WireGuard など）が必要です。ない場合はローカル ネットワークでのみ動作します。初回作成時に Windows がファイアウォールの許可を求めることがあるので、プライベート ネットワークで許可してください。他デバイス（モバイル、Linux）は AI WorkStation 統合対応クライアントがあれば参加できます。"],
    "в облачном хранилище сохраняются личные данные — переписка, вложения, результаты работы агента, настройки оформления, пресеты и общая память. Они доступны всем, у кого есть доступ к вашему облачному диску; не храните там пароли, ключи API и другие секреты (API-ключ приложения и ключи слияния в облако не копируются). Удаление темы или сообщения на одном устройстве не удаляет его в облаке и на других устройствах.": ["the cloud storage keeps personal data — conversations, attachments, agent results, appearance settings, presets and shared memory. Anyone with access to your cloud drive can see them; don't store passwords, API keys or other secrets there (the app's API key and merge keys are not copied to the cloud). Deleting a topic or message on one device does not delete it in the cloud or on other devices.", "im Cloud-Speicher liegen persönliche Daten — Gespräche, Anhänge, Agentenergebnisse, Design-Einstellungen, Presets und gemeinsamer Speicher. Wer Zugriff auf Ihr Cloud-Laufwerk hat, kann sie sehen; speichern Sie dort keine Passwörter, API-Schlüssel oder andere Geheimnisse (API-Schlüssel der App und Zusammenführungsschlüssel werden nicht kopiert). Löschen einer Unterhaltung auf einem Gerät löscht sie nicht in der Cloud oder auf anderen Geräten.", "le stockage cloud conserve des données personnelles — conversations, pièces jointes, résultats de l'agent, réglages d'apparence, préréglages et mémoire commune. Toute personne ayant accès à votre disque cloud peut les voir ; n'y stockez pas de mots de passe, clés API ou autres secrets (la clé API de l'application et les clés de fusion ne sont pas copiées). Supprimer un sujet sur un appareil ne le supprime ni dans le cloud ni ailleurs.", "云存储中会保存个人数据——对话、附件、代理工作结果、外观设置、预设和共享记忆。凡有权限访问你云盘的人都能看到；请勿存放密码、API 密钥等机密（应用的 API 密钥和合并密钥不会复制到云端）。在一台设备上删除话题或消息，不会删除云端和其他设备上的内容。", "クラウド ストレージには個人データ（会話、添付ファイル、エージェントの成果、外観設定、プリセット、共有メモリ）が保存されます。クラウド ドライブへアクセスできる人は誰でも閲覧可能です。パスワードや API キーなどの秘密は置かないでください（アプリの API キーと統合キーはコピーされません）。あるデバイスでトピックやメッセージを削除しても、クラウドや他デバイスからは消えません。"],
    "Перед записью, правкой, командой PowerShell и Computer Use отдельный запрос к модели проверяет действие на соответствие вашей задаче. Разрешённые действия выполняются без карточки подтверждения, отклонённые — всё равно запрашивают ваше решение. Автопроверка тратит дополнительные токены, может ошибаться; при её сбое действие запрашивает подтверждение как обычно.": ["Before writing, editing, a PowerShell command or Computer Use, a separate model request checks the action against your task. Allowed actions run without a confirmation card; rejected ones still ask you. Auto-check spends extra tokens and can be wrong; if it fails, the action asks as usual.", "Vor Schreiben, Ändern, PowerShell-Befehl und Computer Use prüft eine separate Modellanfrage die Aktion gegen Ihre Aufgabe. Erlaubte Aktionen laufen ohne Bestätigungskarte, abgelehnte fragen Sie trotzdem. Die Autoprüfung kostet zusätzliche Tokens und kann irren; bei Fehlern wird wie gewohnt gefragt.", "Avant écriture, modification, commande PowerShell et Computer Use, une requête distincte au modèle vérifie l'action par rapport à votre tâche. Les actions autorisées s'exécutent sans carte de confirmation, les refusées vous demandent encore. La vérification consomme des tokens et peut se tromper ; en cas d'échec, confirmation habituelle.", "在写入、修改、执行 PowerShell 命令和 Computer Use 之前，会向模型单独发请求，核对该操作是否符合你的任务。被允许的操作无需确认卡片直接执行，被拒绝的仍会询问你。自动校验会额外消耗 token 且可能出错；出错时照常请求确认。", "書き込み・編集・PowerShell コマンド・Computer Use の前に、別途のモデル リクエストが操作をタスクと照合します。許可された操作は確認カードなしで実行され、拒否された操作でも確認を求めます。自動チェックは追加のトークンを消費し誤る可能性があります。失敗時は通常どおり確認します。"],
    "Провайдер определяет, куда приложение обращается за ответами, а модель — какой именно моделью отвечать. У DeepSeek API подставлен официальный адрес и готовая модель; «OpenAI-совместимый API» — для своих серверов и прокси, тогда укажите свой базовый адрес и имя модели. Кнопка «Список» запрашивает доступные модели у провайдера по сохранённому ключу.": ["The provider decides where the app requests answers, the model — which model answers. DeepSeek API has the official address and a preset model; “OpenAI-compatible API” is for your own servers and proxies — then set your own base URL and model name. The “List” button asks the provider for available models using the saved key.", "Der Anbieter bestimmt, wohin die App für Antworten fragt, das Modell – womit geantwortet wird. DeepSeek API hat offizielle Adresse und fertiges Modell; „OpenAI-kompatible API“ ist für eigene Server und Proxys — dann eigene Basis-URL und Modellname setzen. Die Schaltfläche „Liste“ holt verfügbare Modelle mit dem gespeicherten Schlüssel.", "Le fournisseur détermine où l'application demande les réponses, le modèle — lequel répond. DeepSeek API a l'adresse officielle et un modèle prêt ; « API compatible OpenAI » sert à vos serveurs et proxys — indiquez alors votre URL de base et le nom du modèle. Le bouton « Liste » interroge les modèles disponibles avec la clé enregistrée.", "提供商决定应用向何处请求回答，模型决定由哪个模型回答。DeepSeek API 已填好官方地址和现成模型；“OpenAI 兼容 API”用于自建服务器与代理，此时请填写自有基础地址和模型名。“列表”按钮会用已保存的密钥向提供商获取可用模型。", "プロバイダーは回答を求める先、モデルはどのモデルが答えるかを決めます。DeepSeek API には公式アドレスと既定モデルが入っています。「OpenAI 互換 API」は自前のサーバーやプロキシ用で、その場合はベース URL とモデル名を指定します。「一覧」ボタンは保存済みキーで利用可能なモデルを取得します。"],
    "— по ней агенты учатся, как работать с памятью и оптимизировать её. Файлы — описание того, как агент читает и пишет память, без переписки и без API-ключей. Выключите, если не хотите делиться этим: обмен файлами о работе с памятью остановится, локальные файлы останутся на месте.": ["— agents learn from it how to handle and optimise memory. The files describe how the agent reads and writes memory — no conversations, no API keys. Turn it off if you don't want to share this: memory-file sharing stops, local files stay.", "— damit lernen Agenten, mit Speicher umzugehen und ihn zu optimieren. Die Dateien beschreiben, wie der Agent Speicher liest und schreibt — ohne Gespräche, ohne API-Schlüssel. Ausschalten wenn Sie das nicht teilen wollen: der Austausch stoppt, lokale Dateien bleiben.", "— les agents y apprennent à gérer et optimiser la mémoire. Les fichiers décrivent comment l'agent lit et écrit la mémoire — sans conversations ni clés API. Désactivez si vous ne voulez pas partager cela : l'échange s'arrête, les fichiers locaux restent.", "—— 代理借此学习如何处理和优化记忆。文件描述代理如何读取与写入记忆，不含对话，也不含 API 密钥。若不想共享，请关闭：文件交换会停止，本地文件保留。", "— これを介してエージェントはメモリの扱いと最適化を学びます。ファイルにはメモリを読み書きする方法が書かれ、会話も API キーも含みません。共有したくない場合はオフにしてください。交換は停止します。"],
    "Если приложение закрылось или было перезапущено во время работы агента, при следующем запуске незавершённый ход продолжится автоматически. Для этого нужен API-ключ; продолжение расходует токены. Запросы подтверждения фоновой задачи появляются в окне отдельной плашкой.": ["If the app closed or restarted while the agent was working, the unfinished turn continues automatically next time. This needs an API key; continuing spends tokens. Background task confirmation requests appear as a separate banner.", "Wenn die App während der Agentenarbeit geschlossen oder neu gestartet wurde, läuft der offene Zug beim nächsten Start automatisch weiter. Dafür ist ein API-Schlüssel nötig; die Fortsetzung kostet Tokens. Bestätigungen für Hintergrundaufgaben erscheinen als eigener Hinweis.", "Si l'application s'est fermée ou a redémarré pendant le travail de l'agent, le tour inachevé reprend automatiquement au prochain lancement. Il faut une clé API ; la reprise consomme des tokens. Les confirmations de tâches d'arrière-plan s'affichent dans un bandeau séparé.", "如果应用在代理工作期间关闭或重启，下次启动会自动继续未完成的一轮。这需要 API 密钥，继续会消耗 token。后台任务的确认请求会以独立提示条的形式显示。", "エージェントの作業中にアプリが閉じたり再起動された場合、次回起動時に未完了のターンが自動で再開します。そのには API キーが必要で、トークンを消費します。バックグラウンド タスクの確認は専用のバナーに表示されます。"],
    "обновляется его собственный снимок, а снимки остальных устройств объединяются с локальными темами, оформлением и пресетами. Кнопка «Синхронизировать» запускает обмен сразу. Файлы рабочей папки в облако не копируются, кроме подпапки": ["its own snapshot is updated, while other devices' snapshots are merged with local topics, appearance and presets. The “Sync” button starts the exchange immediately. Working folder files are not copied to the cloud, except the subfolder", "wird der eigene Schnappschuss aktualisiert, die anderen Geräte werden mit lokalen Themen, Design und Presets zusammengeführt. „Synchronisieren“ startet den Austausch sofort. Arbeitsordner-Dateien werden nicht in die Cloud kopiert, außer dem Unterordner", "son propre instantané est mis à jour, tandis que ceux des autres appareils sont fusionnés avec les sujets, l'apparence et les préréglages locaux. Le bouton « Synchroniser » lance l'échange immédiatement. Les fichiers du dossier de travail ne sont pas copiés dans le cloud, sauf le sous-dossier", "会更新自己的快照，同时把其他设备的快照与本地话题、外观和预设合并。“同步”按钮会立即启动交换。工作文件夹中的文件不会复制到云端，除了子文件夹", "自分のスナップショットが更新され、他デバイスのスナップショットはローカルのトピック・外観・プリセットと統合されます。「同期」ボタンで即時交換します。作業フォルダーのファイルは、次のサブフォルダーを除きクラウドへコピーされません:"],
    ". Если оставить поле пустым или папка недоступна, используется основное облачное хранилище из меню «Рабочая папка» (пункт «Выбрать облачное хранилище»). Файлы структуры — описание работы агента, без переписки и без API-ключей.": [". If the field is empty or the folder is unavailable, the main cloud storage from the “Working folder” menu (“Choose cloud storage”) is used. Structure files describe how the agent works — no conversations, no API keys.", ". Ist das Feld leer oder der Ordner nicht verfügbar, wird der Haupt-Cloud-Speicher aus dem Menü „Arbeitsordner“ („Cloud-Speicher wählen“) genutzt. Strukturdateien beschreiben die Arbeit des Agenten — ohne Gespräche und ohne API-Schlüssel.", ". Si le champ est vide ou le dossier inaccessible, le stockage cloud principal du menu « Dossier de travail » (« Choisir un stockage cloud ») est utilisé. Les fichiers de structure décrivent le travail de l'agent, sans conversations ni clés API.", "。若留空或文件夹不可用，则使用“工作文件夹”菜单（“选择云存储”）中的主云存储。结构文件描述代理的工作方式，不含对话，也不含 API 密钥。", "。空欄またはフォルダーが使えない場合は、「作業フォルダー」メニュー（「クラウド ストレージを選択」）のメイン クラウド ストレージを使います。構造ファイルはエージェントの作業内容の説明で、会話も API キーも含みません。"],
    "Чтение и поиск файлов, поиск в интернете и загрузка публичных веб-страниц выполняются без подтверждения. В режиме «Спрашивать» перед сохранением, правкой или командой PowerShell в чате появится кнопка «Разрешить / Отклонить».": ["Reading and searching files, web search and fetching public pages need no confirmation. In “Ask” mode, an “Allow / Decline” button appears in the chat before saving, editing or running a PowerShell command.", "Dateien lesen und suchen, Websuche und das Laden öffentlicher Seiten brauchen keine Bestätigung. Im Modus „Fragen“ erscheint vor Speichern, Ändern oder PowerShell-Befehl die Schaltfläche „Erlauben / Ablehnen“.", "Lire et rechercher des fichiers, chercher sur le web et charger des pages publiques se font sans confirmation. En mode « Demander », un bouton « Autoriser / Refuser » apparaît avant d'enregistrer, modifier ou lancer une commande PowerShell.", "读取与搜索文件、搜索网络及加载公开网页无需确认。在“询问”模式下，保存、修改或执行 PowerShell 命令前，聊天中会出现“允许 / 拒绝”按钮。", "ファイルの読み取り・検索、Web 検索、公開ページの取得は確認なしで実行されます。「確認する」モードでは、保存・編集・PowerShell コマンドの前にチャットへ「許可 / 拒否」ボタンが現れます。"],
    "Полные пути к .exe (по одному в строке) или имена процессов, трафик которых перенаправляется через SOCKS5 WorkSvpn. Изменения применяются сразу: если VPN включён, он будет перезапущен. Неподдерживаемый флаг": ["Full paths to .exe files (one per line) or process names whose traffic goes through SOCKS5 WorkSvpn. Changes apply immediately: if the VPN is on, it restarts. Unsupported flag", "Vollständige Pfade zu .exe-Dateien (einer pro Zeile) oder Prozessnamen, deren Verkehr über SOCKS5 WorkSvpn läuft. Änderungen gelten sofort: bei aktivem VPN wird es neu gestartet. Nicht unterstütztes Flag", "Chemins complets des .exe (un par ligne) ou noms de processus dont le trafic passe par SOCKS5 WorkSvpn. Les modifications s'appliquent immédiatement : si le VPN est actif, il redémarre. Indicateur non pris en charge", "需要经 SOCKS5 WorkSvpn 转发的 .exe 完整路径（每行一个）或进程名。修改立即生效：VPN 开启时会重启。不受支持的参数", ".exe の完全なパス（1 行に 1 つ）または SOCKS5 WorkSvpn を使うプロセス名。変更は即時反映され、VPN が有効なら再起動します。未対応のフラグ"],
    "— по ней агенты учатся друг у друга. Выключите, если не хотите делиться описанием своей работы и рабочими папками с другими устройствами: обмен остановится, локальные файлы останутся на месте.": ["— agents learn from each other with it. Turn it off if you don't want to share how you work and your working folders with other devices: sharing stops, local files stay.", "— damit lernen Agenten voneinander. Schalten Sie es aus, wenn Sie Arbeitsweise und Arbeitsordner nicht mit anderen Geräten teilen wollen: der Austausch stoppt, lokale Dateien bleiben.", "— les agents apprennent les uns des autres grâce à elle. Désactivez-la si vous ne voulez pas partager votre façon de travailler et vos dossiers avec d'autres appareils : l'échange s'arrête, les fichiers locaux restent.", "—— 代理借此互相学习。若不想向其他设备共享工作方式和工作文件夹，请关闭：交换会停止，本地文件保留。", "— これを介してエージェント同士が学び合います。作業内容と作業フォルダーを他デバイスと共有したくない場合はオフにしてください。交換は停止し、ローカル ファイルは残ります。"],
    "— это папка на вашем облачном диске (OneDrive, Яндекс Диск, Google Диск, Dropbox и др.). Выберите папку внутри облачного диска — AI WorkStation создаст в ней хранилище «AI WorkStation Cloud».": ["— a folder on your cloud drive (OneDrive, Yandex Disk, Google Drive, Dropbox, etc.). Pick a folder inside the cloud drive — AI WorkStation will create an “AI WorkStation Cloud” storage there.", "— ein Ordner auf Ihrem Cloud-Laufwerk (OneDrive, Yandex Disk, Google Drive, Dropbox usw.). Wählen Sie einen Ordner darin — AI WorkStation legt dort einen Speicher „AI WorkStation Cloud“ an.", "— un dossier sur votre disque cloud (OneDrive, Yandex Disk, Google Drive, Dropbox, etc.). Choisissez un dossier dans le disque cloud — AI WorkStation y créera un stockage « AI WorkStation Cloud ».", "—— 您云盘中的文件夹（OneDrive、Yandex Disk、Google Drive、Dropbox 等）。请选择云盘内的文件夹——AI WorkStation 会在其中创建“AI WorkStation Cloud”存储。", "— クラウド ドライブ（OneDrive、Yandex Disk、Google Drive、Dropbox など）上のフォルダーです。クラウド ドライブ内のフォルダーを選ぶと、AI WorkStation が「AI WorkStation Cloud」ストレージを作成します。"],
    "Настольное приложение с собственным окном (WebView2). Работает напрямую с DeepSeek API и совместимыми сервисами, без установки Python, Node.js и OpenCode — портативный Python уже в комплекте.": ["A desktop app with its own window (WebView2). Talks directly to DeepSeek API and compatible services, no Python, Node.js or OpenCode to install — portable Python is bundled.", "Desktop-App mit eigenem Fenster (WebView2). Spricht direkt mit DeepSeek API und kompatiblen Diensten, ohne Python, Node.js oder OpenCode zu installieren — portables Python ist dabei.", "Application de bureau avec sa propre fenêtre (WebView2). Communique directement avec DeepSeek API et services compatibles, sans installer Python, Node.js ni OpenCode — un Python portable est fourni.", "拥有独立窗口的桌面应用（WebView2）。直接使用 DeepSeek API 及兼容服务，无需安装 Python、Node.js 和 OpenCode — 便携版 Python 已内置。", "独自ウィンドウを持つデスクトップ アプリ（WebView2）。DeepSeek API と互換サービスに直接接続し、Python・Node.js・OpenCode のインストールは不要（ポータブル Python 同梱）。"],
    "Кнопка с фотоаппаратом сохраняет PNG в эту папку. Если оставить поле пустым или папка недоступна, используется стандартная папка «Изображения». В обычном браузере скриншоты недоступны.": ["The camera button saves a PNG to this folder. If the field is empty or unavailable, the standard “Pictures” folder is used. Screenshots are not available in a regular browser.", "Die Kamera-Schaltfläche speichert PNG in diesem Ordner. Ist das Feld leer oder nicht verfügbar, wird der Standardordner „Bilder“ genutzt. In einem regulären Browser sind Screenshots nicht verfügbar.", "Le bouton appareil photo enregistre un PNG dans ce dossier. Si le champ est vide ou inaccessible, le dossier « Images » est utilisé. Les captures ne sont pas disponibles dans un navigateur classique.", "相机按钮会把 PNG 保存到该文件夹。若留空或文件夹不可用，则使用系统“图片”文件夹。普通浏览器中无法截图。", "カメラ ボタンは PNG をこのフォルダーに保存します。空欄またはフォルダーが使えない場合は標準の「ピクチャ」フォルダーを使います。通常のブラウザーではスクリーンショットは使えません。"],
    "рядом с программой (в открытом виде). Ключ из DeepSeek Harness или переменной окружения в этот файл не копируется: приложение берёт его оттуда на лету, пока он там есть. Для DeepSeek:": ["next to the app (in plain text). A key from DeepSeek Harness or an environment variable is not copied here: the app reads it on the fly while it is there. For DeepSeek:", "neben der App (im Klartext). Ein Schlüssel aus DeepSeek Harness oder einer Umgebungsvariable wird nicht kopiert: die App liest ihn direkt, solange er dort ist. Für DeepSeek:", "à côté de l'application (en clair). Une clé de DeepSeek Harness ou d'une variable d'environnement n'est pas copiée ici : l'application la lit à la volée. Pour DeepSeek :", "位于程序旁（明文）。来自 DeepSeek Harness 或环境变量的密钥不会复制到此文件：应用会在其存在时即时读取。DeepSeek 请填：", "アプリの隣（平文）。DeepSeek Harness や環境変数のキーはここにコピーされません（ある間だけその場で読み込みます）。DeepSeek の場合："],
    "Пресет задаёт инструменты агента и дополнительные инструкции. Нажмите на карточку, чтобы сделать режим режимом по умолчанию для следующих задач. Изменения пресетов применяются сразу.": ["A preset defines the agent's tools and extra instructions. Click a card to make that mode the default for upcoming tasks. Preset changes apply immediately.", "Ein Preset legt Werkzeuge und Zusatzanweisungen des Agenten fest. Klicken Sie auf eine Karte, um den Modus zur Voreinstellung zu machen. Änderungen gelten sofort.", "Un préréglage définit les outils et instructions de l'agent. Cliquez sur une carte pour en faire le mode par défaut. Les modifications s'appliquent immédiatement.", "预设决定代理的工具与附加指令。点击卡片可将该模式设为后续任务的默认模式。预设修改立即生效。", "プリセットがエージェントのツールと追加指示を決めます。カードをクリックするとそのモードが既定になります。変更は即時反映されます。"],
    ". Через него AI WorkStation подключает настоящий Computer Use (CUA) как инструменты агента. Если поле пустое, приложение попробует найти DeepSeek Harness само.": [". Through it AI WorkStation connects real Computer Use (CUA) as agent tools. If the field is empty, the app will try to find DeepSeek Harness itself.", ". Darüber bindet AI WorkStation echtes Computer Use (CUA) als Agenten-Werkzeuge an. Ist das Feld leer, sucht die App DeepSeek Harness selbst.", ". Via lui, AI WorkStation connecte un vrai Computer Use (CUA) comme outils de l'agent. Si le champ est vide, l'application cherchera DeepSeek Harness seule.", "。通过它，AI WorkStation 将真正的 Computer Use（CUA）接入为代理工具。若留空，应用会自行寻找 DeepSeek Harness。", "。これを通じて AI WorkStation は本物の Computer Use (CUA) をエージェント ツールとして接続します。空欄の場合は DeepSeek Harness を自動で探します。"],
    "Программы, документы, папки и ссылки открываются стандартными средствами Windows. Для ссылки вставьте адрес вручную (http://, https:// или mailto:).": ["Apps, documents, folders and links open with standard Windows tools. For a link, paste the address manually (http://, https:// or mailto:).", "Programme, Dokumente, Ordner und Links werden mit Windows-Standardmitteln geöffnet. Für einen Link die Adresse manuell einfügen (http://, https:// oder mailto:).", "Programmes, documents, dossiers et liens s'ouvrent avec les outils Windows standard. Pour un lien, collez l'adresse manuellement (http://, https:// ou mailto:).", "程序、文档、文件夹和链接通过 Windows 标准方式打开。链接请手动粘贴地址（http://、https:// 或 mailto:）。", "アプリ、ドキュメント、フォルダー、リンクは Windows の標準機能で開きます。リンクはアドレスを手動で貼り付けてください（http://、https://、mailto:）。"],
    "У каждого виджета есть кнопка сворачивания в строку и кнопки перемещения ↑/↓. Порядок и свёрнутость сохраняются, в том числе для новых виджетов.": ["Every widget has a collapse-to-line button and ↑/↓ move buttons. Order and collapsed state are saved, including for new widgets.", "Jedes Widget hat eine Einklapp-Schaltfläche und ↑/↓-Schaltflächen. Reihenfolge und Zustand werden gespeichert, auch für neue Widgets.", "Chaque widget a un bouton pour réduire en ligne et des boutons ↑/↓. L'ordre et l'état réduit sont mémorisés, y compris pour les nouveaux widgets.", "每个小组件都有折叠为一行及 ↑/↓ 移动按钮。顺序与折叠状态会被保存，新加入的小组件同样适用。", "各ウィジェットには 1 行に折りたたむボタンと ↑/↓ 移動ボタンがあります。順序と折りたたみ状態は新規ウィジェットも含めて保存されます。"],
    "(та же, что и для структур работы), забирает оттуда файлы о работе с памятью других устройств с подключённым совместным обучением (например,": ["(same as for work structures), fetches memory-handling files of other devices with shared learning enabled (e.g.", "(wie bei den Arbeitsstrukturen), holt dort Dateien zur Speicherarbeit anderer Geräte mit aktiviertem gemeinsamen Lernen (z. B.", "(comme pour les structures), récupère les fichiers sur la mémoire d'autres appareils avec apprentissage partagé (ex.", "（与工作结构相同），获取已开启共同学习的其他设备的记忆处理文件（例如", "（作業構造と同じ）、共同学習を有効にした他デバイスのメモリ操作ファイルを取得します（例："],
    "Агент будет знать ваш логин и сможет проверять ваши репозитории, issues и PR. Можно ввести ник или вставить ссылку на профиль GitHub.": ["The agent will know your login and can check your repositories, issues and PRs. Enter a nickname or paste a GitHub profile link.", "Der Agent kennt Ihren Login und kann Ihre Repositories, Issues und PRs prüfen. Nickname eingeben oder GitHub-Profil-Link einfügen.", "L'agent connaîtra votre login et pourra vérifier vos dépôts, issues et PR. Saisissez un pseudo ou un lien de profil GitHub.", "代理将知道你的登录名，并可检查你的仓库、issue 和 PR。可输入昵称或粘贴 GitHub 主页链接。", "エージェントはログイン名を認識し、リポジトリ・issue・PR を確認できます。ニックネームまたは GitHub プロフィールのリンクを入力してください。"],
    ". Команды PowerShell запускаются в этой папке с правами вашей учётной записи, поэтому подтверждайте только понятные действия.": [". PowerShell commands run in this folder with your account's rights, so confirm only actions you understand.", ". PowerShell-Befehle laufen in diesem Ordner mit Ihren Rechten — bestätigen Sie nur verstandene Aktionen.", ". Les commandes PowerShell s'exécutent dans ce dossier avec vos droits : ne confirmez que ce que vous comprenez.", "。PowerShell 命令以此账户权限在此文件夹中运行，因此只确认你理解的操作为好。", "。PowerShell コマンドはこのフォルダーでご自身の権限で実行されます。理解できる操作のみ確認してください。"],
    ". Если ключ уже есть в DeepSeek Harness или в переменной окружения, приложение подхватит его само — вводить заново не нужно.": [". If the key is already in DeepSeek Harness or an environment variable, the app picks it up itself — no need to re-enter.", ". Ist der Schlüssel schon in DeepSeek Harness oder einer Umgebungsvariable, übernimmt die App ihn selbst — keine Neueingabe nötig.", ". Si la clé existe déjà dans DeepSeek Harness ou une variable d'environnement, l'application la reprend — inutile de la ressaisir.", "。如果密钥已在 DeepSeek Harness 或环境变量中，应用会自动读取 — 无需重新输入。", "。キーが DeepSeek Harness または環境変数にある場合、アプリが自動で読み込みます（再入力不要）。"],
    "Каждое устройство, подключённое к этой папке, автоматически синхронизируется, пока приложение открыто: каждые полминуты в": ["Every device connected to this folder syncs automatically while the app is open: every half minute into", "Jedes mit diesem Ordner verbundene Gerät synchronisiert automatisch, solange die App offen ist: alle halbe Minute in", "Chaque appareil connecté à ce dossier se synchronise automatiquement tant que l'application est ouverte : toutes les 30 secondes vers", "连接到该文件夹的每台设备在应用打开时自动同步：每半分钟写入", "このフォルダーに接続した各デバイスは、アプリが開いている間、30 秒ごとに自動同期します:"],
    ", забирает оттуда файлы структур работы других устройств с подключённым совместным обучением (например,": [", fetches work-structure files of other devices with shared learning enabled (e.g.", ", holt dort Arbeitsstruktur-Dateien anderer Geräte mit aktiviertem gemeinsamen Lernen (z. B.", ", récupère les fichiers de structure d'autres appareils avec apprentissage partagé (ex.", "，获取已开启共同学习的其他设备的工作结构文件（例如", "、共同学習を有効にした他デバイスの作業構造ファイルを取得します（例："],
    "Пока нет своих пресетов. Создайте режим под свою задачу — например, «Ревью кода» или «Только текст».": ["No custom presets yet. Create a mode for your task — e.g. “Code review” or “Text only”.", "Noch keine eigenen Presets. Erstellen Sie einen Modus — z. B. „Code-Review“ oder „Nur Text“.", "Aucun préréglage personnalisé. Créez un mode — ex. « Revue de code » ou « Texte seul ».", "还没有自定义预设。为你的任务创建一个模式 — 例如“代码审查”或“仅文本”。", "カスタム プリセットはまだありません。「コードレビュー」や「テキストのみ」など、用途別のモードを作成してください。"],
    "Действует во всех диалогах. Дополнительные инструкции выбранного пресета агента добавляются к нему.": ["Applies to all conversations. The selected agent preset's extra instructions are added to it.", "Gilt für alle Dialoge. Die Zusatzanweisungen des gewählten Presets kommen hinzu.", "S'applique à toutes les conversations. Les instructions du préréglage choisi s'y ajoutent.", "适用于所有对话。所选代理预设的附加指令会一并生效。", "すべての会話に適用されます。選択したプリセットの追加指示が加わります。"],
    "Плагины — это локальные JS-расширения интерфейса. Устанавливайте только те, которым доверяете.": ["Plugins are local JS extensions of the interface. Install only ones you trust.", "Plugins sind lokale JS-Erweiterungen der Oberfläche. Installieren Sie nur vertrauenswürdige.", "Les plugins sont des extensions JS locales de l'interface. N'installez que ceux que vous trustez.", "插件是界面的本地 JS 扩展。只安装你信任的插件。", "プラグインはインターフェースのローカル JS 拡張です。信頼できるものだけをインストールしてください。"],
    "Агент сможет читать, искать и изменять файлы только внутри этой папки. Пустое поле — папка": ["The agent can read, search and edit files only inside this folder. Empty field — folder", "Der Agent kann Dateien nur in diesem Ordner lesen, suchen und ändern. Leeres Feld — Ordner", "L'agent ne peut lire, chercher et modifier des fichiers que dans ce dossier. Champ vide — dossier", "代理只能在此文件夹内读取、搜索和修改文件。留空 — 文件夹", "エージェントはこのフォルダー内でのみファイルを読み取り・検索・変更できます。空欄 — フォルダー"],
    "Например: проверяй код, ищи ошибки и пробелы в тестах; перед изменениями спрашивай.": ["e.g. review the code, look for bugs and test gaps; ask before making changes.", "z. B. prüfe den Code, finde Fehler und Testlücken; frage vor Änderungen.", "ex. vérifie le code, cherche les bugs et les trous de tests ; demande avant de modifier.", "例如：检查代码，查找错误与测试缺口；修改前先询问。", "例：コードを確認し、バグとテスト不足を探し、変更前に確認してください。"],
    "Например: отвечай кратко и по-русски. Оставьте пустым для стандартного поведения.": ["e.g. answer briefly and in Russian. Leave empty for default behaviour.", "z. B. antworte kurz und auf Russisch. Leer lassen für Standardverhalten.", "ex. réponds brièvement et en russe. Laissez vide pour le comportement par défaut.", "例如：用俄语简短回答。留空则使用默认行为。", "例：ロシア語で簡潔に答えてください。空欄で既定の動作になります。"],
    "Значения берутся из стандартных API Windows и обновляются автоматически.": ["Values come from standard Windows APIs and update automatically.", "Werte stammen aus Standard-Windows-APIs und aktualisieren sich automatisch.", "Les valeurs proviennent des API Windows standard et se mettent à jour automatiquement.", "数值来自 Windows 标准 API 并自动更新。", "値は Windows の標準 API から取得し、自動的に更新されます。"],
    "Инструменты и дополнительные инструкции агента задаёт выбранный пресет.": ["The selected preset defines the agent's tools and extra instructions.", "Das gewählte Preset legt Werkzeuge und Zusatzanweisungen des Agenten fest.", "Le préréglage choisi définit les outils et instructions de l'agent.", "所选预设决定代理的工具与附加指令。", "選択したプリセットがエージェントのツールと追加指示を決めます。"],
    "Ключ, введённый здесь, сохраняется только на этом компьютере — в файле": ["The key entered here is stored only on this computer — in the file", "Der hier eingegebene Schlüssel wird nur auf diesem Computer gespeichert — in der Datei", "La clé saisie ici n'est enregistrée que sur cet ordinateur — dans le fichier", "此处输入的密钥只保存在本机 — 文件", "ここで入力したキーはこのコンピューターにのみ保存されます — ファイル"],
    "Если не выбрать ни одного, агент будет отвечать только текстом.": ["If none are selected, the agent answers with text only.", "Ohne Auswahl antwortet der Agent nur mit Text.", "Sans sélection, l'agent répond uniquement par du texte.", "若一个都不选，代理将只以文本回答。", "選択しない場合、エージェントはテキストのみで回答します。"],
    "Устанавливайте, включайте и отключайте плагины AI WorkStation": ["Install, enable and disable AI WorkStation plugins", "AI WorkStation-Plugins installieren, aktivieren und deaktivieren", "Installer, activer et désactiver les plugins AI WorkStation", "安装、启用与禁用 AI WorkStation 插件", "AI WorkStation プラグインをインストール・有効化・無効化"],
    "Объедините историю диалогов, тему оформления и пресеты агента": ["Combine conversation history, appearance theme and agent presets", "Gesprächsverlauf, Design-Thema und Agenten-Presets zusammenführen", "Combiner l'historique, le thème et les préréglages de l'agent", "合并对话历史、外观主题与代理预设", "会話履歴・外観テーマ・エージェント プリセットを統合"],
    "Включён — обмениваться структурами с другими устройствами": ["On — share structures with other devices", "An — Strukturen mit anderen Geräten austauschen", "Activé — partager les structures avec d'autres appareils", "已启用 — 与其他设备共享结构", "有効 — 他デバイスと構造を共有"],
    "Когда режим включён, AI WorkStation отправляет свой файл": ["When the mode is on, AI WorkStation sends its file", "Ist der Modus an, sendet AI WorkStation seine Datei", "Quand le mode est activé, AI WorkStation envoie son fichier", "开启后，AI WorkStation 会将本机文件", "モードが有効な間、AI WorkStation は自身のファイルを送信します"],
    "удаляется автоматически; настройки VPN хранятся в папке": ["is deleted automatically; VPN settings are stored in the folder", "wird automatisch gelöscht; VPN-Einstellungen liegen im Ordner", "est supprimé automatiquement ; les réglages VPN sont dans le dossier", "会自动删除；VPN 设置保存在文件夹", "自動的に削除されます。VPN 設定はフォルダーに保存されます"],
    "Добавьте виджет на стандартных возможностях Windows": ["Add a widget using standard Windows features", "Widget mit Standard-Windows-Funktionen hinzufügen", "Ajouter un widget avec les fonctions Windows standard", "使用 Windows 标准功能添加小组件", "Windows の標準機能でウィジェットを追加"],
    "C:\\Program Files\\...\\app.exe, папка или https://...": ["C:\\Program Files\\...\\app.exe, folder or https://...", "C:\\Program Files\\...\\app.exe, Ordner oder https://...", "C:\\Program Files\\...\\app.exe, dossier ou https://...", "C:\\Program Files\\...\\app.exe、文件夹或 https://...", "C:\\Program Files\\...\\app.exe、フォルダー、または https://..."],
    "Автопродолжать прерванные задачи после перезапуска": ["Auto-continue interrupted tasks after restart", "Unterbrochene Aufgaben nach Neustart fortsetzen", "Reprendre automatiquement les tâches interrompues", "重启后自动继续中断的任务", "再起動後に中断したタスクを自動再開"],
    "Ярлык Windows — программа, файл, папка или ссылка": ["Windows shortcut — app, file, folder or link", "Windows-Verknüpfung — Programm, Datei, Ordner oder Link", "Raccourci Windows — programme, fichier, dossier ou lien", "Windows 快捷方式 — 程序、文件、文件夹或链接", "Windows ショートカット — アプリ、ファイル、フォルダー、リンク"],
    "Включён — обмениваться файлами о работе с памятью": ["On — share memory-handling files", "An — Dateien zur Speicherarbeit austauschen", "Activé — partager les fichiers sur la mémoire", "已启用 — 共享记忆处理文件", "有効 — メモリ操作ファイルを共有"],
    "Автор идеи и оригинального проекта — Adam Noue (": ["Author of the idea and original project — Adam Noue (", "Idee und Originalprojekt — Adam Noue (", "Idée et projet original — Adam Noue (", "创意与原项目作者 — Adam Noue（", "アイデアおよびオリジナル プロジェクト — Adam Noue（"],
    "— она нужна другим клиентам как общая память.": ["— other clients need it as shared memory.", "— andere Clients brauchen sie als gemeinsamen Speicher.", "— les autres clients en ont besoin comme mémoire commune.", "——其他客户端需要它作为共享记忆。", "— 他のクライアントが共有メモリとして必要とします。"],
    "Спрашивать перед записью, правкой и командами": ["Ask before writing, editing and commands", "Vor Schreiben, Ändern und Befehlen fragen", "Demander avant écriture, modification et commandes", "写入、修改与执行命令前询问", "書き込み・編集・コマンド前に確認"],
    "Терминалы работают, пока открыто приложение.": ["Terminals run while the app is open.", "Terminals laufen, solange die App geöffnet ist.", "Les terminaux fonctionnent tant que l'application est ouverte.", "终端在应用打开期间保持运行。", "ターミナルはアプリを開いている間だけ動作します。"],
    "Режим совместного обучения структуре работы": ["Shared work-structure learning mode", "Modus: gemeinsames Lernen der Arbeitsstruktur", "Mode d'apprentissage partagé de la structure", "共同学习工作结构模式", "作業構造の共同学習モード"],
    "Режим совместного обучения работе с памятью": ["Shared memory-handling learning mode", "Modus: gemeinsames Lernen der Speicherarbeit", "Mode d'apprentissage partagé de la mémoire", "共同学习记忆处理模式", "メモリ操作の共同学習モード"],
    "по умолчанию — основное облачное хранилище": ["default — main cloud storage", "standardmäßig — Haupt-Cloud-Speicher", "par défaut — stockage cloud principal", "默认 — 主云存储", "既定 — メイン クラウド ストレージ"],
    "AI WorkStation для Windows · версия 1.0.1a": ["AI WorkStation for Windows · version 1.0.1a", "AI WorkStation für Windows · Version 1.0.1a", "AI WorkStation pour Windows · version 1.0.1a", "AI WorkStation Windows 版 · 版本 1.0.1a", "AI WorkStation for Windows · バージョン 1.0.1a"],
    "Подключение, агент, пресеты и оформление": ["Connection, agent, presets and appearance", "Verbindung, Agent, Presets und Design", "Connexion, agent, préréglages et apparence", "连接、代理、预设与外观", "接続・エージェント・プリセット・外観"],
    "Текст, который будет виден в виджете": ["Text shown in the widget", "Text, der im Widget sichtbar ist", "Texte affiché dans le widget", "小组件中显示的文字", "ウィジェットに表示するテキスト"],
    "Совместное обучение структуре работы": ["Shared learning of work structure", "Gemeinsames Lernen der Arbeitsstruktur", "Apprentissage partagé de la structure de travail", "共同学习工作结构", "作業構造の共同学習"],
    "Совместное обучение работе с памятью": ["Shared learning of memory handling", "Gemeinsames Lernen der Speicherarbeit", "Apprentissage partagé de la gestion de mémoire", "共同学习记忆处理", "メモリ操作の共同学習"],
    "Получить список моделей у провайдера": ["Fetch model list from provider", "Modellliste vom Anbieter abrufen", "Récupérer la liste des modèles du fournisseur", "从提供商获取模型列表", "プロバイダーからモデル一覧を取得"],
    "можно сворачивать и менять местами": ["can be collapsed and reordered", "lassen sich einklappen und umsortieren", "peuvent être réduits et réordonnés", "可折叠与重新排序", "折りたたみ・並べ替え可"],
    "Нажмите «Создать уникальный адрес»": ["Click “Create a unique address”", "Klicken Sie auf „Eindeutige Adresse erstellen“", "Cliquez sur « Créer une adresse unique »", "点击“生成唯一地址”", "「固有アドレスを作成」を押してください"],
    "Подключиться к другому устройству": ["Connect to another device", "Mit einem anderen Gerät verbinden", "Se connecter à un autre appareil", "连接到另一台设备", "別のデバイスに接続"],
    "Например: Блокнот или Загрузка ЦП": ["e.g. Notepad or CPU load", "z. B. Notepad oder CPU-Auslastung", "ex. Bloc-notes ou Charge CPU", "例如：记事本或 CPU 占用", "例：メモ帳 または CPU 使用率"],
    "Нажмите «Создать уникальный ключ»": ["Click “Create a unique key”", "Klicken Sie auf „Eindeutigen Schlüssel erstellen“", "Cliquez sur « Créer une clé unique »", "点击“生成唯一密钥”", "「固有キーを作成」を押してください"],
    "Выбрать папку облачного хранилища": ["Choose cloud storage folder", "Cloud-Speicher-Ordner wählen", "Choisir le dossier du stockage cloud", "选择云存储文件夹", "クラウド ストレージのフォルダーを選択"],
    "DeepSeek Harness для Computer Use": ["DeepSeek Harness for Computer Use", "DeepSeek Harness für Computer Use", "DeepSeek Harness pour Computer Use", "用于 Computer Use 的 DeepSeek Harness", "Computer Use 用 DeepSeek Harness"],
    "Фоновая задача просит разрешение": ["A background task asks for permission", "Eine Hintergrundaufgabe bittet um Erlaubnis", "Une tâche en arrière-plan demande une autorisation", "后台任务请求权限", "バックグラウンド タスクが許可を求めています"],
    "Подтверждение изменений и команд": ["Confirmation of changes and commands", "Bestätigung von Änderungen und Befehlen", "Confirmation des modifications et commandes", "确认修改与命令", "変更とコマンドの確認"],
    "Команда для активного терминала…": ["Command for the active terminal…", "Befehl für das aktive Terminal…", "Commande pour le terminal actif…", "输入当前终端的命令…", "アクティブなターミナルへのコマンド…"],
    "Установленные плагины и каталог": ["Installed plugins and catalog", "Installierte Plugins und Katalog", "Plugins installés et catalogue", "已安装插件与目录", "インストール済みプラグインとカタログ"],
    "Установить плагин из ZIP-архива": ["Install plugin from ZIP archive", "Plugin aus ZIP-Archiv installieren", "Installer un plugin depuis une archive ZIP", "从 ZIP 包安装插件", "ZIP からプラグインをインストール"],
    "Перенести данные в новую папку?": ["Move data to the new folder?", "Daten in den neuen Ordner verschieben?", "Déplacer les données vers le nouveau dossier ?", "将数据迁移到新文件夹？", "データを新しいフォルダーへ移動しますか？"],
    "Обновить баланс, курс и расходы": ["Refresh balance, rate and spending", "Guthaben, Kurs und Ausgaben aktualisieren", "Actualiser solde, taux et dépenses", "刷新余额、汇率与支出", "残高・レート・支出を更新"],
    "Что такое облачное хранилище?": ["What is cloud storage?", "Was ist Cloud-Speicher?", "Qu'est-ce que le stockage cloud ?", "什么是云存储？", "クラウド ストレージとは？"],
    "Рабочая папка и подтверждения": ["Working folder and confirmations", "Arbeitsordner und Bestätigungen", "Dossier de travail et confirmations", "工作文件夹与确认", "作業フォルダーと確認"],
    "Облачное хранилище не выбрано": ["No cloud storage selected", "Kein Cloud-Speicher gewählt", "Aucun stockage cloud choisi", "未选择云存储", "クラウド ストレージ未選択"],
    "Облачное хранилище для обмена": ["Cloud storage for sharing", "Cloud-Speicher für den Austausch", "Stockage cloud pour l'échange", "用于共享的云存储", "共有用クラウド ストレージ"],
    "Автопроверка действий моделью": ["Model-based action check", "Modellgesteuerte Aktionsprüfung", "Vérification des actions par le modèle", "模型自动校验操作", "モデルによる操作チェック"],
    "Что такое облачное хранилище": ["What is cloud storage", "Was ist Cloud-Speicher", "Qu'est-ce que le stockage cloud", "什么是云存储", "クラウド ストレージとは"],
    "Выбрать рабочую папку агента": ["Choose agent working folder", "Arbeitsordner des Agenten wählen", "Choisir le dossier de travail de l'agent", "选择代理工作文件夹", "エージェントの作業フォルダーを選択"],
    "Выбрать папку для скриншотов": ["Choose screenshots folder", "Ordner für Screenshots wählen", "Choisir le dossier des captures", "选择截图文件夹", "スクリーンショット フォルダーを選択"],
    "Папка, внутри которой лежит": ["Folder that contains", "Ordner, der enthält", "Dossier contenant", "包含该内容的文件夹", "格納先フォルダー"],
    "Выбрать облачное хранилище": ["Choose cloud storage", "Cloud-Speicher wählen", "Choisir un stockage cloud", "选择云存储", "クラウド ストレージを選択"],
    "Перейти к пресетам агента": ["Go to agent presets", "Zu den Agenten-Presets", "Aller aux préréglages de l'agent", "前往代理预设", "エージェント プリセットへ"],
    "Дополнительные инструкции": ["Additional instructions", "Zusätzliche Anweisungen", "Instructions supplémentaires", "附加指令", "追加指示"],
    "<имя>_memory_structure.md": ["<name>_memory_structure.md", "<Name>_memory_structure.md", "<nom>_memory_structure.md", "<name>_memory_structure.md", "<名前>_memory_structure.md"],
    "(по одному пути в строке)": ["(one path per line)", "(ein Pfad pro Zeile)", "(un chemin par ligne)", "（每行一个路径）", "（1 行に 1 パス）"],
    "Создать уникальный адрес": ["Create a unique address", "Eindeutige Adresse erstellen", "Créer une adresse unique", "生成唯一地址", "固有アドレスを作成"],
    "Рабочая папка не выбрана": ["No working folder selected", "Kein Arbeitsordner gewählt", "Aucun dossier de travail choisi", "未选择工作文件夹", "作業フォルダー未選択"],
    "Путь облачного хранилища": ["Cloud storage path", "Pfad zum Cloud-Speicher", "Chemin du stockage cloud", "云存储路径", "クラウド ストレージのパス"],
    "например deepseek-flash": ["e.g. deepseek-flash", "z. B. deepseek-flash", "ex. deepseek-flash", "例如 deepseek-flash", "例：deepseek-flash"],
    "Создать уникальный ключ": ["Create a unique key", "Eindeutigen Schlüssel erstellen", "Créer une clé unique", "生成唯一密钥", "固有キーを作成"],
    "Отключить синхронизацию": ["Disable sync", "Synchronisierung deaktivieren", "Désactiver la synchronisation", "关闭同步", "同期を無効化"],
    "Нет открытых терминалов": ["No open terminals", "Keine offenen Terminals", "Aucun terminal ouvert", "没有打开的终端", "開いているターミナルなし"],
    "Выполнять автоматически": ["Run automatically", "Automatisch ausführen", "Exécuter automatiquement", "自动执行", "自動実行"],
    "<имя>_work_structure.md": ["<name>_work_structure.md", "<Name>_work_structure.md", "<nom>_work_structure.md", "<name>_work_structure.md", "<名前>_work_structure.md"],
    ") и пересобирает сводку": [") and rebuilds the summary", ") und baut die Zusammenfassung neu", ") et reconstruit le résumé", "）并重建汇总", "）を再構築します"],
    "Рабочая папка и задачи": ["Working folder and tasks", "Arbeitsordner und Aufgaben", "Dossier de travail et tâches", "工作文件夹与任务", "作業フォルダーとタスク"],
    "Выбрать папку локально": ["Choose folder locally", "Ordner lokal wählen", "Choisir un dossier local", "选择本地文件夹", "ローカル フォルダーを選択"],
    "Адрес этого устройства": ["Address of this device", "Adresse dieses Geräts", "Adresse de cet appareil", "本设备地址", "このデバイスのアドレス"],
    ", а также любые другие": [", as well as any other", ", sowie alle anderen", ", ainsi que tout autre", "，以及任意其他", "、およびその他の"],
    "Ответы AI WorkStation": ["AI WorkStation answers", "AI WorkStation Antworten", "Réponses AI WorkStation", "AI WorkStation 回答", "AI WorkStation の回答"],
    "Ключ этого устройства": ["Key of this device", "Schlüssel dieses Geräts", "Clé de cet appareil", "本设备密钥", "このデバイスのキー"],
    "QR-код DonationAlerts": ["DonationAlerts QR code", "DonationAlerts-QR-Code", "QR code DonationAlerts", "DonationAlerts 二维码", "DonationAlerts QR コード"],
    "GitHub и Computer Use": ["GitHub and Computer Use", "GitHub und Computer Use", "GitHub et Computer Use", "GitHub 与 Computer Use", "GitHub と Computer Use"],
    "Рабочая папка агента": ["Agent working folder", "Arbeitsordner des Agenten", "Dossier de travail de l'agent", "代理工作文件夹", "エージェントの作業フォルダー"],
    "Провайдер и API-ключ": ["Provider and API key", "Anbieter und API-Schlüssel", "Fournisseur et clé API", "提供商与 API 密钥", "プロバイダーと API キー"],
    "Постоянные терминалы": ["Persistent terminals", "Dauerhafte Terminals", "Terminaux persistants", "常驻终端", "常設ターミナル"],
    "Например, Ревью кода": ["e.g. Code review", "z. B. Code-Review", "ex. Revue de code", "例如：代码审查", "例：コードレビュー"],
    "Добавить свой виджет": ["Add your own widget", "Eigenes Widget hinzufügen", "Ajouter votre widget", "添加自定义小组件", "カスタムウィジェットを追加"],
    "Проверяю состояние…": ["Checking status…", "Status wird geprüft…", "Vérification de l'état…", "正在检查状态…", "状態を確認中…"],
    "Для чего этот режим": ["What this mode is for", "Wofür dieser Modus ist", "À quoi sert ce mode", "此模式用途", "このモードの用途"],
    "например, username": ["e.g. username", "z. B. username", "ex. username", "例如：username", "例：username"],
    "Установить из ZIP…": ["Install from ZIP…", "Aus ZIP installieren…", "Installer depuis ZIP…", "从 ZIP 安装…", "ZIP からインストール…"],
    "Слить и объединить": ["Merge and combine", "Zusammenführen und vereinen", "Fusionner et combiner", "合并并汇总", "統合してまとめる"],
    "Путь рабочей папки": ["Working folder path", "Pfad des Arbeitsordners", "Chemin du dossier de travail", "工作文件夹路径", "作業フォルダーのパス"],
    "Облачное хранилище": ["Cloud storage", "Cloud-Speicher", "Stockage cloud", "云存储", "クラウド ストレージ"],
    "Инструменты агента": ["Agent tools", "Agenten-Werkzeuge", "Outils de l'agent", "代理工具", "エージェントツール"],
    "Автор: Adam Noue ·": ["Author: Adam Noue ·", "Autor: Adam Noue ·", "Auteur : Adam Noue ·", "作者：Adam Noue ·", "作者：Adam Noue ·"],
    "14 px — компактный": ["14 px — compact", "14 px — kompakt", "14 px — compact", "14 px — 紧凑", "14 px — コンパクト"],
    "(экспериментально)": ["(experimental)", "(experimentell)", "(expérimental)", "（实验性）", "（実験的）"],
    "Слияние устройств": ["Device merge", "Geräte zusammenführen", "Fusion d'appareils", "设备合并", "デバイス統合"],
    "Короткое описание": ["Short description", "Kurzbeschreibung", "Description courte", "简短描述", "短い説明"],
    "Как это работает.": ["How it works.", "So funktioniert es.", "Comment ça marche.", "工作原理。", "仕組み。"],
    "Инструкции модели": ["Model instructions", "Modellanweisungen", "Instructions du modèle", "模型指令", "モデル指示"],
    "Закрыть терминалы": ["Close terminals", "Terminals schließen", "Fermer les terminaux", "关闭终端", "ターミナルを閉じる"],
    "15,5 px — обычный": ["15.5 px — normal", "15,5 px — normal", "15,5 px — normal", "15.5 px — 标准", "15.5 px — 標準"],
    "в облачную папку": ["to the cloud folder", "in den Cloud-Ordner", "vers le dossier cloud", "到云端文件夹", "クラウドフォルダーへ"],
    "Сохранить пресет": ["Save preset", "Preset speichern", "Enregistrer le préréglage", "保存预设", "プリセットを保存"],
    "Синхронизировать": ["Sync", "Synchronisieren", "Synchroniser", "同步", "同期"],
    "Разделы плагинов": ["Plugin sections", "Plugin-Bereiche", "Sections des plugins", "插件分区", "プラグインセクション"],
    "Разделы настроек": ["Settings sections", "Einstellungsbereiche", "Sections des paramètres", "设置分区", "設定セクション"],
    "Пользовательские": ["Custom", "Benutzerdefiniert", "Personnalisés", "自定义", "カスタム"],
    "Например, Москва": ["e.g. Moscow", "z. B. Moskau", "ex. Moscou", "例如：莫斯科", "例：モスクワ"],
    "Закрыть редактор": ["Close editor", "Editor schließen", "Fermer l'éditeur", "关闭编辑器", "エディターを閉じる"],
    "Закрыть окно тем": ["Close themes window", "Themenfenster schließen", "Fermer la fenêtre des thèmes", "关闭主题窗口", "テーマウィンドウを閉じる"],
    "Адрес устройства": ["Device address", "Geräteadresse", "Adresse de l'appareil", "设备地址", "デバイスアドレス"],
    "+ Новый терминал": ["+ New terminal", "+ Neues Terminal", "+ Nouveau terminal", "+ 新终端", "+ 新しいターミナル"],
    "Ключ устройства": ["Device key", "Geräteschlüssel", "Clé de l'appareil", "设备密钥", "デバイスキー"],
    "Автоопределение": ["Auto-detect", "Automatische Erkennung", "Détection automatique", "自动检测", "自動検出"],
    "18 px — крупный": ["18 px — large", "18 px — groß", "18 px — grand", "18 px — 大", "18 px — 大"],
    "Это устройство": ["This device", "Dieses Gerät", "Cet appareil", "本设备", "このデバイス"],
    "Фоновые задачи": ["Background tasks", "Hintergrundaufgaben", "Tâches en arrière-plan", "后台任务", "バックグラウンドタスク"],
    "Удалить пресет": ["Delete preset", "Preset löschen", "Supprimer le préréglage", "删除预设", "プリセットを削除"],
    "Стрит-классика": ["Street classic", "Street-Klassiker", "Classique urbain", "街头经典", "ストリートクラシック"],
    "Пресеты агента": ["Agent presets", "Agenten-Presets", "Préréglages de l'agent", "代理预设", "エージェント プリセット"],
    "Агентный режим": ["Agent mode", "Agentenmodus", "Mode agent", "代理模式", "エージェントモード"],
    "GitHub-аккаунт": ["GitHub account", "GitHub-Konto", "Compte GitHub", "GitHub 账户", "GitHub アカウント"],
    "+ Новый пресет": ["+ New preset", "+ Neues Preset", "+ Nouveau préréglage", "+ 新预设", "+ 新規プリセット"],
    "Установленные": ["Installed", "Installiert", "Installés", "已安装", "インストール済み"],
    "Розовый спрей": ["Pink spray", "Rosa Spray", "Spray rose", "粉色喷漆", "ピンクスプレー"],
    "Рабочая папка": ["Working folder", "Arbeitsordner", "Dossier de travail", "工作文件夹", "作業フォルダー"],
    "Рабочая Папка": ["Working Folder", "Arbeitsordner", "Dossier de travail", "工作文件夹", "作業フォルダー"],
    "РЕЖИМ Агента": ["AGENT MODE", "AGENT-MODUS", "MODE AGENT", "代理模式", "エージェントモード"],
    "Новый пресет": ["New preset", "Neues Preset", "Nouveau préréglage", "新预设", "新規プリセット"],
    "Национальные": ["National", "National", "Nationaux", "民族风", "ナショナル"],
    "Спрей-закат": ["Spray sunset", "Spray-Sonnenuntergang", "Spray coucher de soleil", "喷漆日落", "スプレー夕焼け"],
    "Остановить": ["Stop", "Stoppen", "Arrêter", "停止", "停止"],
    "Копировать": ["Copy", "Kopieren", "Copier", "复制", "コピー"],
    "Группы тем": ["Theme groups", "Themen-Gruppen", "Groupes de thèmes", "主题分组", "テーマグループ"],
    "Встроенные": ["Built-in", "Eingebaut", "Intégrés", "内置", "内蔵"],
    "Терминалы": ["Terminals", "Terminals", "Terminaux", "终端", "ターミナル"],
    "Разрешить": ["Allow", "Erlauben", "Autoriser", "允许", "許可"],
    "Пергамент": ["Parchment", "Pergament", "Parchemin", "羊皮纸", "羊皮紙"],
    "Отклонить": ["Decline", "Ablehnen", "Refuser", "拒绝", "拒否"],
    "Интерфейс": ["Interface", "Oberfläche", "Interface", "界面", "インターフェース"],
    "Выключено": ["Off", "Aus", "Désactivé", "已关闭", "オフ"],
    "Выключена": ["Disabled", "Deaktiviert", "Désactivée", "已禁用", "無効"],
    "Терминал": ["Terminal", "Terminal", "Terminal", "终端", "ターミナル"],
    "Обучение": ["Learning", "Lernen", "Apprentissage", "学习", "学習"],
    "Неон-тег": ["Neon tag", "Neon-Tag", "Néon tag", "霓虹标签", "ネオンタグ"],
    "Классика": ["Classic", "Klassisch", "Classique", "经典", "クラシック"],
    "Граффити": ["Graffiti", "Graffiti", "Graffiti", "涂鸦", "グラフィティ"],
    "Выключен": ["Disabled", "Deaktiviert", "Désactivé", "已禁用", "無効"],
    "Включено": ["Enabled", "Aktiviert", "Activé", "已启用", "有効"],
    "Включена": ["Enabled", "Aktiviert", "Activée", "已启用", "有効"],
    "Бразилия": ["Brazil", "Brasilien", "Brésil", "巴西", "ブラジル"],
    "Багровый": ["Crimson", "Karmesin", "Cramoisi", "绯红", "クリムゾン"],
    "Хардкор": ["Hardcore", "Hardcore", "Hardcore", "硬核", "ハードコア"],
    "Франция": ["France", "Frankreich", "France", "法国", "フランス"],
    "Удалить": ["Delete", "Löschen", "Supprimer", "删除", "削除"],
    "Слияние": ["Merge", "Zusammenführen", "Fusion", "合并", "統合"],
    "Русский": ["Russian", "Russisch", "Russe", "俄语", "ロシア語"],
    "Полночь": ["Midnight", "Mitternacht", "Minuit", "午夜", "真夜中"],
    "Плагины": ["Plugins", "Plugins", "Plugins", "插件", "プラグイン"],
    "Мексика": ["Mexico", "Mexiko", "Mexique", "墨西哥", "メキシコ"],
    "Кобальт": ["Cobalt", "Kobalt", "Cobalt", "钴蓝", "コバルト"],
    "Каталог": ["Catalog", "Katalog", "Catalogue", "目录", "カタログ"],
    "Именные": ["Named", "Benannt", "Nommés", "命名", "ネームド"],
    "ВИДЖЕТЫ": ["WIDGETS", "WIDGETS", "WIDGETS", "小组件", "ウィジェット"],
    "Япония": ["Japan", "Japan", "Japon", "日本", "日本"],
    "Токсик": ["Toxic", "Toxisch", "Toxique", "毒液", "トキシック"],
    "Россия": ["Russia", "Russland", "Russie", "俄罗斯", "ロシア"],
    "Путь к": ["Path to", "Pfad zu", "Chemin vers", "路径：", "パス："],
    "Москва": ["Moscow", "Moskau", "Moscou", "莫斯科", "モスクワ"],
    "Кирпич": ["Brick", "Ziegel", "Brique", "砖块", "レンガ"],
    "Италия": ["Italy", "Italien", "Italie", "意大利", "イタリア"],
    "Египет": ["Egypt", "Ägypten", "Égypte", "埃及", "エジプト"],
    "Греция": ["Greece", "Griechenland", "Grèce", "希腊", "ギリシャ"],
    "Графит": ["Graphite", "Graphit", "Graphite", "石墨", "グラファイト"],
    "Готово": ["Done", "Fertig", "Terminé", "完成", "完了"],
    "Важно:": ["Important:", "Wichtig:", "Important :", "重要：", "重要："],
    "Китай": ["China", "China", "Chine", "中国", "中国"],
    "Индия": ["India", "Indien", "Inde", "印度", "インド"],
    "Закат": ["Sunset", "Sonnenuntergang", "Coucher de soleil", "日落", "夕焼け"],
    "Агент": ["Agent", "Agent", "Agent", "代理", "エージェント"],
    "Хром": ["Chrome", "Chrom", "Chrome", "铬", "クロム"],
    "СТОП": ["STOP", "STOPP", "STOP", "停止", "ストップ"],
    "Неон": ["Neon", "Neon", "Néon", "霓虹", "ネオン"],
    "или": ["or", "oder", "ou", "或", "または"],
    "Нет": ["No", "Nein", "Non", "否", "いいえ"],
    "Мел": ["Chalk", "Kreide", "Craie", "粉笔", "チョーク"],
    "Лёд": ["Ice", "Eis", "Glace", "冰", "氷"],
    "Лес": ["Forest", "Wald", "Forêt", "森林", "森"],
    "Да": ["Yes", "Ja", "Oui", "是", "はい"],
    "4ч": ["4h", "4Std", "4h", "4小时", "4時間"],
    "1ч": ["1h", "1Std", "1h", "1小时", "1時間"],
    "1н": ["1w", "1W", "1s", "1周", "1週"],
    "1д": ["1d", "1T", "1j", "1天", "1日"]
  };
  let lang = 'ru';
  let observer = null;
  let translating = false;
  function indexOf(code) { return LANGS.indexOf(code) - 1; }
  function t(text) {
    const key = String(text == null ? '' : text).trim();
    if (!key || lang === 'ru') return text;
    const row = T[key];
    const i = indexOf(lang);
    if (!row || i < 0 || !row[i]) return text;
    return String(text).replace(key, row[i]);
  }
  function excluded(node) {
    let el = node.nodeType === 1 ? node : node.parentElement;
    if (!el) return true;
    try {
      return !!el.closest('#messages, #userMessages, .conv-title, .conv-preview, .tile, .tasks-list, .tile-name, [data-no-i18n]');
    } catch (_) { return false; }
  }
  function translateDom(root) {
    if (!root || translating) return;
    translating = true;
    try {
      if (observer) observer.disconnect();
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (excluded(node)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        if (node.__aiwOrig === undefined) node.__aiwOrig = node.nodeValue;
        const next = t(node.__aiwOrig);
        if (node.nodeValue !== next) node.nodeValue = next;
      }
      const attrs = ['placeholder', 'title', 'aria-label', 'alt'];
      const elements = [];
      if (root.nodeType === 1) elements.push(root);
      if (root.querySelectorAll) root.querySelectorAll(attrs.map(function (a) { return '[' + a + ']'; }).join(',')).forEach(function (el) { elements.push(el); });
      for (const el of elements) {
        if (excluded(el)) continue;
        for (const attr of attrs) {
          if (!el.hasAttribute(attr)) continue;
          const store = '__aiw_' + attr;
          if (el[store] === undefined) el[store] = el.getAttribute(attr);
          const next = t(el[store]);
          if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
        }
      }
    } finally {
      translating = false;
      if (observer && document.documentElement && lang !== 'ru') observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label', 'alt'] });
    }
  }
  function setLanguage(code, persist) {
    const next = LANGS.indexOf(code) >= 0 ? code : 'ru';
    lang = next;
    document.documentElement.lang = next;
    try { if (persist !== false) localStorage.setItem('aiw_lang', next); } catch (_) {}
    try {
      if (document.documentElement.__aiwTitle === undefined) document.documentElement.__aiwTitle = document.title;
      document.title = t(document.documentElement.__aiwTitle);
    } catch (_) {}
    translateDom(document.body);
  }
  function init() {
    observer = new MutationObserver(function () {
      if (translating) return;
      window.requestAnimationFrame(function () { translateDom(document.body); });
    });
    let saved = 'ru';
    try {
      const params = new URLSearchParams(location.search);
      saved = params.get('lang') || localStorage.getItem('aiw_lang') || 'ru';
    } catch (_) {}
    if (LANGS.indexOf(saved) < 0) saved = 'ru';
    setLanguage(saved, false);
  }
  window.AIW_I18N = { LANGS: LANGS, LABELS: LABELS, SHORT: SHORT, t: t, setLanguage: setLanguage, translateDom: translateDom, get language() { return lang; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
