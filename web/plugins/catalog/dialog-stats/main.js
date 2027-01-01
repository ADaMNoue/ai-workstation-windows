(function () {
  'use strict';

  window.AIWPlugins.define('dialog-stats', {
    activate: function (api) {
      function plural(n, one, few, many) {
        var n10 = n % 10;
        var n100 = n % 100;
        if (n10 === 1 && n100 !== 11) return one;
        if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
        return many;
      }

      function collect() {
        var all = Array.prototype.slice.call(document.querySelectorAll('#messages .msg, #userMessages .msg'));
        var assistant = document.querySelectorAll('#messages .msg').length;
        var user = document.querySelectorAll('#userMessages .msg').length;
        var chars = 0;
        var code = 0;
        all.forEach(function (node) {
          var content = node.querySelector('.msg-content');
          chars += String((content || node).innerText || (content || node).textContent || '').length;
          code += node.querySelectorAll('.code-block').length;
        });
        var titleNode = document.getElementById('chatTitle');
        var title = titleNode && titleNode.textContent.trim() ? titleNode.textContent.trim() : 'Тема';
        var parts = [
          title,
          all.length + ' ' + plural(all.length, 'сообщение', 'сообщения', 'сообщений'),
          '(' + user + ' ' + plural(user, 'ваше', 'ваших', 'ваших') + ' · ' + assistant + ' ' + plural(assistant, 'ответ', 'ответа', 'ответов') + ')',
          chars.toLocaleString('ru-RU') + ' ' + plural(chars, 'символ', 'символа', 'символов')
        ];
        if (code) parts.push(code + ' ' + plural(code, 'блок кода', 'блока кода', 'блоков кода'));
        return parts.join(' · ');
      }

      var handle = api.addSidebarAction({
        id: 'dialog-stats',
        label: 'Статистика диалога',
        title: 'Показать статистику текущего диалога',
        icon: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
        onClick: function () { api.showToast(collect(), 'info'); }
      });
      api.onCleanup(function () { if (handle) handle.remove(); });
    }
  });
})();
