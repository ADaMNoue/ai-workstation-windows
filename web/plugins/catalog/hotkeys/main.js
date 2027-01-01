(function () {
  'use strict';

  window.AIWPlugins.define('hotkeys', {
    activate: function (api) {
      async function copyLastReply() {
        try {
          var conversation = api.getActiveConversation();
          var messages = conversation && Array.isArray(conversation.messages) ? conversation.messages : [];
          var text = '';
          for (var i = messages.length - 1; i >= 0; i -= 1) {
            if (messages[i] && messages[i].role === 'assistant' && messages[i].content && String(messages[i].content).trim()) {
              text = String(messages[i].content);
              break;
            }
          }
          if (!text) {
            api.showToast('В диалоге ещё нет ответа AI', 'warn');
            return;
          }
          var ok = await api.copyText(text);
          api.showToast(ok ? 'Последний ответ скопирован' : 'Не удалось скопировать ответ', ok ? 'ok' : 'error');
        } catch (err) {
          api.showToast('Не удалось скопировать ответ: ' + (err && err.message ? err.message : err), 'error');
        }
      }

      function onKeyDown(event) {
        if (event.repeat || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.code === 'KeyT') {
          event.preventDefault();
          var next = api.getTheme() === 'light' ? 'dark' : 'light';
          api.setTheme(next);
          api.showToast('Тема: ' + (next === 'light' ? 'светлая' : 'тёмная'), 'ok');
        } else if (event.code === 'KeyF') {
          event.preventDefault();
          var input = document.getElementById('input');
          if (input) input.focus();
        } else if (event.code === 'KeyL') {
          event.preventDefault();
          if (api.getInput()) {
            api.setInput('');
            api.showToast('Поле ввода очищено', 'ok');
          }
        } else if (event.code === 'KeyC') {
          event.preventDefault();
          copyLastReply();
        }
      }

      document.addEventListener('keydown', onKeyDown, true);
      api.addSidebarAction({
        label: 'Горячие клавиши',
        title: 'Alt+T — тема, Alt+F — фокус ввода, Alt+L — очистить ввод, Alt+C — копировать последний ответ',
        icon: '⌨️',
        onClick: function () {
          api.showToast('Alt+T — тема · Alt+F — ввод · Alt+L — очистить · Alt+C — копировать ответ', 'info');
        }
      });
      api.onCleanup(function () { document.removeEventListener('keydown', onKeyDown, true); });
    }
  });
})();
