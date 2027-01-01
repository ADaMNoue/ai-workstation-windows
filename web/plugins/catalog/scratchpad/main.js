(function () {
  'use strict';

  window.AIWPlugins.define('scratchpad', {
    activate: function (api) {
      var storageKey = 'aiw_plugin_scratchpad_v1';
      api.css('#aiwNotesText { min-height: 330px; } .aiw-notes-modal { width: min(620px, 100%); }');

      var wrap = document.createElement('div');
      wrap.className = 'modal-backdrop';
      wrap.id = 'aiwPluginNotesModal';
      wrap.hidden = true;
      wrap.innerHTML = '<div class="modal aiw-notes-modal" role="dialog" aria-modal="true" aria-labelledby="aiwNotesTitle">'
        + '<div class="modal-head"><div><h2 id="aiwNotesTitle">Заметки</h2><p>Текст сохраняется автоматически на этом компьютере</p></div>'
        + '<button class="icon-btn" type="button" id="aiwNotesClose" title="Закрыть" aria-label="Закрыть">✕</button></div>'
        + '<div class="modal-body"><label class="field" style="margin-top:14px"><span>Личные заметки</span>'
        + '<textarea id="aiwNotesText" class="input textarea" rows="12" placeholder="Напишите здесь что-нибудь…" spellcheck="true"></textarea></label></div>'
        + '<div class="modal-foot plugins-foot"><span class="plugins-hint">Заметки хранятся локально и не отправляются в чат.</span>'
        + '<button class="btn primary" type="button" id="aiwNotesDone">Готово</button></div></div>';
      document.body.appendChild(wrap);

      var text = wrap.querySelector('#aiwNotesText');
      var close = wrap.querySelector('#aiwNotesClose');
      var done = wrap.querySelector('#aiwNotesDone');
      try { text.value = localStorage.getItem(storageKey) || ''; } catch (_) { /* ignore */ }

      function save() {
        try { localStorage.setItem(storageKey, text.value); } catch (_) { /* ignore */ }
      }
      function open() {
        wrap.hidden = false;
        setTimeout(function () { try { text.focus(); } catch (_) { /* ignore */ } }, 30);
      }
      function hide() {
        wrap.hidden = true;
        save();
      }
      function onBackdrop(event) { if (event.target === wrap) hide(); }
      function onKey(event) {
        if (!wrap.hidden && event.key === 'Escape') {
          hide();
          event.preventDefault();
          event.stopPropagation();
        }
      }

      text.addEventListener('input', save);
      close.addEventListener('click', hide);
      done.addEventListener('click', hide);
      wrap.addEventListener('mousedown', onBackdrop);
      document.addEventListener('keydown', onKey, true);
      var handle = api.addSidebarAction({
        label: 'Заметки',
        title: 'Личные заметки с автосохранением',
        icon: '🗒️',
        onClick: open
      });
      api.onCleanup(function () {
        save();
        document.removeEventListener('keydown', onKey, true);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (handle) handle.remove();
      });
    }
  });
})();
