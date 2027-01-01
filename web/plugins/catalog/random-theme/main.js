(function () {
  'use strict';

  window.AIWPlugins.define('random-theme', {
    activate: function (api) {
      api.addSidebarAction({
        label: 'Случайная тема',
        title: 'Сменить цвет оформления на случайный',
        icon: '🎨',
        onClick: function () {
          var current = api.getAccent();
          var options = api.getAccentList().filter(function (item) { return item.id !== current; });
          if (!options.length) return;
          var choice = options[Math.floor(Math.random() * options.length)];
          api.setAccent(choice.id);
          api.showToast('Тема оформления: ' + choice.name, 'ok');
        }
      });
    }
  });
})();
