(function () {
  'use strict';

  window.AIWPlugins.define('code-wrap', {
    activate: function (api) {
      api.css([
        '.code-block pre { white-space: pre-wrap !important; overflow-x: hidden; }',
        '.code-block pre code { white-space: pre-wrap !important; overflow-wrap: anywhere; word-break: break-word; }'
      ].join(''));
    }
  });
})();
