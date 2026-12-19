// DRAY: звук автомагнитолы в HUD (событие caudio:hear url, сек с начала трека, громкость 0-100)
(function () {
  if (window.__drayCaHud) return; window.__drayCaHud = 1;
  var a = null, cur = '';
  function stop() { if (a) { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} a = null; } cur = ''; }
  function hear(url, off, vol) {
    url = String(url || ''); vol = Math.max(0, Math.min(100, +vol || 0)) / 100;
    if (!url) { stop(); return; }
    if (url !== cur) {
      stop(); cur = url; a = new Audio(); a.loop = true; a.preload = 'auto';
      var o = +off || 0, el = a;
      el.addEventListener('loadedmetadata', function () { try { if (o > 0 && isFinite(el.duration) && el.duration > 0) el.currentTime = o % el.duration; } catch (e) {} });
      el.src = url;
      var p = el.play(); if (p && p.catch) p.catch(function () {});
    }
    if (a) { a.volume = vol * 0.9; if (a.paused) { var p2 = a.play(); if (p2 && p2.catch) p2.catch(function () {}); } }
  }
  function reg() { if (typeof cef === 'undefined' || !cef.on) { setTimeout(reg, 300); return; } cef.on('caudio:hear', hear); }
  reg();
})();
