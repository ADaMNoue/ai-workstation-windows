(function () {
  'use strict';

  window.AIWPlugins.define('markdown-export', {
    activate: function (api) {
      function safeName(value) {
        return String(value || 'dialog')
          .replace(/[\\/:*?"<>|]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 60) || 'dialog';
      }
      function buildMarkdown(conversation) {
        var lines = ['# ' + (conversation.title || 'Диалог'), ''];
        (conversation.messages || []).forEach(function (message) {
          if (!message || !message.content) return;
          lines.push(message.role === 'user' ? '## Вы' : '## AI WorkStation');
          lines.push('');
          lines.push(String(message.content).replace(/\r\n?/g, '\n').trim());
          lines.push('');
        });
        return lines.join('\n');
      }

      api.addSidebarAction({
        label: 'Экспорт в Markdown',
        title: 'Сохранить текущий диалог в файл .md',
        icon: '📝',
        onClick: function () {
          var conversation = api.getActiveConversation();
          if (!conversation) {
            api.showToast('Нет открытого диалога', 'warn');
            return;
          }
          var hasMessages = (conversation.messages || []).some(function (message) { return message && message.content; });
          if (!hasMessages) {
            api.showToast('В диалоге пока нет сообщений', 'warn');
            return;
          }
          var blob = new Blob([buildMarkdown(conversation)], { type: 'text/markdown;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var link = document.createElement('a');
          link.href = url;
          link.download = safeName(conversation.title) + '.md';
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          api.showToast('Диалог сохранён в Markdown', 'ok');
        }
      });
    }
  });
})();
