(function () {
  'use strict';

  window.AIWPlugins.define('hide-reasoning', {
    activate: function (api) {
      api.css('.msg-reasoning { display: none !important; }');
    }
  });
})();
