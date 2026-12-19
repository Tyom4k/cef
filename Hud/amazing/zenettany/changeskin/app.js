/* DRAY wardrobe: serialize preview requests and submit once per selection. */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof cef === 'undefined' || !cef || typeof cef.emit !== 'function') return;
    var ready = false, pending = false, finished = false, timer = 0, lastMove = -10000;
    function controls() {
      ['btn-prev', 'btn-next', 'btn-select'].forEach(function (id) {
        var el = document.getElementById(id); if (!el) return;
        var blocked = !ready || pending || finished;
        el.setAttribute('aria-disabled', blocked ? 'true' : 'false');
        if ('disabled' in el) el.disabled = blocked;
        el.style.opacity = blocked ? '0.45' : '';
      });
    }
    function expire() {
      pending = false; ready = false; controls();
      var label = document.getElementById('wskin');
      if (label) label.textContent = 'Нет ответа. Закройте меню и откройте снова.';
    }
    function move(direction) {
      var now = Date.now();
      if (!ready || pending || finished || now - lastMove < 700) return;
      pending = true; lastMove = now; controls();
      timer = setTimeout(expire, 4000);
      cef.emit('wardrobe:' + direction);
    }
    function finish(apply) {
      if (finished || (apply && (!ready || pending))) return;
      finished = true; clearTimeout(timer); controls();
      cef.emit(apply ? 'wardrobe:select' : 'wardrobe:close');
    }
    if (typeof cef.on === 'function') {
      cef.on('wardrobe:info', function (i, n, skin) {
        i = Number(i); n = Number(n); skin = Number(skin);
        if (!Number.isInteger(i) || !Number.isInteger(n) || !Number.isInteger(skin) || n < 1 || i < 1 || i > n || skin < 0 || skin > 399 || skin === 74) return;
        clearTimeout(timer); pending = false; ready = true;
        // The server can reject confirmation after a catalog update and send fresh info.
        finished = false;
        var count = document.getElementById('wcnt');
        var number = document.getElementById('wnum');
        var model = document.getElementById('wskin');
        if (number) number.textContent = i + ' / ' + n;
        if (model) model.textContent = 'скин ' + skin;
        if (count) count.style.display = '';
        controls();
      });
      cef.on('dray:closeall', function () { finish(false); });
    }
    function bind(id, action) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', action);
    }
    bind('btn-prev', function () { move('prev'); });
    bind('btn-next', function () { move('next'); });
    bind('btn-select', function () { finish(true); });
    bind('btn-close', function () { finish(false); });
    window.addEventListener('keydown', function (e) {
      if (['Escape', 'ArrowLeft', 'ArrowRight', 'Enter'].indexOf(e.key) < 0) return;
      e.preventDefault();
      if (e.repeat) return;
      if (e.key === 'Escape') finish(false);
      else if (e.key === 'ArrowLeft') move('prev');
      else if (e.key === 'ArrowRight') move('next');
      else finish(true);
    });
    controls();
  });
})();
