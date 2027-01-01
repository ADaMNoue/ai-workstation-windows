(function () {
  'use strict';

  window.AIWPlugins.define('auto-theme', {
    activate: function (api) {
      function desiredTheme() {
        var hour = new Date().getHours();
        return hour >= 7 && hour < 21 ? 'light' : 'dark';
      }
      function apply() {
        var wanted = desiredTheme();
        if (api.getTheme() !== wanted) api.setTheme(wanted);
      }
      apply();
      var timer = setInterval(apply, 60000);
      api.onCleanup(function () { clearInterval(timer); });
    }
  });
})();
