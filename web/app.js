/* AI WorkStation for Windows — интерфейс (без внешних зависимостей) */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const els = {
    sidebar: $('sidebar'),
    sidebarBackdrop: $('sidebarBackdrop'),
    menuBtn: $('menuBtn'),
    newChatBtn: $('newChatBtn'),
    searchInput: $('searchInput'),
    conversationList: $('conversationList'),
    settingsBtn: $('settingsBtn'),
    chatTitle: $('chatTitle'),
    chatSubtitle: $('chatSubtitle'),
    balancePill: $('balancePill'),
    balanceText: $('balanceText'),
    financeCard: $('financeCard'),
    financeBalance: $('financeBalance'),
    financeRate: $('financeRate'),
    financeRefresh: $('financeRefresh'),
    spendDay: $('spendDay'),
    spendWeek: $('spendWeek'),
    spendMonth: $('spendMonth'),
    financeNote: $('financeNote'),
    modelSelect: $('modelSelect'),
    widgetsToggle: $('widgetsToggle'),
    themeToggle: $('themeToggle'),
    settingsBtnTop: $('settingsBtnTop'),
    chatShotBtn: $('chatShotBtn'),
    vpnBtn: $('vpnBtn'),
    messagesWrap: $('messagesWrap'),
    messages: $('messages'),
    userScroll: $('userScroll'),
    userMessages: $('userMessages'),
    attachments: $('attachments'),
    composerBox: $('composerBox'),
    attachBtn: $('attachBtn'),
    fileInput: $('fileInput'),
    input: $('input'),
    sendBtn: $('sendBtn'),
    stopBtn: $('stopBtn'),
    composerModel: $('composerModel'),
    widgetsPanel: $('widgetsPanel'),
    widgetAddZone: $('widgetAddZone'),
    widgetAddBtn: $('widgetAddBtn'),
    widgetModal: $('widgetModal'),
    widgetModalClose: $('widgetModalClose'),
    widgetCancelBtn: $('widgetCancelBtn'),
    widgetSaveBtn: $('widgetSaveBtn'),
    cwName: $('cwName'),
    cwType: $('cwType'),
    cwShortcutFields: $('cwShortcutFields'),
    cwTarget: $('cwTarget'),
    cwPickFile: $('cwPickFile'),
    cwPickFolder: $('cwPickFolder'),
    cwNoteFields: $('cwNoteFields'),
    cwNoteText: $('cwNoteText'),
    cwSystemFields: $('cwSystemFields'),
    cwMetric: $('cwMetric'),
    clockTime: $('clockTime'),
    clockDate: $('clockDate'),
    weatherCity: $('weatherCity'),
    weatherRefresh: $('weatherRefresh'),
    weatherBody: $('weatherBody'),
    tasksDateLabel: $('tasksDateLabel'),
    tasksDays: $('tasksDays'),
    tasksList: $('tasksList'),
    taskForm: $('taskForm'),
    taskInput: $('taskInput'),
    cryptoSymbol: $('cryptoSymbol'),
    cryptoInterval: $('cryptoInterval'),
    cryptoPrice: $('cryptoPrice'),
    cryptoChange: $('cryptoChange'),
    cryptoCanvas: $('cryptoCanvas'),
    cryptoError: $('cryptoError'),
    settingsModal: $('settingsModal'),
    settingsClose: $('settingsClose'),
    settingsCancelBtn: $('settingsCancelBtn'),
    saveSettingsBtn: $('saveSettingsBtn'),
    setProvider: $('setProvider'),
    setBaseUrl: $('setBaseUrl'),
    setModel: $('setModel'),
    setTheme: $('setTheme'),
    setWidgets: $('setWidgets'),
    setShotDir: $('setShotDir'),
    shotDirBrowseBtn: $('shotDirBrowseBtn'),
    setVpnApps: $('setVpnApps'),
    setVpnArgs: $('setVpnArgs'),
    modelOptions: $('modelOptions'),
    loadModelsBtn: $('loadModelsBtn'),
    setApiKey: $('setApiKey'),
    keyHint: $('keyHint'),
    forgetKeyBtn: $('forgetKeyBtn'),
    setCity: $('setCity'),
    setFontSize: $('setFontSize'),
    setSystemPrompt: $('setSystemPrompt'),
    testConnBtn: $('testConnBtn'),
    testStatus: $('testStatus'),
    shutdownBtn: $('shutdownBtn'),
    toast: $('toast')
  };

  const state = {
    config: null,
    models: [],
    conversations: [],
    activeId: 'general',
    active: null,
    busy: false,
    abortController: null,
    attachments: [],
    search: '',
    theme: 'dark',
    fontSize: 15.5,
    widgetsOpen: true,
    weather: null,
    tasks: {},
    selectedTaskDate: '',
    crypto: { symbol: 'LUNCUSDT', interval: '1h', data: null },
    stickAssistant: true,
    stickUser: true,
    vpnRunning: false,
    vpnBusy: false,
    shotBusy: false,
    shotFolderBusy: false,
    shotDir: '',
    vpnConfig: null,
    vpnConfigLoaded: false,
    widgetOrder: [],
    widgetCollapsed: {},
    customWidgets: [],
    systemInfo: null,
    widgetPickerBusy: false,
    folderPickMode: null,
    shutdown: false
  };

  /* ------------------------- утилиты ------------------------- */

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function uid() {
    try {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    } catch (_) { /* ignore */ }
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function formatMsgTime(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }

  function formatConvTime(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    }
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return 'Вчера';
    const sameYear = date.getFullYear() === now.getFullYear();
    return date.toLocaleDateString('ru-RU', sameYear ? { day: '2-digit', month: '2-digit' } : { day: '2-digit', month: '2-digit', year: '2-digit' });
  }

  function providerLabel(provider) {
    return provider === 'openai' ? 'OpenAI-совместимый API' : 'DeepSeek API';
  }

  function cssVar(name, fallback) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  }

  function hexToRgba(color, alpha) {
    let c = String(color || '').trim();
    if (c.startsWith('#')) {
      if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
      if (c.length === 7) {
        const num = parseInt(c.slice(1), 16);
        const r = (num >> 16) & 255;
        const g = (num >> 8) & 255;
        const b = num & 255;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
    }
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (m) {
      const parts = m[1].split(',').map((v) => parseFloat(v));
      if (parts.length >= 3) return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
    }
    return `rgba(94, 234, 212, ${alpha})`;
  }

  async function api(path, options = {}) {
    const opts = { ...options };
    if (opts.body && typeof opts.body !== 'string') {
      opts.body = JSON.stringify(opts.body);
      opts.headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    }
    const res = await fetch(path, opts);
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (_) { data = null; }
    if (!res.ok) {
      const detail = data && (data.error || data.message) ? (data.error || data.message) : `HTTP ${res.status}`;
      const err = new Error(detail);
      err.payload = data;
      throw err;
    }
    return data;
  }

  let toastTimer = null;
  function showToast(text, kind = 'info') {
    els.toast.textContent = text;
    els.toast.className = 'toast show' + (kind && kind !== 'info' ? ' ' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toast.className = 'toast'; }, 3400);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* fallback ниже */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) {
      showToast('Не удалось скопировать текст', 'warn');
      return false;
    }
  }

  function lsGet(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (_) { return fallback; }
  }
  function lsSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* ignore */ }
  }

  /* ------------------------- markdown ------------------------- */

  function inlineFormat(text) {
    let s = text;
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, url) => {
      const clean = url.replace(/&amp;/g, '&');
      if (!/^https?:\/\//i.test(clean)) return match;
      return `<a href="${escapeHtml(clean)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_\n]+)__/g, '<strong>$1</strong>');
    s = s.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
    s = s.replace(/(^|[\s(«"'])\*([^*\n]+)\*(?=$|[\s).,;:!?»"'])/g, '$1<em>$2</em>');
    return s;
  }

  function renderMarkdown(source) {
    if (!source) return '';
    let text = String(source).replace(/\r\n?/g, '\n');
    const tokens = [];
    const stash = (html) => {
      const index = tokens.push(html) - 1;
      return `\u0000T${index}\u0000`;
    };

    const fences = (text.match(/```/g) || []).length;
    if (fences % 2 === 1) text += '\n```';
    text = text.replace(/```([^\n`]*)\n([\s\S]*?)```/g, (match, lang, code) => {
      const langClean = escapeHtml(String(lang || '').trim().split(/\s+/)[0] || '');
      const codeClean = escapeHtml(String(code).replace(/\n$/, ''));
      const head = `<div class="code-head"><span class="code-lang">${langClean || 'код'}</span><button type="button" class="code-copy" data-copy-code>Копировать</button></div>`;
      return stash(`<div class="code-block">${head}<pre><code>${codeClean}</code></pre></div>`);
    });

    text = escapeHtml(text);
    text = text.replace(/`([^`\n]+)`/g, (match, code) => stash(`<code class="inline-code">${code}</code>`));

    const lines = text.split('\n');
    const out = [];
    let paragraph = [];
    let listType = null;
    let listItems = [];

    const flushParagraph = () => {
      if (!paragraph.length) return;
      const joined = paragraph.join('\n');
      const trimmed = joined.trim();
      if (/^\u0000T\d+\u0000$/.test(trimmed)) {
        out.push(trimmed);
      } else if (trimmed) {
        out.push('<p>' + inlineFormat(joined).replace(/\n/g, '<br>') + '</p>');
      }
      paragraph = [];
    };
    const flushList = () => {
      if (!listType) return;
      out.push(`<${listType}>` + listItems.map((item) => `<li>${inlineFormat(item)}</li>`).join('') + `</${listType}>`);
      listType = null;
      listItems = [];
    };

    for (const rawLine of lines) {
      const line = rawLine.replace(/\s+$/, '');
      if (!line.trim()) { flushParagraph(); flushList(); continue; }
      const trimmedLine = line.trim();
      if (/^\u0000T\d+\u0000$/.test(trimmedLine)) {
        flushParagraph(); flushList(); out.push(trimmedLine); continue;
      }
      let m;
      if ((m = line.match(/^(#{1,4})\s+(.+)$/))) {
        flushParagraph(); flushList();
        const level = Math.min(m[1].length + 1, 4);
        out.push(`<h${level}>${inlineFormat(m[2])}</h${level}>`);
        continue;
      }
      if (/^(\*\*\*|---|___)\s*$/.test(trimmedLine)) {
        flushParagraph(); flushList(); out.push('<hr>'); continue;
      }
      if ((m = line.match(/^&gt;\s?(.*)$/))) {
        flushParagraph(); flushList(); out.push(`<blockquote>${inlineFormat(m[1])}</blockquote>`); continue;
      }
      if ((m = line.match(/^\s*[-*+]\s+(.+)$/))) {
        flushParagraph();
        if (listType && listType !== 'ul') flushList();
        listType = 'ul'; listItems.push(m[1]); continue;
      }
      if ((m = line.match(/^\s*\d+[.)]\s+(.+)$/))) {
        flushParagraph();
        if (listType && listType !== 'ol') flushList();
        listType = 'ol'; listItems.push(m[1]); continue;
      }
      flushList();
      paragraph.push(line);
    }
    flushParagraph();
    flushList();

    let html = out.join('\n');
    for (let pass = 0; pass < 4; pass++) {
      html = html.replace(/\u0000T(\d+)\u0000/g, (match, index) => {
        const value = tokens[Number(index)];
        return value === undefined ? '' : value;
      });
    }
    return html;
  }

  /* ------------------------- тема и шрифт ------------------------- */

  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
    lsSet('aiw_theme', state.theme);
    els.themeToggle.title = state.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    drawCryptoChart();
  }

  function applyFontSize(size) {
    const value = Number(size) || 15.5;
    state.fontSize = value;
    document.documentElement.style.setProperty('--chat-font', value + 'px');
    lsSet('aiw_font', String(value));
  }

  /* ------------------------- чат: отрисовка ------------------------- */

  function scrollToBottom(force = false) {
    if (force || state.stickAssistant) {
      els.messagesWrap.scrollTop = els.messagesWrap.scrollHeight;
    }
    if (force || state.stickUser) {
      els.userScroll.scrollTop = els.userScroll.scrollHeight;
    }
  }

  function updateMessageNode(node, msg) {
    if (!node || !msg || msg.role !== 'assistant') return;
    const contentEl = node.querySelector('.msg-content');
    if (contentEl) {
      if (msg.content) {
        contentEl.innerHTML = renderMarkdown(msg.content);
        contentEl.hidden = false;
      } else {
        contentEl.innerHTML = '';
        contentEl.hidden = true;
      }
    }
    const reasonBlock = node.querySelector('.msg-reasoning');
    if (reasonBlock) {
      if (msg.reasoning) {
        reasonBlock.hidden = false;
        const rText = reasonBlock.querySelector('.reasoning-text');
        if (rText) rText.textContent = msg.reasoning;
        if (msg.streaming && !msg.content) reasonBlock.open = true;
        else if (!msg.streaming) reasonBlock.open = false;
      } else {
        reasonBlock.hidden = true;
      }
    }
    const errEl = node.querySelector('.msg-error');
    if (errEl) {
      if (msg.error) {
        errEl.hidden = false;
        errEl.textContent = '⚠ ' + msg.error;
      } else {
        errEl.hidden = true;
        errEl.textContent = '';
      }
    }
    const statusEl = node.querySelector('.msg-status');
    if (statusEl) {
      if (msg.streaming) {
        statusEl.hidden = false;
        statusEl.textContent = msg.content ? 'печатает' : (msg.reasoning ? 'думает' : 'ждёт ответ');
      } else if (msg.finishReason === 'cancelled') {
        statusEl.hidden = false;
        statusEl.textContent = 'остановлено';
      } else {
        statusEl.hidden = true;
        statusEl.textContent = '';
      }
    }
    const modelEl = node.querySelector('.msg-model');
    if (modelEl) modelEl.textContent = (!msg.streaming && msg.model) ? msg.model : '';
    const copyBtn = node.querySelector('[data-copy-msg]');
    if (copyBtn) copyBtn.hidden = !(msg.content && !msg.streaming);
    node.classList.toggle('streaming', Boolean(msg.streaming));
  }

  function buildMessageNode(msg) {
    const isUser = msg.role === 'user';
    const node = document.createElement('div');
    node.className = 'msg ' + (isUser ? 'user' : 'assistant');
    node.dataset.msgId = msg.id || '';
    const time = formatMsgTime(msg.createdAt);

    if (isUser) {
      const images = Array.isArray(msg.images) ? msg.images : [];
      const imagesHtml = images.map((img) => `<img src="${img.dataUrl}" alt="${escapeHtml(img.name || 'Изображение')}" loading="lazy">`).join('');
      node.innerHTML = `<div class="msg-avatar" aria-hidden="true"><span></span><span></span></div>
        <div class="msg-main">
        <div class="msg-meta"><span class="msg-author">Ваше сообщение</span><span class="msg-time">${time}</span></div>
        ${imagesHtml ? `<div class="msg-images">${imagesHtml}</div>` : ''}
        ${msg.content ? '<div class="msg-content user-text"></div>' : ''}
      </div>`;
      const content = node.querySelector('.msg-content');
      if (content) content.textContent = msg.content;
      return node;
    }

    node.innerHTML = `<div class="msg-avatar" aria-hidden="true"><span></span><span></span></div>
      <div class="msg-main">
        <div class="msg-meta"><span class="msg-author">AI WorkStation</span><span class="msg-time">${time}</span><span class="msg-status" hidden></span></div>
        <details class="msg-reasoning" hidden><summary>Размышления</summary><div class="reasoning-text"></div></details>
        <div class="msg-content md" hidden></div>
        <div class="msg-error" hidden></div>
        <div class="msg-actions"><button type="button" class="msg-action" data-copy-msg hidden>Копировать</button><span class="msg-model"></span></div>
      </div>`;
    updateMessageNode(node, msg);
    return node;
  }

  function showWelcome() {
    const cfg = state.config || {};
    const hasKey = Boolean(cfg.hasKey);
    const sourceNote = hasKey && cfg.keySource === 'DeepSeek Harness' ? 'Ключ DeepSeek подключён автоматически из DeepSeek Harness.' : '';
    const footText = hasKey
      ? `Модель: <b>${escapeHtml(cfg.model || '')}</b><span class="dot-sep">·</span>${escapeHtml(providerLabel(cfg.provider))}${sourceNote ? `<span class="dot-sep">·</span>${escapeHtml(sourceNote)}` : ''}`
      : 'Подключение занимает пару секунд — укажите API-ключ в настройках';

    els.messages.innerHTML = `<div class="welcome">
      <div class="welcome-emblem" aria-hidden="true"></div>
      <h1>Чем помочь сегодня?</h1>
      <p>AI WorkStation — ваш локальный центр работы с ИИ. Задайте вопрос, попросите написать код, разобрать задачу или составить план. Ответы приходят напрямую от выбранной модели.</p>
      ${hasKey ? '' : `<div class="welcome-warning"><div>API-ключ не задан. Добавьте ключ DeepSeek — или подключите OpenAI-совместимый сервис.</div><button type="button" data-open-settings>Открыть настройки</button></div>`}
      <div class="suggestions">
        <button type="button" class="suggestion" data-suggestion="Объясни простыми словами: "><strong>Объясни простыми словами</strong><span>сложную тему или термин</span></button>
        <button type="button" class="suggestion" data-suggestion="Напиши на Python "><strong>Напиши код</strong><span>скрипт или готовый пример</span></button>
        <button type="button" class="suggestion" data-suggestion="Составь пошаговый план: "><strong>Составь план</strong><span>пошаговый план для цели</span></button>
      </div>
      <div class="welcome-foot">${footText}</div>
    </div>`;
    els.userMessages.innerHTML = '<div class="half-empty">Здесь появятся ваши вопросы — напишите сообщение в поле ниже.</div>';
    els.messagesWrap.scrollTop = 0;
    els.userScroll.scrollTop = 0;
  }

  function renderMessages() {
    els.messages.innerHTML = '';
    els.userMessages.innerHTML = '';
    const messages = state.active && Array.isArray(state.active.messages) ? state.active.messages : [];
    if (!messages.length) {
      showWelcome();
      return;
    }
    const assistantFragment = document.createDocumentFragment();
    const userFragment = document.createDocumentFragment();
    for (const msg of messages) {
      if (msg.role === 'user') userFragment.appendChild(buildMessageNode(msg));
      else assistantFragment.appendChild(buildMessageNode(msg));
    }
    els.messages.appendChild(assistantFragment);
    els.userMessages.appendChild(userFragment);
    if (!els.messages.children.length) {
      els.messages.innerHTML = '<div class="half-empty">AI WorkStation пока не ответил на этот вопрос.</div>';
    }
    if (!els.userMessages.children.length) {
      els.userMessages.innerHTML = '<div class="half-empty">Ваши вопросы появятся здесь.</div>';
    }
    scrollToBottom(true);
  }

  function makeStreamUpdater(node, msg) {
    let scheduled = false;
    return () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        updateMessageNode(node, msg);
        scrollToBottom(false);
      });
    };
  }

  /* ------------------------- чат: данные ------------------------- */

  async function loadConfig() {
    const cfg = await api('/api/config');
    state.config = cfg;
    updateConnectionUi();
    loadModels();
    refreshBalance();
    loadWeather();
  }

  function updateConnectionUi() {
    if (!state.config) return;
    const cfg = state.config;
    els.chatSubtitle.textContent = `${providerLabel(cfg.provider)} · ${cfg.model}`;
    els.composerModel.textContent = `Модель: ${cfg.model}`;
    renderModelSelect();
    const isDeepSeek = cfg.provider === 'deepseek' || /deepseek\.com/i.test(cfg.baseUrl || '');
    els.balancePill.style.display = isDeepSeek ? '' : 'none';
    els.financeCard.hidden = !isDeepSeek;
    if (state.active) els.chatTitle.textContent = state.active.title || 'Тема';
    updateComposerModelNote();
  }

  function updateComposerModelNote() {
    if (!state.config) return;
    els.composerModel.textContent = `Модель: ${state.config.model}`;
  }

  async function loadModels() {
    if (!state.config || !state.config.hasKey) {
      state.models = [];
      renderModelSelect();
      return;
    }
    try {
      const data = await api('/api/models');
      state.models = Array.isArray(data.models) ? data.models : [];
    } catch (_) {
      state.models = [];
    }
    renderModelSelect();
  }

  function renderModelSelect() {
    if (!state.config) return;
    const current = state.config.model;
    const seen = new Set();
    const options = [];
    for (const model of state.models) {
      if (!model || !model.id || seen.has(model.id)) continue;
      seen.add(model.id);
      const label = model.name && model.name !== model.id ? model.name : model.id;
      options.push(`<option value="${escapeHtml(model.id)}">${escapeHtml(label)}</option>`);
    }
    if (!seen.has(current)) {
      options.unshift(`<option value="${escapeHtml(current)}">${escapeHtml(current)}</option>`);
    }
    els.modelSelect.innerHTML = options.join('');
    els.modelSelect.value = current;
    const meta = state.models.find((m) => m.id === current);
    els.modelSelect.title = meta
      ? `${meta.name || meta.id}${meta.contextWindow ? ' · контекст ' + Number(meta.contextWindow).toLocaleString('ru-RU') + ' токенов' : ''}`
      : current;
  }

  const RUB_FORMAT = new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', minimumFractionDigits: 2, maximumFractionDigits: 2
  });

  function formatRub(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return '—';
    return RUB_FORMAT.format(num);
  }

  function formatCny(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return '—';
    return num.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' CNY';
  }

  function formatRateValue(rate) {
    const num = Number(rate);
    if (!Number.isFinite(num)) return '—';
    return num.toLocaleString('ru-RU', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  }

  function formatTrackedDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  let balanceRefreshTimer = null;
  function scheduleBalanceRefresh(delay = 1500) {
    clearTimeout(balanceRefreshTimer);
    balanceRefreshTimer = setTimeout(() => {
      if (state.config && state.config.hasKey) refreshBalance(false, true);
    }, delay);
  }

  function setSpendEmpty(text = '—') {
    for (const el of [els.spendDay, els.spendWeek, els.spendMonth]) {
      if (!el) continue;
      el.textContent = text;
      el.className = 'finance-amount';
      el.title = '';
    }
  }

  async function refreshBalance(manual = false, force = false) {
    if (!state.config) return;
    const cfg = state.config;
    const isDeepSeek = cfg.provider === 'deepseek' || /deepseek\.com/i.test(cfg.baseUrl || '');
    if (!isDeepSeek) {
      els.balancePill.style.display = 'none';
      els.financeCard.hidden = true;
      return;
    }
    els.balancePill.style.display = '';
    els.financeCard.hidden = false;
    els.balancePill.classList.remove('ok', 'warn');
    if (!cfg.hasKey) {
      els.balancePill.classList.remove('loading');
      els.balancePill.classList.add('warn');
      els.balanceText.textContent = 'Баланс: ключ не задан';
      els.balancePill.title = 'Нажмите, чтобы открыть настройки и указать API-ключ.';
      els.financeBalance.textContent = 'Ключ не задан';
      els.financeRate.textContent = 'Укажите API-ключ DeepSeek в настройках';
      els.financeNote.textContent = 'После подключения здесь появится баланс в рублях и расход за сутки, неделю и месяц.';
      setSpendEmpty('—');
      return;
    }
    els.balancePill.classList.add('loading');
    els.financeRefresh.classList.add('spinning');
    try {
      const data = await api('/api/balance' + (force ? '?force=1' : ''));
      const infos = Array.isArray(data.balanceInfos) ? data.balanceInfos : [];
      const info = infos.find((i) => i && i.currency === 'CNY') || infos[0];
      const cny = Number.isFinite(Number(data.balanceCny)) ? Number(data.balanceCny) : (info ? Number(info.total_balance) : null);
      const rub = data.balanceRub;
      const rate = data.rate;
      const rateSource = data.rateSource || '';
      const spending = data.spending || {};
      const rubValid = Number.isFinite(Number(rub));
      if (rubValid) {
        els.balanceText.textContent = `Баланс: ${formatRub(rub)}`;
        els.financeBalance.textContent = formatRub(rub);
      } else {
        els.balanceText.textContent = 'Баланс: — ₽';
        els.financeBalance.textContent = '—';
      }
      const cnyText = Number.isFinite(Number(cny)) ? formatCny(cny) : '';
      if (Number.isFinite(Number(rate)) && Number(rate) > 0) {
        els.financeRate.textContent = `${cnyText ? cnyText + ' · ' : ''}1 CNY = ${formatRateValue(rate)} ₽${rateSource ? ' · ' + rateSource : ''}`;
      } else {
        els.financeRate.textContent = `${cnyText ? cnyText + ' · ' : ''}курс CNY → RUB недоступен`;
      }
      const periodLabels = { day: 'За последние 24 часа', week: 'За последние 7 дней', month: 'За последние 30 дней' };
      const periodEls = { day: els.spendDay, week: els.spendWeek, month: els.spendMonth };
      for (const key of ['day', 'week', 'month']) {
        const el = periodEls[key];
        const item = spending[key] || {};
        const val = Number(item.rub);
        if (Number.isFinite(val)) {
          el.textContent = formatRub(val);
          el.className = 'finance-amount' + (val > 0.004 ? ' spent' : ' zero');
          let tip = `${periodLabels[key]}: ${formatRub(val)}`;
          if (item.cny != null && Number.isFinite(Number(item.cny))) {
            tip += ` (${Number(item.cny).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CNY)`;
          }
          el.title = tip + '. Расход считается по истории баланса.';
        } else {
          el.textContent = '—';
          el.className = 'finance-amount';
          el.title = '';
        }
      }
      const trackedDate = formatTrackedDate(data.trackedSince);
      const snapshotsCount = Number(data.snapshotsCount || 0);
      if (snapshotsCount <= 1) {
        els.financeNote.textContent = 'История баланса только началась: расход появится после следующих обновлений и сообщений.';
      } else {
        els.financeNote.textContent = `Расход — по истории баланса${trackedDate ? ' с ' + trackedDate : ''}. Курс обновляется раз в сутки.`;
      }
      if (info) {
        const lines = [
          `Баланс DeepSeek API: ${rubValid ? formatRub(rub) : '—'}${Number.isFinite(Number(cny)) ? ' (~ ' + formatCny(cny) + ')' : ''}`,
          Number.isFinite(Number(rate)) ? `Курс: 1 CNY = ${formatRateValue(rate)} ₽${rateSource ? ' (' + rateSource + ')' : ''}` : 'Курс CNY → RUB недоступен',
          `Пополнено: ${info.topped_up_balance ?? '—'} CNY`,
          `Бонусные средства: ${info.granted_balance ?? '—'} CNY`,
          `Расход за сутки: ${formatRub(spending.day && spending.day.rub)}`,
          `Расход за неделю: ${formatRub(spending.week && spending.week.rub)}`,
          `Расход за месяц: ${formatRub(spending.month && spending.month.rub)}`,
          `Обновлено: ${formatMsgTime(data.fetchedAt)}`,
          'Нажмите, чтобы обновить.'
        ];
        els.balancePill.title = lines.join('\n');
      }
      els.balancePill.classList.remove('loading');
      els.balancePill.classList.add(data.isAvailable ? 'ok' : 'warn');
    } catch (err) {
      els.balancePill.classList.remove('loading');
      els.balancePill.classList.add('warn');
      els.balanceText.textContent = 'Баланс: — ₽';
      els.balancePill.title = err.message || 'Не удалось получить баланс';
      els.financeBalance.textContent = '—';
      els.financeRate.textContent = 'Не удалось получить курс и баланс';
      els.financeNote.textContent = err.message || 'Ошибка загрузки финансовых данных';
      setSpendEmpty('—');
      if (manual) showToast('Не удалось проверить баланс: ' + (err.message || 'ошибка'), 'error');
    } finally {
      els.financeRefresh.classList.remove('spinning');
    }
  }

  /* ------------------------- WorkSvpn (VPN) ------------------------- */

  function renderVpnButton(data) {
    state.vpnRunning = Boolean(data && data.running);
    els.vpnBtn.classList.toggle('active', state.vpnRunning);
    els.vpnBtn.setAttribute('aria-pressed', state.vpnRunning ? 'true' : 'false');
    els.vpnBtn.title = state.vpnRunning
      ? 'WorkSvpn: VPN включён — нажмите, чтобы выключить'
      : 'WorkSvpn: VPN выключен — нажмите, чтобы включить';
  }

  async function refreshVpnStatus() {
    try {
      const data = await api('/api/vpn/status');
      renderVpnButton(data);
    } catch (_) {
      /* сервер мог быть недоступен */
    }
  }

  async function toggleVpn() {
    if (state.vpnBusy) return;
    state.vpnBusy = true;
    els.vpnBtn.classList.add('busy');
    try {
      const endpoint = state.vpnRunning ? '/api/vpn/stop' : '/api/vpn/start';
      const data = await api(endpoint, { method: 'POST', body: {} });
      if (data && data.error) {
        renderVpnButton(data);
        showToast('WorkSvpn: ' + data.error, 'error');
      } else {
        renderVpnButton(data);
        if (data && data.running) showToast('WorkSvpn: VPN включён', 'ok');
        else showToast('WorkSvpn: VPN выключен', 'info');
      }
    } catch (err) {
      showToast('WorkSvpn: ' + (err.message || 'ошибка'), 'error');
      try { await refreshVpnStatus(); } catch (_) { /* ignore */ }
    } finally {
      state.vpnBusy = false;
      els.vpnBtn.classList.remove('busy');
    }
  }

  async function loadVpnConfig() {
    try {
      const data = await api('/api/vpn/config');
      state.vpnConfig = data;
      state.vpnConfigLoaded = true;
      if (!els.settingsModal.hidden) {
        els.setVpnApps.value = (Array.isArray(data.apps) ? data.apps : []).join('\n');
        els.setVpnArgs.value = data.byeDpiArguments || '';
      }
    } catch (_) {
      state.vpnConfigLoaded = false;
    }
  }

  /* --------------------- Скриншот чата --------------------- */

  const CHAT_SHOT_PREFIX = 'aiw-chat-shot';

  function setShotBusy(busy) {
    state.shotBusy = busy;
    els.chatShotBtn.classList.toggle('busy', busy);
    els.chatShotBtn.disabled = busy;
  }

  function takeChatScreenshot() {
    if (state.shotBusy) return;
    const bridge = window.chrome && window.chrome.webview;
    if (!bridge || typeof bridge.postMessage !== 'function') {
      showToast('Скриншот чата доступен в настольном приложении AI WorkStation', 'warn');
      return;
    }
    const chatPane = qs('.chat-pane');
    if (!chatPane) return;
    const rect = chatPane.getBoundingClientRect();
    if (!(rect.width > 0) || !(rect.height > 0)) {
      showToast('Не удалось определить область чата', 'warn');
      return;
    }
    const numbers = [rect.left, rect.top, rect.width, rect.height, window.innerWidth, window.innerHeight];
    const saveDir = String(els.setShotDir.value || state.shotDir || '').trim().replace(/^"+|"+$/g, '');
    setShotBusy(true);
    try {
      bridge.postMessage(CHAT_SHOT_PREFIX + '|' + numbers.map((n) => Number(n).toFixed(3)).join('|') + '|' + saveDir);
    } catch (err) {
      setShotBusy(false);
      showToast('Не удалось сделать скриншот: ' + (err.message || 'ошибка'), 'error');
    }
  }

  function pickShotFolder() {
    const bridge = window.chrome && window.chrome.webview;
    if (!bridge || typeof bridge.postMessage !== 'function') {
      showToast('Выбор папки доступен в настольном приложении AI WorkStation', 'warn');
      return;
    }
    if (state.shotFolderBusy || state.widgetPickerBusy) return;
    state.shotFolderBusy = true;
    state.folderPickMode = 'shot';
    els.shotDirBrowseBtn.disabled = true;
    try {
      bridge.postMessage('aiw-pick-folder');
    } catch (err) {
      state.shotFolderBusy = false;
      els.shotDirBrowseBtn.disabled = false;
      showToast('Не удалось открыть выбор папки: ' + (err.message || 'ошибка'), 'error');
    }
  }

  function resetWidgetPickerButtons() {
    state.widgetPickerBusy = false;
    if (els.cwPickFile) els.cwPickFile.disabled = false;
    if (els.cwPickFolder) els.cwPickFolder.disabled = false;
  }

  function pickWidgetFile() {
    const bridge = window.chrome && window.chrome.webview;
    if (!bridge || typeof bridge.postMessage !== 'function') {
      showToast('Выбор файла доступен в настольном приложении AI WorkStation', 'warn');
      return;
    }
    if (state.widgetPickerBusy) return;
    state.widgetPickerBusy = true;
    els.cwPickFile.disabled = true;
    els.cwPickFolder.disabled = true;
    try {
      bridge.postMessage('aiw-pick-file');
    } catch (err) {
      resetWidgetPickerButtons();
      showToast('Не удалось открыть выбор файла: ' + (err.message || 'ошибка'), 'error');
    }
  }

  function pickWidgetFolder() {
    const bridge = window.chrome && window.chrome.webview;
    if (!bridge || typeof bridge.postMessage !== 'function') {
      showToast('Выбор папки доступен в настольном приложении AI WorkStation', 'warn');
      return;
    }
    if (state.widgetPickerBusy || state.shotFolderBusy) return;
    state.widgetPickerBusy = true;
    state.folderPickMode = 'widget';
    els.cwPickFile.disabled = true;
    els.cwPickFolder.disabled = true;
    try {
      bridge.postMessage('aiw-pick-widget-folder');
    } catch (err) {
      resetWidgetPickerButtons();
      state.folderPickMode = null;
      showToast('Не удалось открыть выбор папки: ' + (err.message || 'ошибка'), 'error');
    }
  }

  function onHostMessage(event) {
    const data = event && event.data;
    if (typeof data !== 'string') return;
    if (data.indexOf('aiw-pick-folder:') === 0) {
      const mode = state.folderPickMode || 'shot';
      state.folderPickMode = null;
      const rest = data.slice('aiw-pick-folder:'.length);
      const sep = rest.indexOf('|');
      const status = sep === -1 ? rest : rest.slice(0, sep);
      const detail = sep === -1 ? '' : rest.slice(sep + 1);
      if (mode === 'widget') {
        resetWidgetPickerButtons();
        if (status === 'ok' && detail) els.cwTarget.value = detail;
        else if (status === 'error') showToast('Выбор папки: ' + (detail || 'ошибка'), 'error');
      } else {
        state.shotFolderBusy = false;
        els.shotDirBrowseBtn.disabled = false;
        if (status === 'ok' && detail) els.setShotDir.value = detail;
        else if (status === 'error') showToast('Выбор папки: ' + (detail || 'ошибка'), 'error');
      }
      return;
    }
    if (data.indexOf('aiw-pick-file:') === 0) {
      resetWidgetPickerButtons();
      const rest = data.slice('aiw-pick-file:'.length);
      const sep = rest.indexOf('|');
      const status = sep === -1 ? rest : rest.slice(0, sep);
      const detail = sep === -1 ? '' : rest.slice(sep + 1);
      if (status === 'ok' && detail) els.cwTarget.value = detail;
      else if (status === 'error') showToast('Выбор файла: ' + (detail || 'ошибка'), 'error');
      return;
    }
    if (data.indexOf(CHAT_SHOT_PREFIX + ':') !== 0) return;
    const rest = data.slice((CHAT_SHOT_PREFIX + ':').length);
    const sep = rest.indexOf('|');
    const status = sep === -1 ? rest : rest.slice(0, sep);
    const detail = sep === -1 ? '' : rest.slice(sep + 1);
    if (els.chatShotBtn) setShotBusy(false);
    if (status === 'saved') showToast('Скриншот сохранён: ' + detail, 'ok');
    else if (status === 'error') showToast('Скриншот: ' + (detail || 'не удалось сделать'), 'error');
    else if (status === 'cancel') showToast('Сохранение скриншота отменено', 'info');
  }

  function initChatShot() {
    if (!els.chatShotBtn) return;
    els.chatShotBtn.addEventListener('click', takeChatScreenshot);
    els.shotDirBrowseBtn.addEventListener('click', pickShotFolder);
    const bridge = window.chrome && window.chrome.webview;
    if (bridge && typeof bridge.addEventListener === 'function') {
      bridge.addEventListener('message', onHostMessage);
    }
  }

  async function loadConversations() {
    const data = await api('/api/conversations');
    state.conversations = Array.isArray(data.conversations) ? data.conversations : [];
    if (!state.conversations.some((c) => c.id === state.activeId)) {
      state.activeId = state.conversations.length ? state.conversations[0].id : 'general';
    }
    renderConversationList();
  }

  function convIconSvg(pinned) {
    if (pinned) {
      return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M9 3h6l-1 5 3.2 3.2v1.6H13v6l-1 2-1-2v-6H6.8v-1.6L10 8 9 3Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6A2.5 2.5 0 0 1 16.5 15H11l-4 3.5V15h-.5A2.5 2.5 0 0 1 4 12.5v-6Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" transform="translate(1 0)"/></svg>';
  }

  function renderConversationList() {
    const query = state.search.trim().toLowerCase();
    const items = state.conversations.filter((c) => {
      if (!query) return true;
      return (c.title || '').toLowerCase().includes(query) || (c.preview || '').toLowerCase().includes(query);
    });
    if (!items.length) {
      els.conversationList.innerHTML = `<div class="side-empty">${query ? 'Ничего не найдено' : 'Тем пока нет'}</div>`;
      return;
    }
    els.conversationList.innerHTML = items.map((conv) => {
      const active = conv.id === state.activeId ? ' active' : '';
      const preview = conv.preview || 'Новая тема — напишите сообщение';
      const actions = conv.id === 'general'
        ? ''
        : `<button type="button" class="conv-action danger" data-action="delete" title="Удалить тему" aria-label="Удалить тему"><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l.9 12.2h9.2L17.5 7M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
      return `<div class="conv-item${active}" data-id="${escapeHtml(conv.id)}" role="button" tabindex="0">
        <div class="conv-icon">${convIconSvg(conv.pinned)}</div>
        <div class="conv-main">
          <div class="conv-title-row"><span class="conv-title">${escapeHtml(conv.title || 'Тема')}</span><span class="conv-time">${escapeHtml(formatConvTime(conv.updatedAt))}</span></div>
          <div class="conv-preview">${escapeHtml(preview)}</div>
        </div>
        <div class="conv-actions">
          <button type="button" class="conv-action" data-action="rename" title="Переименовать" aria-label="Переименовать тему"><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          ${actions}
        </div>
      </div>`;
    }).join('');
  }

  async function loadConversation(id) {
    const convo = await api('/api/conversations/' + encodeURIComponent(id));
    state.activeId = convo.id;
    state.active = convo;
    lsSet('aiw_active', convo.id);
    els.chatTitle.textContent = convo.title || 'Тема';
    renderMessages();
    renderConversationList();
  }

  async function selectConversation(id) {
    if (state.busy) {
      showToast('Дождитесь окончания ответа или остановите генерацию', 'warn');
      return;
    }
    if (id === state.activeId && state.active) {
      closeSidebarMobile();
      return;
    }
    try {
      await loadConversation(id);
    } catch (err) {
      showToast('Не удалось открыть тему: ' + err.message, 'error');
    }
    closeSidebarMobile();
  }

  async function newChat() {
    if (state.busy) {
      showToast('Сначала дождитесь окончания ответа', 'warn');
      return;
    }
    try {
      const convo = await api('/api/conversations', { method: 'POST', body: {} });
      await loadConversations();
      await loadConversation(convo.id);
      closeSidebarMobile();
      els.input.focus();
    } catch (err) {
      showToast('Не удалось создать тему: ' + err.message, 'error');
    }
  }

  /* ------------------------- вложения ------------------------- */

  function renderAttachments() {
    if (!state.attachments.length) {
      els.attachments.hidden = true;
      els.attachments.innerHTML = '';
      return;
    }
    els.attachments.hidden = false;
    els.attachments.innerHTML = state.attachments.map((item, index) => `<div class="attach-item"><img src="${item.dataUrl}" alt="${escapeHtml(item.name || 'Изображение')}"><button type="button" class="attach-remove" data-remove-attachment="${index}" title="Убрать изображение" aria-label="Убрать изображение">×</button></div>`).join('');
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('ошибка чтения'));
      reader.readAsDataURL(file);
    });
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    for (const file of files) {
      if (state.attachments.length >= 4) {
        showToast('Можно прикрепить не более 4 изображений', 'warn');
        break;
      }
      if (!file.type || !file.type.startsWith('image/')) {
        showToast('Можно прикреплять только изображения (PNG, JPEG, WebP, GIF)', 'warn');
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        showToast(`Файл «${file.name}» больше 8 МБ`, 'warn');
        continue;
      }
      try {
        const dataUrl = await fileToDataUrl(file);
        state.attachments.push({ name: file.name || 'image', mime: file.type, dataUrl });
      } catch (_) {
        showToast('Не удалось прочитать файл', 'error');
      }
    }
    renderAttachments();
    syncComposer();
  }

  /* ------------------------- поле ввода и отправка ------------------------- */

  function syncComposer() {
    if (!els.input) return;
    els.input.style.height = 'auto';
    const height = Math.min(els.input.scrollHeight || 24, 190);
    els.input.style.height = Math.max(height, 24) + 'px';
    const hasContent = els.input.value.trim().length > 0 || state.attachments.length > 0;
    els.sendBtn.disabled = state.busy || !hasContent;
    els.sendBtn.hidden = state.busy;
    els.stopBtn.hidden = !state.busy;
    updateComposerModelNote();
  }

  async function sendMessage(prefill) {
    if (state.busy || state.shutdown) return;
    if (typeof prefill === 'string') {
      els.input.value = prefill;
      syncComposer();
      els.input.focus();
      els.input.setSelectionRange(els.input.value.length, els.input.value.length);
      return;
    }
    const text = els.input.value.trim();
    const images = state.attachments.slice();
    if (!text && !images.length) return;
    if (!state.active) {
      try {
        await loadConversations();
        await loadConversation(state.activeId);
      } catch (err) {
        showToast('Нет активной темы: ' + err.message, 'error');
        return;
      }
    }
    if (!state.config || !state.config.hasKey) {
      showToast('Сначала укажите API-ключ в настройках', 'warn');
      openSettings();
      return;
    }

    const convoId = state.activeId;
    state.busy = true;
    state.abortController = new AbortController();
    els.input.value = '';
    state.attachments = [];
    renderAttachments();

    const now = new Date().toISOString();
    const userMsg = { id: 'local-' + uid(), role: 'user', content: text, createdAt: now };
    if (images.length) userMsg.images = images;
    state.active.messages.push(userMsg);

    const placeholder = {
      id: 'stream-' + uid(),
      role: 'assistant',
      content: '',
      reasoning: '',
      createdAt: new Date().toISOString(),
      model: state.config.model,
      streaming: true
    };
    state.active.messages.push(placeholder);
    renderMessages();
    syncComposer();

    const rendered = qsa('.msg', els.messages);
    const node = rendered[rendered.length - 1];
    const scheduleUpdate = makeStreamUpdater(node, placeholder);
    let streamError = null;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: convoId,
          content: text,
          images: images.length ? images : undefined
        }),
        signal: state.abortController.signal
      });

      if (!res.ok) {
        let message = 'Ошибка запроса';
        try {
          const payload = await res.json();
          message = (payload && (payload.error || payload.message)) || message;
        } catch (_) { /* ignore */ }
        throw new Error(message);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let newlineIndex;
        while ((newlineIndex = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, newlineIndex).trim();
          buffer = buffer.slice(newlineIndex + 1);
          if (!line) continue;
          let event;
          try { event = JSON.parse(line); } catch (_) { continue; }
          if (event.type === 'delta') {
            placeholder.content += event.text || '';
            scheduleUpdate();
          } else if (event.type === 'reasoning') {
            placeholder.reasoning += event.text || '';
            scheduleUpdate();
          } else if (event.type === 'error') {
            placeholder.error = event.message || 'Ошибка генерации';
            streamError = placeholder.error;
            scheduleUpdate();
          } else if (event.type === 'done') {
            placeholder.finishReason = event.finishReason || 'stop';
            if (event.model) placeholder.model = event.model;
            if (event.usage) placeholder.usage = event.usage;
            if (event.title && state.active && state.activeId === convoId) {
              state.active.title = event.title;
              els.chatTitle.textContent = event.title;
            }
          }
        }
      }
      placeholder.streaming = false;
      updateMessageNode(node, placeholder);
      if (streamError) showToast(streamError, 'error');
      try { await loadConversations(); } catch (_) { /* ignore */ }
    } catch (err) {
      placeholder.streaming = false;
      if (err && err.name === 'AbortError') {
        placeholder.finishReason = 'cancelled';
        updateMessageNode(node, placeholder);
        showToast('Генерация остановлена', 'info');
      } else {
        placeholder.error = (err && err.message) ? err.message : 'Не удалось получить ответ';
        updateMessageNode(node, placeholder);
        showToast(placeholder.error, 'error');
      }
      const targetId = convoId;
      setTimeout(async () => {
        if (state.activeId === targetId && !state.busy) {
          try {
            await loadConversation(targetId);
            await loadConversations();
          } catch (_) { /* сервер мог остановиться */ }
        }
      }, 600);
    } finally {
      state.busy = false;
      state.abortController = null;
      syncComposer();
      scheduleBalanceRefresh(1500);
      if (!state.shutdown) els.input.focus();
    }
  }

  /* ------------------------- настройки ------------------------- */

  function populateModelDatalist(models) {
    const seen = new Set();
    const items = [];
    for (const model of models || []) {
      if (!model || !model.id || seen.has(model.id)) continue;
      seen.add(model.id);
      items.push(`<option value="${escapeHtml(model.id)}">${escapeHtml(model.name && model.name !== model.id ? model.name : model.id)}</option>`);
    }
    els.modelOptions.innerHTML = items.join('');
  }

  function openSettings() {
    if (!state.config) return;
    const cfg = state.config;
    els.setProvider.value = cfg.provider;
    els.setBaseUrl.value = cfg.baseUrl || '';
    els.setModel.value = cfg.model || '';
    els.setApiKey.value = '';
    els.setApiKey.placeholder = cfg.hasKey
      ? `Ключ сохранён (окончание ${cfg.apiKeyTail || '••••'}) — оставьте пустым, чтобы не менять`
      : 'Введите ключ API';
    if (cfg.hasKey) {
      let src = cfg.keySource;
      if (src === 'settings') src = 'сохранён в настройках приложения';
      else if (src === 'env') src = 'взят из переменной окружения';
      else if (src === 'DeepSeek Harness') src = 'найден в DeepSeek Harness (локально, в файлы приложения не копируется)';
      els.keyHint.textContent = `Ключ задан: ${src}, окончание ${cfg.apiKeyTail || '••••'}.`;
    } else {
      els.keyHint.textContent = 'Ключ не задан. Введите API-ключ DeepSeek или другого совместимого провайдера.';
    }
    els.forgetKeyBtn.hidden = cfg.keySource !== 'settings';
    els.setCity.value = cfg.city || 'Екатеринбург';
    els.setSystemPrompt.value = cfg.systemPrompt || '';
    const fontValue = String(state.fontSize);
    els.setFontSize.value = fontValue;
    if (els.setFontSize.value !== fontValue) els.setFontSize.value = '15.5';
    els.setTheme.value = state.theme === 'light' ? 'light' : 'dark';
    els.setWidgets.value = state.widgetsOpen ? '1' : '0';
    els.setShotDir.value = state.shotDir || '';
    if (state.vpnConfig) {
      els.setVpnApps.value = (Array.isArray(state.vpnConfig.apps) ? state.vpnConfig.apps : []).join('\n');
      els.setVpnArgs.value = state.vpnConfig.byeDpiArguments || '';
    } else {
      els.setVpnApps.value = '';
      els.setVpnArgs.value = '';
    }
    els.testStatus.textContent = '';
    els.testStatus.className = 'test-status';
    const models = state.models.length ? state.models : [{ id: cfg.model, name: cfg.model }];
    populateModelDatalist(models);
    updateProviderPlaceholders();
    els.settingsModal.hidden = false;
    loadVpnConfig();
    setTimeout(() => { try { els.setModel.focus(); } catch (_) { /* ignore */ } }, 40);
  }

  function closeSettings() {
    els.settingsModal.hidden = true;
  }

  function updateProviderPlaceholders() {
    const provider = els.setProvider.value === 'openai' ? 'openai' : 'deepseek';
    if (provider === 'openai') {
      els.setBaseUrl.placeholder = 'https://api.openai.com/v1';
      els.setModel.placeholder = 'например gpt-4o-mini';
    } else {
      els.setBaseUrl.placeholder = 'https://api.deepseek.com';
      els.setModel.placeholder = 'например deepseek-flash';
    }
  }

  function collectSettingsForm() {
    const payload = {
      provider: els.setProvider.value,
      baseUrl: els.setBaseUrl.value.trim(),
      model: els.setModel.value.trim(),
      city: els.setCity.value.trim(),
      systemPrompt: els.setSystemPrompt.value
    };
    const key = els.setApiKey.value.trim();
    if (key) payload.apiKey = key;
    return payload;
  }

  async function testConnection() {
    const payload = collectSettingsForm();
    els.testStatus.className = 'test-status';
    els.testStatus.textContent = 'Проверяю подключение…';
    els.testConnBtn.disabled = true;
    try {
      const data = await api('/api/test', { method: 'POST', body: payload });
      if (data.ok) {
        els.testStatus.className = 'test-status ok';
        els.testStatus.textContent = data.message || 'Подключение успешно.';
        if (Array.isArray(data.models) && data.models.length) {
          populateModelDatalist(data.models.map((id) => ({ id, name: id })));
        }
        if (!els.setModel.value.trim() && Array.isArray(data.models) && data.models[0]) {
          els.setModel.value = data.models[0];
        }
      } else {
        els.testStatus.className = 'test-status err';
        els.testStatus.textContent = data.error || 'Не удалось подключиться.';
      }
    } catch (err) {
      els.testStatus.className = 'test-status err';
      els.testStatus.textContent = err.message || 'Ошибка проверки.';
    } finally {
      els.testConnBtn.disabled = false;
    }
  }

  async function loadModelsFromSettings() {
    const payload = collectSettingsForm();
    els.testStatus.className = 'test-status';
    els.testStatus.textContent = 'Загружаю список моделей…';
    els.loadModelsBtn.disabled = true;
    try {
      const data = await api('/api/models', { method: 'POST', body: payload });
      const models = Array.isArray(data.models) ? data.models : [];
      populateModelDatalist(models);
      if (models.length && !els.setModel.value.trim()) els.setModel.value = models[0].id;
      els.testStatus.className = 'test-status ok';
      els.testStatus.textContent = `Найдено моделей: ${models.length}.`;
    } catch (err) {
      els.testStatus.className = 'test-status err';
      els.testStatus.textContent = err.message || 'Не удалось загрузить модели.';
    } finally {
      els.loadModelsBtn.disabled = false;
    }
  }

  async function saveSettings() {
    const payload = collectSettingsForm();
    els.saveSettingsBtn.disabled = true;
    try {
      const updated = await api('/api/config', { method: 'POST', body: payload });
      state.config = updated;
      const font = parseFloat(els.setFontSize.value);
      if (Number.isFinite(font)) applyFontSize(font);
      applyTheme(els.setTheme.value === 'light' ? 'light' : 'dark');
      applyWidgets(els.setWidgets.value === '1');
      state.shotDir = els.setShotDir.value.trim().replace(/^"+|"+$/g, '');
      lsSet('aiw_shot_dir', state.shotDir);
      if (state.vpnConfigLoaded) {
        const vpnPayload = {
          apps: els.setVpnApps.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
          byeDpiArguments: els.setVpnArgs.value.trim()
        };
        state.vpnConfig = await api('/api/vpn/config', { method: 'POST', body: vpnPayload });
        if (state.vpnConfig.restartError) throw new Error('WorkSvpn: ' + state.vpnConfig.restartError);
      }
      els.setApiKey.value = '';
      closeSettings();
      updateConnectionUi();
      loadModels();
      refreshBalance();
      loadWeather();
      refreshVpnStatus();
      showToast('Настройки сохранены', 'ok');
    } catch (err) {
      showToast('Не удалось сохранить настройки: ' + (err.message || 'ошибка'), 'error');
    } finally {
      els.saveSettingsBtn.disabled = false;
    }
  }

  async function forgetKey() {
    if (!confirm('Забыть сохранённый API-ключ? Его нужно будет ввести заново.')) return;
    try {
      const updated = await api('/api/config', { method: 'POST', body: { clearKey: true } });
      state.config = updated;
      updateConnectionUi();
      openSettings();
      loadModels();
      refreshBalance();
      showToast('Сохранённый ключ удалён', 'ok');
    } catch (err) {
      showToast('Не удалось очистить ключ: ' + err.message, 'error');
    }
  }

  async function shutdownApp() {
    if (!confirm('Завершить работу AI WorkStation? Локальный сервер будет остановлен, вкладку можно будет закрыть.')) return;
    try {
      await api('/api/shutdown', { method: 'POST', body: {} });
      state.shutdown = true;
      closeSettings();
      showToast('AI WorkStation остановлен. Вкладку можно закрыть.', 'ok');
      els.input.disabled = true;
      els.sendBtn.disabled = true;
      els.newChatBtn.disabled = true;
    } catch (err) {
      showToast('Не удалось остановить приложение: ' + err.message, 'error');
    }
  }

  /* ------------------------- виджеты ------------------------- */

  function updateClock() {
    const now = new Date();
    els.clockTime.textContent = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    els.clockDate.textContent = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  const WMO = {
    0: ['☀️', 'Ясно'], 1: ['🌤️', 'Преимущественно ясно'], 2: ['⛅', 'Переменная облачность'], 3: ['☁️', 'Пасмурно'],
    45: ['🌫️', 'Туман'], 48: ['🌫️', 'Изморозь'],
    51: ['🌦️', 'Небольшая морось'], 53: ['🌦️', 'Морось'], 55: ['🌧️', 'Сильная морось'], 56: ['🌧️', 'Ледяная морось'], 57: ['🌧️', 'Ледяная морось'],
    61: ['🌧️', 'Небольшой дождь'], 63: ['🌧️', 'Дождь'], 65: ['🌧️', 'Сильный дождь'], 66: ['🌧️', 'Ледяной дождь'], 67: ['🌧️', 'Ледяной дождь'],
    71: ['🌨️', 'Небольшой снег'], 73: ['🌨️', 'Снег'], 75: ['❄️', 'Сильный снег'], 77: ['❄️', 'Снежные зёрна'],
    80: ['🌦️', 'Небольшой ливень'], 81: ['🌧️', 'Ливень'], 82: ['⛈️', 'Сильный ливень'], 85: ['🌨️', 'Снегопад'], 86: ['🌨️', 'Сильный снегопад'],
    95: ['⛈️', 'Гроза'], 96: ['⛈️', 'Гроза с градом'], 99: ['⛈️', 'Гроза с сильным градом']
  };
  function weatherInfo(code) {
    return WMO[Number(code)] || ['🌡️', 'Погода'];
  }
  function roundTemp(value) {
    const num = Number(value);
    return Number.isFinite(num) ? Math.round(num) + '°' : '—';
  }

  function renderWeather() {
    const data = state.weather;
    if (!data) return;
    const cur = data.current || {};
    const daily = data.daily || {};
    const code = cur.weather_code !== undefined ? cur.weather_code : (daily.weather_code || [])[0];
    const [emoji, desc] = weatherInfo(code);
    const temp = roundTemp(cur.temperature_2m);
    const feels = Number.isFinite(Number(cur.apparent_temperature)) ? `ощущается как ${Math.round(Number(cur.apparent_temperature))}°` : '';
    const wind = Number.isFinite(Number(cur.wind_speed_10m)) ? `${Math.round(Number(cur.wind_speed_10m))} км/ч` : '—';
    const tmax = (daily.temperature_2m_max || [])[0];
    const tmin = (daily.temperature_2m_min || [])[0];
    els.weatherCity.textContent = data.city || (state.config && state.config.city) || '';

    let daysHtml = '';
    const times = daily.time || [];
    const dayItems = [];
    for (let i = 1; i < Math.min(5, times.length); i++) {
      const d = new Date(times[i] + 'T12:00:00');
      const name = Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('ru-RU', { weekday: 'short' });
      const [dEmoji] = weatherInfo((daily.weather_code || [])[i]);
      dayItems.push(`<div class="weather-day"><span class="weather-day-name">${escapeHtml(name)}</span><span class="weather-day-icon">${dEmoji}</span><span class="weather-day-temps">${roundTemp((daily.temperature_2m_max || [])[i])} / ${roundTemp((daily.temperature_2m_min || [])[i])}</span></div>`);
    }
    daysHtml = dayItems.length ? `<div class="weather-days">${dayItems.join('')}</div>` : '';

    els.weatherBody.innerHTML = `
      <div class="weather-now">
        <div class="weather-icon" aria-hidden="true">${emoji}</div>
        <div>
          <div class="weather-temp">${temp}</div>
          <div class="weather-desc">${escapeHtml(desc)}${feels ? ' · ' + escapeHtml(feels) : ''}</div>
        </div>
      </div>
      <div class="weather-meta"><span>Днём ${roundTemp(tmax)} · ночью ${roundTemp(tmin)}</span><span>Ветер ${wireEscape(wind)}</span></div>
      ${daysHtml}`;
  }

  function wireEscape(text) {
    return escapeHtml(text);
  }

  async function loadWeather(manual = false) {
    if (!state.config) return;
    els.weatherRefresh.classList.add('spinning');
    try {
      const city = state.config.city || 'Екатеринбург';
      const data = await api('/api/weather?city=' + encodeURIComponent(city));
      state.weather = data;
      renderWeather();
    } catch (err) {
      els.weatherBody.innerHTML = `<div class="weather-error">Не удалось загрузить погоду: ${escapeHtml(err.message || 'сервис недоступен')}</div>`;
      if (manual) showToast('Не удалось загрузить погоду: ' + (err.message || 'ошибка'), 'warn');
    } finally {
      els.weatherRefresh.classList.remove('spinning');
    }
  }

  /* ----- дела на день ----- */

  function dateKey(date) {
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadTasksStore() {
    try {
      const parsed = JSON.parse(lsGet('aiw_tasks_v1', '{}'));
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) { return {}; }
  }
  function saveTasksStore() {
    lsSet('aiw_tasks_v1', JSON.stringify(state.tasks));
  }

  function initTasks() {
    state.tasks = loadTasksStore();
    state.selectedTaskDate = dateKey(new Date());
    renderTasksDays();
    renderTasks();
    els.taskForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = els.taskInput.value.trim();
      if (!text) return;
      const key = state.selectedTaskDate;
      if (!Array.isArray(state.tasks[key])) state.tasks[key] = [];
      state.tasks[key].push({ id: uid(), text, done: false });
      saveTasksStore();
      els.taskInput.value = '';
      renderTasksDays();
      renderTasks();
    });
    els.tasksList.addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-task-toggle]');
      const del = event.target.closest('[data-task-del]');
      const list = state.tasks[state.selectedTaskDate] || [];
      if (toggle) {
        const task = list.find((t) => t.id === toggle.dataset.taskToggle);
        if (task) {
          task.done = !task.done;
          saveTasksStore();
          renderTasksDays();
          renderTasks();
        }
      } else if (del) {
        state.tasks[state.selectedTaskDate] = list.filter((t) => t.id !== del.dataset.taskDel);
        if (!state.tasks[state.selectedTaskDate].length) delete state.tasks[state.selectedTaskDate];
        saveTasksStore();
        renderTasksDays();
        renderTasks();
      }
    });
    els.tasksDays.addEventListener('click', (event) => {
      const btn = event.target.closest('.task-day');
      if (!btn) return;
      state.selectedTaskDate = btn.dataset.date;
      renderTasksDays();
      renderTasks();
    });
  }

  function renderTasksDays() {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const html = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const key = dateKey(d);
      const classes = ['task-day'];
      if (key === state.selectedTaskDate) classes.push('active');
      if (i === 0) classes.push('today');
      const weekday = d.toLocaleDateString('ru-RU', { weekday: 'short' });
      html.push(`<button type="button" class="${classes.join(' ')}" data-date="${key}"><span class="task-day-name">${escapeHtml(weekday)}</span><span class="task-day-num">${d.getDate()}</span></button>`);
    }
    els.tasksDays.innerHTML = html.join('');
  }

  function renderTasks() {
    const key = state.selectedTaskDate || dateKey(new Date());
    const list = Array.isArray(state.tasks[key]) ? state.tasks[key] : [];
    const selected = new Date(key + 'T12:00:00');
    const todayKey = dateKey(new Date());
    let label;
    if (key === todayKey) label = 'Сегодня';
    else if (!Number.isNaN(selected.getTime())) label = selected.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
    else label = '';
    const pending = list.filter((t) => !t.done).length;
    els.tasksDateLabel.textContent = label + (list.length ? ` · ${pending}/${list.length}` : '');
    if (!list.length) {
      els.tasksList.innerHTML = '<div class="tasks-empty">На этот день дел нет</div>';
      return;
    }
    els.tasksList.innerHTML = list.map((task) => `<div class="task-item${task.done ? ' done' : ''}" data-task-id="${escapeHtml(task.id)}">
      <button type="button" class="task-check" data-task-toggle="${escapeHtml(task.id)}" title="${task.done ? 'Отметить невыполненным' : 'Отметить выполненным'}" aria-label="${task.done ? 'Отметить невыполненным' : 'Отметить выполненным'}">${task.done ? '✓' : ''}</button>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button type="button" class="task-del" data-task-del="${escapeHtml(task.id)}" title="Удалить дело" aria-label="Удалить дело">×</button>
    </div>`).join('');
  }

  /* ----- крипто-график ----- */

  function formatPrice(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return '—';
    const abs = Math.abs(num);
    const trim = (s) => s.replace(/0+$/, '').replace(/\.$/, '');
    if (abs === 0) return '0';
    if (abs < 0.0001) return trim(num.toFixed(10));
    if (abs < 0.01) return trim(num.toFixed(8));
    if (abs < 1) return trim(num.toFixed(6));
    if (abs < 100) return trim(num.toFixed(4));
    return num.toLocaleString('ru-RU', { maximumFractionDigits: 2 });
  }

  function initCrypto() {
    const savedSymbol = lsGet('aiw_crypto_symbol', '');
    const savedInterval = lsGet('aiw_crypto_interval', '');
    if (savedSymbol && Array.from(els.cryptoSymbol.options).some((o) => o.value === savedSymbol)) els.cryptoSymbol.value = savedSymbol;
    if (savedInterval && Array.from(els.cryptoInterval.options).some((o) => o.value === savedInterval)) els.cryptoInterval.value = savedInterval;
    state.crypto.symbol = els.cryptoSymbol.value;
    state.crypto.interval = els.cryptoInterval.value;
    els.cryptoSymbol.addEventListener('change', () => {
      state.crypto.symbol = els.cryptoSymbol.value;
      lsSet('aiw_crypto_symbol', state.crypto.symbol);
      loadCrypto(true);
    });
    els.cryptoInterval.addEventListener('change', () => {
      state.crypto.interval = els.cryptoInterval.value;
      lsSet('aiw_crypto_interval', state.crypto.interval);
      loadCrypto(true);
    });
    if (window.ResizeObserver) {
      try { new ResizeObserver(() => drawCryptoChart()).observe(els.cryptoCanvas.parentElement); } catch (_) { /* ignore */ }
    }
    window.addEventListener('resize', drawCryptoChart);
    loadCrypto();
  }

  async function loadCrypto(manual = false) {
    const symbol = state.crypto.symbol;
    const interval = state.crypto.interval;
    try {
      const data = await api(`/api/candles?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}`);
      if (symbol !== state.crypto.symbol || interval !== state.crypto.interval) return;
      state.crypto.data = data;
      els.cryptoError.hidden = true;
      els.cryptoError.textContent = '';
      renderCryptoPrice();
      drawCryptoChart();
    } catch (err) {
      if (symbol !== state.crypto.symbol || interval !== state.crypto.interval) return;
      state.crypto.data = null;
      els.cryptoPrice.textContent = '—';
      els.cryptoChange.textContent = '';
      els.cryptoChange.className = 'crypto-change';
      els.cryptoError.hidden = false;
      els.cryptoError.textContent = 'Не удалось загрузить график: ' + (err.message || 'сервис недоступен');
      drawCryptoChart();
      if (manual) showToast('Не удалось загрузить график: ' + (err.message || 'ошибка'), 'warn');
    }
  }

  function renderCryptoPrice() {
    const candles = (state.crypto.data && state.crypto.data.candles) || [];
    if (!candles.length) {
      els.cryptoPrice.textContent = '—';
      els.cryptoChange.textContent = '';
      els.cryptoChange.className = 'crypto-change';
      return;
    }
    const first = candles[0];
    const last = candles[candles.length - 1];
    const price = Number(last[4]);
    const open = Number(first[1]) || price;
    const change = open ? ((price - open) / open) * 100 : 0;
    els.cryptoPrice.textContent = formatPrice(price);
    els.cryptoChange.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
    els.cryptoChange.className = 'crypto-change ' + (change > 0.0001 ? 'up' : change < -0.0001 ? 'down' : 'flat');
  }

  function drawCryptoChart() {
    const canvas = els.cryptoCanvas;
    if (!canvas) return;
    const wrap = canvas.parentElement;
    const width = wrap.clientWidth;
    const height = wrap.clientHeight;
    if (!width || !height) return;
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const candles = (state.crypto.data && state.crypto.data.candles) || [];
    const closes = candles.map((c) => Number(c[4])).filter(Number.isFinite);
    if (closes.length < 2) return;

    const accent = cssVar('--accent', '#5eead4');
    const faint = cssVar('--faint', '#5c6c82');
    const border = cssVar('--border', 'rgba(148,163,184,0.13)');
    const padL = 4, padR = 4, padT = 12, padB = 4;
    let min = Math.min(...closes);
    let max = Math.max(...closes);
    const span = (max - min) || max * 0.02 || 1;
    const lo = min - span * 0.06;
    const hi = max + span * 0.06;
    const x = (i) => padL + (i / (closes.length - 1)) * (width - padL - padR);
    const y = (v) => padT + ((hi - v) / (hi - lo)) * (height - padT - padB);

    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    for (let g = 0; g < 3; g++) {
      const gy = Math.round(padT + ((height - padT - padB) * g) / 2) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const area = ctx.createLinearGradient(0, padT, 0, height);
    area.addColorStop(0, hexToRgba(accent, 0.26));
    area.addColorStop(1, hexToRgba(accent, 0.0));
    ctx.beginPath();
    ctx.moveTo(x(0), y(closes[0]));
    for (let i = 1; i < closes.length; i++) ctx.lineTo(x(i), y(closes[i]));
    ctx.lineTo(x(closes.length - 1), height);
    ctx.lineTo(x(0), height);
    ctx.closePath();
    ctx.fillStyle = area;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x(0), y(closes[0]));
    for (let i = 1; i < closes.length; i++) ctx.lineTo(x(i), y(closes[i]));
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = hexToRgba(accent, 0.45);
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    const lastX = x(closes.length - 1);
    const lastY = y(closes[closes.length - 1]);
    ctx.beginPath();
    ctx.arc(lastX, lastY, 6, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(accent, 0.18);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = faint;
    ctx.font = '10px "Segoe UI", system-ui, sans-serif';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'right';
    ctx.fillText(formatPrice(max), width - 3, 0);
    ctx.textBaseline = 'bottom';
    ctx.fillText(formatPrice(min), width - 3, height);
  }

  /* ------------------------- управление виджетами ------------------------- */

  const WIDGET_ORDER_KEY = 'aiw_widget_order_v1';
  const WIDGET_COLLAPSED_KEY = 'aiw_widget_collapsed_v1';
  const CUSTOM_WIDGETS_KEY = 'aiw_custom_widgets_v1';
  const SYSTEM_METRIC_LABELS = {
    cpu: 'Загрузка процессора',
    ram: 'Использование оперативной памяти',
    disk: 'Свободное место на диске C:',
    battery: 'Заряд батареи'
  };
  const WIDGET_CHEVRON = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const WIDGET_ARROW_UP = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const WIDGET_ARROW_DOWN = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const WIDGET_X = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function loadCustomWidgets() {
    try {
      const parsed = JSON.parse(lsGet(CUSTOM_WIDGETS_KEY, '[]'));
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((w) => w && typeof w === 'object' && typeof w.id === 'string' && ['shortcut', 'note', 'system'].includes(w.type))
        .map((w) => ({
          id: w.id,
          type: w.type,
          title: String(w.title || 'Виджет').slice(0, 60),
          target: w.type === 'shortcut' ? String(w.target || '').slice(0, 600) : undefined,
          text: w.type === 'note' ? String(w.text || '').slice(0, 4000) : undefined,
          metric: w.type === 'system' ? (['cpu', 'ram', 'disk', 'battery'].includes(w.metric) ? w.metric : 'cpu') : undefined
        }))
        .filter((w) => w.type !== 'shortcut' || w.target)
        .slice(0, 40);
    } catch (_) { return []; }
  }

  function saveCustomWidgets() {
    lsSet(CUSTOM_WIDGETS_KEY, JSON.stringify(state.customWidgets));
  }

  function loadWidgetOrder() {
    try {
      const parsed = JSON.parse(lsGet(WIDGET_ORDER_KEY, '[]'));
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch (_) { return []; }
  }

  function loadWidgetCollapsed() {
    try {
      const parsed = JSON.parse(lsGet(WIDGET_COLLAPSED_KEY, '{}'));
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) { return {}; }
  }

  function saveWidgetCollapsed() {
    lsSet(WIDGET_COLLAPSED_KEY, JSON.stringify(state.widgetCollapsed));
  }

  function saveWidgetOrder() {
    const ids = Array.from(els.widgetsPanel.querySelectorAll('.widget-card'))
      .map((card) => card.dataset.widgetId)
      .filter(Boolean);
    state.widgetOrder = ids;
    lsSet(WIDGET_ORDER_KEY, JSON.stringify(ids));
  }

  function findHeadChild(head, className) {
    return Array.from(head.children).find((el) => el.classList && el.classList.contains(className)) || null;
  }

  function enhanceWidgetHeaders() {
    qsa('.widget-card', els.widgetsPanel).forEach((card) => {
      const head = card.querySelector(':scope > .widget-head');
      if (!head) return;
      Array.from(head.children).forEach((child) => {
        if (child.classList.contains('widget-title') || child.classList.contains('widget-toggle') || child.classList.contains('widget-move-controls')) return;
        child.classList.add('widget-extra');
      });
      if (!findHeadChild(head, 'widget-toggle')) {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'widget-toggle';
        toggle.dataset.widgetToggle = '';
        toggle.innerHTML = WIDGET_CHEVRON;
        head.insertBefore(toggle, head.firstChild);
      }
      if (!findHeadChild(head, 'widget-move-controls')) {
        const controls = document.createElement('div');
        controls.className = 'widget-move-controls';
        let html = `<button class="widget-move" type="button" data-widget-up title="Переместить выше" aria-label="Переместить выше">${WIDGET_ARROW_UP}</button>`
          + `<button class="widget-move" type="button" data-widget-down title="Переместить ниже" aria-label="Переместить ниже">${WIDGET_ARROW_DOWN}</button>`;
        if (card.dataset.customWidget === '1') {
          html += `<button class="widget-move widget-move-remove" type="button" data-widget-remove title="Удалить виджет" aria-label="Удалить виджет">${WIDGET_X}</button>`;
        }
        controls.innerHTML = html;
        head.appendChild(controls);
      }
      const toggle = findHeadChild(head, 'widget-toggle');
      if (toggle) {
        const collapsed = card.classList.contains('collapsed');
        toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        toggle.title = collapsed ? 'Развернуть виджет' : 'Свернуть виджет';
        toggle.setAttribute('aria-label', toggle.title);
      }
    });
  }

  function updateWidgetButtons() {
    const cards = Array.from(els.widgetsPanel.querySelectorAll('.widget-card'));
    cards.forEach((card, index) => {
      const up = card.querySelector('[data-widget-up]');
      const down = card.querySelector('[data-widget-down]');
      if (up) {
        up.disabled = index === 0;
        up.title = index === 0 ? 'Виджет уже первый' : 'Переместить выше';
      }
      if (down) {
        down.disabled = index === cards.length - 1;
        down.title = index === cards.length - 1 ? 'Виджет уже последний' : 'Переместить ниже';
      }
    });
  }

  function applyWidgetState() {
    const addZone = els.widgetAddZone;
    const cards = Array.from(els.widgetsPanel.querySelectorAll('.widget-card'));
    const byId = new Map();
    cards.forEach((card) => { if (card.dataset.widgetId) byId.set(card.dataset.widgetId, card); });
    const seen = new Set();
    (state.widgetOrder || []).forEach((id) => {
      const card = byId.get(id);
      if (card && !seen.has(id)) {
        seen.add(id);
        if (addZone) els.widgetsPanel.insertBefore(card, addZone);
        else els.widgetsPanel.appendChild(card);
      }
    });
    cards.forEach((card) => {
      if (!seen.has(card.dataset.widgetId)) {
        seen.add(card.dataset.widgetId);
        if (addZone) els.widgetsPanel.insertBefore(card, addZone);
        else els.widgetsPanel.appendChild(card);
      }
    });
    if (addZone) els.widgetsPanel.appendChild(addZone);
    Array.from(els.widgetsPanel.querySelectorAll('.widget-card')).forEach((card) => {
      const id = card.dataset.widgetId;
      const collapsed = Boolean(state.widgetCollapsed[id]);
      card.classList.toggle('collapsed', collapsed);
      const head = card.querySelector(':scope > .widget-head');
      const toggle = head ? findHeadChild(head, 'widget-toggle') : null;
      if (toggle) {
        toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        toggle.title = collapsed ? 'Развернуть виджет' : 'Свернуть виджет';
        toggle.setAttribute('aria-label', toggle.title);
      }
    });
    updateWidgetButtons();
    saveWidgetOrder();
    requestAnimationFrame(() => { try { drawCryptoChart(); } catch (_) { /* ignore */ } });
  }

  function moveWidget(card, delta) {
    const cards = Array.from(els.widgetsPanel.querySelectorAll('.widget-card'));
    const index = cards.indexOf(card);
    const target = index + delta;
    if (index < 0 || target < 0 || target >= cards.length) return;
    if (delta < 0) {
      els.widgetsPanel.insertBefore(card, cards[target]);
    } else {
      els.widgetsPanel.insertBefore(card, cards[target].nextSibling);
    }
    saveWidgetOrder();
    applyWidgetState();
  }

  function toggleWidgetCollapsed(card) {
    const id = card.dataset.widgetId;
    if (!id) return;
    const collapsed = !card.classList.contains('collapsed');
    if (collapsed) state.widgetCollapsed[id] = true;
    else delete state.widgetCollapsed[id];
    saveWidgetCollapsed();
    applyWidgetState();
  }

  function renderCustomWidgets() {
    qsa('[data-custom-widget="1"]', els.widgetsPanel).forEach((card) => card.remove());
    const addZone = els.widgetAddZone;
    (state.customWidgets || []).forEach((widget) => {
      const card = document.createElement('section');
      card.className = 'widget-card custom-card custom-' + widget.type;
      card.dataset.widgetId = 'custom:' + widget.id;
      card.dataset.customWidget = '1';
      let body = '';
      if (widget.type === 'shortcut') {
        body = `<div class="widget-shortcut-target" title="${escapeHtml(widget.target)}">${escapeHtml(widget.target)}</div>`
          + '<button class="btn ghost small widget-open-btn" type="button" data-widget-open>Открыть</button>';
      } else if (widget.type === 'note') {
        body = `<div class="widget-note-text">${escapeHtml(widget.text)}</div>`;
      } else if (widget.type === 'system') {
        body = '<div class="widget-metric-value" data-metric-value>—</div>'
          + `<div class="widget-metric-label" data-metric-label>${escapeHtml(SYSTEM_METRIC_LABELS[widget.metric] || 'Системный показатель')}</div>`
          + '<div class="widget-metric-detail" data-metric-detail></div>';
      }
      card.innerHTML = `<div class="widget-head"><span class="widget-title">${escapeHtml(widget.title)}</span></div><div class="widget-body">${body}</div>`;
      if (addZone) els.widgetsPanel.insertBefore(card, addZone);
      else els.widgetsPanel.appendChild(card);
    });
    enhanceWidgetHeaders();
    updateWidgetButtons();
    if (state.systemInfo) renderSystemMetrics();
  }

  function formatGb(bytes) {
    const value = Number(bytes);
    if (!Number.isFinite(value)) return '—';
    return (value / (1024 * 1024 * 1024)).toFixed(1) + ' ГБ';
  }

  function renderSystemMetrics() {
    const data = state.systemInfo;
    if (!data) return;
    qsa('.widget-card[data-custom-widget="1"]', els.widgetsPanel).forEach((card) => {
      const widgetId = String(card.dataset.widgetId || '').slice('custom:'.length);
      const widget = state.customWidgets.find((w) => w.id === widgetId);
      if (!widget || widget.type !== 'system') return;
      const valueEl = card.querySelector('[data-metric-value]');
      const detailEl = card.querySelector('[data-metric-detail]');
      if (!valueEl || !detailEl) return;
      if (widget.metric === 'cpu') {
        const cpu = Number(data.cpuPercent);
        valueEl.textContent = (Number.isFinite(cpu) ? Math.round(cpu) : 0) + '%';
        detailEl.textContent = 'Windows: загрузка процессора сейчас';
      } else if (widget.metric === 'ram') {
        const mem = data.memory || {};
        const percent = Number(mem.usedPercent);
        valueEl.textContent = (Number.isFinite(percent) ? Math.round(percent) : 0) + '%';
        detailEl.textContent = formatGb((Number(mem.total) || 0) - (Number(mem.available) || 0)) + ' занято из ' + formatGb(mem.total);
      } else if (widget.metric === 'disk') {
        const disk = data.disk || {};
        valueEl.textContent = formatGb(disk.free) + ' свободно';
        detailEl.textContent = 'Диск ' + (disk.drive || 'C:') + ': всего ' + formatGb(disk.total) + ' · ' + Math.round(Number(disk.usedPercent) || 0) + '% занято';
      } else if (widget.metric === 'battery') {
        const battery = data.battery || {};
        if (battery.present && Number.isFinite(Number(battery.percent))) {
          valueEl.textContent = Math.round(Number(battery.percent)) + '%';
          detailEl.textContent = battery.ac ? 'Питание от сети' : 'Питание от батареи';
        } else {
          valueEl.textContent = '—';
          detailEl.textContent = 'Батарея не обнаружена или недоступна';
        }
      }
    });
  }

  async function refreshSystemMetrics() {
    if (!state.customWidgets.some((w) => w.type === 'system')) return;
    try {
      state.systemInfo = await api('/api/system');
      renderSystemMetrics();
    } catch (_) {
      qsa('.widget-card[data-custom-widget="1"] [data-metric-value]', els.widgetsPanel).forEach((el) => { el.textContent = '—'; });
    }
  }

  async function openCustomWidgetTarget(card) {
    const widgetId = String(card.dataset.widgetId || '').slice('custom:'.length);
    const widget = state.customWidgets.find((w) => w.id === widgetId);
    if (!widget || widget.type !== 'shortcut') return;
    try {
      await api('/api/widgets/open', { method: 'POST', body: { target: widget.target } });
    } catch (err) {
      showToast('Не удалось открыть: ' + (err.message || 'ошибка'), 'error');
    }
  }

  function removeCustomWidget(card) {
    const widgetId = String(card.dataset.widgetId || '').slice('custom:'.length);
    const widget = state.customWidgets.find((w) => w.id === widgetId);
    if (!widget) return;
    if (!confirm(`Удалить виджет «${widget.title}»?`)) return;
    state.customWidgets = state.customWidgets.filter((w) => w.id !== widgetId);
    saveCustomWidgets();
    delete state.widgetCollapsed['custom:' + widgetId];
    saveWidgetCollapsed();
    card.remove();
    applyWidgetState();
    showToast('Виджет «' + widget.title + '» удалён', 'info');
  }

  function openWidgetModal() {
    if (!els.widgetModal) return;
    els.cwName.value = '';
    els.cwType.value = 'shortcut';
    els.cwTarget.value = '';
    els.cwNoteText.value = '';
    els.cwMetric.value = 'cpu';
    syncWidgetModalFields();
    els.widgetModal.hidden = false;
    setTimeout(() => { try { els.cwName.focus(); } catch (_) { /* ignore */ } }, 30);
  }

  function closeWidgetModal() {
    if (els.widgetModal) els.widgetModal.hidden = true;
  }

  function syncWidgetModalFields() {
    const type = els.cwType.value;
    els.cwShortcutFields.hidden = type !== 'shortcut';
    els.cwNoteFields.hidden = type !== 'note';
    els.cwSystemFields.hidden = type !== 'system';
  }

  function addCustomWidget() {
    const type = els.cwType.value;
    let title = els.cwName.value.trim();
    const id = 'w' + uid().replace(/[^a-zA-Z0-9]/g, '').slice(0, 14);
    let widget = null;
    if (type === 'shortcut') {
      let target = els.cwTarget.value.trim().replace(/^"+|"+$/g, '');
      if (!target) {
        showToast('Укажите программу, файл, папку или ссылку', 'warn');
        els.cwTarget.focus();
        return;
      }
      if (!title) {
        if (/^(https?:\/\/|mailto:)/i.test(target)) {
          try { title = new URL(target).hostname || 'Ссылка'; } catch (_) { title = 'Ссылка'; }
        } else {
          const parts = target.replace(/[\\/]+$/, '').split(/[\\/]/);
          title = (parts[parts.length - 1] || 'Ярлык').replace(/\.(exe|lnk|bat|cmd|url)$/i, '');
        }
      }
      widget = { id, type, title: String(title || 'Ярлык').slice(0, 60), target: target.slice(0, 600) };
    } else if (type === 'note') {
      const text = els.cwNoteText.value.trim();
      if (!text) {
        showToast('Введите текст заметки', 'warn');
        els.cwNoteText.focus();
        return;
      }
      widget = { id, type, title: String(title || 'Заметка').slice(0, 60), text: text.slice(0, 4000) };
    } else if (type === 'system') {
      const metric = ['cpu', 'ram', 'disk', 'battery'].includes(els.cwMetric.value) ? els.cwMetric.value : 'cpu';
      widget = { id, type, title: String(title || SYSTEM_METRIC_LABELS[metric] || 'Системный показатель').slice(0, 60), metric };
    }
    if (!widget) return;
    if (state.customWidgets.length >= 40) {
      showToast('Достигнут предел: не более 40 своих виджетов', 'warn');
      return;
    }
    state.customWidgets.push(widget);
    saveCustomWidgets();
    renderCustomWidgets();
    applyWidgetState();
    closeWidgetModal();
    if (widget.type === 'system') refreshSystemMetrics();
    showToast('Виджет «' + widget.title + '» добавлен', 'ok');
  }

  function bindWidgetManagerEvents() {
    els.widgetAddBtn.addEventListener('click', openWidgetModal);
    els.widgetModalClose.addEventListener('click', closeWidgetModal);
    els.widgetCancelBtn.addEventListener('click', closeWidgetModal);
    els.widgetModal.addEventListener('click', (event) => { if (event.target === els.widgetModal) closeWidgetModal(); });
    els.cwType.addEventListener('change', syncWidgetModalFields);
    els.cwPickFile.addEventListener('click', pickWidgetFile);
    els.cwPickFolder.addEventListener('click', pickWidgetFolder);
    els.widgetSaveBtn.addEventListener('click', addCustomWidget);
    els.widgetsPanel.addEventListener('click', (event) => {
      const card = event.target.closest('.widget-card');
      if (!card) return;
      if (event.target.closest('[data-widget-toggle]')) {
        event.preventDefault();
        toggleWidgetCollapsed(card);
        return;
      }
      if (event.target.closest('.widget-title')) {
        toggleWidgetCollapsed(card);
        return;
      }
      const up = event.target.closest('[data-widget-up]');
      if (up) {
        if (!up.disabled) moveWidget(card, -1);
        return;
      }
      const down = event.target.closest('[data-widget-down]');
      if (down) {
        if (!down.disabled) moveWidget(card, 1);
        return;
      }
      if (event.target.closest('[data-widget-remove]')) {
        removeCustomWidget(card);
        return;
      }
      if (event.target.closest('[data-widget-open]')) {
        openCustomWidgetTarget(card);
      }
    });
  }

  function initWidgetManager() {
    state.widgetOrder = loadWidgetOrder();
    state.widgetCollapsed = loadWidgetCollapsed();
    state.customWidgets = loadCustomWidgets();
    renderCustomWidgets();
    applyWidgetState();
    bindWidgetManagerEvents();
    refreshSystemMetrics();
  }

  /* ------------------------- тема, виджеты, мобильная панель ------------------------- */

  function applyWidgets(open) {
    state.widgetsOpen = Boolean(open);
    lsSet('aiw_widgets', state.widgetsOpen ? '1' : '0');
    const narrow = window.innerWidth <= 1080;
    if (narrow) {
      els.widgetsPanel.classList.toggle('mobile-open', state.widgetsOpen);
      els.widgetsPanel.classList.remove('hidden');
    } else {
      els.widgetsPanel.classList.remove('mobile-open');
      els.widgetsPanel.classList.toggle('hidden', !state.widgetsOpen);
    }
    els.widgetsToggle.classList.toggle('active', state.widgetsOpen);
    els.widgetsToggle.setAttribute('aria-pressed', state.widgetsOpen ? 'true' : 'false');
    els.widgetsToggle.title = state.widgetsOpen ? 'Скрыть виджеты' : 'Показать виджеты';
  }

  function openSidebarMobile() {
    els.sidebar.classList.add('open');
    els.sidebarBackdrop.hidden = false;
  }
  function closeSidebarMobile() {
    els.sidebar.classList.remove('open');
    els.sidebarBackdrop.hidden = true;
  }

  /* ------------------------- события ------------------------- */

  function bindEvents() {
    els.messagesWrap.addEventListener('scroll', () => {
      const wrap = els.messagesWrap;
      state.stickAssistant = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 120;
    });
    els.userScroll.addEventListener('scroll', () => {
      const wrap = els.userScroll;
      state.stickUser = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 120;
    });
    els.userMessages.addEventListener('click', (event) => {
      const image = event.target.closest('.msg-images img');
      if (image) {
        try { window.open(image.src, '_blank', 'noopener'); } catch (_) { /* ignore */ }
      }
    });

    els.messages.addEventListener('click', async (event) => {
      const suggestion = event.target.closest('[data-suggestion]');
      if (suggestion) {
        sendMessage(suggestion.dataset.suggestion);
        return;
      }
      if (event.target.closest('[data-open-settings]')) {
        openSettings();
        return;
      }
      const copyCode = event.target.closest('[data-copy-code]');
      if (copyCode) {
        const codeEl = copyCode.closest('.code-block') && copyCode.closest('.code-block').querySelector('code');
        if (codeEl) {
          const ok = await copyText(codeEl.innerText || codeEl.textContent || '');
          if (ok) {
            copyCode.textContent = 'Скопировано ✓';
            setTimeout(() => { copyCode.textContent = 'Копировать'; }, 1400);
          }
        }
        return;
      }
      const copyMsg = event.target.closest('[data-copy-msg]');
      if (copyMsg) {
        const node = copyMsg.closest('.msg');
        const id = node && node.dataset.msgId;
        const msg = state.active && state.active.messages ? state.active.messages.find((m) => String(m.id) === String(id)) : null;
        if (msg) {
          const ok = await copyText(msg.content || '');
          if (ok) {
            copyMsg.textContent = 'Скопировано ✓';
            setTimeout(() => { copyMsg.textContent = 'Копировать'; }, 1400);
          }
        }
        return;
      }
      const image = event.target.closest('.msg-images img');
      if (image) {
        try { window.open(image.src, '_blank', 'noopener'); } catch (_) { /* ignore */ }
      }
    });

    els.conversationList.addEventListener('click', async (event) => {
      const item = event.target.closest('.conv-item');
      if (!item) return;
      const id = item.dataset.id;
      const conv = state.conversations.find((c) => c.id === id);
      const actionBtn = event.target.closest('[data-action]');
      if (actionBtn) {
        event.stopPropagation();
        if (state.busy) {
          showToast('Сначала дождитесь окончания ответа', 'warn');
          return;
        }
        const action = actionBtn.dataset.action;
        if (action === 'rename') {
          const title = prompt('Новое название темы:', conv ? conv.title : '');
          if (title === null) return;
          const trimmed = title.trim();
          if (!trimmed) { showToast('Название не может быть пустым', 'warn'); return; }
          try {
            const updated = await api('/api/conversations/' + encodeURIComponent(id), { method: 'PATCH', body: { title: trimmed } });
            state.conversations = state.conversations.map((c) => c.id === id ? { ...c, title: updated.title } : c);
            if (state.activeId === id && state.active) {
              state.active.title = updated.title;
              els.chatTitle.textContent = updated.title;
            }
            renderConversationList();
            showToast('Тема переименована', 'ok');
          } catch (err) {
            showToast('Не удалось переименовать: ' + err.message, 'error');
          }
        } else if (action === 'delete') {
          if (id === 'general') return;
          if (!confirm(`Удалить тему «${conv ? conv.title : ''}»? Это действие нельзя отменить.`)) return;
          try {
            await api('/api/conversations/' + encodeURIComponent(id), { method: 'DELETE' });
            showToast('Тема удалена', 'ok');
            if (state.activeId === id) {
              state.active = null;
              await loadConversations();
              await loadConversation(state.activeId);
            } else {
              await loadConversations();
            }
          } catch (err) {
            showToast('Не удалось удалить тему: ' + err.message, 'error');
          }
        }
        return;
      }
      selectConversation(id);
    });

    els.conversationList.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const item = event.target.closest('.conv-item');
      if (item && event.target === item) {
        event.preventDefault();
        selectConversation(item.dataset.id);
      }
    });

    els.searchInput.addEventListener('input', () => {
      state.search = els.searchInput.value;
      renderConversationList();
    });

    els.newChatBtn.addEventListener('click', newChat);
    els.settingsBtn.addEventListener('click', openSettings);
    els.settingsBtnTop.addEventListener('click', openSettings);

    els.balancePill.addEventListener('click', () => {
      if (!state.config || !state.config.hasKey) openSettings();
      else refreshBalance(true, true);
    });

    els.financeRefresh.addEventListener('click', () => {
      if (!state.config || !state.config.hasKey) {
        openSettings();
        return;
      }
      refreshBalance(true, true);
    });

    els.vpnBtn.addEventListener('click', toggleVpn);

    els.modelSelect.addEventListener('change', async () => {
      const model = els.modelSelect.value;
      if (!state.config || model === state.config.model) return;
      try {
        const updated = await api('/api/config', { method: 'POST', body: { model } });
        state.config = updated;
        updateConnectionUi();
        showToast('Модель: ' + model, 'ok');
      } catch (err) {
        showToast('Не удалось сменить модель: ' + err.message, 'error');
        renderModelSelect();
      }
    });

    els.themeToggle.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    els.widgetsToggle.addEventListener('click', () => {
      applyWidgets(!state.widgetsOpen);
    });

    els.menuBtn.addEventListener('click', openSidebarMobile);
    els.sidebarBackdrop.addEventListener('click', closeSidebarMobile);

    els.input.addEventListener('input', syncComposer);
    els.input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        sendMessage();
      }
    });
    els.input.addEventListener('paste', (event) => {
      const files = event.clipboardData && event.clipboardData.files;
      if (files && files.length) {
        const images = Array.from(files).filter((f) => f.type && f.type.startsWith('image/'));
        if (images.length) {
          event.preventDefault();
          addFiles(images);
        }
      }
    });

    els.sendBtn.addEventListener('click', () => sendMessage());
    els.stopBtn.addEventListener('click', () => {
      if (state.abortController) {
        try { state.abortController.abort(); } catch (_) { /* ignore */ }
      }
    });
    els.attachBtn.addEventListener('click', () => els.fileInput.click());
    els.fileInput.addEventListener('change', (event) => {
      const files = event.target.files;
      if (files && files.length) addFiles(files);
      event.target.value = '';
    });
    els.attachments.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-remove-attachment]');
      if (!btn) return;
      const index = Number(btn.dataset.removeAttachment);
      if (Number.isInteger(index) && index >= 0 && index < state.attachments.length) {
        state.attachments.splice(index, 1);
        renderAttachments();
        syncComposer();
      }
    });
    els.composerBox.addEventListener('dragover', (event) => {
      if (event.dataTransfer && Array.from(event.dataTransfer.types || []).includes('Files')) {
        event.preventDefault();
      }
    });
    els.composerBox.addEventListener('drop', (event) => {
      const files = event.dataTransfer && event.dataTransfer.files;
      if (files && files.length) {
        event.preventDefault();
        addFiles(files);
      }
    });

    els.weatherRefresh.addEventListener('click', () => loadWeather(true));

    // Настройки
    els.settingsClose.addEventListener('click', closeSettings);
    els.settingsCancelBtn.addEventListener('click', closeSettings);
    els.saveSettingsBtn.addEventListener('click', saveSettings);
    els.testConnBtn.addEventListener('click', testConnection);
    els.loadModelsBtn.addEventListener('click', loadModelsFromSettings);
    els.forgetKeyBtn.addEventListener('click', forgetKey);
    els.shutdownBtn.addEventListener('click', shutdownApp);
    els.setProvider.addEventListener('change', () => {
      const defaults = ['https://api.deepseek.com', 'https://api.openai.com/v1'];
      const current = els.setBaseUrl.value.trim().replace(/\/+$/, '');
      if (!current || defaults.includes(current)) {
        els.setBaseUrl.value = els.setProvider.value === 'openai' ? 'https://api.openai.com/v1' : 'https://api.deepseek.com';
      }
      updateProviderPlaceholders();
    });
    els.settingsModal.addEventListener('click', (event) => {
      if (event.target === els.settingsModal) closeSettings();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (els.widgetModal && !els.widgetModal.hidden) closeWidgetModal();
        else if (!els.settingsModal.hidden) closeSettings();
        else if (els.sidebar.classList.contains('open')) closeSidebarMobile();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeSidebarMobile();
      if (window.innerWidth > 1080) els.widgetsPanel.classList.remove('mobile-open');
      applyWidgets(state.widgetsOpen);
    });

    window.addEventListener('beforeunload', () => {
      if (state.abortController) {
        try { state.abortController.abort(); } catch (_) { /* ignore */ }
      }
    });
  }

  /* ------------------------- запуск ------------------------- */

  async function init() {
    // тема
    const savedTheme = lsGet('aiw_theme', 'dark');
    applyTheme(savedTheme === 'light' ? 'light' : 'dark');
    state.shotDir = lsGet('aiw_shot_dir', '');

    // шрифт
    const savedFont = parseFloat(lsGet('aiw_font', '15.5'));
    applyFontSize(Number.isFinite(savedFont) ? Math.min(20, Math.max(12, savedFont)) : 15.5);

    // виджеты
    const savedWidgets = lsGet('aiw_widgets', null);
    const defaultWidgets = window.innerWidth > 1080;
    state.widgetsOpen = savedWidgets === null ? defaultWidgets : savedWidgets === '1';

    bindEvents();
    updateClock();
    setInterval(updateClock, 1000);
    initTasks();
    initCrypto();
    initWidgetManager();
    applyWidgets(state.widgetsOpen);
    refreshVpnStatus();
    initChatShot();

    updateClock();
    syncComposer();
    els.messages.innerHTML = '<div class="welcome"><div class="welcome-emblem"></div><h1>AI WorkStation</h1><p>Загрузка…</p></div>';
    els.userMessages.innerHTML = '<div class="half-empty">Загрузка…</div>';

    try {
      await loadConfig();
    } catch (err) {
      showToast('Не удалось загрузить настройки: ' + err.message, 'error');
    }

    try {
      await loadConversations();
    } catch (err) {
      showToast('Не удалось загрузить темы: ' + err.message, 'error');
      state.conversations = [];
    }

    const savedActive = lsGet('aiw_active', 'general');
    state.activeId = state.conversations.some((c) => c.id === savedActive) ? savedActive : (state.conversations[0] ? state.conversations[0].id : 'general');
    try {
      await loadConversation(state.activeId);
    } catch (err) {
      showToast('Не удалось открыть тему: ' + err.message, 'error');
      state.active = { id: 'general', title: 'ОБЩАЯ', messages: [] };
      renderMessages();
    }

    setInterval(() => { if (!document.hidden) loadCrypto(); }, 60000);
    setInterval(() => { if (!document.hidden) refreshVpnStatus(); }, 10000);
    setInterval(() => { if (!document.hidden && state.config && state.config.hasKey) refreshBalance(false, true); }, 300000);
    setInterval(() => { if (!document.hidden) loadWeather(); }, 900000);
    setInterval(() => { if (!document.hidden) refreshSystemMetrics(); }, 5000);

    els.input.focus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
