(function () {
  'use strict';

  window.AIWPlugins.define('quick-prompts', {
    activate: function (api) {
      var templates = [
        { label: 'Объяснить простыми словами', text: 'Объясни простыми словами: ' },
        { label: 'Проверить код', text: 'Проверь этот код на ошибки и предложи улучшения:\n\n' },
        { label: 'Составить план', text: 'Составь пошаговый план для задачи: ' },
        { label: 'Перевести на английский', text: 'Переведи на английский язык:\n\n' },
        { label: 'Сократить и выделить главное', text: 'Сократи текст и выдели главное:\n\n' }
      ];

      api.css([
        '.aiw-quickprompts-menu { position: fixed; z-index: 95; display: flex; flex-direction: column;',
        ' gap: 4px; padding: 8px; max-height: 62vh; overflow-y: auto; border-radius: 14px;',
        ' border: 1px solid var(--border-strong); background: var(--panel); box-shadow: var(--shadow-lg); }',
        '.aiw-quickprompts-menu[hidden] { display: none !important; }',
        '.aiw-quickprompts-heading { padding: 4px 8px 6px; font-size: 10.5px; font-weight: 700;',
        ' letter-spacing: 0.07em; text-transform: uppercase; color: var(--faint); }',
        '.aiw-quickprompts-menu button { text-align: left; padding: 8px 10px; border: none; border-radius: 8px;',
        ' background: transparent; color: var(--text-soft); font-size: 12.5px; line-height: 1.35; }',
        '.aiw-quickprompts-menu button:hover { background: var(--panel-2); color: var(--text); }'
      ].join(''));

      var menu = document.createElement('div');
      menu.className = 'aiw-quickprompts-menu';
      menu.hidden = true;
      var heading = document.createElement('div');
      heading.className = 'aiw-quickprompts-heading';
      heading.textContent = 'Быстрые промпты';
      menu.appendChild(heading);
      templates.forEach(function (item) {
        var button = document.createElement('button');
        button.type = 'button';
        button.textContent = item.label;
        button.addEventListener('click', function () {
          api.setInput(item.text);
          closeMenu();
        });
        menu.appendChild(button);
      });
      document.body.appendChild(menu);

      var handle = api.addSidebarAction({
        label: 'Быстрые промпты',
        title: 'Готовые шаблоны сообщений',
        icon: '⚡',
        onClick: function (event) {
          event.stopPropagation();
          toggleMenu();
        }
      });
      var button = handle ? handle.element : null;

      function positionMenu() {
        if (!button) return;
        var rect = button.getBoundingClientRect();
        var width = Math.min(270, Math.max(200, window.innerWidth - 16));
        menu.style.width = width + 'px';
        menu.style.left = Math.max(8, Math.min(window.innerWidth - width - 8, rect.left)) + 'px';
        menu.style.bottom = Math.max(8, window.innerHeight - rect.top + 8) + 'px';
      }
      function closeMenu() { menu.hidden = true; }
      function toggleMenu() {
        if (!menu.hidden) { closeMenu(); return; }
        positionMenu();
        menu.hidden = false;
      }
      function onDocClick(event) {
        if (menu.hidden) return;
        if (menu.contains(event.target) || (button && button.contains(event.target))) return;
        closeMenu();
      }
      function onKeyDown(event) {
        if (event.key === 'Escape' && !menu.hidden) {
          closeMenu();
          event.stopPropagation();
        }
      }
      function onResize() { if (!menu.hidden) positionMenu(); }
      document.addEventListener('click', onDocClick);
      document.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('resize', onResize);
      api.onCleanup(function () {
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onKeyDown, true);
        window.removeEventListener('resize', onResize);
        if (menu.parentNode) menu.parentNode.removeChild(menu);
      });
    }
  });
})();
