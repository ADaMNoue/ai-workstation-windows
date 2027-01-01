/* Стартовая страница встроенного браузера AI WorkStation — без внешних зависимостей */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : raw;
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch (_) {
        return false;
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (_) { /* хранилище недоступно */ }
    }
  };

  /* ------------------------------ тема ------------------------------ */

  const THEME_KEY = 'aiw_theme';
  const PALETTE_KEY = 'aiw_palette';
  const PALETTES = {
    black: { hue: 220, sat: 0 },
    blue: { hue: 216, sat: 52 },
    sky: { hue: 199, sat: 52 },
    teal: { hue: 173, sat: 46 },
    green: { hue: 142, sat: 50 },
    amber: { hue: 38, sat: 58 },
    orange: { hue: 24, sat: 60 },
    red: { hue: 0, sat: 58 },
    pink: { hue: 330, sat: 50 },
    violet: { hue: 255, sat: 50 },
    ru: { hue: 352, sat: 48 },
    jp: { hue: 228, sat: 38 },
    cn: { hue: 4, sat: 55 },
    in: { hue: 178, sat: 44 },
    eg: { hue: 205, sat: 46 },
    gr: { hue: 209, sat: 55 },
    it: { hue: 20, sat: 46 },
    fr: { hue: 226, sat: 36 },
    br: { hue: 148, sat: 52 },
    mx: { hue: 285, sat: 42 },
    g1: { hue: 210, sat: 35 },
    g2: { hue: 290, sat: 40 },
    g3: { hue: 12, sat: 42 },
    g4: { hue: 80, sat: 55 },
    g5: { hue: 320, sat: 40 },
    g6: { hue: 205, sat: 16 },
    g7: { hue: 355, sat: 45 },
    g8: { hue: 225, sat: 55 },
    g9: { hue: 140, sat: 18 },
    g10: { hue: 25, sat: 55 }
  };

  function hslColor(hue, sat, light, alpha) {
    const h = Math.round((((Number(hue) || 0) % 360) + 360) % 360);
    const s = Math.max(0, Math.min(100, Number(sat) || 0));
    const l = Math.max(0, Math.min(100, Number(light) || 0));
    return alpha === undefined ? `hsl(${h}, ${s}%, ${l}%)` : `hsla(${h}, ${s}%, ${l}%, ${alpha})`;
  }

  function hexToRgba(hex, alpha) {
    const value = String(hex || '').replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(value)) return `rgba(0, 0, 0, ${alpha})`;
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function applyPaletteSurfaces(theme) {
    const root = document.documentElement;
    const id = PALETTES[root.dataset.palette] ? root.dataset.palette : 'blue';
    const spec = PALETTES[id];
    const h = spec.hue;
    const s = spec.sat;
    const set = (name, value) => root.style.setProperty(name, value);
    if (theme === 'light') {
      set('--bg', hslColor(h, s, 93.8));
      set('--panel', hslColor(h, s * 0.55, 98.6, 0.82));
      set('--panel-2', hslColor(h, s * 0.72, 96.2, 0.96));
      set('--field', hslColor(h, s * 0.55, 93.5, 0.82));
      set('--border', hslColor(h, Math.min(55, s * 0.6), 32, 0.16));
      set('--border-strong', hslColor(h, Math.min(55, s * 0.6), 32, 0.3));
      set('--text', hslColor(h, Math.min(36, s * 0.5), 12));
      set('--muted', hslColor(h, Math.min(28, s * 0.42), 41));
      set('--faint', hslColor(h, Math.min(24, s * 0.36), 56));
      set('--shadow', '0 20px 46px ' + hslColor(h, Math.min(40, s * 0.5), 25, 0.16));
      set('--backdrop', hslColor(h, Math.min(40, s * 0.5), 14, 0.42));
      return;
    }
    const black = id === 'black';
    const levels = black ? [0.8, 1.8, 3.6, 5.6, 9.0] : [2.8, 4.6, 8.0, 11.2, 16.0];
    set('--bg', hslColor(h, s, levels[0]));
    set('--panel', hslColor(h, s * 0.88, levels[2], 0.84));
    set('--panel-2', hslColor(h, s * 0.86, levels[3], 0.95));
    set('--field', hslColor(h, s * 0.74, Math.max(0.8, levels[0] - 1.0), 0.62));
    set('--border', hslColor(h, Math.min(48, s * 0.68), 69, 0.2));
    set('--border-strong', hslColor(h, Math.min(48, s * 0.68), 72, 0.4));
    set('--text', hslColor(h, Math.min(24, s * 0.38), 94));
    set('--muted', hslColor(h, Math.min(20, s * 0.3), 66));
    set('--faint', hslColor(h, Math.min(18, s * 0.26), 50));
    set('--shadow', '0 20px 46px ' + hslColor(h, Math.min(55, s * 0.8), 1, 0.5));
    set('--backdrop', hslColor(h, Math.min(50, s * 0.75), 2, 0.68));
  }

  function applyTheme(value) {
    const theme = value === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    applyPaletteSurfaces(theme);
  }

  let urlTheme = '';
  let urlPalette = '';
  let urlAccent = '';
  let urlAccent2 = '';
  let urlAccentStrong = '';
  let urlAccentInk = '';
  try {
    const params = new URLSearchParams(location.search);
    urlTheme = params.get('theme') || '';
    urlPalette = params.get('palette') || '';
    urlAccent = (params.get('accent') || '').replace(/^#/, '');
    urlAccent2 = (params.get('accent2') || '').replace(/^#/, '');
    urlAccentStrong = (params.get('accentStrong') || '').replace(/^#/, '');
    urlAccentInk = (params.get('accentInk') || '').replace(/^#/, '');
  } catch (_) { /* ignore */ }
  if (urlTheme === 'light' || urlTheme === 'dark') storage.set(THEME_KEY, urlTheme);
  if (PALETTES[urlPalette]) storage.set(PALETTE_KEY, urlPalette);
  if (/^[0-9a-f]{6}$/i.test(urlAccent)) storage.set('aiw_accent_css', '#' + urlAccent);
  if (/^[0-9a-f]{6}$/i.test(urlAccent2)) storage.set('aiw_accent2_css', '#' + urlAccent2);
  if (/^[0-9a-f]{6}$/i.test(urlAccentStrong)) storage.set('aiw_accent_strong_css', '#' + urlAccentStrong);
  if (/^[0-9a-f]{6}$/i.test(urlAccentInk)) storage.set('aiw_accent_ink_css', '#' + urlAccentInk);
  const initialPalette = storage.get(PALETTE_KEY, 'blue');
  document.documentElement.dataset.palette = PALETTES[initialPalette] ? initialPalette : 'blue';
  applyTheme(urlTheme || storage.get(THEME_KEY, 'dark'));
  function applyAccentCss() {
    const root = document.documentElement;
    const primary = storage.get('aiw_accent_css', '');
    const secondary = storage.get('aiw_accent2_css', '');
    const strong = storage.get('aiw_accent_strong_css', '');
    const ink = storage.get('aiw_accent_ink_css', '');
    if (/^#[0-9a-f]{6}$/i.test(primary)) root.style.setProperty('--accent', primary);
    if (/^#[0-9a-f]{6}$/i.test(secondary)) root.style.setProperty('--accent-2', secondary);
    if (/^#[0-9a-f]{6}$/i.test(strong)) root.style.setProperty('--accent-strong', strong);
    if (/^#[0-9a-f]{6}$/i.test(ink)) root.style.setProperty('--accent-ink', ink);
    const light = root.dataset.theme === 'light';
    const black = root.dataset.palette === 'black';
    const primaryGlow = /^#[0-9a-f]{6}$/i.test(primary) ? primary : '#5c7cff';
    const secondaryGlow = /^#[0-9a-f]{6}$/i.test(secondary) ? secondary : primaryGlow;
    const glow1 = black ? (light ? 0.06 : 0.04) : (light ? 0.14 : 0.2);
    const glow2 = black ? (light ? 0.04 : 0.03) : (light ? 0.1 : 0.12);
    root.style.setProperty('--glow-1', hexToRgba(primaryGlow, glow1));
    root.style.setProperty('--glow-2', hexToRgba(secondaryGlow, glow2));
  }
  applyAccentCss();
  function refreshBrowserTheme() {
    const stored = storage.get(PALETTE_KEY, 'blue');
    const id = PALETTES[stored] ? stored : 'blue';
    document.documentElement.dataset.palette = id;
    applyTheme(storage.get(THEME_KEY, 'dark'));
    applyAccentCss();
  }
  window.aiwRefreshBrowserTheme = refreshBrowserTheme;
  window.addEventListener('storage', (event) => {
    if (!event) return;
    if (event.key === THEME_KEY || event.key === PALETTE_KEY || event.key === 'aiw_accent_css' || event.key === 'aiw_accent2_css' || event.key === 'aiw_accent_strong_css' || event.key === 'aiw_accent_ink_css') {
      refreshBrowserTheme();
    }
  });

  /* ------------------------------ поиск ------------------------------ */

  function resolveInput(raw) {
    const value = String(raw || '').trim();
    if (!value) return null;
    if (/^https?:\/\//i.test(value)) {
      try {
        const url = new URL(value);
        if ((url.protocol === 'http:' || url.protocol === 'https:') && url.hostname) return url.href;
      } catch (_) { /* ниже попробуем как адрес без схемы */ }
    }
    if (!/\s/.test(value)) {
      let candidate = value;
      if (/^(localhost|127\.0\.0\.1|192\.168\.|10\.)(:|\/|$)/i.test(candidate)) candidate = 'http://' + candidate;
      else if (/^[^\s.]+\.[^\s]{2,}$/.test(candidate) && !candidate.endsWith('.')) candidate = 'https://' + candidate;
      try {
        const url = new URL(candidate);
        if ((url.protocol === 'http:' || url.protocol === 'https:') && url.hostname) return url.href;
      } catch (_) { /* это не адрес — ищем в Яндексе */ }
    }
    return 'https://ya.ru/search/?text=' + encodeURIComponent(value);
  }

  const searchForm = $('searchForm');
  const searchInput = $('searchInput');
  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const target = resolveInput(searchInput.value);
      if (target) window.location.href = target;
    });
  }

  /* -------------------------- быстрые ссылки -------------------------- */

  const TILES_KEY = 'aiw_browser_tiles_v1';
  const MAX_TILES = 40;
  const GRADIENT_COUNT = 8;
  const DEFAULT_TILES = [
    { name: 'Яндекс', url: 'https://ya.ru/', glyph: 'Я', color: 0 },
    { name: 'YouTube', url: 'https://www.youtube.com/', glyph: '▶', color: 1 },
    { name: 'GitHub', url: 'https://github.com/', glyph: 'GH', color: 2 },
    { name: 'ВКонтакте', url: 'https://vk.com/', glyph: 'VK', color: 3 },
    { name: 'Telegram', url: 'https://web.telegram.org/', glyph: 'TG', color: 4 },
    { name: 'Википедия', url: 'https://ru.wikipedia.org/', glyph: 'W', color: 5 },
    { name: 'DeepSeek', url: 'https://chat.deepseek.com/', glyph: 'D', color: 6 },
    { name: 'Rutube', url: 'https://rutube.ru/', glyph: 'R', color: 7 }
  ];

  function initialGlyph(name) {
    const text = String(name || '').trim();
    if (!text) return '•';
    return Array.from(text)[0].toUpperCase();
  }

  function hashColor(text) {
    let hash = 0;
    for (const ch of String(text || '')) hash = (hash * 31 + (ch.codePointAt(0) || 0)) >>> 0;
    return hash % GRADIENT_COUNT;
  }

  function loadTiles() {
    const raw = storage.get(TILES_KEY, null);
    if (raw === null) return DEFAULT_TILES.map((tile) => ({ ...tile }));
    try {
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return [];
      return list
        .filter((tile) => tile && typeof tile.name === 'string' && typeof tile.url === 'string' && /^https?:\/\//i.test(tile.url))
        .slice(0, MAX_TILES)
        .map((tile) => ({
          name: tile.name.trim().slice(0, 60) || 'Сайт',
          url: tile.url,
          glyph: String(tile.glyph || initialGlyph(tile.name)).slice(0, 3),
          color: Number.isInteger(tile.color) && tile.color >= 0 && tile.color < GRADIENT_COUNT ? tile.color : hashColor(tile.name)
        }));
    } catch (_) {
      return [];
    }
  }

  let tiles = loadTiles();

  function saveTiles() {
    storage.set(TILES_KEY, JSON.stringify(tiles));
  }

  function renderTiles() {
    const root = $('tiles');
    if (!root) return;
    root.textContent = '';
    if (!tiles.length) {
      const empty = document.createElement('p');
      empty.className = 'tiles-empty';
      empty.textContent = 'Пока нет быстрых ссылок. Добавьте первый сайт кнопкой «+ Добавить сайт».';
      root.appendChild(empty);
      return;
    }
    for (const tile of tiles) {
      const wrap = document.createElement('div');
      wrap.className = 'tile-wrap';

      const link = document.createElement('a');
      link.className = 'tile';
      link.href = tile.url;
      link.rel = 'noreferrer';
      link.title = tile.url;

      const badge = document.createElement('span');
      badge.className = 'tile-badge grad-' + (tile.color % GRADIENT_COUNT);
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = tile.glyph;

      const name = document.createElement('span');
      name.className = 'tile-name';
      name.textContent = tile.name;

      link.appendChild(badge);
      link.appendChild(name);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'tile-remove';
      remove.textContent = '×';
      remove.title = 'Удалить ссылку «' + tile.name + '»';
      remove.setAttribute('aria-label', remove.title);
      remove.addEventListener('click', () => {
        tiles = tiles.filter((item) => item !== tile);
        saveTiles();
        renderTiles();
      });

      wrap.appendChild(link);
      wrap.appendChild(remove);
      root.appendChild(wrap);
    }
  }

  function normalizeSiteUrl(raw) {
    let value = String(raw || '').trim();
    if (!value) return null;
    if (/\s/.test(value)) return null;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) value = 'https://' + value;
    try {
      const url = new URL(value);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
      if (!url.hostname) return null;
      return url.href;
    } catch (_) {
      return null;
    }
  }

  const tileModal = $('tileModal');
  const tileName = $('tileName');
  const tileUrl = $('tileUrl');
  const tileError = $('tileError');
  const tileAddBtn = $('tileAddBtn');

  function setTileError(message) {
    if (tileError) tileError.textContent = message || '';
  }

  function openTileModal() {
    if (!tileModal) return;
    setTileError('');
    if (tileName) tileName.value = '';
    if (tileUrl) tileUrl.value = '';
    tileModal.hidden = false;
    if (tileName) tileName.focus();
  }

  function closeTileModal() {
    if (!tileModal) return;
    tileModal.hidden = true;
    setTileError('');
    if (tileAddBtn) tileAddBtn.focus();
  }

  if (tileAddBtn) tileAddBtn.addEventListener('click', openTileModal);
  const tileCancel = $('tileCancel');
  if (tileCancel) tileCancel.addEventListener('click', closeTileModal);
  if (tileModal) {
    tileModal.addEventListener('mousedown', (event) => {
      if (event.target === tileModal) closeTileModal();
    });
  }
  const tileForm = $('tileForm');
  if (tileForm) {
    tileForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = tileName ? tileName.value.trim() : '';
      const url = normalizeSiteUrl(tileUrl ? tileUrl.value : '');
      if (!name) {
        setTileError('Введите название ссылки.');
        if (tileName) tileName.focus();
        return;
      }
      if (!url) {
        setTileError('Адрес должен быть ссылкой http:// или https://, например habr.com.');
        if (tileUrl) tileUrl.focus();
        return;
      }
      if (tiles.length >= MAX_TILES) {
        setTileError('Достигнут предел: не больше ' + MAX_TILES + ' быстрых ссылок.');
        return;
      }
      const tile = { name: name.slice(0, 60), url, glyph: initialGlyph(name), color: hashColor(name) };
      tiles.push(tile);
      saveTiles();
      renderTiles();
      closeTileModal();
    });
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && tileModal && !tileModal.hidden) closeTileModal();
  });

  renderTiles();

  /* ------------------------------ погода ------------------------------ */

  const WMO = {
    0: ['☀️', 'Ясно'], 1: ['🌤️', 'Преимущественно ясно'], 2: ['⛅', 'Переменная облачность'], 3: ['☁️', 'Пасмурно'],
    45: ['🌫️', 'Туман'], 48: ['🌫️', 'Изморозь'],
    51: ['🌦️', 'Небольшая морось'], 53: ['🌦️', 'Морось'], 55: ['🌧️', 'Сильная морось'], 56: ['🌧️', 'Ледяная морось'], 57: ['🌧️', 'Ледяная морось'],
    61: ['🌧️', 'Небольшой дождь'], 63: ['🌧️', 'Дождь'], 65: ['🌧️', 'Сильный дождь'], 66: ['🌧️', 'Ледяной дождь'], 67: ['🌧️', 'Ледяной дождь'],
    71: ['🌨️', 'Небольшой снег'], 73: ['🌨️', 'Снег'], 75: ['❄️', 'Сильный снег'], 77: ['❄️', 'Снежные зёрна'],
    80: ['🌦️', 'Небольшой ливень'], 81: ['🌧️', 'Ливень'], 82: ['⛈️', 'Сильный ливень'], 85: ['🌨️', 'Снегопад'], 86: ['🌨️', 'Сильный снегопад'],
    95: ['⛈️', 'Гроза'], 96: ['⛈️', 'Гроза с градом'], 99: ['⛈️', 'Гроза с сильным градом']
  };

  function roundTemp(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.round(number) + '°' : '—';
  }

  async function fetchJson(url) {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  }

  function renderWeather(data) {
    const body = $('weatherBody');
    if (!body) return;
    body.textContent = '';
    if (!data) {
      const fail = document.createElement('div');
      fail.className = 'owa-weather-error';
      fail.textContent = 'Погода сейчас недоступна.';
      body.appendChild(fail);
      return;
    }
    const current = data.current || {};
    const daily = data.daily || {};
    const code = current.weather_code !== undefined ? current.weather_code : (daily.weather_code || [])[0];
    const [emoji, description] = WMO[Number(code)] || ['🌡️', 'Погода'];
    const feels = Number.isFinite(Number(current.apparent_temperature))
      ? 'ощущается как ' + Math.round(Number(current.apparent_temperature)) + '°'
      : '';
    const wind = Number.isFinite(Number(current.wind_speed_10m))
      ? Math.round(Number(current.wind_speed_10m)) + ' км/ч'
      : '—';
    const tmax = roundTemp((daily.temperature_2m_max || [])[0]);
    const tmin = roundTemp((daily.temperature_2m_min || [])[0]);

    const main = document.createElement('div');
    main.className = 'owa-weather-main';
    const icon = document.createElement('div');
    icon.className = 'owa-weather-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = emoji;
    const column = document.createElement('div');
    const temp = document.createElement('div');
    temp.className = 'owa-weather-temp';
    temp.textContent = roundTemp(current.temperature_2m);
    const desc = document.createElement('div');
    desc.className = 'owa-weather-desc';
    desc.textContent = description + (feels ? ' · ' + feels : '');
    column.appendChild(temp);
    column.appendChild(desc);
    main.appendChild(icon);
    main.appendChild(column);

    const meta = document.createElement('div');
    meta.className = 'owa-weather-meta';
    const city = document.createElement('span');
    city.textContent = data.city ? String(data.city) : 'Погода';
    const details = document.createElement('span');
    details.textContent = 'Днём ' + tmax + ' · ночью ' + tmin + ' · ветер ' + wind;
    meta.appendChild(city);
    meta.appendChild(details);

    body.appendChild(main);
    body.appendChild(meta);
  }

  let weatherBusy = false;
  async function loadWeather() {
    if (weatherBusy) return;
    weatherBusy = true;
    const refresh = $('weatherRefresh');
    if (refresh) refresh.classList.add('spinning');
    try {
      let city = 'Москва';
      try {
        const config = await fetchJson('/api/config');
        if (config && config.city) city = String(config.city);
      } catch (_) { /* возьмём город по умолчанию */ }
      const data = await fetchJson('/api/weather?city=' + encodeURIComponent(city));
      renderWeather(data);
    } catch (err) {
      const body = $('weatherBody');
      if (body) {
        body.textContent = '';
        const fail = document.createElement('div');
        fail.className = 'owa-weather-error';
        fail.textContent = 'Не удалось загрузить погоду: ' + ((err && err.message) || 'сервис недоступен');
        body.appendChild(fail);
      }
    } finally {
      weatherBusy = false;
      if (refresh) refresh.classList.remove('spinning');
    }
  }

  const weatherRefresh = $('weatherRefresh');
  if (weatherRefresh) weatherRefresh.addEventListener('click', loadWeather);
  loadWeather();
  setInterval(loadWeather, 900000);

  /* ------------------------------ часы ------------------------------ */

  function pad2(number) {
    return number < 10 ? '0' + number : String(number);
  }

  function updateClock() {
    const now = new Date();
    const hm = $('clockHm');
    const sec = $('clockSec');
    const date = $('clockDate');
    if (hm) hm.textContent = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    if (sec) sec.textContent = ':' + pad2(now.getSeconds());
    if (date) {
      const text = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      date.textContent = text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
    }
  }

  updateClock();
  setInterval(updateClock, 1000);

  /* ---------------------------- календарь ---------------------------- */

  const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  let calendarView = new Date();

  function renderCalendar() {
    const grid = $('calGrid');
    const label = $('calMonth');
    if (!grid) return;
    const year = calendarView.getFullYear();
    const month = calendarView.getMonth();
    if (label) label.textContent = MONTHS[month] + ' ' + year;
    grid.textContent = '';
    for (const weekday of WEEKDAYS) {
      const cell = document.createElement('div');
      cell.className = 'cal-wd';
      cell.textContent = weekday;
      grid.appendChild(cell);
    }
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    for (let i = 0; i < 42; i++) {
      const dayNumber = i - offset + 1;
      const date = new Date(year, month, dayNumber);
      const cell = document.createElement('div');
      cell.className = 'cal-day';
      const inMonth = dayNumber >= 1 && dayNumber <= daysInMonth;
      if (!inMonth) cell.classList.add('out');
      if (date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth() && date.getDate() === today.getDate()) {
        cell.classList.add('today');
        cell.setAttribute('aria-current', 'date');
      }
      cell.textContent = String(date.getDate());
      grid.appendChild(cell);
    }
  }

  const calPrev = $('calPrev');
  const calNext = $('calNext');
  if (calPrev) calPrev.addEventListener('click', () => {
    calendarView = new Date(calendarView.getFullYear(), calendarView.getMonth() - 1, 1);
    renderCalendar();
  });
  if (calNext) calNext.addEventListener('click', () => {
    calendarView = new Date(calendarView.getFullYear(), calendarView.getMonth() + 1, 1);
    renderCalendar();
  });
  renderCalendar();

  /* ----------------------------- заметка ----------------------------- */

  const NOTE_KEY = 'aiw_browser_note_v1';
  const noteText = $('noteText');
  const noteSaved = $('noteSaved');
  let noteTimer = null;
  let noteStatusTimer = null;

  function showNoteStatus(message) {
    if (!noteSaved) return;
    noteSaved.textContent = message;
    noteSaved.classList.add('show');
    clearTimeout(noteStatusTimer);
    noteStatusTimer = setTimeout(() => noteSaved.classList.remove('show'), 1600);
  }

  function saveNote() {
    if (!noteText) return;
    if (!noteText.value) {
      storage.remove(NOTE_KEY);
      showNoteStatus('Сохранено');
      return;
    }
    const saved = storage.set(NOTE_KEY, noteText.value);
    showNoteStatus(saved ? 'Сохранено' : 'Не удалось сохранить');
  }

  if (noteText) {
    noteText.value = storage.get(NOTE_KEY, '');
    noteText.addEventListener('input', () => {
      clearTimeout(noteTimer);
      noteTimer = setTimeout(saveNote, 250);
    });
  }
  window.addEventListener('beforeunload', () => {
    if (!noteText) return;
    clearTimeout(noteTimer);
    if (noteText.value) storage.set(NOTE_KEY, noteText.value);
    else storage.remove(NOTE_KEY);
  });
})();
