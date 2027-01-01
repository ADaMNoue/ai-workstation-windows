(function () {
  'use strict';

  window.AIWPlugins.define('scroll-top', {
    activate: function (api) {
      api.css([
        '.aiw-plugin-scrolltop { position: fixed; right: 356px; bottom: 154px; z-index: 45;',
        ' width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--border-strong);',
        ' background: color-mix(in srgb, var(--panel) 94%, transparent); color: var(--text);',
        ' box-shadow: var(--shadow-sm); display: none; place-items: center; font-size: 19px; line-height: 1;',
        ' cursor: pointer; backdrop-filter: blur(8px); transition: border-color 0.15s ease, color 0.15s ease, transform 0.15s ease; }',
        '.aiw-plugin-scrolltop.visible { display: grid; }',
        '.aiw-plugin-scrolltop:hover { color: var(--accent);',
        ' border-color: color-mix(in srgb, var(--accent) 45%, var(--border)); transform: translateY(-2px); }',
        '@media (max-width: 1080px) { .aiw-plugin-scrolltop { right: 18px; bottom: 140px; } }'
      ].join(''));

      var assistant = document.getElementById('messagesWrap');
      var user = document.getElementById('userScroll');
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'aiw-plugin-scrolltop';
      button.title = 'Наверх';
      button.setAttribute('aria-label', 'Прокрутить диалог наверх');
      button.textContent = '↑';
      document.body.appendChild(button);

      function update() {
        var top = Math.max(assistant ? assistant.scrollTop : 0, user ? user.scrollTop : 0);
        button.classList.toggle('visible', top > 280);
      }
      function toTop() {
        [assistant, user].forEach(function (element) {
          if (element) element.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
      if (assistant) assistant.addEventListener('scroll', update, { passive: true });
      if (user) user.addEventListener('scroll', update, { passive: true });
      button.addEventListener('click', toTop);
      update();
      api.onCleanup(function () {
        if (assistant) assistant.removeEventListener('scroll', update);
        if (user) user.removeEventListener('scroll', update);
        if (button.parentNode) button.parentNode.removeChild(button);
      });
    }
  });
})();
