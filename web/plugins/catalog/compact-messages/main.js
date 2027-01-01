(function () {
  'use strict';

  window.AIWPlugins.define('compact-messages', {
    activate: function (api) {
      api.css([
        'body.aiw-plugin-compact .msg { padding-top: 8px; padding-bottom: 7px; }',
        'body.aiw-plugin-compact .msg-content.md p { margin-bottom: 0.55em; }',
        'body.aiw-plugin-compact .msg-content.md ul, body.aiw-plugin-compact .msg-content.md ol { margin-top: 0.25em; margin-bottom: 0.6em; }',
        'body.aiw-plugin-compact .half-head { padding-top: 8px; padding-bottom: 7px; }',
        'body.aiw-plugin-compact .suggestions { margin-top: 6px; }'
      ].join(''));
      document.body.classList.add('aiw-plugin-compact');
      api.onCleanup(function () { document.body.classList.remove('aiw-plugin-compact'); });
    }
  });
})();
