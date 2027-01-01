(function () {
  'use strict';

  window.AIWPlugins.define('hide-avatars', {
    activate: function (api) {
      api.css('.msg-avatar { display: none !important; }');
    }
  });
})();
