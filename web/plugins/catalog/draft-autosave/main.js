(function () {
  'use strict';

  window.AIWPlugins.define('draft-autosave', {
    activate: function (api) {
      var key = 'aiw_plugin_draft_v1';
      var input = document.getElementById('input');
      if (!input) return;

      function save() {
        try {
          if (input.value.trim()) localStorage.setItem(key, input.value);
          else localStorage.removeItem(key);
        } catch (_) { /* ignore */ }
      }
      function restore() {
        try {
          var value = localStorage.getItem(key);
          if (value && !input.value) {
            input.value = value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
          }
        } catch (_) { /* ignore */ }
      }

      restore();
      input.addEventListener('input', save);
      api.onCleanup(function () { input.removeEventListener('input', save); });
    }
  });
})();
