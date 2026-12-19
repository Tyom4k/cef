/* DRAY: /dl v2 — карточки транспорта для админов (данные: сервер, позиции на экране: DrayUI) */
(function () {
  if (typeof cef === 'undefined') return;
  var st = document.createElement('style');
  st.textContent =
    '#drDl{position:fixed;inset:0;pointer-events:none;z-index:5;overflow:hidden;font-family:"Proxima Nova","Proxima Nova Rg","Segoe UI",Arial,sans-serif}' +
    '.dlc{position:absolute;left:0;top:0;transform-origin:50% 50%;will-change:transform;transition:opacity .15s}' +
    '.dlc .g{position:relative;width:190px;padding:7px 10px 8px;border-radius:11px;overflow:hidden;' +
      'background:linear-gradient(135deg,rgba(255,255,255,.13) 0%,rgba(255,255,255,.02) 50%,rgba(255,255,255,.05) 100%),rgba(16,17,24,.8);' +
      'border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 36px rgba(0,0,0,.5),0 0 0 1px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.15)}' +
    '.dlc .g:before{content:"";position:absolute;left:0;top:0;right:0;height:45%;background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03) 60%,transparent);pointer-events:none}' +
    '.dlc .hd{display:flex;align-items:flex-start;gap:7px;margin-bottom:6px;position:relative}' +
    '.dlc .bd{min-width:26px;height:20px;padding:0 7px;border-radius:20px;display:flex;align-items:center;justify-content:center;flex-shrink:0;' +
      'background:linear-gradient(135deg,#f59e0b,#e67e22 50%,#d35400);color:#fff;font-size:11px;font-weight:700;box-shadow:0 3px 10px rgba(245,158,11,.45),inset 0 1px 0 rgba(255,255,255,.3)}' +
    '.dlc .in{flex:1;min-width:0}' +
    '.dlc .nl{display:flex;justify-content:space-between;gap:8px}' +
    '.dlc .nm{font-size:12px;font-weight:700;color:#f1f2f6;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.dlc .md{font-size:10.5px;font-weight:600;color:rgba(255,255,255,.38);white-space:nowrap}' +
    '.dlc .sb{display:flex;justify-content:space-between;gap:8px;margin-top:1px;font-size:10px;font-weight:600;color:rgba(255,255,255,.55);white-space:nowrap}' +
    '.dlc .sb .dr{overflow:hidden;text-overflow:ellipsis;min-width:0}.dlc .sb .ds{flex-shrink:0;color:#ffb547}' +
    '.dlc .sb b{color:#fff;font-weight:700;overflow:hidden;text-overflow:ellipsis}' +
    '.dlc .ps{display:flex;justify-content:space-between;gap:8px;margin:-1px 0 6px;font-size:9px;font-weight:600;color:rgba(255,255,255,.4);white-space:nowrap;position:relative}' +
    '.dlc .pl{display:flex;justify-content:space-between;align-items:center;font-size:9px;font-weight:700;letter-spacing:.6px;color:rgba(255,255,255,.48);text-transform:uppercase;margin-bottom:5px;position:relative}' +
    '.dlc .pv{font-size:10px;letter-spacing:.2px;color:#4ade80}' +
    '.dlc .pb{height:5px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;position:relative}' +
    '.dlc .pf{height:100%;border-radius:4px;background:linear-gradient(90deg,#22c55e,#4ade80);box-shadow:0 0 8px rgba(74,222,128,.5);transition:width .2s}' +
    '.dlc.mid .pv{color:#facc15}.dlc.mid .pf{background:linear-gradient(90deg,#eab308,#facc15);box-shadow:0 0 8px rgba(250,204,21,.45)}' +
    '.dlc.low .pv{color:#f87171}.dlc.low .pf{background:linear-gradient(90deg,#dc2626,#f87171);box-shadow:0 0 8px rgba(248,113,113,.45)}';
  document.head.appendChild(st);
  var root = document.createElement('div'); root.id = 'drDl'; document.body.appendChild(root);
  var M = {}, C = {};
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function card(id) {
    var c = C[id]; if (c) return c;
    var el = document.createElement('div'); el.className = 'dlc';
    el.innerHTML = '<div class="g"><div class="hd"><div class="bd"></div><div class="in"><div class="nl"><span class="nm"></span><span class="md"></span></div>' +
      '<div class="sb"><span class="dr"></span><span class="ds"></span></div></div></div>' +
      '<div class="ps"><span class="vw"></span><span class="xyz"></span></div>' +
      '<div class="pl"><span>\u041f\u0440\u043e\u0447\u043d\u043e\u0441\u0442\u044c</span><span class="pv"></span></div><div class="pb"><div class="pf"></div></div></div>';
    root.appendChild(el);
    c = C[id] = { el: el, bd: el.querySelector('.bd'), nm: el.querySelector('.nm'), md: el.querySelector('.md'), dr: el.querySelector('.dr'), ds: el.querySelector('.ds'), pv: el.querySelector('.pv'), pf: el.querySelector('.pf'), vw: el.querySelector('.vw'), xyz: el.querySelector('.xyz'), k: '' };
    c.bd.textContent = id;
    return c;
  }
  function clear() { root.innerHTML = ''; C = {}; }
  cef.on('dray:dl', function (v) {
    v = String(v);
    try { cef.emit('dray:dlset', v); } catch (e) {}
    if (v === 'off') { M = {}; clear(); return; }
    var N = {};
    if (v !== 'none') v.split(';').forEach(function (it) {
      var a = it.split(','); if (a.length < 9) return;
      N[a[0]] = { hp: +a[4], model: a[5], vw: a[6], drv: a[7], name: a.slice(8).join(',').trim(), pos: 'X ' + a[1] + '  Y ' + a[2] + '  Z ' + a[3] };
    });
    M = N;
    for (var id in C) if (!M[id]) { C[id].el.remove(); delete C[id]; }
  });
  cef.on('dray:dldraw', function (s) {
    s = String(s); var W = innerWidth, H = innerHeight, seen = {};
    if (s !== 'none') s.split(';').forEach(function (it) {
      var a = it.split(','), id = a[0], m = M[id]; if (!m) return;
      var d = +a[3], hp = Math.max(0, Math.round(+a[4])), c = card(id), k = hp + '|' + m.drv + '|' + m.name + '|' + m.vw + '|' + m.pos;
      seen[id] = 1;
      if (c.k !== k) {
        c.k = k;
        c.nm.textContent = m.name; c.md.textContent = '#' + m.model;
        c.dr.textContent = m.drv && m.drv !== '-' ? '\u0421 \u0432\u043e\u0434\u0438\u0442\u0435\u043b\u0435\u043c' : '\u041f\u0443\u0441\u0442\u0430\u044f';
        c.vw.textContent = 'VW ' + m.vw; c.xyz.textContent = m.pos;
        var mx = Math.max(1000, hp); c.pv.textContent = hp + ' / ' + mx;
        c.pf.style.width = Math.min(100, hp / mx * 100) + '%';
        c.el.className = 'dlc' + (hp < 400 ? ' low' : hp < 700 ? ' mid' : '');  /* <250 — горит */
      }
      c.ds.textContent = Math.round(d) + ' \u043c';
      var sc = Math.max(0.6, Math.min(0.9, 1 - d / 120));
      c.el.style.transform = 'translate3d(' + (a[1] * W).toFixed(1) + 'px,' + (a[2] * H).toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + sc.toFixed(3) + ')';
      c.el.style.zIndex = 1000 - Math.round(d);
      c.el.style.opacity = '1';
    });
    for (var id in C) if (!seen[id]) C[id].el.style.opacity = '0';
  });
})();
