(function () {
  'use strict';

  window.AIWPlugins.define('pomodoro', {
    activate: function (api) {
      api.css([
        '.aiw-pomodoro-panel { position: fixed; right: 356px; top: 68px; z-index: 85; width: 212px;',
        ' padding: 14px 14px 12px; border-radius: 16px; border: 1px solid var(--border-strong);',
        ' background: var(--panel); color: var(--text); box-shadow: var(--shadow-lg); }',
        '.aiw-pomodoro-panel[hidden] { display: none !important; }',
        '.aiw-pomodoro-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }',
        '.aiw-pomodoro-title { font-size: 11px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: var(--faint); }',
        '.aiw-pomodoro-close { border: none; background: transparent; color: var(--muted); font-size: 16px; line-height: 1; padding: 0 2px; border-radius: 6px; }',
        '.aiw-pomodoro-close:hover { color: var(--text); background: var(--panel-2); }',
        '.aiw-pomodoro-mode { margin-bottom: 4px; color: var(--muted); font-size: 12px; }',
        '.aiw-pomodoro-time { margin: 2px 0 10px; color: var(--text); font-size: 42px; font-weight: 750;',
        ' font-variant-numeric: tabular-nums; letter-spacing: -0.04em; line-height: 1.1; }',
        '.aiw-pomodoro-actions { display: flex; gap: 6px; flex-wrap: wrap; }',
        '.aiw-pomodoro-actions button { padding: 6px 10px; border: 1px solid var(--border); border-radius: 9px;',
        ' background: var(--panel-2); color: var(--text-soft); font-size: 11.5px; font-weight: 600; }',
        '.aiw-pomodoro-actions button[data-pomo=start] { border-color: transparent;',
        ' background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: var(--accent-ink); }',
        '.aiw-pomodoro-actions button:hover { filter: brightness(1.08); }',
        '.aiw-pomodoro-meta { margin-top: 10px; color: var(--faint); font-size: 10.5px; }',
        '@media (max-width: 1080px) { .aiw-pomodoro-panel { right: 16px; top: 64px; } }'
      ].join(''));

      var durations = { focus: 25 * 60, break: 5 * 60 };
      var mode = 'focus';
      var remaining = durations.focus;
      var running = false;
      var endAt = 0;
      var sessions = 0;
      try { sessions = Math.max(0, parseInt(localStorage.getItem('aiw_plugin_pomodoro_sessions') || '0', 10) || 0); } catch (_) { /* ignore */ }

      var panel = document.createElement('div');
      panel.className = 'aiw-pomodoro-panel';
      panel.hidden = true;
      panel.innerHTML = '<div class="aiw-pomodoro-head"><span class="aiw-pomodoro-title">Pomodoro</span>'
        + '<button type="button" class="aiw-pomodoro-close" title="Скрыть" aria-label="Скрыть таймер">✕</button></div>'
        + '<div class="aiw-pomodoro-mode" id="aiwPomodoroMode"></div>'
        + '<div class="aiw-pomodoro-time" id="aiwPomodoroTime" aria-live="off">25:00</div>'
        + '<div class="aiw-pomodoro-actions"><button type="button" data-pomo="start">Старт</button>'
        + '<button type="button" data-pomo="reset">Сброс</button>'
        + '<button type="button" data-pomo="mode">Перерыв</button></div>'
        + '<div class="aiw-pomodoro-meta" id="aiwPomodoroMeta"></div>';
      document.body.appendChild(panel);

      var modeEl = panel.querySelector('#aiwPomodoroMode');
      var timeEl = panel.querySelector('#aiwPomodoroTime');
      var metaEl = panel.querySelector('#aiwPomodoroMeta');
      var startBtn = panel.querySelector('[data-pomo=start]');
      var modeBtn = panel.querySelector('[data-pomo=mode]');
      var startHandle = null;

      function render() {
        var minutes = Math.floor(remaining / 60);
        var seconds = remaining % 60;
        timeEl.textContent = (minutes < 10 ? '0' : '') + minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
        modeEl.textContent = mode === 'focus' ? 'Фокус · 25 минут' : 'Перерыв · 5 минут';
        startBtn.textContent = running ? 'Пауза' : 'Старт';
        modeBtn.textContent = mode === 'focus' ? 'Перерыв' : 'Фокус';
        metaEl.textContent = 'Завершено сессий: ' + sessions;
      }
      function finish() {
        running = false;
        if (mode === 'focus') {
          sessions += 1;
          try { localStorage.setItem('aiw_plugin_pomodoro_sessions', String(sessions)); } catch (_) { /* ignore */ }
          mode = 'break';
          remaining = durations.break;
          api.showToast('Сессия фокуса завершена — сделайте перерыв 5 минут', 'ok');
        } else {
          mode = 'focus';
          remaining = durations.focus;
          api.showToast('Перерыв завершён — можно вернуться к работе', 'ok');
        }
        render();
      }
      function tick() {
        if (!running) return;
        var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        if (left !== remaining) {
          remaining = left;
          render();
        }
        if (left <= 0) finish();
      }
      function toggleStart() {
        if (running) {
          remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
          running = false;
          if (remaining <= 0) finish();
          render();
          return;
        }
        if (remaining <= 0) remaining = durations[mode];
        endAt = Date.now() + remaining * 1000;
        running = true;
        render();
      }
      function reset() {
        running = false;
        remaining = durations[mode];
        render();
      }
      function switchMode() {
        running = false;
        mode = mode === 'focus' ? 'break' : 'focus';
        remaining = durations[mode];
        render();
      }
      function togglePanel() {
        panel.hidden = !panel.hidden;
        if (startHandle && startHandle.element) startHandle.element.classList.toggle('active', !panel.hidden);
      }
      startBtn.addEventListener('click', toggleStart);
      panel.querySelector('[data-pomo=reset]').addEventListener('click', reset);
      modeBtn.addEventListener('click', switchMode);
      panel.querySelector('.aiw-pomodoro-close').addEventListener('click', togglePanel);
      startHandle = api.addSidebarAction({
        label: 'Pomodoro',
        title: 'Таймер фокуса 25 минут и перерыва 5 минут',
        icon: '⏱️',
        onClick: togglePanel
      });
      var timer = setInterval(tick, 250);
      render();
      api.onCleanup(function () {
        clearInterval(timer);
        if (panel.parentNode) panel.parentNode.removeChild(panel);
        if (startHandle) startHandle.remove();
      });
    }
  });
})();
