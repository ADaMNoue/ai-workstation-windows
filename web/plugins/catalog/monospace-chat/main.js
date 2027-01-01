(function () {
  'use strict';

  window.AIWPlugins.define('monospace-chat', {
    activate: function (api) {
      api.css([
        '#messages .msg-content, #userMessages .msg-content,',
        ' #messages .reasoning-text, #userMessages .reasoning-text,',
        ' .msg-content.user-text { font-family: "Cascadia Code", "Cascadia Mono", Consolas, "JetBrains Mono", monospace; }'
      ].join(''));
    }
  });
})();
