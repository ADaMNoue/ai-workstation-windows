(function () {
  'use strict';

  window.AIWPlugins.define('calculator', {
    activate: function (api) {
      api.css([
        '.aiw-calc-modal { width: min(460px, 100%); }',
        '.aiw-calc-result { margin-top: 12px; padding: 14px 16px; min-height: 58px; border-radius: 14px;',
        ' border: 1px solid var(--border); background: var(--panel-2); color: var(--text);',
        ' font-size: 24px; font-weight: 650; letter-spacing: -0.02em; text-align: right; overflow-wrap: anywhere; }',
        '.aiw-calc-error { min-height: 18px; margin-top: 6px; font-size: 12px; color: var(--danger); }',
        '.aiw-calc-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }'
      ].join(''));

      var modal = document.createElement('div');
      modal.className = 'modal-backdrop';
      modal.id = 'aiwPluginCalcModal';
      modal.hidden = true;
      modal.innerHTML = '<div class="modal aiw-calc-modal" role="dialog" aria-modal="true" aria-labelledby="aiwCalcTitle">'
        + '<div class="modal-head"><div><h2 id="aiwCalcTitle">Калькулятор</h2><p>Числа, скобки и знаки + − × ÷</p></div>'
        + '<button class="icon-btn" type="button" id="aiwCalcClose" title="Закрыть" aria-label="Закрыть">✕</button></div>'
        + '<div class="modal-body"><label class="field" style="margin-top:14px"><span>Выражение</span>'
        + '<input id="aiwCalcInput" class="input" type="text" placeholder="Например: (1250 * 0.2) + 30" autocomplete="off" spellcheck="false"></label>'
        + '<div class="aiw-calc-result" id="aiwCalcResult">0</div><div class="aiw-calc-error" id="aiwCalcError"></div>'
        + '<div class="aiw-calc-actions"><button class="btn primary" type="button" id="aiwCalcRun">Вычислить</button>'
        + '<button class="btn ghost" type="button" id="aiwCalcCopy">Копировать результат</button>'
        + '<button class="btn ghost" type="button" id="aiwCalcClear">Очистить</button></div></div>'
        + '<div class="modal-foot"><button class="btn ghost" type="button" id="aiwCalcDone">Готово</button></div></div>';
      document.body.appendChild(modal);

      var input = modal.querySelector('#aiwCalcInput');
      var result = modal.querySelector('#aiwCalcResult');
      var error = modal.querySelector('#aiwCalcError');
      var lastValue = '0';
      var hasResult = false;

      function evaluate(raw) {
        var expr = String(raw || '').trim()
          .replace(/,/g, '.')
          .replace(/[×xХ]/g, '*')
          .replace(/[÷:]/g, '/')
          .replace(/[−–—]/g, '-')
          .replace(/%/g, '/100');
        if (!expr) throw new Error('Введите выражение');
        if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
          throw new Error('Допустимы только числа, скобки и знаки + − × ÷');
        }
        var value = Function('"use strict"; return (' + expr + ');')();
        if (typeof value !== 'number' || !isFinite(value)) throw new Error('Результат не является конечным числом');
        if (Math.abs(value) >= 1e15) return value.toExponential(8);
        return String(parseFloat(value.toFixed(10)));
      }

      function compute() {
        error.textContent = '';
        if (!input.value.trim()) {
          result.textContent = '0';
          lastValue = '0';
          hasResult = false;
          error.textContent = 'Введите выражение';
          return;
        }
        try {
          lastValue = evaluate(input.value);
          hasResult = true;
          result.textContent = lastValue;
          try { localStorage.setItem('aiw_plugin_calc_expr', input.value); } catch (_) { /* ignore */ }
        } catch (err) {
          hasResult = false;
          error.textContent = err && err.message ? err.message : 'Не удалось вычислить выражение';
        }
      }
      function open() {
        modal.hidden = false;
        setTimeout(function () {
          try { input.focus(); input.select(); } catch (_) { /* ignore */ }
        }, 30);
        if (input.value.trim()) compute();
      }
      function hide() { modal.hidden = true; }

      try {
        var saved = localStorage.getItem('aiw_plugin_calc_expr');
        if (saved) input.value = saved;
      } catch (_) { /* ignore */ }

      modal.querySelector('#aiwCalcRun').addEventListener('click', compute);
      modal.querySelector('#aiwCalcCopy').addEventListener('click', async function () {
        if (!hasResult) {
          api.showToast('Сначала вычислите выражение', 'warn');
          return;
        }
        var ok = await api.copyText(lastValue);
        api.showToast(ok ? 'Результат скопирован' : 'Не удалось скопировать результат', ok ? 'ok' : 'error');
      });
      modal.querySelector('#aiwCalcClear').addEventListener('click', function () {
        input.value = '';
        result.textContent = '0';
        error.textContent = '';
        lastValue = '0';
        hasResult = false;
        try { localStorage.removeItem('aiw_plugin_calc_expr'); } catch (_) { /* ignore */ }
        input.focus();
      });
      modal.querySelector('#aiwCalcClose').addEventListener('click', hide);
      modal.querySelector('#aiwCalcDone').addEventListener('click', hide);
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          compute();
        }
      });
      input.addEventListener('input', function () { hasResult = false; });
      modal.addEventListener('mousedown', function (event) { if (event.target === modal) hide(); });
      function onKey(event) {
        if (!modal.hidden && event.key === 'Escape') {
          hide();
          event.preventDefault();
          event.stopPropagation();
        }
      }
      document.addEventListener('keydown', onKey, true);
      var handle = api.addSidebarAction({
        label: 'Калькулятор',
        title: 'Открыть калькулятор выражений',
        icon: '🧮',
        onClick: open
      });
      api.onCleanup(function () {
        document.removeEventListener('keydown', onKey, true);
        if (modal.parentNode) modal.parentNode.removeChild(modal);
        if (handle) handle.remove();
      });
    }
  });
})();
