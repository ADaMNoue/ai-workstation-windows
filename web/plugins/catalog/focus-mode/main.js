(function () {
  'use strict';

  window.AIWPlugins.define('focus-mode', {
    activate: function (api) {
      var key = 'aiw_plugin_focus_mode';
      api.css([
        'body.aiw-plugin-focus .widgets { display: none !important; }',
        'body.aiw-plugin-focus #widgetsToggle { opacity: 0.45; }'
      ].join(''));

      var enabled = false;
      try { enabled = localStorage.getItem(key) === '1'; } catch (_) { /* ignore */ }
      var handle = api.addSidebarAction({
        label: 'Режим фокуса',
        title: 'Скрыть или показать правую панель виджетов',
        icon: '🎯',
        onClick: function () { setEnabled(!enabled, true); }
      });
      function setEnabled(value, notify) {
        enabled = !!value;
        document.body.classList.toggle('aiw-plugin-focus', enabled);
        if (handle && handle.element) handle.element.classList.toggle('active', enabled);
        try { localStorage.setItem(key, enabled ? '1' : '0'); } catch (_) { /* ignore */ }
        if (notify) api.showToast(enabled ? 'Режим фокуса включён — виджеты скрыты' : 'Режим фокуса выключен', 'ok');
      }
      setEnabled(enabled, false);
      api.onCleanup(function () {
        document.body.classList.remove('aiw-plugin-focus');
        if (handle) handle.remove();
      });
    }
  });
})();
