(function () {
  'use strict';

  window.AIWPlugins.define('copy-dialog', {
    activate: function (api) {
      function buildText(conversation) {
        var lines = [conversation.title || 'Диалог', ''];
        (conversation.messages || []).forEach(function (message) {
          if (!message || !message.content) return;
          lines.push(message.role === 'user' ? 'Вы:' : 'AI WorkStation:');
          lines.push(String(message.content).trim());
          lines.push('');
        });
        return lines.join('\n').trim();
      }

      api.addSidebarAction({
        label: 'Копировать весь диалог',
        title: 'Скопировать все сообщения текущей темы в буфер обмена',
        icon: '📄',
        onClick: async function () {
          try {
            var conversation = api.getActiveConversation();
            if (!conversation) {
              api.showToast('Нет открытого диалога', 'warn');
              return;
            }
            var messages = (conversation.messages || []).filter(function (message) { return message && message.content; });
            if (!messages.length) {
              api.showToast('В диалоге пока нет сообщений', 'warn');
              return;
            }
            var ok = await api.copyText(buildText(conversation));
            api.showToast(ok ? 'Диалог скопирован (' + messages.length + ' сообщ.)' : 'Не удалось скопировать диалог', ok ? 'ok' : 'error');
          } catch (err) {
            api.showToast('Не удалось скопировать диалог: ' + (err && err.message ? err.message : err), 'error');
          }
        }
      });
    }
  });
})();
