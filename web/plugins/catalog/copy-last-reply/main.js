(function () {
  'use strict';

  window.AIWPlugins.define('copy-last-reply', {
    activate: function (api) {
      function lastReply() {
        var conversation = api.getActiveConversation();
        if (!conversation) return null;
        var messages = conversation.messages || [];
        for (var i = messages.length - 1; i >= 0; i -= 1) {
          var message = messages[i];
          if (message && message.role === 'assistant' && message.content && String(message.content).trim()) return message;
        }
        return null;
      }

      api.addSidebarAction({
        label: 'Копировать последний ответ',
        title: 'Скопировать текст последнего ответа AI',
        icon: '📋',
        onClick: async function () {
          try {
            var message = lastReply();
            if (!message) {
              api.showToast('В текущем диалоге ещё нет ответа AI', 'warn');
              return;
            }
            var ok = await api.copyText(message.content);
            api.showToast(ok ? 'Последний ответ скопирован' : 'Не удалось скопировать ответ', ok ? 'ok' : 'error');
          } catch (err) {
            api.showToast('Не удалось скопировать ответ: ' + (err && err.message ? err.message : err), 'error');
          }
        }
      });
    }
  });
})();
