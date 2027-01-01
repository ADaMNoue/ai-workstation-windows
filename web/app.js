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
    terminalsBtn: $('terminalsBtn'),
    terminalsCount: $('terminalsCount'),
    browserBtn: $('browserBtn'),
    chatShotBtn: $('chatShotBtn'),
    vpnBtn: $('vpnBtn'),
    languageBtn: $('languageBtn'),
    languageMenu: $('languageMenu'),
    languageBadge: $('languageBadge'),
    paletteBtn: $('paletteBtn'),
    paletteMenu: $('paletteMenu'),
    mergeBtn: $('mergeBtn'),
    mergeDot: $('mergeDot'),
    mergeModal: $('mergeModal'),
    mergeClose: $('mergeClose'),
    mergeDoneBtn: $('mergeDoneBtn'),
    mergeStatusBox: $('mergeStatusBox'),
    mergeStatusText: $('mergeStatusText'),
    mergeActivityText: $('mergeActivityText'),
    mergeCreateKeyBtn: $('mergeCreateKeyBtn'),
    mergeCreateAddressBtn: $('mergeCreateAddressBtn'),
    mergeOwnKey: $('mergeOwnKey'),
    mergeOwnAddress: $('mergeOwnAddress'),
    mergeCopyKeyBtn: $('mergeCopyKeyBtn'),
    mergeCopyAddressBtn: $('mergeCopyAddressBtn'),
    mergeAddressHint: $('mergeAddressHint'),
    mergeKeyInput: $('mergeKeyInput'),
    mergeAddressInput: $('mergeAddressInput'),
    mergeConnectBtn: $('mergeConnectBtn'),
    mergePeerHint: $('mergePeerHint'),
    mergeDisconnectBtn: $('mergeDisconnectBtn'),
    mergeFootNote: $('mergeFootNote'),
    pluginsBtn: $('pluginsBtn'),
    pluginsActiveBadge: $('pluginsActiveBadge'),
    pluginsModal: $('pluginsModal'),
    pluginsClose: $('pluginsClose'),
    pluginsDoneBtn: $('pluginsDoneBtn'),
    pluginsInstallZipBtn: $('pluginsInstallZipBtn'),
    pluginsZipInput: $('pluginsZipInput'),
    pluginsInstalledTab: $('pluginsInstalledTab'),
    pluginsCatalogTab: $('pluginsCatalogTab'),
    pluginsInstalledPane: $('pluginsInstalledPane'),
    pluginsCatalogPane: $('pluginsCatalogPane'),
    pluginsInstalledCount: $('pluginsInstalledCount'),
    pluginsCatalogCount: $('pluginsCatalogCount'),
    messagesWrap: $('messagesWrap'),
    messages: $('messages'),
    approvalHost: $('approvalHost'),
    userScroll: $('userScroll'),
    userMessages: $('userMessages'),
    bgTasksPill: $('bgTasksPill'),
    bgTasksCount: $('bgTasksCount'),
    bgTasksPopover: $('bgTasksPopover'),
    bgTasksList: $('bgTasksList'),
    workspaceMenuWrap: $('workspaceMenuWrap'),
    workspaceMenuBtn: $('workspaceMenuBtn'),
    workspaceMenu: $('workspaceMenu'),
    workspaceLocalPathHint: $('workspaceLocalPathHint'),
    workspaceCloudPathHint: $('workspaceCloudPathHint'),
    workspaceMenuChooseBtn: $('workspaceMenuChooseBtn'),
    workspaceMenuCloudBtn: $('workspaceMenuCloudBtn'),
    workspaceCloudHelpBtn: $('workspaceCloudHelpBtn'),
    workspaceCloudInfo: $('workspaceCloudInfo'),
    workspaceMenuSyncBtn: $('workspaceMenuSyncBtn'),
    workspaceMenuTaskCount: $('workspaceMenuTaskCount'),
    workspaceMenuTasks: $('workspaceMenuTasks'),
    workspaceCuaStatus: $('workspaceCuaStatus'),
    workspaceCuaList: $('workspaceCuaList'),
    moveDataModal: $('moveDataModal'),
    moveDataNote: $('moveDataNote'),
    moveDataYesBtn: $('moveDataYesBtn'),
    moveDataNoBtn: $('moveDataNoBtn'),
    attachments: $('attachments'),
    composerBox: $('composerBox'),
    attachBtn: $('attachBtn'),
    fileInput: $('fileInput'),
    input: $('input'),
    sendBtn: $('sendBtn'),
    stopBtn: $('stopBtn'),
    agentToggleBtn: $('agentToggleBtn'),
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
    settingsTabs: $('settingsTabs'),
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
    setAgentWorkspace: $('setAgentWorkspace'),
    agentWorkspaceBrowseBtn: $('agentWorkspaceBrowseBtn'),
    setAgentApproval: $('setAgentApproval'),
    setAgentAutoReview: $('setAgentAutoReview'),
    setAgentAutoResume: $('setAgentAutoResume'),
    setGithubUser: $('setGithubUser'),
    setDshPath: $('setDshPath'),
    setTeamLearning: $('setTeamLearning'),
    setTeamCloudPath: $('setTeamCloudPath'),
    setMemoryLearning: $('setMemoryLearning'),
    teamCloudBrowseBtn: $('teamCloudBrowseBtn'),
    setVpnApps: $('setVpnApps'),
    setVpnArgs: $('setVpnArgs'),
    presetCreateBtn: $('presetCreateBtn'),
    presetStatus: $('presetStatus'),
    presetEditor: $('presetEditor'),
    presetEditorTitle: $('presetEditorTitle'),
    presetEditorCloseBtn: $('presetEditorCloseBtn'),
    presetName: $('presetName'),
    presetDescription: $('presetDescription'),
    presetInstructions: $('presetInstructions'),
    presetTools: $('presetTools'),
    presetEditorDeleteBtn: $('presetEditorDeleteBtn'),
    presetEditorCancelBtn: $('presetEditorCancelBtn'),
    presetEditorSaveBtn: $('presetEditorSaveBtn'),
    presetBuiltinList: $('presetBuiltinList'),
    presetCustomList: $('presetCustomList'),
    presetCustomEmpty: $('presetCustomEmpty'),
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
    terminalPanel: $('terminalPanel'),
    terminalCount: $('terminalCount'),
    terminalTabs: $('terminalTabs'),
    terminalNewBtn: $('terminalNewBtn'),
    terminalCloseBtn: $('terminalCloseBtn'),
    terminalMeta: $('terminalMeta'),
    terminalOutput: $('terminalOutput'),
    terminalForm: $('terminalForm'),
    terminalInput: $('terminalInput'),
    terminalSendBtn: $('terminalSendBtn'),
    terminalStopBtn: $('terminalStopBtn'),
    terminalRemoveBtn: $('terminalRemoveBtn'),
    remoteApproval: $('remoteApproval'),
    remoteApprovalText: $('remoteApprovalText'),
    remoteApprovalAllow: $('remoteApprovalAllow'),
    remoteApprovalDeny: $('remoteApprovalDeny'),
    remoteTaskBar: $('remoteTaskBar'),
    remoteTaskText: $('remoteTaskText'),
    remoteTaskStopBtn: $('remoteTaskStopBtn'),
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
    accent: 'blue',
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
    moveData: null,
    cloudSyncing: false,
    merge: null,
    mergeBusy: false,
    mergeLastError: '',
    mergeLastAppliedSeen: '',
    mergePendingReload: false,
    plugins: [],
    pluginCatalog: [],
    pluginsError: '',
    agentMode: false,
    settingsTab: 'connection',
    agentPresets: [],
    agentPresetDefault: '',
    presetEditingId: null,
    presetLoading: false,
    presetSaving: false,
    pendingApprovals: new Set(),
    terminals: [],
    terminalActiveId: '',
    terminalPositions: {},
    terminalPollTimer: null,
    terminalTick: 0,
    terminalListBusy: false,
    currentTurnId: null,
    remoteActiveTurns: [],
    remoteApprovalId: '',
    remoteApprovalBusy: false,
    remoteNotified: new Set(),
    remoteReloadPending: [],
    remoteBackgroundTurns: [],
    remoteTaskBusy: false,
    chatResizeObserver: null,
    shutdown: false
  };

  const pluginRuntime = {
    definitions: new Map(),
    active: new Map(),
    status: new Map(),
    busy: false,
    loading: false,
    tab: 'installed'
  };

  window.AIWPlugins = window.AIWPlugins || {};
  window.AIWPlugins.define = function (id, definition) {
    const key = String(id || '').trim();
    if (!key || !definition || typeof definition !== 'object') return;
    pluginRuntime.definitions.set(key, definition);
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

  /* Полные дата и время (с секундами) — для разделителя ответов. */
  function formatMsgDateTime(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const d = date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const t = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return d + ', ' + t;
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
  let mergePrefsReady = false;
  let applyingMergePrefs = false;
  let mergeHeartbeatTimer = null;
  let mergeHeartbeatRunning = false;
  let mergePrefsLocalUntil = 0;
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
      const head = `<summary class="code-head"><span class="code-summary-left"><span class="code-caret" aria-hidden="true">▸</span><span class="code-lang">${langClean || 'код'}</span></span><button type="button" class="code-copy" data-copy-code>Копировать</button></summary>`;
      return stash(`<details class="code-block code-details">${head}<pre><code>${codeClean}</code></pre></details>`);
    });

    text = escapeHtml(text);
    text = text.replace(/`([^`\n]+)`/g, (match, code) => stash(`<code class="inline-code">${code}</code>`));

    const splitTableRow = (line) => {
      let value = String(line || '').trim();
      if (!value.includes('|')) return [];
      const escapedPipe = '\u0001';
      value = value.replace(/\\\|/g, escapedPipe);
      if (value.startsWith('|')) value = value.slice(1);
      if (value.endsWith('|')) value = value.slice(0, -1);
      return value.split('|').map((cell) => cell.trim().replace(/\u0001/g, '|'));
    };
    const isTableSeparatorCell = (cell) => /^:?-{3,}:?$/.test(String(cell || '').trim());
    const tableAlign = (cell) => {
      const value = String(cell || '').trim();
      if (/^:.*:$/.test(value)) return 'center';
      if (/:$/.test(value)) return 'right';
      return 'left';
    };
    const renderTable = (header, rows, aligns) => {
      const alignAttr = (index) => aligns[index] && aligns[index] !== 'left' ? ` style="text-align:${aligns[index]}"` : '';
      const head = header.map((cell, index) => `<th${alignAttr(index)}>${inlineFormat(cell)}</th>`).join('');
      const body = rows.map((cells) => `<tr>${header.map((_, index) => `<td${alignAttr(index)}>${inlineFormat(cells[index] || '')}</td>`).join('')}</tr>`).join('');
      return `<div class="md-table-wrap"><table class="md-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
    };
    const extractTables = (input) => {
      const tableLines = input.split('\n');
      const result = [];
      for (let index = 0; index < tableLines.length; index++) {
        if (index + 1 < tableLines.length && tableLines[index].includes('|')) {
          const header = splitTableRow(tableLines[index]);
          const separator = splitTableRow(tableLines[index + 1]);
          if (header.length && separator.length === header.length && separator.every(isTableSeparatorCell)) {
            const rows = [];
            let rowIndex = index + 2;
            while (rowIndex < tableLines.length && tableLines[rowIndex].trim() && tableLines[rowIndex].includes('|')) {
              rows.push(splitTableRow(tableLines[rowIndex]));
              rowIndex++;
            }
            result.push(stash(renderTable(header, rows, separator.map(tableAlign))));
            index = rowIndex - 1;
            continue;
          }
        }
        result.push(tableLines[index]);
      }
      return result.join('\n');
    };
    text = extractTables(text);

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
      if ((m = line.match(/^(#{1,6})\s+(.+)$/))) {
        flushParagraph(); flushList();
        const level = Math.min(m[1].length, 6);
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

  /* Цветные заголовки и жирные фразы ответов:
     «Что нужно от тебя» / «Нужно от тебя» — красный, «Проверка» — зелёный.
     Текст нормализуем (регистр, знаки, эмодзи) и ставим узлу data-tone. */
  const HEADING_TONES = [
    { tone: 'alert', test: /^(?:что\s+)?нужно\s+от\s+тебя(?:\s|$)/ },
    { tone: 'ok', test: /^проверк[аи](?:\s|$)/ },
    { tone: 'ok', test: /(?:^|\s)поведени[ея](?:\s|$)/ }
  ];

  function decorateHeadings(root) {
    if (!root) return;
    qsa('h1, h2, h3, h4, h5, h6, strong, b', root).forEach((node) => {
      const text = String(node.textContent || '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const hit = HEADING_TONES.find((item) => item.test.test(text));
      if (hit) node.dataset.tone = hit.tone;
      else delete node.dataset.tone;
    });
  }

  /* Разделы «Проверка» и «Поведение» в готовом ответе сворачиваются: видна только строка-заголовок,
     тело раскрывается по клику. Во время генерации раздел остаётся раскрытым.
     Открытые разделы запоминаем в msg._mdOpen, чтобы состояние не терялось при перерисовке. */
  const COLLAPSE_SECTIONS = [
    { key: 'check', tone: 'ok', test: /^проверк[аи](?:\s|$)/ },
    { key: 'behavior', tone: 'ok', test: /(?:^|\s)поведени[ея](?:\s|$)/ }
  ];

  /* Заголовок раздела — h1–h6 либо абзац целиком из жирного текста
     («**2. Три важных поведения**»): такие подзаголовки тоже сворачиваются. */
  function sectionHeadLevel(el) {
    if (!el || el.nodeType !== 1) return 0;
    if (/^H[1-6]$/.test(el.tagName)) return Number(el.tagName.slice(1)) || 2;
    if (el.tagName !== 'P') return 0;
    const kids = Array.prototype.slice.call(el.children || []);
    if (kids.length !== 1) return 0;
    if (!/^(STRONG|B)$/.test(kids[0].tagName)) return 0;
    if (String(el.textContent || '').trim() !== String(kids[0].textContent || '').trim()) return 0;
    return 2;
  }

  function sectionText(el) {
    return String((el && el.textContent) || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function sectionHit(el) {
    if (!sectionHeadLevel(el)) return null;
    const text = sectionText(el);
    return COLLAPSE_SECTIONS.find((item) => item.test.test(text)) || null;
  }

  function collapseSections(root, openMap, streaming) {
    if (!root || streaming) return;
    const heads = qsa('h1, h2, h3, h4, h5, h6, p', root).filter((el) => sectionHeadLevel(el));
    const targets = [];
    heads.forEach((head) => {
      const hit = sectionHit(head);
      if (!hit) return;
      const level = sectionHeadLevel(head);
      const nodes = [];
      let next = head.nextElementSibling;
      while (next) {
        if (/^H[1-6]$/.test(next.tagName) && (Number(next.tagName.slice(1)) || 2) <= level) break;
        if (sectionHit(next)) break;
        nodes.push(next);
        next = next.nextElementSibling;
      }
      if (!nodes.length) return;
      targets.push({ hit, head, nodes, label: String(head.textContent || '').trim() });
    });
    targets.forEach((item, index) => { item.id = item.hit.key + '-' + index; });
    targets.reverse().forEach(({ hit, head, nodes, label, id }) => {
      const details = document.createElement('details');
      details.className = 'md-section md-section-' + hit.key;
      details.dataset.mdSection = id;
      const summary = document.createElement('summary');
      summary.className = 'md-section-head';
      const caret = document.createElement('span');
      caret.className = 'md-section-caret';
      caret.setAttribute('aria-hidden', 'true');
      caret.textContent = '▸';
      const title = document.createElement('span');
      title.className = 'md-section-title';
      title.dataset.tone = hit.tone || 'ok';
      title.textContent = label;
      summary.appendChild(caret);
      summary.appendChild(title);
      const body = document.createElement('div');
      body.className = 'md-section-body';
      nodes.forEach((node) => body.appendChild(node));
      details.appendChild(summary);
      details.appendChild(body);
      head.replaceWith(details);
      if (openMap && openMap[id]) details.open = true;
    });
  }

  /* ------------------------- тема и шрифт ------------------------- */

  const ACCENTS = {
    black: { name: 'Графит', hue: 220, sat: 0, dark: ['#e4e4e7', '#a1a1aa', '#d4d4d8', '#09090b'], light: ['#27272a', '#52525b', '#18181b', '#ffffff'] },
    blue: { name: 'Классика', hue: 216, sat: 52, dark: ['#60a5fa', '#38bdf8', '#3b82f6', '#06152f'], light: ['#2563eb', '#3b82f6', '#1d4ed8', '#ffffff'] },
    sky: { name: 'Лёд', hue: 199, sat: 52, dark: ['#38bdf8', '#22d3ee', '#0ea5e9', '#082f49'], light: ['#0284c7', '#0ea5e9', '#0369a1', '#ffffff'] },
    teal: { name: 'Лес', hue: 173, sat: 46, dark: ['#2dd4bf', '#5eead4', '#14b8a6', '#042f2e'], light: ['#0f766e', '#14b8a6', '#115e59', '#ffffff'] },
    green: { name: 'Терминал', hue: 142, sat: 50, dark: ['#4ade80', '#86efac', '#22c55e', '#052e16'], light: ['#16a34a', '#22c55e', '#15803d', '#ffffff'] },
    amber: { name: 'Пергамент', hue: 38, sat: 58, dark: ['#fbbf24', '#fcd34d', '#f59e0b', '#451a03'], light: ['#d97706', '#f59e0b', '#b45309', '#ffffff'] },
    orange: { name: 'Закат', hue: 24, sat: 60, dark: ['#fb923c', '#fdba74', '#f97316', '#431407'], light: ['#ea580c', '#f97316', '#c2410c', '#ffffff'] },
    red: { name: 'Багровый', hue: 0, sat: 58, dark: ['#f87171', '#fca5a5', '#ef4444', '#450a0a'], light: ['#dc2626', '#ef4444', '#b91c1c', '#ffffff'] },
    pink: { name: 'Неон', hue: 330, sat: 50, dark: ['#f472b6', '#f9a8d4', '#ec4899', '#500724'], light: ['#db2777', '#ec4899', '#be185d', '#ffffff'] },
    violet: { name: 'Полночь', hue: 255, sat: 50, dark: ['#a78bfa', '#c4b5fd', '#8b5cf6', '#2e1065'], light: ['#7c3aed', '#8b5cf6', '#6d28d9', '#ffffff'] },
    ru: { name: 'Россия', hue: 352, sat: 48, dark: ['#f2c14e', '#e8a33d', '#d98e22', '#2a1700'], light: ['#9e1b32', '#c22d45', '#7c1226', '#ffffff'] },
    jp: { name: 'Япония', hue: 228, sat: 38, dark: ['#ef6a4c', '#f28f73', '#d84f34', '#210805'], light: ['#b43a25', '#d4553c', '#8d2a1a', '#ffffff'] },
    cn: { name: 'Китай', hue: 4, sat: 55, dark: ['#e8b84a', '#f1cf78', '#cf9a2a', '#2a1400'], light: ['#b3241c', '#d43c33', '#8c1a15', '#ffffff'] },
    in: { name: 'Индия', hue: 178, sat: 44, dark: ['#ff9f1c', '#ffb84d', '#e88a0c', '#2a1600'], light: ['#a34300', '#c95a10', '#7d3000', '#ffffff'] },
    eg: { name: 'Египет', hue: 205, sat: 46, dark: ['#e3b453', '#f0cb7a', '#c9972f', '#241800'], light: ['#1e4f8f', '#2f6bb0', '#173c6e', '#ffffff'] },
    gr: { name: 'Греция', hue: 209, sat: 55, dark: ['#f5f8fc', '#b9ddff', '#e2edf9', '#0b2a4a'], light: ['#0e5aa7', '#1e76c9', '#0a447e', '#ffffff'] },
    it: { name: 'Италия', hue: 20, sat: 46, dark: ['#f2c57c', '#e9a45f', '#d98f3f', '#2a1404'], light: ['#a5462a', '#c25d3c', '#7f321c', '#ffffff'] },
    fr: { name: 'Франция', hue: 226, sat: 36, dark: ['#e8d9a8', '#f4e8c1', '#cbb77c', '#1b1b1f'], light: ['#1f3a6e', '#355991', '#16294f', '#ffffff'] },
    br: { name: 'Бразилия', hue: 148, sat: 52, dark: ['#f7d154', '#ffe27a', '#e6b93b', '#10240f'], light: ['#0e7a3f', '#1b9a55', '#0a5c2e', '#ffffff'] },
    mx: { name: 'Мексика', hue: 285, sat: 42, dark: ['#ff7b54', '#ffb26b', '#e85d3a', '#2a0a02'], light: ['#b3245a', '#d63a72', '#8c1a45', '#ffffff'] },
    g1: { name: 'Стрит-классика', hue: 210, sat: 35, dark: ['#38f6ff', '#ff3ec8', '#22d3ee', '#06131a'], light: ['#007b9e', '#c2188b', '#005f7a', '#ffffff'] },
    g2: { name: 'Неон-тег', hue: 290, sat: 40, dark: ['#b6ff3b', '#ff2ed1', '#8cff00', '#0a1400'], light: ['#3f7a00', '#b5179c', '#2e5c00', '#ffffff'] },
    g3: { name: 'Кирпич', hue: 12, sat: 42, dark: ['#ffd166', '#f4a261', '#e9c46a', '#2a1404'], light: ['#b23a2a', '#d95d45', '#8f291d', '#ffffff'] },
    g4: { name: 'Токсик', hue: 80, sat: 55, dark: ['#d4ff00', '#9dff00', '#b8e600', '#101400'], light: ['#5a6b00', '#7a8f00', '#3f4a00', '#ffffff'] },
    g5: { name: 'Розовый спрей', hue: 320, sat: 40, dark: ['#ff8ad8', '#8fffe9', '#ff5cc0', '#2a0620'], light: ['#b0247b', '#0e8f83', '#7d1658', '#ffffff'] },
    g6: { name: 'Хром', hue: 205, sat: 16, dark: ['#dbeafe', '#ff9e3d', '#bfdbfe', '#10151f'], light: ['#2b4a6b', '#c25a00', '#1e3550', '#ffffff'] },
    g7: { name: 'Хардкор', hue: 355, sat: 45, dark: ['#ff4d4d', '#ffffff', '#e60000', '#1a0000'], light: ['#a80f16', '#3b0a0a', '#7d0a0f', '#ffffff'] },
    g8: { name: 'Кобальт', hue: 225, sat: 55, dark: ['#4da3ff', '#a5d8ff', '#2b7fff', '#04101f'], light: ['#0d47a1', '#1976d2', '#08306b', '#ffffff'] },
    g9: { name: 'Мел', hue: 140, sat: 18, dark: ['#f5f3e7', '#ffe066', '#e6e1cf', '#0e1a13'], light: ['#2f5d3b', '#8a7a00', '#1e3f28', '#ffffff'] },
    g10: { name: 'Спрей-закат', hue: 25, sat: 55, dark: ['#ffb347', '#c084fc', '#ff8c42', '#2a1000'], light: ['#b25a00', '#7c3aed', '#8a4300', '#ffffff'] }
  };

  function hexToRgba(hex, alpha) {
    const value = String(hex || '').replace('#', '');
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function hslColor(hue, sat, light, alpha) {
    const h = Math.round((((Number(hue) || 0) % 360) + 360) % 360);
    const s = Math.max(0, Math.min(100, Number(sat) || 0));
    const l = Math.max(0, Math.min(100, Number(light) || 0));
    return alpha === undefined ? `hsl(${h}, ${s}%, ${l}%)` : `hsla(${h}, ${s}%, ${l}%, ${alpha})`;
  }

  function applyThemeSurfaces(key, root) {
    const spec = ACCENTS[key] || ACCENTS.blue;
    const h = spec.hue;
    const s = spec.sat;
    const set = (name, value) => root.style.setProperty(name, value);
    if (state.theme === 'light') {
      set('--bg', hslColor(h, s, 93.8));
      set('--bg-soft', hslColor(h, s * 0.94, 91.2));
      set('--panel', hslColor(h, s * 0.55, 98.6));
      set('--panel-2', hslColor(h, s * 0.72, 96.2));
      set('--panel-3', hslColor(h, s * 0.82, 90.6));
      set('--border', hslColor(h, Math.min(55, s * 0.6), 32, 0.14));
      set('--border-strong', hslColor(h, Math.min(55, s * 0.6), 32, 0.24));
      set('--text', hslColor(h, Math.min(36, s * 0.5), 12));
      set('--text-soft', hslColor(h, Math.min(32, s * 0.45), 23));
      set('--muted', hslColor(h, Math.min(28, s * 0.42), 41));
      set('--faint', hslColor(h, Math.min(24, s * 0.36), 56));
      set('--code-bg', hslColor(h, s * 0.55, 91.4));
      set('--code-head', hslColor(h, Math.min(40, s * 0.55), 25, 0.045));
      set('--shadow-sm', '0 4px 14px ' + hslColor(h, Math.min(40, s * 0.5), 20, 0.08));
      set('--shadow-lg', '0 24px 70px ' + hslColor(h, Math.min(40, s * 0.5), 20, 0.26));
      set('--scrollbar', hslColor(h, Math.min(35, s * 0.5), 30, 0.22));
      set('--overlay', hslColor(h, Math.min(40, s * 0.5), 14, 0.38));
      return;
    }
    const black = key === 'black';
    const levels = black ? [0.8, 1.8, 3.6, 5.6, 9.0] : [2.8, 4.6, 8.0, 11.2, 16.0];
    set('--bg', hslColor(h, s, levels[0]));
    set('--bg-soft', hslColor(h, s * 0.95, levels[1]));
    set('--panel', hslColor(h, s * 0.88, levels[2]));
    set('--panel-2', hslColor(h, s * 0.86, levels[3]));
    set('--panel-3', hslColor(h, s * 0.82, levels[4]));
    set('--border', hslColor(h, Math.min(48, s * 0.68), 69, 0.14));
    set('--border-strong', hslColor(h, Math.min(48, s * 0.68), 72, 0.24));
    set('--text', hslColor(h, Math.min(24, s * 0.38), 94));
    set('--text-soft', hslColor(h, Math.min(22, s * 0.34), 84));
    set('--muted', hslColor(h, Math.min(20, s * 0.3), 66));
    set('--faint', hslColor(h, Math.min(18, s * 0.26), 50));
    set('--code-bg', hslColor(h, s * 0.74, Math.max(0.8, levels[0] - 1.0)));
    set('--code-head', hslColor(h, Math.min(30, s * 0.5), 82, 0.045));
    set('--shadow-sm', '0 4px 14px ' + hslColor(h, Math.min(55, s * 0.8), 1, 0.34));
    set('--shadow-lg', '0 24px 70px ' + hslColor(h, Math.min(55, s * 0.8), 1, 0.62));
    set('--scrollbar', hslColor(h, Math.min(30, s * 0.5), 68, 0.26));
    set('--overlay', hslColor(h, Math.min(50, s * 0.75), 2, 0.68));
  }

  function applyAccentColor(id, notifyHost) {
    const key = ACCENTS[id] ? id : 'blue';
    const previousAccent = state.accent;
    state.accent = key;
    const palette = ACCENTS[key][state.theme === 'light' ? 'light' : 'dark'];
    const root = document.documentElement;
    root.dataset.accent = key;
    root.dataset.uiTheme = key;
    applyThemeSurfaces(key, root);
    root.style.setProperty('--accent', palette[0]);
    root.style.setProperty('--accent-2', palette[1]);
    root.style.setProperty('--accent-strong', palette[2]);
    root.style.setProperty('--accent-ink', palette[3]);
    const light = state.theme === 'light';
    root.style.setProperty('--selection', hexToRgba(palette[0], light ? 0.18 : 0.28));
    root.style.setProperty('--user-bubble-1', hexToRgba(palette[1], light ? 0.12 : 0.14));
    root.style.setProperty('--user-bubble-2', hexToRgba(palette[0], light ? 0.08 : 0.10));
    lsSet('aiw_accent', key);
    if (previousAccent !== key) reportMergePrefs({ accent: key });
    if (els.paletteBtn) {
      els.paletteBtn.title = 'Тема оформления: ' + ACCENTS[key].name;
      els.paletteBtn.setAttribute('aria-label', els.paletteBtn.title);
    }
    if (els.paletteMenu) {
      qsa('button[data-accent]', els.paletteMenu).forEach((btn) => {
        btn.setAttribute('aria-checked', btn.dataset.accent === key ? 'true' : 'false');
      });
    }
    if (notifyHost !== false) {
      const bridge = window.chrome && window.chrome.webview;
      if (bridge && typeof bridge.postMessage === 'function') {
        try { bridge.postMessage('aiw-accent:' + key); } catch (_) { /* ignore */ }
      }
    }
  }

  function applyTheme(theme) {
    const previousTheme = state.theme;
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
    lsSet('aiw_theme', state.theme);
    if (previousTheme !== state.theme) reportMergePrefs({ colorMode: state.theme });
    els.themeToggle.title = state.theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    applyAccentColor(state.accent);
    drawCryptoChart();
    const bridge = window.chrome && window.chrome.webview;
    if (bridge && typeof bridge.postMessage === 'function') {
      try { bridge.postMessage('aiw-theme:' + state.theme); } catch (_) { /* ignore */ }
    }
  }

  function applyFontSize(size) {
    const value = Number(size) || 15.5;
    const previousSize = state.fontSize;
    state.fontSize = value;
    document.documentElement.style.setProperty('--chat-font', value + 'px');
    lsSet('aiw_font', String(value));
    if (Math.abs(Number(previousSize) - value) > 0.001) reportMergePrefs({ fontSize: value });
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

  function keepChatAtBottom() {
    scrollToBottom(true);
    requestAnimationFrame(() => scrollToBottom(true));
    if (typeof ResizeObserver !== 'function') return;
    if (!state.chatResizeObserver) {
      state.chatResizeObserver = new ResizeObserver(() => scrollToBottom(false));
      state.chatResizeObserver.observe(els.messages);
      state.chatResizeObserver.observe(els.userMessages);
    }
  }

  const AGENT_TOOL_LABELS = {
    list_files: 'Список файлов',
    read_file: 'Чтение файла',
    search_files: 'Поиск по файлам',
    write_file: 'Запись файла',
    edit_file: 'Правка файла',
    run_shell: 'Команда PowerShell',
    web_search: 'Поиск в интернете',
    web_fetch: 'Загрузка страницы',
    cua_get_api_reference: 'Справочник Computer Use',
    cua_run_code: 'Computer Use',
    cua_reset: 'Сброс Computer Use',
    update_plan: 'План работы',
    terminal_start: 'Запуск терминала',
    terminal_write: 'Ввод в терминал',
    terminal_read: 'Чтение терминала',
    terminal_stop: 'Остановка терминала',
    terminal_list: 'Список терминалов'
  };
  const PRESET_TOOL_GROUPS = [
    { title: 'Планирование', tools: ['update_plan'] },
    { title: 'Файлы и команды', tools: ['list_files', 'read_file', 'search_files', 'write_file', 'edit_file', 'run_shell'] },
    { title: 'Терминалы', tools: ['terminal_start', 'terminal_write', 'terminal_read', 'terminal_stop', 'terminal_list'] },
    { title: 'Интернет', tools: ['web_search', 'web_fetch'] },
    { title: 'Computer Use', tools: ['cua_get_api_reference', 'cua_run_code', 'cua_reset'] }
  ];
  const SETTINGS_TABS = ['connection', 'agent', 'presets', 'interface', 'vpn', 'team', 'about'];
  const AGENT_STATUS_LABELS = {
    awaiting_approval: 'Нужно подтверждение',
    running: 'Выполняется',
    done: 'Готово',
    denied: 'Отклонено',
    timeout: 'Время истекло',
    error: 'Ошибка'
  };
  const BG_TASK_STATUS_LABELS = {
    running: 'выполняется',
    awaiting_approval: 'ждёт подтверждения'
  };
  /* Оформление хода работы как в DeepSeek Harness: группы действий, строки инструментов,
     размышления, индикатор работы модели и карточка одобрения. */
  const DSH_COPY_SVG = '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.2" y="5.2" width="8" height="8" rx="1.6"/><path d="M10.8 5V3.6A1.6 1.6 0 0 0 9.2 2H4.4A1.6 1.6 0 0 0 2.8 3.6v4.8A1.6 1.6 0 0 0 4.4 10h1.4"/></svg>';
  const DSH_MODE_SVG = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.4 3.1A2.6 2.6 0 0 0 3.9 5.7c0 .5.1.9.4 1.2A2.4 2.4 0 0 0 3 9.1c0 .9.4 1.6 1.1 2a2.3 2.3 0 0 0 1.5 2.8A2.4 2.4 0 0 0 8 15V4.6a2.7 2.7 0 0 0-1.6-1.5ZM9.6 3.1a2.6 2.6 0 0 1 2.5 2.6c0 .5-.1.9-.4 1.2a2.4 2.4 0 0 1 1.3 2.2c0 .9-.4 1.6-1.1 2a2.3 2.3 0 0 1-1.5 2.8A2.4 2.4 0 0 1 8 15V4.6a2.7 2.7 0 0 1 1.6-1.5Z"/></svg>';
  const DSH_KIND_BY_TOOL = {
    list_files: 'search', read_file: 'read', search_files: 'search',
    write_file: 'write', edit_file: 'edit', run_shell: 'commands',
    terminal_start: 'commands', terminal_write: 'commands', terminal_read: 'commands',
    terminal_stop: 'commands', terminal_list: 'commands',
    web_search: 'webSearch', web_fetch: 'webFetch',
    cua_run_code: 'code', cua_get_api_reference: 'tools', cua_reset: 'tools',
    update_plan: 'plan'
  };
  const DSH_KIND_TEXT = {
    read: { running: 'Чтение файлов', prepare: 'Подготовка к чтению файлов', done: 'Прочитал файлы' },
    readImage: { running: 'Чтение изображений', prepare: 'Подготовка к чтению изображений', done: 'Прочитал изображения' },
    write: { running: 'Запись файлов', prepare: 'Подготовка к записи файлов', done: 'Записал файлы' },
    search: { running: 'Поиск в коде', prepare: 'Подготовка к поиску в коде', done: 'Искал в коде' },
    edit: { running: 'Редактирование файлов', prepare: 'Подготовка к редактированию файлов', done: 'Отредактировал файлы' },
    commands: { running: 'Выполнение команд', prepare: 'Подготовка к выполнению команд', done: 'Выполнил команды' },
    code: { running: 'Выполнение кода', prepare: 'Подготовка к выполнению кода', done: 'Выполнил код' },
    webSearch: { running: 'Поиск в интернете', prepare: 'Подготовка к поиску в интернете', done: 'Искал в интернете' },
    webFetch: { running: 'Посещение веб-страниц', prepare: 'Подготовка к посещению веб-страниц', done: 'Посетил веб-страницы' },
    plan: { running: 'Обновление плана', prepare: 'Подготовка к обновлению плана', done: 'Обновил план' },
    tools: { running: 'Вызов инструментов', prepare: 'Подготовка вызовов инструментов', done: 'Вызвал инструменты' }
  };
  const DSH_TOOL_TITLES = {
    list_files: 'Поиск', read_file: 'Прочитать', search_files: 'Поиск', write_file: 'Записать',
    edit_file: 'Редактировать', run_shell: 'Pwsh', web_search: 'Поиск в интернете',
    web_fetch: 'Загрузить страницу', cua_get_api_reference: 'Запросить данные среды',
    cua_run_code: 'Исходный код', cua_reset: 'Сброс Computer Use', update_plan: 'Обновить план',
    terminal_start: 'Открыть терминал', terminal_write: 'Отправить в терминал',
    terminal_read: 'Прочитать вывод терминала', terminal_stop: 'Закрыть терминал', terminal_list: 'Список терминалов'
  };
  const DSH_ICON_PATHS = {
    sparkle: '<path d="M8 1.8c.5 3.2 1.3 4 4.5 4.6-3.2.6-4 1.4-4.5 4.6-.5-3.2-1.3-4-4.5-4.6C6.7 5.8 7.5 5 8 1.8Z"/><path d="M12.6 9.4c.25 1.6.65 2 2.25 2.3-1.6.3-2 .7-2.25 2.3-.25-1.6-.65-2-2.25-2.3 1.6-.3 2-.7 2.25-2.3Z"/>',
    think: '<path d="M6.4 3.1A2.6 2.6 0 0 0 3.9 5.7c0 .5.1.9.4 1.2A2.4 2.4 0 0 0 3 9.1c0 .9.4 1.6 1.1 2a2.3 2.3 0 0 0 1.5 2.8A2.4 2.4 0 0 0 8 15V4.6a2.7 2.7 0 0 0-1.6-1.5ZM9.6 3.1a2.6 2.6 0 0 1 2.5 2.6c0 .5-.1.9-.4 1.2a2.4 2.4 0 0 1 1.3 2.2c0 .9-.4 1.6-1.1 2a2.3 2.3 0 0 1-1.5 2.8A2.4 2.4 0 0 1 8 15V4.6a2.7 2.7 0 0 1 1.6-1.5Z"/><path d="M8 2v13"/>',
    read: '<path d="M3.2 3.2h3.2c1 0 1.6.5 1.6 1.4v8.2c0-.7-.6-1.1-1.6-1.1H3.2V3.2ZM12.8 3.2H9.6C8.6 3.2 8 3.7 8 4.6v8.2c0-.7.6-1.1 1.6-1.1h3.2V3.2Z"/>',
    search: '<circle cx="7" cy="7" r="4"/><path d="m10 10 3.4 3.4"/>',
    edit: '<path d="M9.5 3.2H4.8A1.8 1.8 0 0 0 3 5v6.2A1.8 1.8 0 0 0 4.8 13h6.4a1.8 1.8 0 0 0 1.8-1.8V6.5"/><path d="m11.6 2.6 1.8 1.8-5.2 5.2-2.4.6.6-2.4 5.2-5.2Z"/>',
    commands: '<path d="m2.6 4.6 3.6 3.4-3.6 3.4M8 11.4h5.2"/>',
    code: '<path d="M6 2.5 4.8 13.5M11.2 2.5 10 13.5M2.6 6h11M2 10h11"/>',
    webSearch: '<circle cx="8" cy="8" r="5.4"/><path d="M2.8 8h10.4M8 2.6c2 1.8 2 9 0 10.8M8 2.6c-2 1.8-2 9 0 10.8"/>',
    webFetch: '<path d="M4 2.6h6.4l2.4 2.4v8.4H4V2.6Z"/><path d="M10.2 2.8v2.6h2.4M6 8h4M6 10.4h4"/>',
    plan: '<rect x="2.4" y="2.6" width="11.2" height="10.8" rx="2"/><path d="M5.2 6h5.6M5.2 9h4"/>',
    chevron: '<path d="m4.2 6.2 3.8 3.8 3.8-3.8"/>'
  };

  function dshIcon(name) {
    const body = DSH_ICON_PATHS[name] || DSH_ICON_PATHS.sparkle;
    return `<span class="dsh-glyph dsh-glyph-${name}" aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${body}</svg></span>`;
  }

  function dshKindOf(step) {
    return DSH_KIND_BY_TOOL[step && step.name] || 'tools';
  }

  function dshReasonPreview(text) {
    const paragraphs = String(text || '').replace(/\r/g, '').split(/\n[ \t]*\n/);
    for (let i = paragraphs.length - 1; i >= 0; i--) {
      const line = paragraphs[i].trim().split('\n')[0].trim();
      if (line) return line.replace(/\*\*/g, '');
    }
    return '';
  }

  function dshFormatDuration(ms) {
    const total = Math.max(1, Math.round(ms / 1000));
    if (total < 60) return total + ' с';
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    if (minutes < 60) return minutes + ' мин ' + seconds + ' с';
    return Math.floor(minutes / 60) + ' ч ' + (minutes % 60) + ' мин';
  }

  function dshJoinLabels(labels) {
    if (!labels.length) return '';
    if (labels.length === 1) return labels[0];
    const lowered = labels.slice(1).map((label) => label.charAt(0).toLowerCase() + label.slice(1));
    if (labels.length === 2) return labels[0] + ' и ' + lowered[0];
    let title = [labels[0], ...lowered].join(', ');
    if (labels.length > 3) title += ' и т. д.';
    return title;
  }

  function dshProcessModel(msg, steps) {
    const active = Boolean(msg.streaming || msg.agentActive);
    const doneKinds = [];
    for (const step of steps) {
      if (!step || step.status !== 'done') continue;
      const kind = dshKindOf(step);
      if (!doneKinds.includes(kind)) doneKinds.push(kind);
    }
    const doneLabels = doneKinds.map((kind) => (DSH_KIND_TEXT[kind] || DSH_KIND_TEXT.tools).done);
    const doneTitle = dshJoinLabels(doneLabels);
    if (!active) return { label: doneTitle || 'Анализ завершен', kind: doneKinds[0] || 'thinking', running: false };
    const liveStep = steps.slice().reverse().find((step) => step && (step.status === 'awaiting_approval' || step.status === 'running'));
    if (liveStep) {
      const kind = dshKindOf(liveStep);
      const text = DSH_KIND_TEXT[kind] || DSH_KIND_TEXT.tools;
      return { label: liveStep.status === 'awaiting_approval' ? text.prepare : text.running, kind, running: true };
    }
    if (doneTitle) return { label: doneTitle + ', обдумывает следующий шаг', kind: 'thinking', running: true };
    return { label: 'Анализ запроса', kind: 'thinking', running: true };
  }

  function renderApprovalHost(msg) {
    const host = els.approvalHost;
    if (!host) return;
    const steps = msg && (Array.isArray(msg.agentSteps) ? msg.agentSteps : (msg.agent && Array.isArray(msg.agent.steps) ? msg.agent.steps : []));
    const live = msg && (msg.streaming || msg.agentActive);
    const step = live && Array.isArray(steps) ? steps.find((item) => item && item.status === 'awaiting_approval' && item.approvalId) : null;
    if (!step) {
      host.hidden = true;
      host.innerHTML = '';
      return;
    }
    const toolLabel = AGENT_TOOL_LABELS[step.name] || DSH_TOOL_TITLES[step.name] || step.name || 'Инструмент';
    const pre = agentStepPre(step);
    const summary = agentStepArgText(step);
    const command = pre || summary;
    host.hidden = false;
    host.innerHTML = `<div class="dsh-approval" role="group" aria-label="Подробности одобрения">
        <div class="dsh-approval-strip"><span class="dsh-state-dot" aria-hidden="true"></span>Ожидание одобрения</div>
        <div class="dsh-approval-body">
          <div class="dsh-approval-headline">Выполнить действие «${escapeHtml(toolLabel)}»?</div>
          <p class="dsh-approval-desc">Агент просит разрешение на это действие. Проверьте команду или параметры перед выполнением.</p>
          ${command ? `<div class="dsh-approval-command">${escapeHtml(command)}</div>` : ''}
        </div>
        <div class="dsh-approval-actions">
          <button class="dsh-btn dsh-btn-outline" type="button" data-agent-approval="${escapeHtml(step.approvalId)}" data-agent-decision="deny">Отклонить</button>
          <button class="dsh-btn dsh-btn-primary" type="button" data-agent-approval="${escapeHtml(step.approvalId)}" data-agent-decision="allow">Разрешить один раз</button>
        </div>
      </div>`;
  }

  /* Индикатор работы модели: «эквалайзер» в цветах темы и время работы под ним. */
  function updateRunningIndicator(el) {
    const timeEl = el.querySelector('.dsh-running-time');
    if (!timeEl) return;
    const started = Number(el.dataset.started || 0);
    if (started) {
      timeEl.textContent = dshFormatDuration(Date.now() - started);
      timeEl.hidden = false;
    } else {
      timeEl.textContent = '';
      timeEl.hidden = true;
    }
  }

  function updateRunningClocks() {
    qsa('.dsh-running').forEach(updateRunningIndicator);
  }

  async function answerAgentApproval(button) {
    const approvalId = button.dataset.agentApproval;
    const decision = button.dataset.agentDecision === 'allow' ? 'allow' : 'deny';
    qsa('[data-agent-approval]').forEach((item) => {
      if (item.dataset.agentApproval === approvalId) {
        item.disabled = true;
        if (item === button) item.textContent = decision === 'allow' ? 'Разрешено…' : 'Отклонено…';
      }
    });
    try {
      await api('/api/agent/approval', { method: 'POST', body: { approvalId, decision } });
    } catch (err) {
      showToast('Не удалось передать подтверждение: ' + err.message, 'error');
    }
  }

  function agentStepArgText(step) {
    const a = step && step.arguments ? step.arguments : {};
    if (step.name === 'run_shell') return String(a.command || '');
    if (step.name === 'search_files') {
      const where = a.path && a.path !== '.' ? ' · ' + a.path : '';
      return String(a.query || '') + where;
    }
    if (step.name === 'list_files') {
      return String(a.path || '.') + (a.depth ? ' · глубина ' + a.depth : '');
    }
    if (step.name === 'read_file') {
      const range = (a.start_line || a.end_line) ? ' · строки ' + (a.start_line || 1) + '–' + (a.end_line || '…') : '';
      return String(a.path || '') + range;
    }
    if (step.name === 'write_file') {
      return String(a.path || '') + (a.bytes != null ? ' · ' + a.bytes + ' байт' : '');
    }
    if (step.name === 'edit_file') {
      return String(a.path || '') + (a.replace_all ? ' · все вхождения' : '');
    }
    if (step.name === 'web_search') return String(a.query || '');
    if (step.name === 'web_fetch') return String(a.url || '');
    if (step.name === 'cua_run_code') return String(a.description || 'Computer Use');
    if (step.name === 'update_plan') {
      const items = Array.isArray(a.items) ? a.items : [];
      const done = items.filter((item) => item && item.status === 'done').length;
      return (a.summary || 'План работы') + ' · ' + done + '/' + items.length;
    }
    if (step.name === 'terminal_start') return String(a.name || a.cwd || 'Новый терминал');
    if (step.name === 'terminal_write') {
      const preview = String(a.textPreview || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      return String(a.id || '') + (preview ? ' · ' + preview : '');
    }
    if (step.name === 'terminal_read' || step.name === 'terminal_stop') return String(a.id || '');
    if (step.name === 'terminal_list') return 'Терминалы';
    return '';
  }

  function agentStepPre(step) {
    const a = step && step.arguments ? step.arguments : {};
    const parts = [];
    const argLine = agentStepArgText(step);
    if (argLine) parts.push(argLine);
    if (step.name === 'write_file' && a.preview) parts.push('\n--- начало содержимого ---\n' + a.preview);
    if (step.name === 'edit_file') {
      if (a.oldPreview) parts.push('\n--- было ---\n' + a.oldPreview);
      if (a.newPreview) parts.push('\n--- станет ---\n' + a.newPreview);
    }
    if (step.name === 'cua_run_code' && a.codePreview) {
      parts.push('\n--- программа ---\n' + a.codePreview);
    }
    return parts.join('');
  }

  function agentStepWord(count) {
    const value = Math.abs(Number(count) || 0) % 100;
    const last = value % 10;
    if (last === 1 && value !== 11) return 'шаг';
    if (last >= 2 && last <= 4 && (value < 12 || value > 14)) return 'шага';
    return 'шагов';
  }

  function renderAgentPlan(msg) {
    const agent = msg.agent || {};
    const plan = msg.agentPlan || agent.plan;
    if (!plan || !Array.isArray(plan.items) || !plan.items.length) return '';
    const items = plan.items;
    const done = items.filter((item) => item && item.status === 'done').length;
    const percent = items.length ? Math.round((done / items.length) * 100) : 0;
    const labels = { pending: 'ожидает', in_progress: 'выполняется', done: 'готово', blocked: 'заблокировано' };
    let html = '<div class="agent-plan" aria-label="План работы">';
    html += `<div class="agent-plan-head"><span class="agent-plan-title">${escapeHtml(plan.summary || 'План работы')}</span>`
      + `<span class="agent-plan-progress-text">${done} из ${items.length} · ${percent}%</span></div>`;
    html += `<div class="agent-plan-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></div>`;
    html += '<ol class="agent-plan-items">';
    for (const item of items) {
      if (!item) continue;
      const status = item.status || 'pending';
      const icon = status === 'done' ? '✓' : status === 'in_progress' ? '◐' : status === 'blocked' ? '!' : '○';
      html += `<li class="agent-plan-item status-${escapeHtml(status)}"><span class="agent-plan-icon" aria-hidden="true">${icon}</span>`
        + `<span class="agent-plan-item-main"><span class="agent-plan-item-title">${escapeHtml(item.title || '')}</span>`
        + (item.note ? `<span class="agent-plan-note">${escapeHtml(item.note)}</span>` : '')
        + `</span><span class="agent-plan-status">${escapeHtml(labels[status] || status)}</span></li>`;
    }
    html += '</ol></div>';
    return html;
  }

  function renderAgentSteps(msg) {
    const agent = msg.agent || {};
    const steps = Array.isArray(msg.agentSteps) ? msg.agentSteps : (Array.isArray(agent.steps) ? agent.steps : []);
    const presetName = msg.agentPresetName || agent.presetName || '';
    const workspace = msg.agentWorkspace || agent.workspace || '';
    const active = Boolean(msg.agentActive);
    const planHtml = renderAgentPlan(msg);
    const hasAgent = active || Boolean(msg.agent) || (Array.isArray(agent.steps) && agent.steps.length > 0);
    if (!hasAgent) return planHtml;
    if (!steps.length && !msg.reasoning) return planHtml;
    const open = msg._dshOpen || {};
    const awaiting = steps.some((step) => step && step.status === 'awaiting_approval');
    const groupOpen = open.group !== undefined ? Boolean(open.group) : awaiting;
    const model = dshProcessModel(msg, steps);
    const titleParts = [];
    if (presetName) titleParts.push('Пресет: ' + presetName);
    if (workspace) titleParts.push('Рабочая папка: ' + workspace);
    const titleAttr = titleParts.length ? ` title="${escapeHtml(titleParts.join(' · '))}"` : '';
    let html = planHtml + `<details class="dsh-group${model.running ? ' is-running' : ''}" data-dsh-group${groupOpen ? ' open' : ''}${titleAttr}>`;
    html += '<summary class="dsh-group-head">';
    html += `<span class="dsh-lead"><span class="dsh-lead-icon">${dshIcon(model.kind)}</span><span class="dsh-lead-chevron">${dshIcon('chevron')}</span></span>`;
    html += `<span class="dsh-group-label">${escapeHtml(model.label || 'Вызов инструментов')}</span></summary>`;
    html += '<div class="dsh-group-body"><div class="dsh-group-content">';
    if (msg.reasoning) {
      const reasonOpen = open.reason !== undefined ? Boolean(open.reason) : false;
      html += `<details class="dsh-reason" data-dsh-reason${reasonOpen ? ' open' : ''}>`;
      html += `<summary class="dsh-row"><span class="dsh-lead"><span class="dsh-lead-icon">${dshIcon('think')}</span><span class="dsh-lead-chevron">${dshIcon('chevron')}</span></span>`;
      html += '<span class="dsh-row-title">Размышление</span><span class="dsh-dot"></span>';
      html += `<span class="dsh-row-summary dsh-reason-preview">${escapeHtml(dshReasonPreview(msg.reasoning))}</span></summary>`;
      html += '<div class="dsh-reason-body"><pre class="dsh-reason-text reasoning-text"></pre></div></details>';
    }
    for (const step of steps) {
      if (!step) continue;
      const kind = dshKindOf(step);
      const status = step.status || 'running';
      const title = DSH_TOOL_TITLES[step.name] || step.name || 'Инструмент';
      const summary = agentStepArgText(step);
      const stepOpen = open.steps && open.steps[step.id] !== undefined ? Boolean(open.steps[step.id]) : false;
      let summaryText = summary;
      if (status === 'running') summaryText = summary || (DSH_KIND_TEXT[kind] || DSH_KIND_TEXT.tools).running;
      else if (status === 'awaiting_approval') summaryText = summary || 'Ожидание одобрения';
      else if (status === 'denied') summaryText = 'Отклонено';
      else if (status === 'timeout') summaryText = 'Время ожидания истекло';
      else if (status === 'error') {
        const firstLine = String(step.result || '').trim().split('\n')[0].trim();
        summaryText = firstLine || summary || 'Ошибка';
      }
      const pre = agentStepPre(step);
      let body = '';
      if (step.approvalNote) body += `<div class="dsh-review-note">${escapeHtml(step.approvalNote)}</div>`;
      if (status === 'awaiting_approval') body += '<div class="dsh-await-note">Ожидание одобрения — подтвердите действие в карточке под перепиской.</div>';
      if (pre || (step.result && !['awaiting_approval', 'running'].includes(status))) {
        body += '<div class="dsh-io-card">';
        if (pre) body += `<div class="dsh-io-section"><span class="dsh-io-label">IN</span><div class="dsh-io-text">${escapeHtml(pre)}</div></div>`;
        if (pre && step.result && !['awaiting_approval', 'running'].includes(status)) body += '<div class="dsh-io-divider"></div>';
        if (step.result && !['awaiting_approval', 'running'].includes(status)) {
          const fullResult = String(step.result);
          const resultText = fullResult.slice(0, 12000);
          body += `<div class="dsh-io-section"><span class="dsh-io-label">OUT</span><div class="dsh-io-text${status === 'error' ? ' is-error' : ''}">${escapeHtml(resultText)}${fullResult.length > 12000 ? '\n…' : ''}</div></div>`;
        }
        body += '</div>';
      }
      const extra = status === 'error' ? ' is-error' : (status === 'denied' || status === 'timeout' || status === 'awaiting_approval' ? ' is-attention' : '');
      html += `<details class="dsh-step${extra}" data-dsh-step="${escapeHtml(step.id || '')}"${stepOpen ? ' open' : ''}>`;
      html += `<summary class="dsh-row"><span class="dsh-lead"><span class="dsh-lead-icon">${dshIcon(kind)}</span><span class="dsh-lead-chevron">${dshIcon('chevron')}</span></span>`;
      html += `<span class="dsh-row-title">${escapeHtml(title)}</span>${summaryText ? '<span class="dsh-dot"></span>' : ''}`;
      html += `<span class="dsh-row-summary">${escapeHtml(summaryText || '')}</span></summary>`;
      if (body) html += `<div class="dsh-step-body">${body}</div>`;
      html += '</details>';
    }
    html += '</div></div></details>';
    return html;
  }

  function updateMessageNode(node, msg) {
    if (!node || !msg || msg.role !== 'assistant') return;
    const agent = msg.agent || {};
    const isAgentAnswer = Boolean(msg.agentActive) || Boolean(msg.agent)
      || (Array.isArray(msg.agentSteps) && msg.agentSteps.length > 0)
      || (Array.isArray(agent.steps) && agent.steps.length > 0);
    node.classList.toggle('agent-answer', isAgentAnswer);
    const contentEl = node.querySelector('.msg-content');
    if (contentEl) {
      if (msg.content) {
        const prevSections = qsa('details[data-md-section]', contentEl);
        if (prevSections.length) {
          const openSections = {};
          prevSections.forEach((detail) => { openSections[detail.dataset.mdSection || ''] = detail.open; });
          msg._mdOpen = openSections;
        }
        contentEl.innerHTML = renderMarkdown(msg.content);
        decorateHeadings(contentEl);
        collapseSections(contentEl, msg._mdOpen, Boolean(msg.streaming));
        contentEl.hidden = false;
      } else {
        contentEl.innerHTML = '';
        contentEl.hidden = true;
      }
    }
    const agentEl = node.querySelector('.msg-agent');
    if (agentEl) {
      const liveGroup = agentEl.querySelector('details[data-dsh-group]');
      const liveReason = agentEl.querySelector('details[data-dsh-reason]');
      if (liveGroup || liveReason) {
        const stateOpen = { steps: {} };
        stateOpen.group = liveGroup ? liveGroup.open : undefined;
        stateOpen.reason = liveReason ? liveReason.open : undefined;
        qsa('details[data-dsh-step]', agentEl).forEach((detail) => {
          stateOpen.steps[detail.dataset.dshStep || ''] = detail.open;
        });
        msg._dshOpen = stateOpen;
      }
      const agentHtml = renderAgentSteps(msg);
      if (agentEl._dshHtml !== agentHtml) {
        agentEl.innerHTML = agentHtml;
        agentEl._dshHtml = agentHtml;
      }
      const reasonEl = agentEl.querySelector('details[data-dsh-reason]');
      const reasonText = agentEl.querySelector('.dsh-reason-text');
      if (reasonEl) reasonEl.hidden = !msg.reasoning;
      if (reasonText) reasonText.textContent = msg.reasoning || '';
      const reasonPreview = agentEl.querySelector('.dsh-reason-preview');
      if (reasonPreview) reasonPreview.textContent = dshReasonPreview(msg.reasoning);
      agentEl.hidden = !agentHtml;
    }
    const reasonBlock = node.querySelector('.msg-reasoning');
    if (reasonBlock) {
      if (msg.reasoning && !isAgentAnswer) {
        reasonBlock.hidden = false;
        const rText = reasonBlock.querySelector('.reasoning-text');
        if (rText) rText.textContent = msg.reasoning;
        const rPreview = reasonBlock.querySelector('.dsh-reason-preview');
        if (rPreview) rPreview.textContent = dshReasonPreview(msg.reasoning);
      } else {
        reasonBlock.hidden = true;
      }
    }
    const errEl = node.querySelector('.msg-error');
    if (errEl) {
      if (msg.error) {
        errEl.hidden = false;
        errEl.textContent = msg.error;
      } else {
        errEl.hidden = true;
        errEl.textContent = '';
      }
    }
    const runningEl = node.querySelector('.dsh-running');
    if (runningEl) {
      if (msg.streaming) {
        runningEl.hidden = false;
        runningEl.dataset.started = String(msg._startedAt || 0);
        updateRunningIndicator(runningEl);
      } else {
        runningEl.hidden = true;
      }
    }
    const statusEl = node.querySelector('.msg-status');
    if (statusEl) {
      if (!msg.streaming) {
        if (msg.finishReason === 'cancelled') {
          statusEl.hidden = false;
          statusEl.textContent = 'Остановлено';
        } else if (msg.finishReason === 'error' || msg.error) {
          statusEl.hidden = false;
          statusEl.textContent = 'Ошибка';
        } else if (msg.content || (Array.isArray(msg.agentSteps) && msg.agentSteps.length) || (agent.steps && Array.isArray(agent.steps) && agent.steps.length)) {
          statusEl.hidden = false;
          statusEl.textContent = 'Завершено';
        } else {
          statusEl.hidden = true;
          statusEl.textContent = '';
        }
      } else {
        statusEl.hidden = true;
        statusEl.textContent = '';
      }
    }
    const modelEl = node.querySelector('.msg-model');
    if (modelEl) modelEl.textContent = '';
    const copyBtn = node.querySelector('[data-copy-msg]');
    if (copyBtn) copyBtn.hidden = !(msg.content && !msg.streaming);
    node.classList.toggle('streaming', Boolean(msg.streaming));
    renderApprovalHost(msg);
    updateBackgroundTasksUi();
  }

  /* Разделитель между ответами: значок приложения, две линии и время
     завершения задачи (время берётся у предыдущего ответа). */
  function buildAnswerSeparator(prevMsg) {
    const sep = document.createElement('div');
    sep.className = 'msg-sep';
    sep.setAttribute('aria-hidden', 'true');
    const time = formatMsgDateTime(prevMsg && prevMsg.createdAt);
    sep.innerHTML = '<span class="msg-sep-logo" aria-hidden="true"><span></span><span></span></span>'
      + '<span class="msg-sep-rule"></span>'
      + '<span class="msg-sep-time"></span>';
    const timeEl = sep.querySelector('.msg-sep-time');
    if (timeEl) timeEl.textContent = time || '';
    return sep;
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
        ${imagesHtml ? `<div class="msg-images">${imagesHtml}</div>` : ''}
        ${msg.content ? '<div class="msg-content user-text"></div>' : ''}
        <span class="msg-time msg-time-left">${time}</span>
      </div>`;
      const content = node.querySelector('.msg-content');
      if (content) content.textContent = msg.content;
      return node;
    }

    node.innerHTML = `<div class="msg-main">
        <div class="msg-agent" hidden></div>
        <details class="msg-reasoning dsh-reason dsh-reason-plain" hidden><summary class="dsh-row"><span class="dsh-lead"><span class="dsh-lead-icon">${dshIcon('think')}</span><span class="dsh-lead-chevron">${dshIcon('chevron')}</span></span><span class="dsh-row-title">Размышление</span><span class="dsh-dot"></span><span class="dsh-row-summary dsh-reason-preview"></span></summary><div class="dsh-reason-body"><pre class="reasoning-text dsh-reason-text"></pre></div></details>
        <div class="msg-content md" hidden></div>
        <div class="msg-error" hidden></div>
        <div class="dsh-running" hidden role="status" aria-label="Модель работает"><span class="dsh-running-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="dsh-running-time" aria-hidden="true" hidden></span></div>
        <div class="msg-actions dsh-tail">
          <button type="button" class="dsh-icon-action" data-copy-msg hidden title="Копировать" aria-label="Копировать ответ">${DSH_COPY_SVG}</button>
          <span class="msg-time">${time}</span>
          <span class="msg-status" hidden></span>
        </div>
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
    if (els.approvalHost) {
      els.approvalHost.hidden = true;
      els.approvalHost.innerHTML = '';
    }
    els.messages.innerHTML = '';
    els.userMessages.innerHTML = '';
    const messages = state.active && Array.isArray(state.active.messages) ? state.active.messages : [];
    if (!messages.length) {
      showWelcome();
      return;
    }
    const assistantFragment = document.createDocumentFragment();
    const userFragment = document.createDocumentFragment();
    let prevAssistant = null;
    for (const msg of messages) {
      if (msg.role === 'user') {
        userFragment.appendChild(buildMessageNode(msg));
        continue;
      }
      if (prevAssistant) assistantFragment.appendChild(buildAnswerSeparator(prevAssistant));
      assistantFragment.appendChild(buildMessageNode(msg));
      prevAssistant = msg;
    }
    els.messages.appendChild(assistantFragment);
    els.userMessages.appendChild(userFragment);
    if (!els.messages.children.length) {
      els.messages.innerHTML = '<div class="half-empty">AI WorkStation пока не ответил на этот вопрос.</div>';
    }
    if (!els.userMessages.children.length) {
      els.userMessages.innerHTML = '<div class="half-empty">Ваши вопросы появятся здесь.</div>';
    }
    updateRunningClocks();
    keepChatAtBottom();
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
    els.chatSubtitle.removeAttribute('title');
    els.composerModel.textContent = `Модель: ${cfg.model}`;
    renderModelSelect();
    const isDeepSeek = cfg.provider === 'deepseek' || /deepseek\.com/i.test(cfg.baseUrl || '');
    els.balancePill.style.display = isDeepSeek ? '' : 'none';
    els.financeCard.hidden = !isDeepSeek;
    if (state.active) els.chatTitle.textContent = state.active.title || 'Тема';
    updateComposerModelNote();
    updateAgentUi();
  }

  function updateComposerModelNote() {
    if (!state.config) return;
    els.composerModel.textContent = `Модель: ${state.config.model}`;
  }

  function updateAgentUi() {
    const button = els.agentToggleBtn;
    if (!button) return;
    const cfg = state.config || {};
    const workspace = cfg.agentWorkspace || 'data\\agent-workspace';
    const approval = cfg.agentApproval === 'auto' ? 'автоматически' : 'запрашивать';
    const presetName = cfg.agentPresetName || 'Стандартный режим';
    const github = cfg.githubUser ? ` GitHub: @${cfg.githubUser}.` : '';
    button.classList.toggle('active', Boolean(state.agentMode));
    button.setAttribute('aria-pressed', state.agentMode ? 'true' : 'false');
    // Подсказка — своя (CSS ::after из data-tip), поэтому родной title не ставим:
    // иначе браузер показывает второй «пузырь» поверх нашей справки.
    const tipBase = 'Агентный режим: ИИ сам выполняет задачу — читает и правит файлы, запускает команды, ищет в сети. Шаги видны в ответе. Нажмите, чтобы включить или выключить.';
    const tipState = state.agentMode
      ? `Сейчас включён. Пресет: ${presetName}. Рабочая папка: ${workspace}. Подтверждение действий: ${approval}.${github}`
      : `Сейчас выключен. Пресет по умолчанию: ${presetName}.`;
    button.setAttribute('data-tip', `${tipBase} ${tipState}`);
    button.removeAttribute('title');
  }

  function collectBackgroundTasks() {
    const tasks = [];
    const messages = state.active && Array.isArray(state.active.messages) ? state.active.messages : [];
    for (const msg of messages) {
      if (!msg || msg.role !== 'assistant' || !msg.streaming) continue;
      const steps = Array.isArray(msg.agentSteps) ? msg.agentSteps : [];
      const activeSteps = steps.filter((step) => step && (step.status === 'running' || step.status === 'awaiting_approval'));
      if (activeSteps.length) {
        for (const step of activeSteps) {
          tasks.push({
            id: step.id || '',
            name: AGENT_TOOL_LABELS[step.name] || step.name || 'Инструмент',
            status: step.status,
            tool: step.name || ''
          });
        }
      } else if (msg.agentActive) {
        tasks.push({ id: msg.id || 'agent', name: 'Агент', status: 'running', tool: '' });
      }
    }
    return tasks;
  }

  function backgroundTaskListHtml(tasks, emptyText) {
    if (!tasks.length) {
      return `<div class="bg-tasks-empty">${escapeHtml(emptyText || 'Нет активных фоновых задач')}</div>`;
    }
    return tasks.map((task) => {
      const status = BG_TASK_STATUS_LABELS[task.status] || task.status || '';
      return '<div class="bg-task-item"><span class="bg-task-dot"></span>'
        + `<span class="bg-task-name">${escapeHtml(task.name)}</span>`
        + `<span class="bg-task-status">${escapeHtml(status)}</span></div>`;
    }).join('');
  }

  function renderBackgroundTaskList(tasks) {
    if (!els.bgTasksList) return;
    els.bgTasksList.innerHTML = backgroundTaskListHtml(tasks, 'Нет активных фоновых задач');
  }

  function updateBackgroundTasksUi() {
    const pill = els.bgTasksPill;
    if (!pill) return;
    const tasks = collectBackgroundTasks();
    const count = tasks.length;
    if (els.bgTasksCount) {
      const next = String(count);
      const changed = els.bgTasksCount.textContent !== next;
      els.bgTasksCount.hidden = count === 0;
      if (changed) {
        els.bgTasksCount.textContent = next;
        if (count) {
          els.bgTasksCount.classList.remove('pop');
          void els.bgTasksCount.offsetWidth;
          els.bgTasksCount.classList.add('pop');
        }
      }
    }
    pill.dataset.running = count ? 'true' : 'false';
    pill.setAttribute('aria-label', count ? `Фоновые задачи: ${count}` : 'Фоновые задачи');
    if (els.bgTasksPopover && !els.bgTasksPopover.hidden) renderBackgroundTaskList(tasks);
    if (els.workspaceMenu && !els.workspaceMenu.hidden) renderWorkspaceMenu();
  }

  function setBackgroundTasksPopover(open) {
    if (!els.bgTasksPopover || !els.bgTasksPill) return;
    if (open) setWorkspaceMenu(false);
    els.bgTasksPopover.hidden = !open;
    els.bgTasksPill.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) renderBackgroundTaskList(collectBackgroundTasks());
  }

  function renderWorkspaceMenu() {
    const cfg = state.config || {};
    const localPath = cfg.agentWorkspaceResolved || cfg.agentWorkspace || 'data\\agent-workspace';
    if (els.workspaceLocalPathHint) {
      els.workspaceLocalPathHint.title = localPath;
      els.workspaceLocalPathHint.setAttribute('aria-label', 'Путь рабочей папки: ' + localPath);
    }
    const cloudPath = cfg.cloudStoragePath || '';
    if (els.workspaceCloudPathHint) {
      const cloudHint = cloudPath || 'Облачное хранилище не выбрано';
      els.workspaceCloudPathHint.title = cloudHint;
      els.workspaceCloudPathHint.setAttribute('aria-label', 'Путь облачного хранилища: ' + cloudHint);
    }
    if (els.workspaceMenuSyncBtn) {
      els.workspaceMenuSyncBtn.hidden = !cloudPath;
      els.workspaceMenuSyncBtn.disabled = Boolean(state.cloudSyncing);
    }
    const tasks = collectBackgroundTasks();
    if (els.workspaceMenuTaskCount) {
      els.workspaceMenuTaskCount.hidden = tasks.length === 0;
      els.workspaceMenuTaskCount.textContent = String(tasks.length);
    }
    if (els.workspaceMenuTasks) {
      els.workspaceMenuTasks.innerHTML = backgroundTaskListHtml(tasks, 'Нет активных фоновых задач');
    }
    const cuaReady = Boolean(cfg.cuaAvailable);
    const cuaTasks = tasks.filter((task) => String(task.tool || '').startsWith('cua_'));
    if (els.workspaceCuaStatus) els.workspaceCuaStatus.textContent = cuaReady ? 'доступен' : 'не найден';
    if (els.workspaceCuaList) {
      if (!cuaReady) {
        els.workspaceCuaList.innerHTML = '<div class="bg-tasks-empty">DeepSeek Harness не найден. Укажите путь в настройках → вкладка «Агент».</div>';
      } else if (!cuaTasks.length) {
        els.workspaceCuaList.innerHTML = '<div class="bg-tasks-empty">Нет активных задач Computer Use</div>';
      } else {
        els.workspaceCuaList.innerHTML = backgroundTaskListHtml(cuaTasks, '');
      }
    }
    updateWorkspaceMenuWidth();
  }

  function updateWorkspaceMenuWidth() {
    if (!els.workspaceMenu || !els.workspaceMenuWrap) return;
    try {
      const width = Math.ceil(els.workspaceMenu.getBoundingClientRect().width);
      if (width > 0) els.workspaceMenuWrap.style.setProperty('--workspace-menu-width', width + 'px');
    } catch (_) {
      // Ширина обновится при следующем открытии меню.
    }
  }

  function setWorkspaceMenu(open) {
    if (!els.workspaceMenu || !els.workspaceMenuBtn) return;
    if (open) setBackgroundTasksPopover(false);
    els.workspaceMenu.hidden = !open;
    els.workspaceMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open) {
      if (els.workspaceCloudInfo) els.workspaceCloudInfo.hidden = true;
      if (els.workspaceCloudHelpBtn) els.workspaceCloudHelpBtn.setAttribute('aria-expanded', 'false');
    }
    if (open) renderWorkspaceMenu();
  }

  function pickFolderFromMenu(mode, button) {
    const bridge = window.chrome && window.chrome.webview;
    if (!bridge || typeof bridge.postMessage !== 'function') {
      showToast('Выбор папки доступен в настольном приложении AI WorkStation', 'warn');
      return;
    }
    if (state.shotFolderBusy || state.widgetPickerBusy) return;
    state.shotFolderBusy = true;
    state.folderPickMode = mode;
    if (button) button.disabled = true;
    try {
      bridge.postMessage('aiw-pick-folder');
    } catch (err) {
      state.shotFolderBusy = false;
      if (button) button.disabled = false;
      showToast('Не удалось открыть выбор папки: ' + (err.message || 'ошибка'), 'error');
    }
  }

  function pickWorkspaceFolderFromMenu() {
    pickFolderFromMenu('agent-menu', els.workspaceMenuChooseBtn);
  }

  function pickCloudFolderFromMenu() {
    pickFolderFromMenu('cloud-menu', els.workspaceMenuCloudBtn);
  }

  function askMoveData(kind, detail) {
    if (!els.moveDataModal) return Promise.resolve(false);
    return new Promise((resolve) => {
      state.moveData = { kind, detail, resolve };
      const title = document.getElementById('moveDataTitle');
      if (title) title.textContent = kind === 'cloud' ? 'Подключить облачное хранилище?' : 'Перенести данные в новую папку?';
      if (els.moveDataNote) {
        els.moveDataNote.textContent = kind === 'cloud'
          ? 'Хранилище подключится к этому устройству. Автоматическая синхронизация затем будет объединять темы, сообщения, оформление, пресеты и общую память с другими устройствами. «Да» — выполнить первый обмен с облаком сразу; «Нет» — подключить и синхронизироваться автоматически в течение полуминуты. API-ключи и пароли в облако не копируются.'
          : 'Файлы из текущей рабочей папки будут перемещены в выбранную. Если в новой папке уже есть объекты с такими же именами, перенос будет отменён. При ответе «Нет» папка изменится, а данные останутся на месте.';
      }
      els.moveDataModal.hidden = false;
      if (els.moveDataNoBtn) els.moveDataNoBtn.focus();
    });
  }

  function closeMoveDataDialog(answer) {
    const pending = state.moveData;
    state.moveData = null;
    if (els.moveDataModal) els.moveDataModal.hidden = true;
    if (pending && typeof pending.resolve === 'function') pending.resolve(answer);
  }

  async function refreshAfterCloudSync() {
    if (state.busy) return;
    try {
      await loadConversations();
      if (state.activeId) await loadConversation(state.activeId);
    } catch (_) {
      // Список тем обновится при следующей загрузке; данные уже сохранены на сервере.
    }
  }

  async function requestWorkspaceFolderChange(detail) {
    const answer = await askMoveData('local', detail);
    if (answer === null) return;
    await applyWorkspaceFolderFromMenu(detail, answer === true);
  }

  async function requestCloudFolderChange(detail) {
    const answer = await askMoveData('cloud', detail);
    if (answer === null) return;
    await applyCloudFolderFromMenu(detail, answer === true);
  }

  async function applyWorkspaceFolderFromMenu(detail, moveData) {
    try {
      const data = await api('/api/workspace/select', { method: 'POST', body: { path: detail, moveData: Boolean(moveData) } });
      if (data.config) state.config = data.config;
      if (els.setAgentWorkspace) els.setAgentWorkspace.value = (state.config && state.config.agentWorkspace) || '';
      updateAgentUi();
      renderWorkspaceMenu();
      const moved = Number(data.moved) || 0;
      showToast(
        moved
          ? `Рабочая папка изменена, перенесено объектов: ${moved}`
          : 'Рабочая папка изменена: ' + (data.path || detail),
        'ok'
      );
    } catch (err) {
      showToast('Не удалось изменить рабочую папку: ' + err.message, 'error');
    }
  }

  async function applyCloudFolderFromMenu(detail, moveData) {
    try {
      const data = await api('/api/cloud/select', { method: 'POST', body: { path: detail, moveData: Boolean(moveData) } });
      if (data.config) state.config = data.config;
      updateAgentUi();
      renderWorkspaceMenu();
      let message = 'Облачное хранилище: ' + (data.path || detail);
      if (data.sync) {
        message += `. Диалогов: ${data.sync.conversations}, устройств: ${data.sync.devices}`;
        const received = Number(data.sync.fromCloud || 0) + Number(data.sync.messagesFromCloud || 0);
        const sent = Number(data.sync.toCloud || 0) + Number(data.sync.messagesToCloud || 0);
        if (received) message += `, получено из облака тем: ${data.sync.fromCloud}, сообщений: ${data.sync.messagesFromCloud}`;
        if (sent) message += `, новых для облака тем: ${data.sync.toCloud}, сообщений: ${data.sync.messagesToCloud}`;
      }
      message += '. Дальше синхронизация идёт автоматически.';
      showToast(message, 'ok');
      if (data.sync) await refreshAfterCloudSync();
    } catch (err) {
      showToast('Не удалось выбрать облачное хранилище: ' + err.message, 'error');
    }
  }

  function toggleCloudInfo() {
    const info = els.workspaceCloudInfo;
    const button = els.workspaceCloudHelpBtn;
    if (!info || !button) return;
    const open = info.hidden;
    if (open) updateWorkspaceMenuWidth();
    info.hidden = !open;
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  async function syncCloudStorage() {
    const cfg = state.config || {};
    if (!cfg.cloudStoragePath) {
      showToast('Сначала выберите облачное хранилище', 'warn');
      return;
    }
    if (state.busy) {
      showToast('Дождитесь окончания ответа или остановите генерацию', 'warn');
      return;
    }
    if (state.cloudSyncing) return;
    state.cloudSyncing = true;
    if (els.workspaceMenuSyncBtn) els.workspaceMenuSyncBtn.disabled = true;
    try {
      const data = await api('/api/cloud/sync', { method: 'POST', body: {} });
      const parts = [];
      if (Number(data.fromCloud || 0) || Number(data.messagesFromCloud || 0)) {
        parts.push(`из облака: тем ${data.fromCloud}, сообщений ${data.messagesFromCloud}`);
      }
      if (Number(data.toCloud || 0) || Number(data.messagesToCloud || 0)) {
        parts.push(`новых для облака: тем ${data.toCloud}, сообщений ${data.messagesToCloud}`);
      }
      if (Number(data.copiedMemory || 0)) parts.push(`обновлено файлов памяти: ${data.copiedMemory}`);
      const detail = parts.length ? parts.join('; ') : 'изменений нет';
      showToast(`Синхронизировано. Устройств: ${data.devices}, диалогов: ${data.conversations}; ${detail}`, 'ok');
      await refreshAfterCloudSync();
    } catch (err) {
      showToast('Не удалось синхронизировать: ' + err.message, 'error');
    } finally {
      state.cloudSyncing = false;
      renderWorkspaceMenu();
    }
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

  const CURRENCY_BY_LANGUAGE = { ru: 'RUB', en: 'USD', de: 'EUR', fr: 'EUR', zh: 'CNY', ja: 'JPY' };
  const CURRENCY_LOCALES = { RUB: 'ru-RU', USD: 'en-US', EUR: 'de-DE', CNY: 'zh-CN', JPY: 'ja-JP' };

  function currentCurrency() {
    const lang = (window.AIW_I18N && window.AIW_I18N.language) || lsGet('aiw_lang', 'ru');
    return CURRENCY_BY_LANGUAGE[lang] || 'RUB';
  }

  function formatMoney(value, currency) {
    const num = Number(value);
    if (!Number.isFinite(num)) return '—';
    const code = currency || currentCurrency();
    const digits = code === 'JPY' ? 0 : 2;
    try {
      return new Intl.NumberFormat(CURRENCY_LOCALES[code] || 'ru-RU', {
        style: 'currency', currency: code, minimumFractionDigits: digits, maximumFractionDigits: digits
      }).format(num);
    } catch (_) {
      return num.toFixed(digits) + ' ' + code;
    }
  }

  function formatRub(value) {
    return formatMoney(value, 'RUB');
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

  function i18nText(text) {
    const api = window.AIW_I18N;
    return api && typeof api.t === 'function' ? api.t(text) : text;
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
      const currency = data.currency || currentCurrency();
      const converted = Number.isFinite(Number(data.balanceConverted))
        ? data.balanceConverted
        : (currency === 'RUB' ? data.balanceRub : null);
      const rate = data.rate;
      const rateSource = data.rateSource || '';
      const spending = data.spending || {};
      const rubValid = Number.isFinite(Number(converted));
      if (rubValid) {
        els.balanceText.textContent = `${window.AIW_I18N && window.AIW_I18N.language !== 'ru' ? 'Balance' : 'Баланс'}: ${formatMoney(converted, currency)}`;
        els.financeBalance.textContent = formatMoney(converted, currency);
      } else {
        els.balanceText.textContent = `Баланс: — ${currency}`;
        els.financeBalance.textContent = '—';
      }
      const cnyText = Number.isFinite(Number(cny)) ? formatCny(cny) : '';
      if (Number.isFinite(Number(rate)) && Number(rate) > 0) {
        els.financeRate.textContent = `${cnyText ? cnyText + ' · ' : ''}1 CNY = ${formatRateValue(rate)} ${currency}${rateSource ? ' · ' + rateSource : ''}`;
      } else {
        els.financeRate.textContent = `${cnyText ? cnyText + ' · ' : ''}курс CNY → ${currency} недоступен`;
      }
      const periodDescriptions = {
        day: i18nText('Расход с начала сегодняшнего дня'),
        week: i18nText('Расход с начала недели (с понедельника)'),
        month: i18nText('Расход с начала месяца (с 1-го числа)')
      };
      const periodEls = { day: els.spendDay, week: els.spendWeek, month: els.spendMonth };
      for (const key of ['day', 'week', 'month']) {
        const el = periodEls[key];
        const item = spending[key] || {};
        const val = Number(item.amount != null ? item.amount : item.rub);
        if (Number.isFinite(val)) {
          el.textContent = formatMoney(val, currency);
          el.className = 'finance-amount' + (val > 0.004 ? ' spent' : ' zero');
          let tip = `${periodDescriptions[key]}: ${formatMoney(val, currency)}`;
          if (item.cny != null && Number.isFinite(Number(item.cny))) {
            tip += ` (${Number(item.cny).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CNY)`;
          }
          el.title = tip + '. ' + i18nText('Расход считается по истории баланса') + '.';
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
        els.financeNote.textContent = `Календарные периоды. Расход — по истории баланса${trackedDate ? ' с ' + trackedDate : ''}. Курс обновляется раз в сутки.`;
      }
      if (info) {
        const lines = [
          `Баланс DeepSeek API: ${rubValid ? formatMoney(converted, currency) : '—'}${Number.isFinite(Number(cny)) ? ' (~ ' + formatCny(cny) + ')' : ''}`,
          Number.isFinite(Number(rate)) ? `Курс: 1 CNY = ${formatRateValue(rate)} ${currency}${rateSource ? ' (' + rateSource + ')' : ''}` : `Курс CNY → ${currency} недоступен`,
          `Пополнено: ${info.topped_up_balance ?? '—'} CNY`,
          `Бонусные средства: ${info.granted_balance ?? '—'} CNY`,
          `Расход сегодня: ${formatMoney(spending.day && (spending.day.amount ?? spending.day.rub), currency)}`,
          `Расход на неделе: ${formatMoney(spending.week && (spending.week.amount ?? spending.week.rub), currency)}`,
          `Расход в месяце: ${formatMoney(spending.month && (spending.month.amount ?? spending.month.rub), currency)}`,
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
      els.balanceText.textContent = 'Баланс: — ' + currentCurrency();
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

  function pickAgentWorkspace() {
    const bridge = window.chrome && window.chrome.webview;
    if (!bridge || typeof bridge.postMessage !== 'function') {
      showToast('Выбор папки доступен в настольном приложении AI WorkStation', 'warn');
      return;
    }
    if (state.shotFolderBusy || state.widgetPickerBusy) return;
    state.shotFolderBusy = true;
    state.folderPickMode = 'agent';
    els.agentWorkspaceBrowseBtn.disabled = true;
    try {
      bridge.postMessage('aiw-pick-folder');
    } catch (err) {
      state.shotFolderBusy = false;
      els.agentWorkspaceBrowseBtn.disabled = false;
      showToast('Не удалось открыть выбор папки: ' + (err.message || 'ошибка'), 'error');
    }
  }

  // Папка облачного хранилища для обмена структурами работы (режим совместного обучения).
  function pickTeamCloudFolder() {
    const bridge = window.chrome && window.chrome.webview;
    if (!bridge || typeof bridge.postMessage !== 'function') {
      showToast('Выбор папки доступен в настольном приложении AI WorkStation', 'warn');
      return;
    }
    if (state.shotFolderBusy || state.widgetPickerBusy) return;
    state.shotFolderBusy = true;
    state.folderPickMode = 'team';
    if (els.teamCloudBrowseBtn) els.teamCloudBrowseBtn.disabled = true;
    try {
      bridge.postMessage('aiw-pick-folder');
    } catch (err) {
      state.shotFolderBusy = false;
      if (els.teamCloudBrowseBtn) els.teamCloudBrowseBtn.disabled = false;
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
    if (data === 'aiw-vpn-changed') {
      refreshVpnStatus();
      return;
    }
    if (data === BROWSER_PREFIX + ':open' || data === BROWSER_PREFIX + ':close') {
      setBrowserButtonState(data === BROWSER_PREFIX + ':open');
      return;
    }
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
      } else if (mode === 'agent') {
        state.shotFolderBusy = false;
        els.agentWorkspaceBrowseBtn.disabled = false;
        if (status === 'ok' && detail) els.setAgentWorkspace.value = detail;
        else if (status === 'error') showToast('Выбор папки: ' + (detail || 'ошибка'), 'error');
      } else if (mode === 'team') {
        state.shotFolderBusy = false;
        if (els.teamCloudBrowseBtn) els.teamCloudBrowseBtn.disabled = false;
        if (status === 'ok' && detail) els.setTeamCloudPath.value = detail;
        else if (status === 'error') showToast('Выбор папки: ' + (detail || 'ошибка'), 'error');
      } else if (mode === 'agent-menu') {
        state.shotFolderBusy = false;
        if (els.workspaceMenuChooseBtn) els.workspaceMenuChooseBtn.disabled = false;
        if (status === 'ok' && detail) requestWorkspaceFolderChange(detail);
        else if (status === 'error') showToast('Выбор папки: ' + (detail || 'ошибка'), 'error');
      } else if (mode === 'cloud-menu') {
        state.shotFolderBusy = false;
        if (els.workspaceMenuCloudBtn) els.workspaceMenuCloudBtn.disabled = false;
        if (status === 'ok' && detail) requestCloudFolderChange(detail);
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
    els.agentWorkspaceBrowseBtn.addEventListener('click', pickAgentWorkspace);
    if (els.teamCloudBrowseBtn) els.teamCloudBrowseBtn.addEventListener('click', pickTeamCloudFolder);
    const bridge = window.chrome && window.chrome.webview;
    if (bridge && typeof bridge.addEventListener === 'function') {
      bridge.addEventListener('message', onHostMessage);
    }
  }

  /* --------------------- Встроенный браузер --------------------- */

  const BROWSER_PREFIX = 'aiw-browser';

  function setBrowserButtonState(open) {
    if (!els.browserBtn) return;
    els.browserBtn.classList.toggle('active', !!open);
    els.browserBtn.setAttribute('aria-pressed', open ? 'true' : 'false');
    els.browserBtn.title = open ? 'Закрыть встроенный браузер' : 'Встроенный браузер';
    els.browserBtn.setAttribute('aria-label', open ? 'Закрыть встроенный браузер' : 'Открыть встроенный браузер');
  }

  function initBrowserButton() {
    if (!els.browserBtn) return;
    els.browserBtn.addEventListener('click', () => {
      const bridge = window.chrome && window.chrome.webview;
      if (!bridge || typeof bridge.postMessage !== 'function') {
        showToast('Встроенный браузер доступен в настольном приложении AI WorkStation', 'warn');
        return;
      }
      try {
        bridge.postMessage(BROWSER_PREFIX + '-toggle');
      } catch (err) {
        showToast('Не удалось открыть браузер: ' + (err.message || 'ошибка'), 'error');
      }
    });
    // Синхронизировать состояние кнопки после перезагрузки страницы, пока панель браузера открыта.
    const bridge = window.chrome && window.chrome.webview;
    if (bridge && typeof bridge.postMessage === 'function') {
      try { bridge.postMessage(BROWSER_PREFIX + '-state'); } catch (_) { /* необязательная синхронизация */ }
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

  /* Первая буква в поле ввода всегда заглавная: срабатывает при вводе,
     вставке и программной подстановке (подсказки, черновики). Меняется
     только регистр первого непробельного символа, каретка остаётся на месте. */
  function autocapitalizeComposer() {
    const el = els.input;
    if (!el || !el.value) return;
    const value = el.value;
    const idx = value.search(/\S/);
    if (idx < 0) return;
    const ch = value[idx];
    const upper = ch.toLocaleUpperCase('ru');
    if (upper === ch || upper.length !== ch.length) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    el.value = value.slice(0, idx) + upper + value.slice(idx + 1);
    if (typeof start === 'number' && typeof end === 'number') {
      try { el.setSelectionRange(start, end); } catch (_) { /* ignore */ }
    }
  }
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
      autocapitalizeComposer();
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
    const remoteForActive = state.remoteActiveTurns.find((turn) => turn.conversationId === state.activeId);
    if (remoteForActive) {
      showToast('В этой теме ещё выполняется фоновая задача. Дождитесь завершения или остановите её.', 'warn');
      return;
    }

    const convoId = state.activeId;
    state.busy = true;
    state.abortController = new AbortController();
    const turnId = 'turn-' + uid();
    state.currentTurnId = turnId;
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
      _startedAt: Date.now(),
      model: state.config.model,
      streaming: true,
      agentActive: false,
      agentWorkspace: '',
      agentApproval: '',
      agentSteps: []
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
          images: images.length ? images : undefined,
          agent: state.agentMode ? true : undefined,
          turnId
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
          } else if (event.type === 'agent_start') {
            placeholder.agentActive = true;
            placeholder.agentWorkspace = event.workspace || '';
            placeholder.agentApproval = event.approval || '';
            placeholder.agentPresetId = event.presetId || '';
            placeholder.agentPresetName = event.presetName || '';
            placeholder.agentPlan = null;
            placeholder.agentSteps = [];
            state.pendingApprovals.clear();
            scheduleUpdate();
          } else if (event.type === 'plan') {
            placeholder.agentPlan = event.plan || null;
            scheduleUpdate();
          } else if (event.type === 'tool_call') {
            const step = {
              id: event.id || '',
              name: event.name || '',
              arguments: event.arguments || {},
              status: event.status || (event.needsApproval ? 'awaiting_approval' : 'running'),
              needsApproval: Boolean(event.needsApproval),
              approvalId: event.approvalId || null,
              approval: event.needsApproval ? 'pending' : 'auto',
              approvalNote: event.approvalNote || '',
              result: '',
              durationMs: 0
            };
            placeholder.agentSteps.push(step);
            if (event.needsApproval && event.approvalId) state.pendingApprovals.add(event.approvalId);
            scheduleUpdate();
          } else if (event.type === 'tool_result') {
            const step = placeholder.agentSteps.find((item) => item && item.id === event.id);
            if (step) {
              if (step.approvalId) state.pendingApprovals.delete(step.approvalId);
              step.approvalId = null;
              step.status = event.status || 'error';
              step.result = event.result || '';
              step.approval = event.approval || step.approval;
              step.durationMs = Number(event.durationMs || 0);
            }
            scheduleUpdate();
          } else if (event.type === 'error') {
            placeholder.error = event.message || 'Ошибка генерации';
            streamError = placeholder.error;
            scheduleUpdate();
          } else if (event.type === 'done') {
            placeholder.finishReason = event.finishReason || 'stop';
            placeholder.agentActive = false;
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
      placeholder.agentActive = false;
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
      if (placeholder.agentActive) {
        placeholder.agentActive = false;
        try { updateMessageNode(node, placeholder); } catch (_) { /* ignore */ }
      }
      state.pendingApprovals.clear();
      state.busy = false;
      state.abortController = null;
      state.currentTurnId = null;
      syncComposer();
      refreshRemoteAgentStatus().catch(() => {});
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
    state.presetSaving = false;
    state.presetEditingId = null;
    if (els.presetEditor) els.presetEditor.hidden = true;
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
    els.setCity.value = cfg.city || 'Москва';
    els.setSystemPrompt.value = cfg.systemPrompt || '';
    const fontValue = String(state.fontSize);
    els.setFontSize.value = fontValue;
    if (els.setFontSize.value !== fontValue) els.setFontSize.value = '15.5';
    els.setTheme.value = state.theme === 'light' ? 'light' : 'dark';
    els.setWidgets.value = state.widgetsOpen ? '1' : '0';
    els.setShotDir.value = state.shotDir || '';
    els.setAgentWorkspace.value = cfg.agentWorkspace || '';
    els.setAgentApproval.value = cfg.agentApproval === 'auto' ? 'auto' : 'ask';
    els.setAgentAutoReview.value = cfg.agentAutoReview === 'on' ? 'on' : 'off';
    els.setAgentAutoResume.value = cfg.agentAutoResume === 'off' ? 'off' : 'on';
    els.setGithubUser.value = cfg.githubUser || '';
    els.setDshPath.value = cfg.dshPath || '';
    if (els.setTeamLearning) els.setTeamLearning.value = cfg.teamLearning === 'off' ? 'off' : 'on';
    if (els.setTeamCloudPath) els.setTeamCloudPath.value = cfg.teamCloudPath || '';
    if (els.setMemoryLearning) els.setMemoryLearning.value = cfg.memoryLearning === 'off' ? 'off' : 'on';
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
    setSettingsTab('connection');
    loadVpnConfig();
    setTimeout(() => { try { els.setModel.focus(); } catch (_) { /* ignore */ } }, 40);
  }

  function closeSettings() {
    closePresetEditor();
    els.settingsModal.hidden = true;
  }

  function setSettingsTab(tab) {
    const next = SETTINGS_TABS.includes(tab) ? tab : 'connection';
    state.settingsTab = next;
    if (!els.settingsModal) return;
    qsa('[role="tab"][data-settings-tab]', els.settingsTabs || els.settingsModal).forEach((button) => {
      const active = button.dataset.settingsTab === next;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.tabIndex = active ? 0 : -1;
    });
    qsa('[data-settings-pane]', els.settingsModal).forEach((pane) => {
      pane.hidden = pane.dataset.settingsPane !== next;
    });
    if (next === 'presets') loadAgentPresets();
  }

  function setPresetStatus(text, isError) {
    if (!els.presetStatus) return;
    els.presetStatus.hidden = !text;
    els.presetStatus.textContent = text || '';
    els.presetStatus.classList.toggle('error', Boolean(isError));
  }

  function presetCategoryLabels(preset) {
    const tools = new Set(Array.isArray(preset.tools) ? preset.tools : []);
    return PRESET_TOOL_GROUPS
      .filter((group) => group.tools.some((name) => tools.has(name)))
      .map((group) => group.title);
  }

  function presetCardHtml(preset) {
    const id = String(preset.id || '');
    const name = String(preset.name || 'Пресет');
    const isDefault = id === state.agentPresetDefault;
    const badge = isDefault ? 'По умолчанию' : (preset.builtin ? 'Встроенный' : 'Пользовательский');
    const categories = presetCategoryLabels(preset);
    const categoryChips = categories.length
      ? categories.map((label) => `<span class="preset-tool-chip">${escapeHtml(label)}</span>`).join('')
      : '<span class="preset-tool-chip muted">Без инструментов</span>';
    const tools = Array.isArray(preset.tools) ? preset.tools : [];
    const toolLabels = tools.map((tool) => AGENT_TOOL_LABELS[tool] || tool).join(', ') || 'нет';
    const instructions = String(preset.instructions || '').trim() || 'Дополнительных инструкций нет.';
    return `<article class="preset-card${isDefault ? ' default' : ''}" data-preset-id="${escapeHtml(id)}">
      <button class="preset-card-main" type="button" data-preset-default="${escapeHtml(id)}" aria-pressed="${isDefault ? 'true' : 'false'}"${isDefault ? ' disabled' : ''} title="${isDefault ? 'Пресет по умолчанию' : 'Сделать по умолчанию для новых задач'}">
        <span class="preset-card-head">
          <span class="preset-card-name">${escapeHtml(name)}</span>
          <span class="preset-badge${isDefault ? ' solid' : ''}">${escapeHtml(badge)}</span>
        </span>
        <span class="preset-card-desc">${escapeHtml(preset.description || 'Нет описания.')}</span>
      </button>
      <div class="preset-card-tools">${categoryChips}</div>
      <div class="preset-card-foot">
        <code class="preset-card-id" title="${escapeHtml(id)}">${escapeHtml(id)}</code>
        <div class="preset-card-actions">
          <button class="link-btn" type="button" data-preset-details="${escapeHtml(id)}" aria-expanded="false">Конфигурация</button>
          ${preset.builtin ? '' : `<button class="link-btn" type="button" data-preset-edit="${escapeHtml(id)}">Изменить</button>`}
        </div>
      </div>
      <div class="preset-details-panel" hidden>
        <div class="preset-details-label">Инструменты</div>
        <div class="preset-details-tools">${escapeHtml(toolLabels)}</div>
        <div class="preset-details-label">Дополнительные инструкции</div>
        <pre class="preset-details-text">${escapeHtml(instructions)}</pre>
      </div>
    </article>`;
  }

  function renderAgentPresets() {
    if (!els.presetBuiltinList || !els.presetCustomList) return;
    const presets = Array.isArray(state.agentPresets) ? state.agentPresets : [];
    const builtins = presets.filter((preset) => preset && preset.builtin);
    const customs = presets.filter((preset) => preset && !preset.builtin);
    els.presetBuiltinList.innerHTML = builtins.length
      ? builtins.map(presetCardHtml).join('')
      : '<div class="preset-empty">Встроенные пресеты не загружены.</div>';
    els.presetCustomList.innerHTML = customs.map(presetCardHtml).join('');
    if (els.presetCustomEmpty) els.presetCustomEmpty.hidden = customs.length > 0;
  }

  function applyPresetPayload(data) {
    state.agentPresets = Array.isArray(data.presets) ? data.presets : [];
    state.agentPresetDefault = data.defaultId || (state.config && state.config.agentPreset) || 'standard';
    if (data.config) {
      state.config = data.config;
    } else if (state.config) {
      const active = state.agentPresets.find((preset) => preset.id === state.agentPresetDefault);
      state.config.agentPreset = state.agentPresetDefault;
      state.config.agentPresetName = active ? active.name : (state.config.agentPresetName || '');
    }
    updateAgentUi();
    renderAgentPresets();
  }

  async function loadAgentPresets() {
    if (state.presetLoading) return;
    state.presetLoading = true;
    setPresetStatus('Загрузка пресетов…', false);
    try {
      const data = await api('/api/agent/presets');
      applyPresetPayload(data);
      setPresetStatus('', false);
    } catch (err) {
      setPresetStatus('Не удалось загрузить пресеты: ' + (err.message || 'ошибка'), true);
    } finally {
      state.presetLoading = false;
    }
  }

  function renderPresetToolChecks(selectedTools) {
    if (!els.presetTools) return;
    const selected = new Set(Array.isArray(selectedTools) ? selectedTools : []);
    els.presetTools.innerHTML = PRESET_TOOL_GROUPS.map((group) => `<div class="preset-tool-group">
      <div class="preset-tool-group-title">${escapeHtml(group.title)}</div>
      ${group.tools.map((tool) => `<label class="preset-tool-check"><input type="checkbox" data-preset-tool="${escapeHtml(tool)}"${selected.has(tool) ? ' checked' : ''}><span>${escapeHtml(AGENT_TOOL_LABELS[tool] || tool)}</span></label>`).join('')}
    </div>`).join('');
  }

  function openPresetEditor(preset) {
    if (!els.presetEditor) return;
    state.presetEditingId = preset ? preset.id : null;
    if (els.presetEditorTitle) els.presetEditorTitle.textContent = preset ? 'Изменить пресет' : 'Новый пресет';
    if (els.presetName) els.presetName.value = preset ? preset.name : '';
    if (els.presetDescription) els.presetDescription.value = preset ? preset.description || '' : '';
    if (els.presetInstructions) els.presetInstructions.value = preset ? preset.instructions || '' : '';
    const allTools = PRESET_TOOL_GROUPS.flatMap((group) => group.tools);
    renderPresetToolChecks(preset ? preset.tools : allTools);
    if (els.presetEditorDeleteBtn) els.presetEditorDeleteBtn.hidden = !preset;
    els.presetEditor.hidden = false;
    try { els.presetName.focus(); } catch (_) { /* ignore */ }
    try { els.presetEditor.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) { /* ignore */ }
  }

  function closePresetEditor() {
    state.presetEditingId = null;
    if (els.presetEditor) els.presetEditor.hidden = true;
  }

  function collectPresetTools() {
    if (!els.presetTools) return [];
    return qsa('input[data-preset-tool]', els.presetTools)
      .filter((input) => input.checked)
      .map((input) => input.dataset.presetTool);
  }

  async function savePresetEditor() {
    if (state.presetSaving) return;
    const name = els.presetName.value.trim();
    if (!name) {
      showToast('Укажите название пресета', 'warn');
      try { els.presetName.focus(); } catch (_) { /* ignore */ }
      return;
    }
    const payload = {
      name,
      description: els.presetDescription.value.trim(),
      instructions: els.presetInstructions.value.trim(),
      tools: collectPresetTools()
    };
    if (state.presetEditingId) payload.id = state.presetEditingId;
    state.presetSaving = true;
    if (els.presetEditorSaveBtn) els.presetEditorSaveBtn.disabled = true;
    try {
      const data = await api('/api/agent/presets', { method: 'POST', body: payload });
      applyPresetPayload(data);
      setPresetStatus('', false);
      closePresetEditor();
      showToast('Пресет сохранён', 'ok');
    } catch (err) {
      showToast('Не удалось сохранить пресет: ' + err.message, 'error');
    } finally {
      state.presetSaving = false;
      if (els.presetEditorSaveBtn) els.presetEditorSaveBtn.disabled = false;
    }
  }

  async function deletePresetFromEditor() {
    const presetId = state.presetEditingId;
    if (!presetId || state.presetSaving) return;
    const preset = state.agentPresets.find((item) => item.id === presetId);
    if (!preset) {
      showToast('Пресет не найден', 'error');
      return;
    }
    if (!confirm(`Удалить пресет «${preset.name}»? Это действие нельзя отменить.`)) return;
    state.presetSaving = true;
    if (els.presetEditorDeleteBtn) els.presetEditorDeleteBtn.disabled = true;
    try {
      const data = await api('/api/agent/presets/' + encodeURIComponent(presetId), { method: 'DELETE' });
      applyPresetPayload(data);
      setPresetStatus('', false);
      closePresetEditor();
      showToast(data.defaultReset ? 'Пресет удалён. Пресет по умолчанию — «Стандартный режим».' : 'Пресет удалён', 'ok');
    } catch (err) {
      showToast('Не удалось удалить пресет: ' + err.message, 'error');
    } finally {
      state.presetSaving = false;
      if (els.presetEditorDeleteBtn) els.presetEditorDeleteBtn.disabled = false;
    }
  }

  async function setDefaultAgentPreset(presetId) {
    if (!presetId || state.presetSaving) return;
    if (presetId === state.agentPresetDefault) return;
    state.presetSaving = true;
    try {
      const data = await api('/api/agent/presets/default', { method: 'POST', body: { id: presetId } });
      applyPresetPayload(data);
      setPresetStatus('', false);
      const preset = state.agentPresets.find((item) => item.id === presetId);
      showToast('Пресет по умолчанию: ' + (preset ? preset.name : presetId), 'ok');
    } catch (err) {
      showToast('Не удалось выбрать пресет: ' + err.message, 'error');
    } finally {
      state.presetSaving = false;
    }
  }

  function togglePresetDetails(button) {
    const card = button.closest('.preset-card');
    const panel = card ? card.querySelector('.preset-details-panel') : null;
    if (!panel) return;
    const open = panel.hidden;
    panel.hidden = !open;
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.textContent = open ? 'Скрыть' : 'Конфигурация';
  }

  function terminalStatusLabel(status) {
    return { running: 'работает', exited: 'завершён', stopped: 'остановлен', starting: 'запускается' }[status] || status || '';
  }

  function activeTerminal() {
    return state.terminals.find((item) => item && item.id === state.terminalActiveId) || null;
  }

  function renderTerminalTabs() {
    if (!els.terminalTabs) return;
    els.terminalTabs.innerHTML = state.terminals.map((item) => {
      const active = item.id === state.terminalActiveId ? ' active' : '';
      const exited = item.status === 'running' ? '' : ' is-exited';
      const name = String(item.name || item.id);
      return `<button class="terminal-tab${active}${exited}" type="button" role="tab" aria-selected="${active ? 'true' : 'false'}" data-terminal-tab="${escapeHtml(item.id)}" title="${escapeHtml(name + ' · ' + terminalStatusLabel(item.status))}"><span class="terminal-tab-dot" aria-hidden="true"></span><span class="terminal-tab-name">${escapeHtml(name)}</span></button>`;
    }).join('');
    els.terminalTabs.hidden = state.terminals.length === 0;
  }

  function renderTerminalState() {
    const active = activeTerminal();
    const count = state.terminals.length;
    if (els.terminalCount) els.terminalCount.textContent = String(count);
    if (els.terminalsCount) {
      els.terminalsCount.hidden = count === 0;
      els.terminalsCount.textContent = String(count);
    }
    if (els.terminalMeta) {
      if (active) {
        const status = terminalStatusLabel(active.status);
        const pid = active.pid ? ` · PID ${active.pid}` : '';
        const code = active.exitCode != null ? ` · код ${active.exitCode}` : '';
        els.terminalMeta.textContent = `${active.name} · ${status}${pid}${code} · ${active.cwd || ''}`;
        els.terminalMeta.title = active.cwd || '';
      } else {
        els.terminalMeta.textContent = 'Нет открытых терминалов';
        els.terminalMeta.title = '';
      }
    }
    const running = Boolean(active && active.status === 'running');
    if (els.terminalInput) {
      els.terminalInput.disabled = !running;
      els.terminalInput.placeholder = running
        ? 'Команда для активного терминала…'
        : (active ? 'Терминал не запущен' : 'Сначала создайте терминал');
    }
    if (els.terminalSendBtn) els.terminalSendBtn.disabled = !running;
    if (els.terminalStopBtn) els.terminalStopBtn.disabled = !running;
    if (els.terminalRemoveBtn) {
      els.terminalRemoveBtn.hidden = !active;
      els.terminalRemoveBtn.disabled = running;
    }
  }

  async function loadTerminals(quiet) {
    if (state.terminalListBusy) return;
    state.terminalListBusy = true;
    try {
      const data = await api('/api/terminals');
      const previousActive = state.terminalActiveId;
      state.terminals = Array.isArray(data.terminals) ? data.terminals : [];
      const ids = new Set(state.terminals.map((item) => item.id));
      for (const id of Object.keys(state.terminalPositions)) {
        if (!ids.has(id)) delete state.terminalPositions[id];
      }
      if (!state.terminalActiveId || !ids.has(state.terminalActiveId)) {
        const chosen = state.terminals.find((item) => item.status === 'running') || state.terminals[0];
        state.terminalActiveId = chosen ? chosen.id : '';
      }
      if (state.terminalActiveId !== previousActive) {
        if (els.terminalOutput) els.terminalOutput.textContent = '';
        if (state.terminalActiveId) state.terminalPositions[state.terminalActiveId] = 0;
      }
      renderTerminalTabs();
      renderTerminalState();
    } catch (err) {
      if (!quiet) showToast('Не удалось получить список терминалов: ' + err.message, 'error');
    } finally {
      state.terminalListBusy = false;
    }
  }

  async function pollActiveTerminal() {
    const id = state.terminalActiveId;
    if (!id || !els.terminalOutput) return;
    const after = Number(state.terminalPositions[id] || 0);
    try {
      const data = await api('/api/terminals/' + encodeURIComponent(id) + '/output?after=' + after + '&max_chars=60000');
      if (state.terminalActiveId !== id) return;
      if (data.output) {
        const nearBottom = els.terminalOutput.scrollHeight - els.terminalOutput.scrollTop - els.terminalOutput.clientHeight < 80;
        els.terminalOutput.textContent += (data.truncated ? '\n… (часть вывода скрыта)\n' : '') + data.output;
        if (nearBottom) els.terminalOutput.scrollTop = els.terminalOutput.scrollHeight;
      }
      if (typeof data.next === 'number') state.terminalPositions[id] = data.next;
      if (data.terminal) {
        const index = state.terminals.findIndex((item) => item.id === id);
        if (index >= 0) state.terminals[index] = data.terminal;
        else state.terminals.push(data.terminal);
        renderTerminalTabs();
        renderTerminalState();
      }
    } catch (_) {
      // Терминал мог быть удалён или сервер перезапущен; список обновится следующим опросом.
    }
  }

  async function terminalPollTick() {
    if (!els.terminalPanel || els.terminalPanel.hidden) return;
    state.terminalTick += 1;
    await pollActiveTerminal();
    if (state.terminalTick % 5 === 0) await loadTerminals(true);
  }

  function startTerminalPolling() {
    if (state.terminalPollTimer) return;
    state.terminalTick = 0;
    state.terminalPollTimer = setInterval(() => { terminalPollTick().catch(() => {}); }, 600);
  }

  function stopTerminalPolling() {
    if (state.terminalPollTimer) {
      clearInterval(state.terminalPollTimer);
      state.terminalPollTimer = null;
    }
  }

  async function openTerminalPanel() {
    if (!els.terminalPanel) return;
    els.terminalPanel.hidden = false;
    if (els.terminalsBtn) {
      els.terminalsBtn.classList.add('active');
      els.terminalsBtn.setAttribute('aria-pressed', 'true');
    }
    await loadTerminals(true);
    if (state.terminalActiveId && state.terminalPositions[state.terminalActiveId] === undefined) {
      state.terminalPositions[state.terminalActiveId] = 0;
      if (els.terminalOutput) els.terminalOutput.textContent = '';
    }
    startTerminalPolling();
    await pollActiveTerminal();
    renderTerminalTabs();
    renderTerminalState();
    if (state.terminalActiveId && els.terminalInput && !els.terminalInput.disabled) {
      try { els.terminalInput.focus(); } catch (_) { /* ignore */ }
    }
  }

  function closeTerminalPanel() {
    if (!els.terminalPanel) return;
    els.terminalPanel.hidden = true;
    stopTerminalPolling();
    if (els.terminalsBtn) {
      els.terminalsBtn.classList.remove('active');
      els.terminalsBtn.setAttribute('aria-pressed', 'false');
    }
  }

  function toggleTerminalPanel() {
    if (!els.terminalPanel) return;
    if (els.terminalPanel.hidden) openTerminalPanel();
    else closeTerminalPanel();
  }

  function switchTerminal(id) {
    if (!id || id === state.terminalActiveId) return;
    state.terminalActiveId = id;
    state.terminalPositions[id] = 0;
    if (els.terminalOutput) els.terminalOutput.textContent = '';
    renderTerminalTabs();
    renderTerminalState();
    pollActiveTerminal();
    if (els.terminalInput && !els.terminalInput.disabled) {
      try { els.terminalInput.focus(); } catch (_) { /* ignore */ }
    }
  }

  async function createTerminal() {
    if (!els.terminalNewBtn || els.terminalNewBtn.disabled) return;
    els.terminalNewBtn.disabled = true;
    try {
      const data = await api('/api/terminals', { method: 'POST', body: {} });
      if (Array.isArray(data.terminals)) state.terminals = data.terminals;
      else if (data.terminal && !state.terminals.some((item) => item.id === data.terminal.id)) state.terminals.push(data.terminal);
      if (data.terminal) {
        state.terminalActiveId = data.terminal.id;
        state.terminalPositions[data.terminal.id] = 0;
        if (els.terminalOutput) els.terminalOutput.textContent = '';
      }
      renderTerminalTabs();
      renderTerminalState();
      startTerminalPolling();
      await pollActiveTerminal();
      if (els.terminalInput && !els.terminalInput.disabled) {
        try { els.terminalInput.focus(); } catch (_) { /* ignore */ }
      }
    } catch (err) {
      showToast('Не удалось создать терминал: ' + err.message, 'error');
    } finally {
      els.terminalNewBtn.disabled = false;
    }
  }

  async function sendTerminalInput(event) {
    if (event) event.preventDefault();
    const terminal = activeTerminal();
    if (!terminal || terminal.status !== 'running' || !els.terminalInput) return;
    const text = els.terminalInput.value;
    els.terminalInput.value = '';
    try {
      await api('/api/terminals/' + encodeURIComponent(terminal.id) + '/write', {
        method: 'POST',
        body: { text, newline: true }
      });
      await pollActiveTerminal();
    } catch (err) {
      showToast('Не удалось отправить команду: ' + err.message, 'error');
      try { els.terminalInput.value = text; } catch (_) { /* ignore */ }
    }
    try { els.terminalInput.focus(); } catch (_) { /* ignore */ }
  }

  async function stopActiveTerminal() {
    const terminal = activeTerminal();
    if (!terminal || terminal.status !== 'running') return;
    if (els.terminalStopBtn) els.terminalStopBtn.disabled = true;
    try {
      await api('/api/terminals/' + encodeURIComponent(terminal.id) + '/stop', { method: 'POST' });
      await loadTerminals(true);
      await pollActiveTerminal();
    } catch (err) {
      showToast('Не удалось остановить терминал: ' + err.message, 'error');
    } finally {
      renderTerminalState();
    }
  }

  async function removeActiveTerminal() {
    const terminal = activeTerminal();
    if (!terminal || terminal.status === 'running') return;
    try {
      await api('/api/terminals/' + encodeURIComponent(terminal.id), { method: 'DELETE' });
      delete state.terminalPositions[terminal.id];
      if (els.terminalOutput) els.terminalOutput.textContent = '';
      state.terminalActiveId = '';
      await loadTerminals(true);
      await pollActiveTerminal();
    } catch (err) {
      showToast('Не удалось удалить терминал: ' + err.message, 'error');
    }
  }

  async function refreshRemoteAgentStatus() {
    let data = null;
    try {
      data = await api('/api/agent/active');
    } catch (_) {
      return;
    }
    const turns = Array.isArray(data.turns) ? data.turns : [];
    const approvals = Array.isArray(data.approvals) ? data.approvals : [];
    const previous = Array.isArray(state.remoteActiveTurns) ? state.remoteActiveTurns : [];
    const currentIds = new Set(turns.map((turn) => turn.turnId));
    const finished = previous.filter((turn) => turn && !currentIds.has(turn.turnId));
    for (const turn of finished) {
      if (!state.remoteReloadPending.includes(turn.conversationId)) {
        state.remoteReloadPending.push(turn.conversationId);
      }
    }
    for (const turn of turns) {
      if (!turn || !turn.turnId) continue;
      if (turn.turnId === state.currentTurnId) continue;
      if (!state.remoteNotified.has(turn.turnId)) {
        state.remoteNotified.add(turn.turnId);
        showToast(
          turn.resumed
            ? 'Продолжаю прерванную задачу' + (turn.title ? ': ' + turn.title : '')
            : 'Фоновая задача выполняется' + (turn.title ? ': ' + turn.title : ''),
          'info'
        );
      }
    }
    state.remoteActiveTurns = turns;

    const backgroundApproval = approvals.find((approval) => {
      const turn = turns.find((item) => item.turnId === approval.turnId);
      return Boolean(turn && turn.background);
    });
    if (backgroundApproval) {
      const turn = turns.find((item) => item.turnId === backgroundApproval.turnId);
      const toolLabel = AGENT_TOOL_LABELS[backgroundApproval.name] || backgroundApproval.name || 'Инструмент';
      let argsText = '';
      try {
        argsText = JSON.stringify(backgroundApproval.args || {}, null, 2);
      } catch (_) {
        argsText = String(backgroundApproval.args || '');
      }
      if (argsText.length > 1400) argsText = argsText.slice(0, 1400) + '\n…';
      state.remoteApprovalId = backgroundApproval.approvalId;
      if (els.remoteApprovalText) {
        els.remoteApprovalText.textContent = (turn && turn.title ? 'Тема: ' + turn.title + '\n' : '')
          + 'Действие: ' + toolLabel + '\n' + argsText;
      }
      if (els.remoteApproval) els.remoteApproval.hidden = false;
      if (els.remoteApprovalAllow) els.remoteApprovalAllow.disabled = state.remoteApprovalBusy;
      if (els.remoteApprovalDeny) els.remoteApprovalDeny.disabled = state.remoteApprovalBusy;
    } else {
      state.remoteApprovalId = '';
      if (els.remoteApproval) els.remoteApproval.hidden = true;
    }

    const backgroundTurns = turns.filter((turn) => turn && turn.background && turn.turnId !== state.currentTurnId);
    state.remoteBackgroundTurns = backgroundTurns;
    if (els.remoteTaskBar) els.remoteTaskBar.hidden = backgroundTurns.length === 0;
    if (els.remoteTaskText) {
      if (backgroundTurns.length === 1) {
        els.remoteTaskText.textContent = 'Фоновая задача: ' + (backgroundTurns[0].title || 'выполняется');
      } else if (backgroundTurns.length > 1) {
        els.remoteTaskText.textContent = 'Фоновых задач: ' + backgroundTurns.length;
      } else {
        els.remoteTaskText.textContent = '';
      }
    }
    if (els.remoteTaskStopBtn) els.remoteTaskStopBtn.disabled = state.remoteTaskBusy;

    if (state.remoteReloadPending.length && !state.busy) {
      const conversationsToReload = state.remoteReloadPending.slice();
      state.remoteReloadPending = [];
      try {
        await loadConversations();
        if (conversationsToReload.includes(state.activeId)) {
          await loadConversation(state.activeId);
        }
      } catch (_) {
        // Следующий опрос повторит загрузку.
      }
    }
  }

  async function answerRemoteApproval(decision) {
    const approvalId = state.remoteApprovalId;
    if (!approvalId || state.remoteApprovalBusy) return;
    state.remoteApprovalBusy = true;
    if (els.remoteApprovalAllow) els.remoteApprovalAllow.disabled = true;
    if (els.remoteApprovalDeny) els.remoteApprovalDeny.disabled = true;
    try {
      await api('/api/agent/approval', {
        method: 'POST',
        body: { approvalId, decision: decision === 'allow' ? 'allow' : 'deny' }
      });
    } catch (err) {
      showToast('Не удалось передать решение: ' + err.message, 'error');
    } finally {
      state.remoteApprovalBusy = false;
      await refreshRemoteAgentStatus().catch(() => {});
    }
  }

  async function stopRemoteAgentTasks() {
    const turns = Array.isArray(state.remoteBackgroundTurns) ? state.remoteBackgroundTurns.slice() : [];
    if (!turns.length || state.remoteTaskBusy) return;
    state.remoteTaskBusy = true;
    if (els.remoteTaskStopBtn) els.remoteTaskStopBtn.disabled = true;
    try {
      await Promise.all(turns.map((turn) => api('/api/chat/stop', {
        method: 'POST',
        body: { turnId: turn.turnId }
      }).catch(() => null)));
      showToast('Останавливаю фоновые задачи…', 'info');
    } finally {
      state.remoteTaskBusy = false;
      await refreshRemoteAgentStatus().catch(() => {});
    }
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
      systemPrompt: els.setSystemPrompt.value,
      agentWorkspace: els.setAgentWorkspace.value.trim(),
      agentApproval: els.setAgentApproval.value === 'auto' ? 'auto' : 'ask',
      agentAutoReview: els.setAgentAutoReview.value === 'on' ? 'on' : 'off',
      agentAutoResume: els.setAgentAutoResume.value === 'off' ? 'off' : 'on',
      githubUser: els.setGithubUser.value.trim(),
      dshPath: els.setDshPath.value.trim(),
      teamLearning: els.setTeamLearning && els.setTeamLearning.value === 'off' ? 'off' : 'on',
      teamCloudPath: els.setTeamCloudPath ? els.setTeamCloudPath.value.trim() : '',
      memoryLearning: els.setMemoryLearning && els.setMemoryLearning.value === 'off' ? 'off' : 'on'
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
      const city = state.config.city || 'Москва';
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

  function setAppLanguage(code, notifyHost) {
    const i18n = window.AIW_I18N;
    if (!i18n) return;
    const next = i18n.LANGS.indexOf(code) >= 0 ? code : 'ru';
    i18n.setLanguage(next, true);
    if (els.languageBadge) els.languageBadge.textContent = i18n.SHORT[next] || 'RU';
    if (els.languageBtn) els.languageBtn.title = next === 'ru' ? 'Язык приложения' : i18n.t('Язык приложения');
    if (els.languageBtn) els.languageBtn.setAttribute('aria-label', els.languageBtn.title);
    if (els.languageMenu) {
      qsa('button[data-lang]', els.languageMenu).forEach((btn) => {
        btn.setAttribute('aria-checked', btn.dataset.lang === next ? 'true' : 'false');
      });
      els.languageMenu.hidden = true;
    }
    if (els.languageBtn) els.languageBtn.setAttribute('aria-expanded', 'false');
    if (notifyHost) {
      const bridge = window.chrome && window.chrome.webview;
      if (bridge && typeof bridge.postMessage === 'function') {
        try { bridge.postMessage('aiw-language:' + next); } catch (_) { /* ignore */ }
      }
      api('/api/config', { method: 'POST', body: { language: next } })
        .then(() => {
          if (state.config) state.config.language = next;
          refreshBalance(false, true);
        })
        .catch(() => { /* сервер мог быть ещё не готов */ });
    }
  }

  function initLanguage() {
    if (!window.AIW_I18N || !els.languageBtn || !els.languageMenu) return;
    const saved = lsGet('aiw_lang', 'ru');
    setAppLanguage(saved, true);
    els.languageBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const opening = els.languageMenu.hidden;
      els.languageMenu.hidden = !opening;
      els.languageBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });
    els.languageMenu.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-lang]');
      if (!button) return;
      event.stopPropagation();
      setAppLanguage(button.dataset.lang, true);
    });
    document.addEventListener('click', (event) => {
      if (els.languageMenu.hidden) return;
      if (event.target.closest && event.target.closest('.language-picker')) return;
      els.languageMenu.hidden = true;
      els.languageBtn.setAttribute('aria-expanded', 'false');
    });
  }

  function initPalette() {
    if (!els.paletteBtn || !els.paletteMenu) return;
    const menu = els.paletteMenu;
    const tabs = qsa('[data-theme-tab]', menu);
    const panes = qsa('[data-theme-pane]', menu);
    const activateTab = (name) => {
      const target = panes.some((pane) => pane.dataset.themePane === name) ? name : 'named';
      tabs.forEach((tab) => {
        const active = tab.dataset.themeTab === target;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panes.forEach((pane) => { pane.hidden = pane.dataset.themePane !== target; });
      menu.dataset.activeTab = target;
    };
    const syncTabToCurrent = () => {
      const current = qsa('button[data-accent]', menu).find((btn) => btn.dataset.accent === state.accent);
      const pane = current && current.closest('[data-theme-pane]');
      activateTab(pane ? pane.dataset.themePane : (menu.dataset.activeTab || 'named'));
    };
    const closeMenu = () => {
      menu.hidden = true;
      els.paletteBtn.setAttribute('aria-expanded', 'false');
    };
    applyAccentColor(lsGet('aiw_accent', 'blue'), true);
    syncTabToCurrent();
    els.paletteBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (els.languageMenu && !els.languageMenu.hidden) {
        els.languageMenu.hidden = true;
        els.languageBtn.setAttribute('aria-expanded', 'false');
      }
      const opening = menu.hidden;
      if (opening) syncTabToCurrent();
      menu.hidden = !opening;
      els.paletteBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });
    menu.addEventListener('click', (event) => {
      const tab = event.target.closest('button[data-theme-tab]');
      if (tab) {
        event.stopPropagation();
        activateTab(tab.dataset.themeTab);
        return;
      }
      if (event.target.closest('[data-theme-close]')) {
        event.stopPropagation();
        closeMenu();
        return;
      }
      const button = event.target.closest('button[data-accent]');
      if (!button) return;
      event.stopPropagation();
      applyAccentColor(button.dataset.accent, true);
      closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (menu.hidden) return;
      if (event.target.closest && event.target.closest('.palette-picker')) return;
      closeMenu();
    });
  }

  /* ------------------------- слияние устройств ------------------------- */

  function reportMergePrefs(patch) {
    if (!mergePrefsReady || applyingMergePrefs) return;
    if (!patch || !Object.keys(patch).length) return;
    mergePrefsLocalUntil = Date.now() + 1800;
    api('/api/merge/prefs', { method: 'POST', body: patch }).catch(() => {});
  }

  function mergeTime(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    try {
      return date.toLocaleString('ru-RU', {
        day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
      });
    } catch (_) {
      return date.toLocaleString();
    }
  }

  function mergeHistorySummaryText(summary) {
    if (!summary || typeof summary !== 'object') return '';
    const receivedTopics = Number(summary.receivedConversations) || 0;
    const receivedMessages = Number(summary.receivedMessages) || 0;
    const sentTopics = Number(summary.sentConversations) || 0;
    const sentMessages = Number(summary.sentMessages) || 0;
    const parts = [];
    if (receivedTopics || receivedMessages) {
      parts.push('получено тем: ' + receivedTopics + ', сообщений: ' + receivedMessages);
    }
    if (sentTopics || sentMessages) {
      parts.push('отправлено тем: ' + sentTopics + ', сообщений: ' + sentMessages);
    }
    return parts.join('; ');
  }

  function mergeHasActiveWork() {
    if (state.abortController) return true;
    if (Array.isArray(state.remoteBackgroundTurns) && state.remoteBackgroundTurns.length) return true;
    const messages = state.active && Array.isArray(state.active.messages) ? state.active.messages : [];
    return messages.some((message) => message && (message.streaming || message.agentActive));
  }

  function updateMergeButtons() {
    const busy = Boolean(state.mergeBusy);
    [els.mergeCreateKeyBtn, els.mergeCreateAddressBtn, els.mergeConnectBtn, els.mergeDisconnectBtn]
      .forEach((button) => { if (button) button.disabled = busy; });
  }

  function mergeShowError(message) {
    if (!els.mergeStatusBox) return;
    els.mergeStatusBox.dataset.state = 'error';
    if (els.mergeStatusText) els.mergeStatusText.textContent = message || 'Ошибка слияния.';
  }

  function renderMergeStatus(status) {
    if (!status || typeof status !== 'object') return;
    state.merge = status;
    const peer = status.peer && typeof status.peer === 'object' ? status.peer : null;
    const ownKey = status.key || '';
    const ownAddress = status.address || '';
    if (els.mergeOwnKey && els.mergeOwnKey.value !== ownKey) els.mergeOwnKey.value = ownKey;
    if (els.mergeOwnAddress && els.mergeOwnAddress.value !== ownAddress) els.mergeOwnAddress.value = ownAddress;

    const addresses = Array.isArray(status.addresses) ? status.addresses.filter(Boolean) : [];
    let boxState = 'idle';
    let text = '';
    if (peer) {
      boxState = peer.lastError ? 'error' : 'connected';
      const name = peer.deviceName || 'другое устройство';
      text = peer.lastError
        ? 'Связь с ' + name + ' (' + (peer.address || '') + ') не удалась: ' + peer.lastError
        : 'Подключено к ' + name + ' (' + (peer.address || '') + '). Автосинхронизация включена.';
    } else if (status.hasKey && status.running && ownAddress) {
      boxState = 'ready';
      text = 'Это устройство готово принимать подключения.';
    } else if (status.hasKey && status.running) {
      boxState = 'error';
      text = status.addressError || 'Не удалось определить сетевой адрес.';
    } else if (status.hasKey) {
      boxState = 'error';
      text = status.listenerError || 'Ключ создан, но приём подключений не запущен. Нажмите «Создать уникальный адрес».';
    } else {
      text = 'Ключ ещё не создан. Нажмите «Создать уникальный ключ», чтобы начать.';
    }
    if (els.mergeStatusBox) els.mergeStatusBox.dataset.state = boxState;
    if (els.mergeStatusText) {
      els.mergeStatusText.textContent = text;
      els.mergeStatusText.title = text;
    }

    let addressHint = '';
    if (status.hasKey && status.running && ownAddress) {
      addressHint = 'Введите эти ключ и адрес на другом устройстве. Адрес действует, пока приложение открыто.';
      const extra = addresses.filter((item) => item !== ownAddress);
      if (extra.length) addressHint += ' Дополнительные адреса: ' + extra.join(', ') + '.';
    } else if (status.hasKey && status.running) {
      addressHint = status.addressError || 'Не удалось определить сетевой адрес.';
    } else if (status.hasKey) {
      addressHint = status.listenerError || 'Приём подключений не запущен. Нажмите «Создать уникальный адрес», чтобы повторить.';
    } else {
      addressHint = 'Создайте ключ, затем адрес — или сразу нажмите «Создать уникальный адрес»: ключ создастся автоматически.';
    }
    if (els.mergeAddressHint) els.mergeAddressHint.textContent = addressHint;

    let peerHint = 'Введите ключ и адрес, созданные на устройстве-хосте.';
    if (peer) {
      const last = mergeTime(peer.lastSyncAt);
      peerHint = last ? 'Последняя синхронизация: ' + last + '.' : 'Синхронизация ещё не выполнялась.';
      if (peer.lastError) peerHint = 'Автосинхронизация повторит попытку автоматически.';
      peerHint += ' Пока приложение открыто, история передаётся автоматически.';
    }
    if (els.mergePeerHint) els.mergePeerHint.textContent = peerHint;

    const activity = [];
    if (peer) {
      const history = mergeHistorySummaryText(peer.lastSummary);
      if (history) activity.push('Последнее слияние: ' + history + '.');
    }
    if (status.lastIncomingAt) {
      const from = status.lastIncomingFrom ? ' от ' + status.lastIncomingFrom : '';
      const incoming = status.lastIncomingSummary || {};
      const incomingText = mergeHistorySummaryText({
        receivedConversations: incoming.conversations,
        receivedMessages: incoming.messages
      });
      activity.push(
        'Входящее слияние' + from + ': ' + (mergeTime(status.lastIncomingAt) || '')
        + (incomingText ? ' (' + incomingText + ')' : '') + '.'
      );
    }
    if (status.lastAppliedAt) {
      activity.push('Данные обновлены: ' + (mergeTime(status.lastAppliedAt) || '') + '.');
    }
    if (els.mergeActivityText) els.mergeActivityText.textContent = activity.join(' ');

    if (els.mergeDisconnectBtn) els.mergeDisconnectBtn.hidden = !peer;
    if (els.mergeDot) {
      els.mergeDot.hidden = !peer;
      els.mergeDot.dataset.state = peer && peer.lastError ? 'error' : 'ok';
    }
    if (els.mergeFootNote) {
      els.mergeFootNote.textContent = peer
        ? 'Автосинхронизация включена, пока приложение открыто.'
        : 'Введите данные устройства-хоста, чтобы объединить историю.';
    }
    if (els.mergeBtn) {
      els.mergeBtn.title = peer
        ? 'Слияние: подключено к ' + (peer.deviceName || peer.address || 'другому устройству')
        : 'Слияние устройств';
    }
  }

  function applyMergePrefs(status) {
    if (Date.now() < mergePrefsLocalUntil) return;
    const prefs = status && status.prefs;
    if (!prefs || typeof prefs !== 'object') return;
    const accent = prefs.accent && prefs.accent.value;
    const colorMode = prefs.colorMode && prefs.colorMode.value;
    const font = prefs.fontSize ? Number(prefs.fontSize.value) : NaN;
    applyingMergePrefs = true;
    try {
      if (accent && ACCENTS[accent] && accent !== state.accent) applyAccentColor(accent, true);
      if ((colorMode === 'dark' || colorMode === 'light') && colorMode !== state.theme) applyTheme(colorMode);
      if (Number.isFinite(font) && Math.abs(font - state.fontSize) > 0.01) applyFontSize(font);
    } finally {
      applyingMergePrefs = false;
    }
  }

  async function openMerge() {
    if (!els.mergeModal) return;
    if (els.settingsModal && !els.settingsModal.hidden) closeSettings();
    if (els.pluginsModal && !els.pluginsModal.hidden) closePlugins();
    els.mergeModal.hidden = false;
    if (els.mergeStatusBox) els.mergeStatusBox.dataset.state = 'idle';
    if (els.mergeStatusText) els.mergeStatusText.textContent = 'Проверяю состояние…';
    try {
      const status = await api('/api/merge/status');
      applyMergePrefs(status);
      renderMergeStatus(status);
    } catch (err) {
      mergeShowError('Не удалось получить состояние слияния: ' + (err.message || err));
    }
    setTimeout(() => {
      try {
        if (els.mergeKeyInput && !els.mergeKeyInput.value.trim()) els.mergeKeyInput.focus();
        else if (els.mergeClose) els.mergeClose.focus();
      } catch (_) { /* ignore */ }
    }, 60);
  }

  function closeMerge() {
    if (els.mergeModal) els.mergeModal.hidden = true;
  }

  async function mergeCreateKey() {
    if (state.mergeBusy) return;
    const current = state.merge || {};
    if (current.hasKey && !window.confirm('Создать новый уникальный ключ? Старый ключ перестанет работать на уже подключённых устройствах — их нужно будет подключить заново.')) return;
    state.mergeBusy = true;
    updateMergeButtons();
    try {
      const status = await api('/api/merge/key', { method: 'POST', body: {} });
      renderMergeStatus(status);
      showToast(
        current.hasKey
          ? 'Новый ключ создан. Подключённые устройства нужно подключить заново.'
          : 'Уникальный ключ создан',
        'ok'
      );
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      showToast('Не удалось создать ключ: ' + message, 'error');
      mergeShowError('Не удалось создать ключ: ' + message);
    } finally {
      state.mergeBusy = false;
      updateMergeButtons();
    }
  }

  async function mergeCreateAddress() {
    if (state.mergeBusy) return;
    state.mergeBusy = true;
    updateMergeButtons();
    try {
      const status = await api('/api/merge/address', { method: 'POST', body: {} });
      renderMergeStatus(status);
      showToast(
        status.keyCreated
          ? 'Ключ создан автоматически. Уникальный адрес готов: ' + status.address
          : 'Уникальный адрес готов: ' + status.address,
        'ok'
      );
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      showToast('Не удалось создать адрес: ' + message, 'error');
      try {
        renderMergeStatus(await api('/api/merge/status'));
      } catch (_) {
        mergeShowError('Не удалось создать адрес: ' + message);
      }
    } finally {
      state.mergeBusy = false;
      updateMergeButtons();
    }
  }

  async function mergeCopyOwn(input, label) {
    const value = input && input.value ? input.value.trim() : '';
    if (!value) {
      showToast('Сначала создайте ' + label, 'warn');
      return;
    }
    if (await copyText(value)) {
      showToast(label.charAt(0).toUpperCase() + label.slice(1) + ' скопирован', 'ok');
    }
  }

  async function mergeConnect() {
    if (state.mergeBusy) return;
    const key = els.mergeKeyInput ? els.mergeKeyInput.value.trim() : '';
    const address = els.mergeAddressInput ? els.mergeAddressInput.value.trim() : '';
    if (!key) {
      showToast('Введите ключ устройства-хоста', 'warn');
      if (els.mergeKeyInput) els.mergeKeyInput.focus();
      return;
    }
    if (!address) {
      showToast('Введите адрес устройства-хоста', 'warn');
      if (els.mergeAddressInput) els.mergeAddressInput.focus();
      return;
    }
    if (mergeHasActiveWork()) {
      showToast('Дождитесь завершения текущего ответа, затем повторите слияние', 'warn');
      return;
    }
    state.mergeBusy = true;
    updateMergeButtons();
    if (els.mergeConnectBtn) els.mergeConnectBtn.textContent = 'Объединяю…';
    try {
      const result = await api('/api/merge/connect', { method: 'POST', body: { key, address } });
      const status = result && result.status ? result.status : await api('/api/merge/status');
      applyMergePrefs(status);
      renderMergeStatus(status);
      if (els.mergeKeyInput) els.mergeKeyInput.value = '';
      if (els.mergeAddressInput) els.mergeAddressInput.value = '';
      const summaryText = mergeHistorySummaryText(result && result.summary);
      const detail = summaryText
        ? ' ' + summaryText.charAt(0).toUpperCase() + summaryText.slice(1) + '.'
        : ' История уже совпадала.';
      showToast('Устройство подключено.' + detail, 'ok');
      if (result && result.changed) await refreshAfterMergedData();
      state.mergePendingReload = false;
      state.mergeLastAppliedSeen = (status && status.lastAppliedAt) || '';
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      showToast('Не удалось подключиться: ' + message, 'error');
      mergeShowError('Не удалось подключиться: ' + message);
    } finally {
      state.mergeBusy = false;
      if (els.mergeConnectBtn) els.mergeConnectBtn.textContent = 'Слить и объединить';
      updateMergeButtons();
    }
  }

  async function mergeDisconnect() {
    if (state.mergeBusy) return;
    if (!window.confirm('Отключить автосинхронизацию с этим устройством? История, ключ и адрес останутся на месте.')) return;
    state.mergeBusy = true;
    updateMergeButtons();
    try {
      const status = await api('/api/merge/disconnect', { method: 'POST', body: {} });
      renderMergeStatus(status);
      showToast('Синхронизация отключена', 'ok');
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      showToast('Не удалось отключить синхронизацию: ' + message, 'error');
    } finally {
      state.mergeBusy = false;
      updateMergeButtons();
    }
  }

  async function refreshAfterMergedData() {
    try {
      await loadConversations();
      if (!state.conversations.some((item) => item.id === state.activeId)) {
        state.activeId = state.conversations.length ? state.conversations[0].id : 'general';
      }
      await loadConversation(state.activeId);
      loadAgentPresets();
    } catch (_) {
      /* Следующее обновление статуса повторит попытку. */
    }
  }

  async function mergeHeartbeat() {
    if (document.hidden || state.mergeBusy || mergeHeartbeatRunning) return;
    mergeHeartbeatRunning = true;
    try {
      const status = await api('/api/merge/status');
      const appliedAt = status.lastAppliedAt || '';
      if (appliedAt && appliedAt !== state.mergeLastAppliedSeen) {
        state.mergePendingReload = true;
      }
      if (appliedAt) state.mergeLastAppliedSeen = appliedAt;
      applyMergePrefs(status);
      renderMergeStatus(status);
      if (state.mergePendingReload && !mergeHasActiveWork()) {
        state.mergePendingReload = false;
        await refreshAfterMergedData();
      }
      state.mergeLastError = '';
    } catch (err) {
      state.mergeLastError = err && err.message ? err.message : String(err);
    } finally {
      mergeHeartbeatRunning = false;
    }
  }

  function bindMergeEvents() {
    if (!els.mergeModal) return;
    if (els.mergeBtn) els.mergeBtn.addEventListener('click', openMerge);
    if (els.mergeClose) els.mergeClose.addEventListener('click', closeMerge);
    if (els.mergeDoneBtn) els.mergeDoneBtn.addEventListener('click', closeMerge);
    if (els.mergeCreateKeyBtn) els.mergeCreateKeyBtn.addEventListener('click', mergeCreateKey);
    if (els.mergeCreateAddressBtn) els.mergeCreateAddressBtn.addEventListener('click', mergeCreateAddress);
    if (els.mergeCopyKeyBtn) {
      els.mergeCopyKeyBtn.addEventListener('click', () => mergeCopyOwn(els.mergeOwnKey, 'ключ'));
    }
    if (els.mergeCopyAddressBtn) {
      els.mergeCopyAddressBtn.addEventListener('click', () => mergeCopyOwn(els.mergeOwnAddress, 'адрес'));
    }
    if (els.mergeConnectBtn) els.mergeConnectBtn.addEventListener('click', mergeConnect);
    if (els.mergeDisconnectBtn) els.mergeDisconnectBtn.addEventListener('click', mergeDisconnect);
    els.mergeModal.addEventListener('click', (event) => {
      if (event.target === els.mergeModal) closeMerge();
    });
    [els.mergeKeyInput, els.mergeAddressInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          mergeConnect();
        }
      });
    });
    updateMergeButtons();
  }

  async function initMerge() {
    bindMergeEvents();
    let status = null;
    try {
      status = await api('/api/merge/status');
    } catch (_) {
      status = null;
    }
    if (status) {
      applyMergePrefs(status);
      try {
        const prefs = status.prefs || {};
        const missing = {};
        if (!prefs.accent) missing.accent = state.accent;
        if (!prefs.colorMode) missing.colorMode = state.theme;
        if (!prefs.fontSize) missing.fontSize = state.fontSize;
        if (Object.keys(missing).length) {
          status = await api('/api/merge/prefs', { method: 'POST', body: missing });
        }
      } catch (_) { /* повторим при следующем изменении настроек */ }
      renderMergeStatus(status);
      state.mergeLastAppliedSeen = status.lastAppliedAt || '';
    }
    mergePrefsReady = true;
    if (!mergeHeartbeatTimer) {
      mergeHeartbeatTimer = setInterval(mergeHeartbeat, 8000);
    }
  }

  /* ------------------------- плагины ------------------------- */

  function pluginStatusInfo(plugin) {
    if (!plugin.enabled) return { key: '', label: 'Отключён', error: '' };
    const status = pluginRuntime.status.get(plugin.id);
    if (status && status.state === 'error') return { key: 'error', label: 'Ошибка', error: status.error || '' };
    return { key: 'on', label: 'Включён', error: '' };
  }

  function updatePluginsBadge() {
    if (!els.pluginsActiveBadge) return;
    const count = (state.plugins || []).filter((plugin) => plugin && plugin.enabled).length;
    els.pluginsActiveBadge.textContent = String(count);
    els.pluginsActiveBadge.hidden = count === 0;
  }

  function createPluginApi(plugin) {
    const cleanups = [];
    const requestJson = api;
    const copyToClipboard = copyText;
    const pluginApi = {
      id: plugin.id,
      version: plugin.version,
      onCleanup(fn) {
        if (typeof fn === 'function') cleanups.push(fn);
      },
      css(text) {
        const style = document.createElement('style');
        style.dataset.aiwPluginStyle = plugin.id;
        style.textContent = String(text || '');
        document.head.appendChild(style);
        cleanups.push(() => { if (style.parentNode) style.parentNode.removeChild(style); });
        return style;
      },
      addSidebarAction(options) {
        const opts = options || {};
        if (!opts.label) return null;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'footer-btn plugin-action';
        button.dataset.pluginAction = plugin.id;
        button.title = String(opts.title || opts.label);
        if (opts.icon) {
          const icon = document.createElement('span');
          icon.className = 'plugin-action-icon';
          icon.setAttribute('aria-hidden', 'true');
          icon.innerHTML = String(opts.icon);
          button.appendChild(icon);
        }
        const label = document.createElement('span');
        label.className = 'footer-action-label';
        label.textContent = String(opts.label);
        button.appendChild(label);
        button.addEventListener('click', (event) => {
          try {
            if (typeof opts.onClick === 'function') opts.onClick(event);
          } catch (err) {
            showToast('Ошибка плагина «' + plugin.name + '»: ' + (err && err.message ? err.message : err), 'error');
          }
        });
        const footer = document.querySelector('.sidebar-footer');
        if (footer) footer.insertBefore(button, els.pluginsBtn || els.settingsBtn || null);
        const remove = () => { if (button.parentNode) button.parentNode.removeChild(button); };
        cleanups.push(remove);
        return { element: button, remove };
      },
      showToast(text, kind) {
        showToast(String(text), kind === 'warning' ? 'warn' : (kind || 'info'));
      },
      request(path, options) {
        return requestJson(path, options);
      },
      assetUrl(rel) {
        const clean = String(rel || '').replace(/^\/+/, '');
        return '/api/plugins/' + encodeURIComponent(plugin.id) + '/files/' + clean.split('/').map(encodeURIComponent).join('/');
      },
      getTheme() {
        return state.theme;
      },
      setTheme(theme) {
        const value = theme === 'light' ? 'light' : 'dark';
        if (state.theme !== value) applyTheme(value);
        return state.theme;
      },
      getAccent() {
        return state.accent;
      },
      getAccentList() {
        return Object.keys(ACCENTS).map((id) => ({ id, name: ACCENTS[id].name }));
      },
      setAccent(accent) {
        applyAccentColor(accent, true);
        return state.accent;
      },
      getActiveConversation() {
        if (!state.active) return null;
        try {
          return JSON.parse(JSON.stringify(state.active));
        } catch (_) {
          return { ...state.active, messages: Array.isArray(state.active.messages) ? state.active.messages.map((msg) => ({ ...msg })) : [] };
        }
      },
      getInput() {
        return els.input ? els.input.value : '';
      },
      setInput(text) {
        if (!els.input) return;
        els.input.value = String(text ?? '');
        els.input.dispatchEvent(new Event('input', { bubbles: true }));
        try {
          els.input.focus();
          els.input.setSelectionRange(els.input.value.length, els.input.value.length);
        } catch (_) { /* ignore */ }
      },
      copyText(text) {
        return copyToClipboard(String(text ?? ''));
      }
    };
    return {
      api: pluginApi,
      cleanup() {
        while (cleanups.length) {
          const fn = cleanups.pop();
          try { fn(); } catch (_) { /* ignore */ }
        }
      }
    };
  }

  function loadPluginScript(plugin) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = plugin.entryUrl + (String(plugin.entryUrl).includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(plugin.version || '1');
      script.async = false;
      script.dataset.aiwPlugin = plugin.id;
      script.onload = () => resolve();
      script.onerror = () => {
        if (script.parentNode) script.parentNode.removeChild(script);
        reject(new Error('Не удалось загрузить файл плагина'));
      };
      document.head.appendChild(script);
    });
  }

  async function activatePlugin(plugin) {
    try {
      await loadPluginScript(plugin);
      const definition = pluginRuntime.definitions.get(plugin.id);
      if (!definition || typeof definition.activate !== 'function') {
        throw new Error('Плагин не зарегистрировал функцию activate(api)');
      }
      const control = createPluginApi(plugin);
      let result;
      try {
        result = await definition.activate(control.api);
      } catch (err) {
        control.cleanup();
        throw err;
      }
      if (typeof result === 'function') control.api.onCleanup(result);
      pluginRuntime.active.set(plugin.id, control);
      pluginRuntime.status.set(plugin.id, { state: 'active', error: '' });
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      pluginRuntime.status.set(plugin.id, { state: 'error', error: message });
      console.error('Не удалось запустить плагин ' + plugin.id + ': ' + message);
      try { showToast('Плагин «' + (plugin.name || plugin.id) + '» не запущен: ' + message, 'error'); } catch (_) { /* ignore */ }
    }
  }

  async function fetchPluginsData() {
    const data = await api('/api/plugins');
    state.plugins = Array.isArray(data.plugins) ? data.plugins : [];
    state.pluginCatalog = Array.isArray(data.catalog) ? data.catalog : [];
    state.pluginsError = '';
    updatePluginsBadge();
    return data;
  }

  async function initPlugins() {
    try {
      await fetchPluginsData();
    } catch (err) {
      state.plugins = [];
      state.pluginCatalog = [];
      state.pluginsError = err.message;
      updatePluginsBadge();
      return;
    }
    for (const plugin of state.plugins) {
      if (plugin && plugin.enabled) await activatePlugin(plugin);
    }
    updatePluginsBadge();
  }

  function pluginCardHtml(plugin, mode) {
    const status = pluginStatusInfo(plugin);
    const id = escapeHtml(plugin.id);
    const name = escapeHtml(plugin.name || plugin.id);
    const version = escapeHtml(plugin.version || '');
    const description = plugin.description ? '<p class="plugin-desc">' + escapeHtml(plugin.description) + '</p>' : '';
    const author = plugin.author ? ' · ' + escapeHtml(plugin.author) : '';
    const source = plugin.source === 'catalog'
      ? '<span class="plugin-badge catalog">Каталог</span>'
      : '<span class="plugin-badge">ZIP</span>';
    const busyAttr = pluginRuntime.busy ? ' disabled' : '';
    if (mode === 'catalog') {
      const action = plugin.installed
        ? '<span class="plugin-badge on">Установлен</span>'
        : '<button class="btn primary small" type="button" data-plugin-install="' + id + '"' + busyAttr + '>Установить</button>';
      return '<article class="plugin-card">'
        + '<div class="plugin-icon">' + escapeHtml(plugin.icon || '🧩') + '</div>'
        + '<div class="plugin-info">'
        + '<div class="plugin-name-row"><span class="plugin-name">' + name + '</span><span class="plugin-version">v' + version + '</span>' + source + '</div>'
        + '<div class="plugin-id">' + id + author + '</div>'
        + description
        + '</div><div class="plugin-actions">' + action + '</div></article>';
    }
    const checked = plugin.enabled ? ' checked' : '';
    const error = status.error ? '<div class="plugin-error">' + escapeHtml(status.error) + '</div>' : '';
    return '<article class="plugin-card">'
      + '<div class="plugin-icon">' + escapeHtml(plugin.icon || '🧩') + '</div>'
      + '<div class="plugin-info">'
      + '<div class="plugin-name-row"><span class="plugin-name">' + name + '</span><span class="plugin-version">v' + version + '</span><span class="plugin-badge ' + status.key + '">' + status.label + '</span>' + source + '</div>'
      + '<div class="plugin-id">' + id + author + '</div>'
      + description + error
      + '</div>'
      + '<div class="plugin-actions">'
      + '<label class="plugin-switch" title="' + (plugin.enabled ? 'Отключить плагин' : 'Включить плагин') + '">'
      + '<input type="checkbox" data-plugin-toggle="' + id + '" aria-label="Включить плагин ' + name + '"' + checked + busyAttr + '><span class="plugin-switch-track"></span></label>'
      + '<button class="btn ghost small danger" type="button" data-plugin-remove="' + id + '"' + busyAttr + '>Удалить</button>'
      + '</div></article>';
  }

  function renderPlugins() {
    if (!els.pluginsInstalledPane || !els.pluginsCatalogPane) return;
    const installed = state.plugins || [];
    const catalog = state.pluginCatalog || [];
    els.pluginsInstalledCount.textContent = String(installed.length);
    els.pluginsCatalogCount.textContent = String(catalog.length);
    if (pluginRuntime.loading && !installed.length && !catalog.length) {
      els.pluginsInstalledPane.innerHTML = '<div class="plugins-loading">Загрузка плагинов…</div>';
      els.pluginsCatalogPane.innerHTML = '<div class="plugins-loading">Загрузка каталога…</div>';
      return;
    }
    if (state.pluginsError) {
      const errorHtml = '<div class="plugins-empty"><div class="plugins-empty-icon">!</div><strong>Не удалось загрузить плагины</strong><p>'
        + escapeHtml(state.pluginsError)
        + '</p><div class="plugins-empty-actions"><button class="btn ghost" type="button" data-plugins-action="reload">Повторить</button></div></div>';
      els.pluginsInstalledPane.innerHTML = errorHtml;
      els.pluginsCatalogPane.innerHTML = errorHtml;
      return;
    }
    els.pluginsInstalledPane.innerHTML = installed.length
      ? installed.map((plugin) => pluginCardHtml(plugin, 'installed')).join('')
      : '<div class="plugins-empty"><div class="plugins-empty-icon">🧩</div><strong>Установленных плагинов пока нет</strong><p>Откройте каталог и установите готовый плагин или загрузите ZIP-архив с плагином. После установки его можно включать, отключать и удалять.</p><div class="plugins-empty-actions"><button class="btn primary" type="button" data-plugins-action="catalog">Открыть каталог</button><button class="btn ghost" type="button" data-plugins-action="install-zip">Установить из ZIP…</button></div></div>';
    els.pluginsCatalogPane.innerHTML = catalog.length
      ? catalog.map((plugin) => pluginCardHtml(plugin, 'catalog')).join('')
      : '<div class="plugins-empty"><div class="plugins-empty-icon">📦</div><strong>Каталог пока пуст</strong><p>Встроенных плагинов нет. Вы можете установить собственный плагин из ZIP-архива.</p><div class="plugins-empty-actions"><button class="btn ghost" type="button" data-plugins-action="install-zip">Установить из ZIP…</button></div></div>';
  }

  function setPluginsTab(tab) {
    if (!els.pluginsInstalledTab || !els.pluginsCatalogTab) return;
    const name = tab === 'catalog' ? 'catalog' : 'installed';
    pluginRuntime.tab = name;
    const installed = name === 'installed';
    els.pluginsInstalledTab.classList.toggle('active', installed);
    els.pluginsInstalledTab.setAttribute('aria-selected', installed ? 'true' : 'false');
    els.pluginsCatalogTab.classList.toggle('active', !installed);
    els.pluginsCatalogTab.setAttribute('aria-selected', !installed ? 'true' : 'false');
    els.pluginsInstalledPane.hidden = !installed;
    els.pluginsCatalogPane.hidden = installed;
  }

  function closePlugins() {
    if (els.pluginsModal) els.pluginsModal.hidden = true;
  }

  async function loadPluginsForModal() {
    pluginRuntime.loading = true;
    state.pluginsError = '';
    renderPlugins();
    try {
      await fetchPluginsData();
    } catch (err) {
      state.pluginsError = err.message;
    }
    pluginRuntime.loading = false;
    updatePluginsBadge();
    renderPlugins();
  }

  async function openPlugins(tab) {
    if (!els.pluginsModal) return;
    if (els.settingsModal && !els.settingsModal.hidden) closeSettings();
    els.pluginsModal.hidden = false;
    setPluginsTab(tab || pluginRuntime.tab || 'installed');
    await loadPluginsForModal();
    setTimeout(() => {
      try {
        (pluginRuntime.tab === 'catalog' ? els.pluginsCatalogTab : els.pluginsInstalledTab).focus();
      } catch (_) { /* ignore */ }
    }, 40);
  }

  function reloadPluginsUi(message, kind, tab) {
    try {
      sessionStorage.setItem('aiw_plugins_reopen', tab === 'catalog' ? 'catalog' : 'installed');
      if (message) sessionStorage.setItem('aiw_plugins_flash', JSON.stringify({ text: message, kind: kind || 'ok' }));
    } catch (_) { /* ignore */ }
    window.location.reload();
  }

  function pluginById(id) {
    return (state.plugins || []).find((plugin) => plugin.id === id) || null;
  }

  async function setPluginEnabled(id, enabled) {
    if (pluginRuntime.busy) return;
    const plugin = pluginById(id);
    pluginRuntime.busy = true;
    renderPlugins();
    try {
      const data = await api('/api/plugins/' + encodeURIComponent(id) + '/enabled', { method: 'POST', body: { enabled: !!enabled } });
      reloadPluginsUi((enabled ? 'Плагин включён: ' : 'Плагин отключён: ') + (data.plugin && data.plugin.name ? data.plugin.name : id), 'ok', pluginRuntime.tab);
    } catch (err) {
      pluginRuntime.busy = false;
      renderPlugins();
      showToast('Не удалось изменить плагин' + (plugin ? ' «' + plugin.name + '»' : '') + ': ' + err.message, 'error');
    }
  }

  async function removePluginById(id) {
    if (pluginRuntime.busy) return;
    const plugin = pluginById(id);
    if (!confirm('Удалить плагин «' + (plugin ? plugin.name : id) + '»?')) return;
    pluginRuntime.busy = true;
    renderPlugins();
    try {
      await api('/api/plugins/' + encodeURIComponent(id) + '/remove', { method: 'POST', body: {} });
      reloadPluginsUi('Плагин удалён: ' + (plugin ? plugin.name : id), 'ok', 'installed');
    } catch (err) {
      pluginRuntime.busy = false;
      renderPlugins();
      showToast('Не удалось удалить плагин: ' + err.message, 'error');
    }
  }

  async function installPluginFromCatalog(id) {
    if (pluginRuntime.busy) return;
    pluginRuntime.busy = true;
    renderPlugins();
    try {
      const data = await api('/api/plugins/catalog/install', { method: 'POST', body: { id } });
      reloadPluginsUi('Плагин установлен: ' + (data.plugin && data.plugin.name ? data.plugin.name : id), 'ok', 'installed');
    } catch (err) {
      pluginRuntime.busy = false;
      renderPlugins();
      showToast('Не удалось установить плагин: ' + err.message, 'error');
    }
  }

  async function installPluginZip(file) {
    if (!file || pluginRuntime.busy) return;
    if (file.size > 24 * 1024 * 1024) {
      showToast('ZIP-архив плагина слишком большой (максимум 24 МБ)', 'error');
      return;
    }
    pluginRuntime.busy = true;
    renderPlugins();
    try {
      const res = await fetch('/api/plugins/install', {
        method: 'POST',
        headers: { 'Content-Type': 'application/zip' },
        body: file
      });
      let data = null;
      try { data = await res.json(); } catch (_) { data = null; }
      if (!res.ok) throw new Error(data && data.error ? data.error : 'HTTP ' + res.status);
      reloadPluginsUi('Плагин установлен: ' + (data && data.plugin && data.plugin.name ? data.plugin.name : file.name), 'ok', 'installed');
    } catch (err) {
      pluginRuntime.busy = false;
      renderPlugins();
      showToast('Не удалось установить плагин из ZIP: ' + err.message, 'error');
    }
  }

  function handlePluginPaneClick(event) {
    if (pluginRuntime.busy) return;
    const action = event.target.closest('[data-plugins-action]');
    if (action) {
      const name = action.dataset.pluginsAction;
      if (name === 'catalog') setPluginsTab('catalog');
      else if (name === 'install-zip') els.pluginsZipInput.click();
      else if (name === 'reload') loadPluginsForModal();
      return;
    }
    const install = event.target.closest('[data-plugin-install]');
    if (install) {
      installPluginFromCatalog(install.dataset.pluginInstall);
      return;
    }
    const remove = event.target.closest('[data-plugin-remove]');
    if (remove) {
      removePluginById(remove.dataset.pluginRemove);
    }
  }

  function handlePluginPaneChange(event) {
    const toggle = event.target.closest('[data-plugin-toggle]');
    if (!toggle) return;
    setPluginEnabled(toggle.dataset.pluginToggle, toggle.checked);
  }

  function bindPluginEvents() {
    if (!els.pluginsBtn || !els.pluginsModal) return;
    els.pluginsBtn.addEventListener('click', () => openPlugins());
    els.pluginsClose.addEventListener('click', closePlugins);
    els.pluginsDoneBtn.addEventListener('click', closePlugins);
    els.pluginsInstallZipBtn.addEventListener('click', () => {
      if (!pluginRuntime.busy) els.pluginsZipInput.click();
    });
    els.pluginsZipInput.addEventListener('change', () => {
      const file = els.pluginsZipInput.files && els.pluginsZipInput.files[0];
      if (file) installPluginZip(file);
      els.pluginsZipInput.value = '';
    });
    els.pluginsInstalledTab.addEventListener('click', () => setPluginsTab('installed'));
    els.pluginsCatalogTab.addEventListener('click', () => setPluginsTab('catalog'));
    els.pluginsModal.addEventListener('click', (event) => {
      if (event.target === els.pluginsModal) closePlugins();
    });
    els.pluginsInstalledPane.addEventListener('click', handlePluginPaneClick);
    els.pluginsCatalogPane.addEventListener('click', handlePluginPaneClick);
    els.pluginsInstalledPane.addEventListener('change', handlePluginPaneChange);
    els.pluginsCatalogPane.addEventListener('change', handlePluginPaneChange);
  }

  function bindEvents() {
    if (els.remoteApprovalAllow) els.remoteApprovalAllow.addEventListener('click', () => answerRemoteApproval('allow'));
    if (els.remoteApprovalDeny) els.remoteApprovalDeny.addEventListener('click', () => answerRemoteApproval('deny'));
    if (els.remoteTaskStopBtn) els.remoteTaskStopBtn.addEventListener('click', stopRemoteAgentTasks);
    if (els.terminalsBtn && els.terminalPanel) {
      els.terminalsBtn.addEventListener('click', toggleTerminalPanel);
      els.terminalCloseBtn.addEventListener('click', closeTerminalPanel);
      els.terminalNewBtn.addEventListener('click', createTerminal);
      els.terminalForm.addEventListener('submit', sendTerminalInput);
      els.terminalStopBtn.addEventListener('click', stopActiveTerminal);
      els.terminalRemoveBtn.addEventListener('click', removeActiveTerminal);
      els.terminalTabs.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const tab = event.target.closest('[data-terminal-tab]');
        if (tab) switchTerminal(tab.dataset.terminalTab || '');
      });
    }
    if (els.bgTasksPill && els.bgTasksPopover) {
      els.bgTasksPill.addEventListener('click', (event) => {
        event.stopPropagation();
        setBackgroundTasksPopover(els.bgTasksPopover.hidden);
      });
      document.addEventListener('click', (event) => {
        if (els.bgTasksPopover.hidden) return;
        if (els.bgTasksPopover.contains(event.target) || els.bgTasksPill.contains(event.target)) return;
        setBackgroundTasksPopover(false);
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !els.bgTasksPopover.hidden) setBackgroundTasksPopover(false);
      });
    }
    if (els.workspaceMenuBtn && els.workspaceMenu) {
      els.workspaceMenuBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        setWorkspaceMenu(els.workspaceMenu.hidden);
      });
      if (els.workspaceMenuChooseBtn) {
        els.workspaceMenuChooseBtn.addEventListener('click', pickWorkspaceFolderFromMenu);
      }
      if (els.workspaceMenuCloudBtn) {
        els.workspaceMenuCloudBtn.addEventListener('click', pickCloudFolderFromMenu);
      }
      if (els.workspaceCloudHelpBtn) {
        els.workspaceCloudHelpBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          toggleCloudInfo();
        });
      }
      if (els.workspaceMenuSyncBtn) {
        els.workspaceMenuSyncBtn.addEventListener('click', syncCloudStorage);
      }
      document.addEventListener('click', (event) => {
        if (els.workspaceMenu.hidden) return;
        if (els.workspaceMenu.contains(event.target) || els.workspaceMenuBtn.contains(event.target)) return;
        if (els.workspaceCloudInfo && els.workspaceCloudInfo.contains(event.target)) return;
        setWorkspaceMenu(false);
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !els.workspaceMenu.hidden && (!els.moveDataModal || els.moveDataModal.hidden)) {
          setWorkspaceMenu(false);
        }
      });
      window.addEventListener('resize', () => {
        if (!els.workspaceMenu.hidden) updateWorkspaceMenuWidth();
      });
    }
    if (els.moveDataModal) {
      els.moveDataYesBtn.addEventListener('click', () => closeMoveDataDialog(true));
      els.moveDataNoBtn.addEventListener('click', () => closeMoveDataDialog(false));
      els.moveDataModal.addEventListener('click', (event) => {
        if (event.target === els.moveDataModal) closeMoveDataDialog(null);
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !els.moveDataModal.hidden) closeMoveDataDialog(null);
      });
    }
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
      if (!(event.target instanceof Element)) return;
      const approvalButton = event.target.closest('[data-agent-approval]');
      if (approvalButton) {
        await answerAgentApproval(approvalButton);
        return;
      }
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
        event.preventDefault();
        event.stopPropagation();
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
            copyMsg.classList.add('copied');
            copyMsg.title = 'Скопировано';
            setTimeout(() => { copyMsg.classList.remove('copied'); copyMsg.title = 'Копировать'; }, 1400);
          }
        }
        return;
      }
      const image = event.target.closest('.msg-images img');
      if (image) {
        try { window.open(image.src, '_blank', 'noopener'); } catch (_) { /* ignore */ }
      }
    });
    if (els.approvalHost) {
      els.approvalHost.addEventListener('click', async (event) => {
        const button = event.target instanceof Element ? event.target.closest('[data-agent-approval]') : null;
        if (button) await answerAgentApproval(button);
      });
    }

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

    els.input.addEventListener('compositionstart', () => { state.composerComposing = true; });
    els.input.addEventListener('compositionend', () => {
      state.composerComposing = false;
      autocapitalizeComposer();
      syncComposer();
    });
    els.input.addEventListener('input', () => {
      if (!state.composerComposing) autocapitalizeComposer();
      syncComposer();
    });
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
      const turnId = state.currentTurnId;
      if (turnId) {
        fetch('/api/chat/stop', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ turnId })
        }).catch(() => { /* ignore */ });
      }
      if (state.pendingApprovals && state.pendingApprovals.size) {
        const pendingIds = Array.from(state.pendingApprovals);
        state.pendingApprovals.clear();
        pendingIds.forEach((approvalId) => {
          fetch('/api/agent/approval', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ approvalId, decision: 'deny' })
          }).catch(() => { /* ignore */ });
        });
      }
      if (state.abortController) {
        try { state.abortController.abort(); } catch (_) { /* ignore */ }
      }
    });
    els.agentToggleBtn.addEventListener('click', () => {
      state.agentMode = !state.agentMode;
      lsSet('aiw_agent_mode', state.agentMode ? '1' : '0');
      updateAgentUi();
      showToast(
        state.agentMode
          ? 'Агентный режим включён: модель сможет работать с файлами, искать в интернете, загружать страницы и выполнять команды.'
          : 'Агентный режим выключен',
        'info'
      );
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
    els.settingsModal.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const tab = event.target.closest('[data-settings-tab]');
      if (tab) {
        setSettingsTab(tab.dataset.settingsTab || 'connection');
        return;
      }
      if (event.target.closest('#presetCreateBtn')) {
        openPresetEditor(null);
        return;
      }
      const defaultButton = event.target.closest('[data-preset-default]');
      if (defaultButton) {
        if (!defaultButton.disabled) setDefaultAgentPreset(defaultButton.dataset.presetDefault || '');
        return;
      }
      const editButton = event.target.closest('[data-preset-edit]');
      if (editButton) {
        const preset = state.agentPresets.find((item) => item.id === editButton.dataset.presetEdit);
        if (preset) openPresetEditor(preset);
        return;
      }
      const detailsButton = event.target.closest('[data-preset-details]');
      if (detailsButton) {
        togglePresetDetails(detailsButton);
        return;
      }
      if (event.target.closest('#presetEditorCloseBtn, #presetEditorCancelBtn')) {
        closePresetEditor();
        return;
      }
      if (event.target.closest('#presetEditorSaveBtn')) {
        savePresetEditor();
        return;
      }
      if (event.target.closest('#presetEditorDeleteBtn')) {
        deletePresetFromEditor();
      }
    });
    if (els.settingsTabs) {
      els.settingsTabs.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        const tabs = qsa('[role="tab"][data-settings-tab]', els.settingsTabs);
        const current = tabs.indexOf(document.activeElement);
        if (current === -1) return;
        event.preventDefault();
        let next = current;
        if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
        else if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else next = tabs.length - 1;
        setSettingsTab(tabs[next].dataset.settingsTab || 'connection');
        tabs[next].focus();
      });
    }
    bindPluginEvents();

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (els.settingsModal && !els.settingsModal.hidden && els.presetEditor && !els.presetEditor.hidden) closePresetEditor();
        else if (els.widgetModal && !els.widgetModal.hidden) closeWidgetModal();
        else if (els.mergeModal && !els.mergeModal.hidden) closeMerge();
        else if (els.pluginsModal && !els.pluginsModal.hidden) closePlugins();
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
    state.accent = lsGet('aiw_accent', 'blue');
    state.agentMode = lsGet('aiw_agent_mode', '0') === '1';
    applyTheme(savedTheme === 'light' ? 'light' : 'dark');
    updateAgentUi();
    state.shotDir = lsGet('aiw_shot_dir', '');

    // шрифт
    const savedFont = parseFloat(lsGet('aiw_font', '15.5'));
    applyFontSize(Number.isFinite(savedFont) ? Math.min(20, Math.max(12, savedFont)) : 15.5);

    // виджеты
    const savedWidgets = lsGet('aiw_widgets', null);
    const defaultWidgets = window.innerWidth > 1080;
    state.widgetsOpen = savedWidgets === null ? defaultWidgets : savedWidgets === '1';

    initLanguage();
    initPalette();
    bindEvents();
    updateBackgroundTasksUi();
    updateClock();
    setInterval(updateClock, 1000);
    initTasks();
    initCrypto();
    initWidgetManager();
    applyWidgets(state.widgetsOpen);
    refreshVpnStatus();
    initChatShot();
    initBrowserButton();
    loadTerminals(true).catch(() => {});
    setInterval(() => {
      if (els.terminalPanel && els.terminalPanel.hidden) loadTerminals(true).catch(() => {});
    }, 5000);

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
      await initMerge();
    } catch (err) {
      mergePrefsReady = true;
      showToast('Не удалось запустить слияние устройств: ' + (err.message || err), 'warn');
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
    refreshRemoteAgentStatus().catch(() => {});
    setInterval(() => { if (!document.hidden) refreshRemoteAgentStatus().catch(() => {}); }, 2500);
    setInterval(() => { if (!document.hidden) updateRunningClocks(); }, 1000);

    setInterval(() => { if (!document.hidden) loadCrypto(); }, 60000);
    setInterval(() => { if (!document.hidden) refreshVpnStatus(); }, 10000);
    setInterval(() => { if (!document.hidden && state.config && state.config.hasKey) refreshBalance(false, true); }, 300000);
    setInterval(() => { if (!document.hidden) loadWeather(); }, 900000);
    setInterval(() => { if (!document.hidden) refreshSystemMetrics(); }, 5000);

    await initPlugins();
    let reopenPlugins = '';
    let pluginFlash = null;
    try {
      reopenPlugins = sessionStorage.getItem('aiw_plugins_reopen') || '';
      if (reopenPlugins) sessionStorage.removeItem('aiw_plugins_reopen');
      const rawFlash = sessionStorage.getItem('aiw_plugins_flash');
      if (rawFlash) {
        sessionStorage.removeItem('aiw_plugins_flash');
        pluginFlash = JSON.parse(rawFlash);
      }
    } catch (_) { /* ignore */ }
    if (reopenPlugins) await openPlugins(reopenPlugins === 'catalog' ? 'catalog' : 'installed');
    if (pluginFlash && pluginFlash.text) showToast(pluginFlash.text, pluginFlash.kind || 'ok');
    if (!els.pluginsModal || els.pluginsModal.hidden) els.input.focus();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
