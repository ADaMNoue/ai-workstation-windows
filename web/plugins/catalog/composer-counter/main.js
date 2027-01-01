(function () {
  'use strict';

  window.AIWPlugins.define('composer-counter', {
    activate: function (api) {
      var input = document.getElementById('input');
      var foot = document.querySelector('.composer-foot');
      var model = document.getElementById('composerModel');
      if (!input || !foot) return;

      api.css([
        '.aiw-plugin-counter { display: inline-flex; align-items: center; padding: 1px 8px; border-radius: 999px;',
        ' border: 1px solid var(--border); background: color-mix(in srgb, var(--panel) 55%, transparent);',
        ' color: var(--faint); font-size: 10.5px; line-height: 1.5; white-space: nowrap;',
        ' transition: color 0.15s ease, border-color 0.15s ease; }',
        '.aiw-plugin-counter.has-text { color: var(--accent);',
        ' border-color: color-mix(in srgb, var(--accent) 30%, var(--border)); }'
      ].join(''));

      var badge = document.createElement('span');
      badge.className = 'aiw-plugin-counter';
      badge.id = 'aiwComposerCounter';
      badge.setAttribute('aria-live', 'off');
      badge.title = 'Символы и слова в поле ввода';
      foot.insertBefore(badge, model || null);

      function plural(n, one, few, many) {
        var n10 = n % 10;
        var n100 = n % 100;
        if (n10 === 1 && n100 !== 11) return one;
        if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
        return many;
      }

      function update() {
        var text = String(input.value || '');
        var chars = Array.from(text).length;
        var trimmed = text.trim();
        var words = trimmed ? trimmed.split(/\s+/).length : 0;
        var label = chars + ' ' + plural(chars, 'символ', 'символа', 'символов');
        if (words) label += ' · ' + words + ' ' + plural(words, 'слово', 'слова', 'слов');
        badge.textContent = label;
        badge.classList.toggle('has-text', chars > 0);
      }

      input.addEventListener('input', update);
      update();
      api.onCleanup(function () {
        input.removeEventListener('input', update);
        if (badge.parentNode) badge.parentNode.removeChild(badge);
      });
    }
  });
})();
