/* DRAY: CEF-миникарта (квадрат), индикатор голосового чата, мост настроек */
(function () {
  if (typeof cef === 'undefined') return;
  var MAP = '/cef/Hud/amazing/map/map_veg.jpg?v=1', LEG = '/cef/Hud/amazing/map/legend/';
  var st = document.createElement('style');
  st.textContent =
    '#drMini{position:fixed;left:28px;bottom:70px;width:236px;height:236px;border-radius:14px;overflow:hidden;background:#5a7f9a;box-shadow:0 0 0 3px rgba(12,13,17,.75),0 10px 30px rgba(0,0,0,.45);display:none;pointer-events:none;z-index:5}' +
    '#drMini.on{display:block}#drMini canvas{position:absolute;left:0;top:0}' +
    '#drMini .me{position:absolute;left:50%;top:50%;width:0;height:0;z-index:3}' +
    '#drMini .me i{position:absolute;left:-9px;top:-11px;width:18px;height:22px;background:url("data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 18 22%22><path d=%22M9 0 18 22 9 16 0 22z%22 fill=%22%23fff%22 stroke=%22%23111%22 stroke-width=%221.5%22/></svg>") center/contain no-repeat}' +
    '#drMini .n{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:#16181e;color:#fff;font:800 11px Arial;display:flex;align-items:center;justify-content:center;z-index:4}' +
    '#drMini .int{position:absolute;inset:0;background:rgba(18,19,24,.88);color:#cfd2da;font:600 13px Arial;display:none;align-items:center;justify-content:center;z-index:5}' +
    '#drMini.inint .int{display:flex}' +
    '#drVoice{position:fixed;left:50%;bottom:34px;transform:translateX(-50%);display:none;align-items:center;gap:10px;padding:9px 18px 9px 12px;border-radius:999px;background:rgba(14,15,19,.88);border:1px solid rgba(61,220,132,.45);color:#fff;font:700 14px Arial;z-index:6;white-space:nowrap}' +
    '#drVoice.on{display:flex}#drVoice b{width:11px;height:11px;border-radius:50%;background:#3ddc84;box-shadow:0 0 10px #3ddc84;animation:drp 1s infinite}' +
    '#drVoice.err{border-color:rgba(255,93,108,.6)}#drVoice.err b{background:#ff5d6c;box-shadow:0 0 10px #ff5d6c;animation:none}' +
    '#drVoice i{font-style:normal;color:#8d8f96;font-weight:600}#drVoice u{text-decoration:none;background:#fff;color:#111;border-radius:5px;padding:2px 7px;font-size:11px;font-weight:900}' +
    '#drSpk{position:fixed;right:24px;top:42%;display:flex;flex-direction:column;gap:6px;z-index:6;pointer-events:none}' +
    '#drSpk div{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:10px;background:rgba(14,15,19,.82);color:#fff;font:700 13px Arial;border-left:3px solid #3ddc84;animation:drin .15s ease-out}' +
    '#drSpk div span{color:#8d8f96;font-weight:600;font-size:11px}' +
    '#drSpk svg{width:15px;height:15px;fill:none;stroke:#3ddc84;stroke-width:2;stroke-linecap:round}' +
    '@keyframes drin{from{opacity:0;transform:translateX(12px)}}' +
    '@keyframes drp{50%{opacity:.35}}' +
    'body.dray-cefradar .radar-container{visibility:hidden}' +
    // #app имел нулевую высоту и transform — блок радара (bottom:25px) уезжал за верх экрана
    '#app{position:fixed;left:0;top:0;width:100vw;height:100vh;transform:none!important;pointer-events:none}' +
    '.hud-container{transform-origin:top right}' +
    '@media screen and (max-width:1024px){.hud-container{transform:scale(.75)}}' +
    '@media screen and (min-width:1025px) and (max-width:1359px){.hud-container{transform:scale(.85)}}' +
    '@media screen and (min-width:1601px) and (max-width:1920px){.hud-container{transform:scale(1.15)}}' +
    '@media screen and (min-width:1921px){.hud-container{transform:scale(1.35)}}';
  st.textContent+='body.dray-in-interior .radar-container,body.dray-in-interior #drMini{display:none!important}';document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'drMini';
  box.innerHTML = '<canvas id="drMc" width="236" height="236"></canvas><div class="me"><i id="drMe"></i></div><div class="n" id="drN">N</div><div class="int">Интерьер</div>';
  (document.body || document.documentElement).appendChild(box);
  var vc = document.createElement('div'); vc.id = 'drVoice'; vc.innerHTML = '<b></b><span></span>';
  document.body.appendChild(vc);
  var spk = document.createElement('div'); spk.id = 'drSpk'; document.body.appendChild(spk);
  var cv = document.getElementById('drMc'), cx = cv.getContext('2d'), meEl = document.getElementById('drMe'), nEl = document.getElementById('drN');
  var img = new Image(), imgOk = false; img.onload = function () { imgOk = true; }; img.src = MAP;
  var icons = {}, mergedBlips = [];
  function mergeBlips(){ mergedBlips=B.concat(SB.filter(function(s){return !B.some(function(b){return b[0]==s[0]&&Math.abs(b[1]-s[1])<30&&Math.abs(b[2]-s[2])<30;});})); }
  function icon(id) { if (icons[id]) return icons[id]; var i = new Image(); i.onload=function(){dirty=true}; i.src = LEG + id + '.png'; icons[id] = i; return i; }
  var P = { x: 0, y: 0, cam: 0, hd: 0, int: 0, at: 0 }, B = [], SB = [], CH = null, enabled = true, size = 236;
  var PAL = ['#c4433f', '#4b9e4b', '#3a68c2', '#f0f0f0', '#f2d24b', '#a64fc4', '#4fc4c4', '#c46b4f', '#f2d24b'];
  function col(c) { c = +c >>> 0; if (c < 9) return PAL[c]; var r = (c >>> 24) & 255, g = (c >>> 16) & 255, b = (c >>> 8) & 255; return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function on(v) { return /^(ВКЛЮЧЕН[ОА]?|ДА|1|true)$/.test(String(v)); }
  try { var cr = localStorage.getItem('dray:cefRadar'); if (cr !== null) enabled = on(cr) || cr === '1'; } catch (e) {}
  // позиция над стандартным контейнером радара HUD
  var W0 = 236, H0 = 236, ackAt = 0;
  function place() {
    var rc = document.querySelector('.radar-container');
    var app = document.getElementById('app'), vue = app && !app.hasAttribute('v-cloak');
    var live = Date.now() - P.at < 4000 && enabled;
    var r = rc ? rc.getBoundingClientRect() : null, show = live;
    if (r && r.width >= 10 && (r.top < -2 || r.bottom > window.innerHeight + 2)) r = null;   // вне экрана
    if (!r || r.width < 10) {
      if (vue && !rc) show = false;            // HUD/радар скрыт сервером — мини-карту тоже не показываем
      else { var hh = window.innerHeight, ss = Math.round(Math.min(250, hh * 0.25)); r = { left: 28, top: hh - 48 - ss * 0.74, width: ss, height: ss * 0.74 }; }
    }
    document.body.classList.toggle('dray-cefradar', show);
    if (live && Date.now() - ackAt > 1000) { ackAt = Date.now(); try { cef.emit('dray:radar:ok', '1'); } catch (e) {} }
    if (!show || P.int > 0 || (P.z || 0) > 1100) { box.classList.remove('on'); return; }   // DRAY: в интерьере мини-карта просто пропадает
    var w = Math.round(r.width), h = Math.round(r.height);
    if (w !== W0 || h !== H0) { W0 = w; H0 = h; cv.width = w; cv.height = h; box.style.width = w + 'px'; box.style.height = h + 'px'; }
    box.style.left = Math.round(r.left) + 'px'; box.style.top = Math.round(r.top) + 'px'; box.style.bottom = 'auto';
    box.classList.add('on');
  }
  setInterval(place, 400);
  var K = 0.5; // пикселей миникарты на метр
  function draw() {
    if (!box.classList.contains('on')) return;
    var W = W0, H = H0, th = P.cam * Math.PI / 180, c = Math.cos(th), s = Math.sin(th);
    var k = K * (Math.max(W, H) / 236);
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#4f7590'; cx.fillRect(0, 0, W, H);
    if (imgOk) {
      var mp = img.naturalWidth / 6000, mx = (P.x + 3000) * mp, my = (3000 - P.y) * mp, sc = k / mp;
      cx.setTransform(1, 0, 0, 1, W / 2, H / 2); cx.rotate(th); cx.scale(sc, sc); cx.translate(-mx, -my);
      var span=Math.ceil(Math.sqrt(W*W+H*H)/sc/2)+4;
      var x0=Math.max(0,Math.floor(mx-span)),y0=Math.max(0,Math.floor(my-span)),x1=Math.min(img.naturalWidth,Math.ceil(mx+span)),y1=Math.min(img.naturalHeight,Math.ceil(my+span));
      if(x1>x0&&y1>y0)cx.drawImage(img,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);
      var RT = window.__drRoute;
      if (RT && RT.length > 1) {
        cx.lineJoin = 'round'; cx.lineCap = 'round';
        cx.beginPath();
        for (var ri = 0; ri < RT.length; ri++) { var rx = (RT[ri][0] + 3000) * mp, ry = (3000 - RT[ri][1]) * mp; if (ri) cx.lineTo(rx, ry); else cx.moveTo(rx, ry); }
        cx.strokeStyle = 'rgba(20,20,25,.85)'; cx.lineWidth = 9 / sc; cx.stroke();
        cx.strokeStyle = '#ffb547'; cx.lineWidth = 5.5 / sc; cx.stroke();
      }
      cx.setTransform(1, 0, 0, 1, 0, 0);
    }
    var RX = W / 2 - 9, RY = H / 2 - 9;
    var BB = mergedBlips;
    if (CH) BB = BB.concat([[0, CH[0], CH[1], 0xFF2020FF, 4]]);
    for (var i = 0; i < BB.length; i++) {
      var b = BB[i], dx = (b[1] - P.x) * k, dy = -(b[2] - P.y) * k;
      var sx = dx * c - dy * s, sy = dx * s + dy * c, far = Math.abs(sx) > RX || Math.abs(sy) > RY;
      var sp = b[0], clamp = (sp === 41 || sp === 0 && (b[4] === 4 || b[4] === 5));
      if (far && !clamp) continue;
      if (sp === 0 && (b[3] >>> 0) > 8 && ((b[3] >>> 0) & 255) === 0) continue;   // скрытая метка (alpha 0)
      if (far) { var m = Math.min(RX / Math.max(Math.abs(sx), 0.01), RY / Math.max(Math.abs(sy), 0.01)); sx *= m; sy *= m; }
      var px = W / 2 + sx, py = H / 2 + sy;
      if (sp > 1) { var ic = icon(sp); if (ic.complete && ic.naturalWidth) cx.drawImage(ic, px - 10, py - 10, 20, 20); }
      else { cx.beginPath(); cx.arc(px, py, sp === 0 && b[4] === 2 ? 4 : 5.5, 0, 7); cx.fillStyle = col(b[3]); cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = '#111'; cx.stroke(); }
    }
    for (var pi = 0; pi < PL.length; pi++) {
      var q = PL[pi], qx = (q[0] - P.x) * k, qy = -(q[1] - P.y) * k, qsx = qx * c - qy * s, qsy = qx * s + qy * c;
      if (Math.abs(qsx) > RX || Math.abs(qsy) > RY) continue;
      cx.beginPath(); cx.arc(W / 2 + qsx, H / 2 + qsy, 4, 0, 7); cx.fillStyle = q[2]; cx.fill(); cx.lineWidth = 1.2; cx.strokeStyle = '#000'; cx.stroke();
    }
    meEl.style.transform = 'rotate(' + (P.cam - P.hd) + 'deg)';
    var nm = Math.min(RX / Math.max(Math.abs(s), 0.001), RY / Math.max(Math.abs(c), 0.001));
    nEl.style.left = (W / 2 + s * nm) + 'px'; nEl.style.top = (H / 2 - c * nm) + 'px';
    box.classList.toggle('inint', P.int > 0);
  }
  // плавность: позиция приходит ~10 раз в секунду, рисуем каждый кадр с интерполяцией
  var T = { x: 0, y: 0, cam: 0, hd: 0 }, lastF = 0, dirty = false, lastDraw=0;
  function ang(a, b, t) { var d = ((b - a + 540) % 360) - 180; return a + d * t; }
  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.1, (ts - lastF) / 1000 || 0.016); lastF = ts;
    if (!box.classList.contains('on') || ts-lastDraw<16) return; dt=Math.min(.1,(ts-lastDraw)/1000||.016); lastDraw=ts;
    var t = Math.min(1, dt * 11), far = Math.abs(T.x - P.x) + Math.abs(T.y - P.y) > 150;
    if (far) { P.x = T.x; P.y = T.y; P.cam = T.cam; P.hd = T.hd; }
    var ch = Math.abs(T.x - P.x) > 0.02 || Math.abs(T.y - P.y) > 0.02 || Math.abs(((T.cam - P.cam + 540) % 360) - 180) > 0.05 || Math.abs(((T.hd - P.hd + 540) % 360) - 180) > 0.05;
    if (!ch && !dirty) return;
    P.x += (T.x-P.x)*t; P.y += (T.y-P.y)*t; P.cam=ang(P.cam,T.cam,t); P.hd=ang(P.hd,T.hd,t);
    dirty = false; draw();
  }
  requestAnimationFrame(frame);
  window.__drMiniDirty = function () { dirty = true; };
  cef.on('dray:pos', function (v) {
    var a = String(v).split(','); T.x = +a[0]; T.y = +a[1]; T.cam = +a[3]; T.hd = +a[4]; P.int = +a[5] || 0; P.z = +a[2] || 0;
    document.body.classList.toggle('dray-in-interior',P.int>0||P.z>1100);
    var first = Date.now() - P.at > 4000; P.at = Date.now();
    if (window.__drOnPos) { try { window.__drOnPos(T.x, T.y, P.int); } catch (e) {} }
    if (first) { P.x = T.x; P.y = T.y; P.cam = T.cam; P.hd = T.hd; place(); }
    dirty = true;
  });
  cef.on('dray:blips', function (j) { try { B = JSON.parse(j) || []; } catch (e) { B = []; } mergeBlips(); dirty = true; });
  // DRAY: метки с сервера (организации, бизнесы, дома) — мини-карта показывает их и без данных от клиента
  cef.on('map:icons', function (v) { v = String(v || ''); if (v.indexOf('R|') === 0) { SB = []; v = v.slice(2); } v.split(';').forEach(function (e) { var a = e.split(','); if (a.length >= 3 && +a[0] > 1) SB.push([+a[0], +a[1], +a[2], 0, 5]); }); mergeBlips(); dirty = true; });
  // DRAY: цель преследования (/chase) — красная точка, прижимается к краю
  // DRAY: игроки рядом (сервер шлёт 4 раза в секунду)
  var PL = [];
  cef.on('dray:players', function (v) { PL = []; String(v || '').split(';').forEach(function (e) { var a = e.split(','); if (a.length >= 3) PL.push([+a[0], +a[1], '#' + ('000000' + ((+a[2]) >>> 0).toString(16)).slice(-6)]); }); dirty = true; });
  cef.on('dray:chase', function (v) { var a = String(v || '').split(','); CH = a.length >= 2 && a[0] !== '' ? [+a[0], +a[1]] : null; dirty = true; });
  cef.on('client:setting', function (k, v) {
    if (k === 'cefRadar') { enabled = on(v) || v === '1'; try { localStorage.setItem('dray:cefRadar', String(v)); } catch (e) {} place(); }
  });
  // голос
  var VN = { 1: 'Рядом', 2: 'Фракционный', 3: 'Семейный', 4: 'Админский', 5: 'Мегафон' };
  var vcT = 0;
  // DRAY: звук рации (фракционный канал)
  var RS = {}, myRadio = 0;
  function cfgVol(k, d) { try { var v = localStorage.getItem('dray:' + k); return v === null ? d : Math.max(0, Math.min(1, (+v || 0) / 100)); } catch (e) { return d; } }
  function rsnd(n, vol) { try { var au = RS[n]; if (n.indexOf('|') >= 0) return; if (!au) au = RS[n] = new Audio('/cef/Hud/sfx/' + n + '.wav'); var kind = n.indexOf('radio_') === 0 ? 'radioVolume' : 'fractionVolume'; au.volume = Math.min(1, (vol == null ? 0.55 : vol) * cfgVol(kind, 1)); au.currentTime = 0; var pr = au.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
  window.__drRadioSnd = rsnd;
  cef.on('dray:sfx', function (n, v) { rsnd(String(n), v ? (+v / 100) : 0.55); });
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  cef.on('voice:talk', function (v) {
    var a = String(v).split('|'), ch = +a[0] || 0; clearTimeout(vcT); vc.classList.remove('err');
    if (ch === 2 && !myRadio) { myRadio = 1; rsnd('radio_on'); } else if (ch <= 0 && myRadio) { myRadio = 0; rsnd('radio_off'); }
    if (ch > 0) { vc.lastChild.innerHTML = '<i>Вы говорите:</i> ' + esc(VN[ch] || 'Голос') + (a[1] ? ' <u>' + esc(a[1]) + '</u>' : ''); vc.classList.add('on'); }
    else if (ch < 0) {
      var c = -ch; vc.classList.add('on', 'err');
      vc.lastChild.innerHTML = c === 99 ? 'У вас мут — голосовой чат недоступен' : ('Канал «' + esc(VN[c] || '') + '» вам недоступен');
      vcT = setTimeout(function () { vc.classList.remove('on', 'err'); }, 2500);
    } else vc.classList.remove('on');
  });
  var SP = {}, MIC = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  function spkDraw() {
    var h = ''; for (var k in SP) h += '<div>' + MIC + esc(SP[k].n) + (SP[k].c > 1 ? ' <span>' + esc(VN[SP[k].c]) + '</span>' : '') + '</div>';
    spk.innerHTML = h;
  }
  cef.on('voice:spk', function (v) {
    var a = String(v).split('|');
    try { if (a[0] === '1' && +a[3] === 5) cef.emit('dray:mega', a[1] + '|1'); else if (a[0] !== '1' || +a[3] !== 5) cef.emit('dray:mega', a[1] + '|0'); } catch (e) {}
    if (a[0] === '1') { if (+a[3] === 2 && !(SP[a[1]] && SP[a[1]].c === 2)) rsnd('radio_on', 0.45); SP[a[1]] = { n: (a[2] || '').replace(/_/g, ' '), c: +a[3] || 1, t: Date.now() }; }
    else { if (SP[a[1]] && SP[a[1]].c === 2) rsnd('radio_off', 0.45); delete SP[a[1]]; }
    spkDraw();
  });
  setInterval(function () { var n = Date.now(), ch = false; for (var k in SP) if (n - SP[k].t > 60000) { delete SP[k]; ch = true; } if (ch) spkDraw(); }, 5000);
  // сервер -> настройка клиента (например /headmove)
  cef.on('dray:setting', function (k, v) { try { cef.emit('cef:esc:changeSetting', String(k), String(v)); } catch (e) {} });
})();

/* DRAY: окна карты / репортов / голоса внутри HUD (без отдельных браузеров CEF) */
(function () {
  if (typeof cef === 'undefined') return;
  var OV = null, H = {}, REG = {}, FR = {};
  window.__ui2on = function (n, f) {
    (H[n] = H[n] || []).push(f);
    if (!REG[n]) {
      REG[n] = 1;
      cef.on(n, function () { var a = arguments, l = H[n] || []; for (var i = 0; i < l.length; i++) { try { l[i].apply(null, a); } catch (e) {} } });
    }
  };
  var st = document.createElement('style');
  st.textContent = '.drOv{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:900;background:transparent;display:none}.drOv.on{display:block}';
  document.head.appendChild(st);
  var UU = { 40: '/cef/Hud/amazing/map/index.html?v=8', 41: '/cef/Hud/amazing/reports/index.html?v=5', 42: '/cef/Hud/amazing/voice/index.html?v=6' };
  function make(br, url) {
    if (FR[br]) return FR[br];
    var f = document.createElement('iframe'); f.className = 'drOv'; f.id = 'drOv' + br; f.setAttribute('allowtransparency', 'true'); f.src = url;
    f.tabIndex=0;f.addEventListener('load',function(){if(OV&&OV.br===br){try{f.contentWindow.focus();if(f.contentWindow.__workFocus)f.contentWindow.__workFocus();cef.set_focus(true);}catch(e){}}});
    document.body.appendChild(f); FR[br] = f; return f;
  }
  function hide() { for (var k in FR) FR[k].classList.remove('on'); OV = null; }
  function preload() { for (var k in UU) make(+k, UU[k]); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(preload, 100); }); else setTimeout(preload, 100);
  cef.on('ui2:open', function (br, url) {
    hide(); br = +br; url = String(url || ''); if (!/^https?:\/\/[^\/]+\/cef\/Hud\//.test(url) && UU[br]) url = UU[br];
    var f = make(br, url || UU[br]); f.classList.add('on'); OV = { br: br, el: f };
    try { f.contentWindow.__openAt = Date.now(); } catch (e) {}
    try { if (br === 40) cef.emit('map:ready', '1'); else if (br === 41) cef.emit('rep:ready', '1'); else if (br === 42) cef.emit('voice:ready', '1'); } catch (e) {}
    try { f.contentWindow.focus(); cef.set_focus(true); } catch (e) {}
  });
  cef.on('ui2:hide', function (br) {
    if (!OV || (+br && OV.br !== +br)) return;
    hide();
    try { if (!document.getElementById('dialog_container')) cef.set_focus(false); } catch (e) {}
  });
})();

/* DRAY: ники над игроками (позиции/HP — DrayUI.asi, уровень/плашка/голос — сервер) */
(function () {
  if (typeof cef === 'undefined') return;
  var st = document.createElement('style');
  st.textContent =
    '#drTags{position:fixed;inset:0;pointer-events:none;z-index:4;overflow:hidden}' +
    '.drT{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;transform-origin:50% 100%;font-family:"Proxima Nova Rg",Arial,sans-serif;will-change:transform}' +
    '.drT .mc{width:26px;height:26px;border-radius:50%;background:#2fbf63;box-shadow:0 0 10px rgba(61,220,132,.8);display:none;align-items:center;justify-content:center;margin-bottom:3px}' +
    '.drT.tk .mc{display:flex}' +
    '.drT .mc i{display:flex;gap:2px;align-items:center;height:12px}.drT .mc i b{width:2px;background:#0d3b1f;border-radius:1px;animation:drw .6s ease-in-out infinite}' +
    '.drT .mc i b:nth-child(1){height:6px}.drT .mc i b:nth-child(2){height:12px;animation-delay:.15s}.drT .mc i b:nth-child(3){height:8px;animation-delay:.3s}' +
    '@keyframes drw{50%{transform:scaleY(.4)}}' +
    '.drT .nm{color:#fff;font-weight:700;font-size:15px;text-shadow:0 1px 2px #000,0 0 3px #000;white-space:nowrap}' +
    '.drT .nm s{text-decoration:none;color:#c9ccd3;font-weight:600;font-size:12px;margin-left:4px}' +
    '.drT .rw{display:flex;align-items:center;gap:4px;margin-top:3px}' +
    '.drT .bd{height:15px;padding:0 6px;border-radius:4px;font-size:9px;font-weight:900;text-transform:uppercase;color:#0b1a10;display:flex;align-items:center;letter-spacing:.03em}' +
    '.drT .br{position:relative;width:96px;height:9px;border-radius:5px;background:rgba(20,22,28,.85);overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.6)}' +
    '.drT .br .hp{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ff5b5b,#c92a2a)}' +
    '.drT .br .ar{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#5aa9ff,#2c6fd6)}' +
    '.drT .lv{height:15px;min-width:22px;padding:0 5px;border-radius:4px;background:#f5c400;color:#1a1400;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center}' +
    '.drT .afk{height:15px;padding:0 5px;border-radius:4px;background:#5a5f6b;color:#fff;font-size:9px;font-weight:900;display:none;align-items:center}' +
    '.drT.af .afk{display:flex}';
  document.head.appendChild(st);
  var root = document.createElement('div'); root.id = 'drTags'; document.body.appendChild(root);
  // DRAY: CEF-ники отставали от игроков — включаем штатные ники SA-MP (рисуются игрой, без задержки)
  var NATIVE_TAGS = true;
  if (NATIVE_TAGS) { root.style.display = 'none'; var nt = function () { try { cef.emit('cef:esc:changeSetting', 'cefNicks', '0'); } catch (e) {} }; nt(); setTimeout(nt, 3000); setTimeout(nt, 15000); }
  var M = {}, E = {}, NM = {};
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hex(c) { c = (+c >>> 0); var r = (c >>> 24) & 255, g = (c >>> 16) & 255, b = (c >>> 8) & 255; if (r + g + b < 60) return '#ffffff'; return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function el(id) {
    var e = E[id]; if (e) return e;
    var d = document.createElement('div'); d.className = 'drT';
    d.innerHTML = '<div class="mc"><i><b></b><b></b><b></b></i></div><div class="nm"></div><div class="rw"><span class="bd"></span><span class="afk">AFK</span><div class="br"><i class="hp"></i><i class="ar"></i></div><span class="lv"></span></div>';
    root.appendChild(d);
    e = E[id] = { d: d, nm: d.children[1], bd: d.querySelector('.bd'), hp: d.querySelector('.hp'), ar: d.querySelector('.ar'), lv: d.querySelector('.lv'), k: '' };
    return e;
  }
  function meta(e, id) {
    var m = M[id] || {}, k = (m.l || '') + '|' + (m.b || '') + '|' + (m.c || '') + '|' + (m.t ? 1 : 0);
    if (k === e.mk) return; e.mk = k;
    e.lv.textContent = m.l || ''; e.lv.style.display = m.l ? 'flex' : 'none';
    e.bd.textContent = m.b || ''; e.bd.style.display = m.b ? 'flex' : 'none'; e.bd.style.background = '#' + (m.c || '3ddc84');
    e.d.classList.toggle('tk', !!m.t);
  }
  cef.on('tag:set', function (v) {
    try { cef.emit('dray:nkmeta', String(v)); } catch (x) {}
    var a = String(v).split('|'); M[a[0]] = { l: a[1] || '', b: a[2] || '', c: a[3] || '', t: +a[4] || 0 }; if (a[5]) { NM[a[5]] = a[0]; volApply(a[0], a[5]); }
    if (E[a[0]]) meta(E[a[0]], a[0]);
  });
  var VA = {};   // громкость игроков (F2): применяем сохранённую при появлении игрока рядом
  function volApply(id, name) {
    var p = 100; try { var v = localStorage.getItem('dray:vol:' + name); if (v !== null) p = Math.max(0, Math.min(200, +v || 0)); } catch (e) {}
    if ((VA[id] !== undefined || p !== 100) && VA[id] !== p) { VA[id] = p; try { cef.emit('dray:vcvol', id + '|' + p); } catch (e) {} }
  }
  window.__drVolApply = volApply;
  cef.on('tag:del', function (id) { try { cef.emit('dray:nkdel', String(id)); } catch (x) {} delete M[String(id)]; if (VA[id] !== undefined && VA[id] !== 100) { VA[id] = 100; try { cef.emit('dray:vcvol', id + '|100'); } catch (e) {} } });
  // [[id, x, y, dist, hp, ar, afk, color, "name"], ...]  x/y — доля экрана
  cef.on('nk:hp', function (v) { try { cef.emit('dray:nkhp', String(v)); } catch (x) {} });
  cef.on('dray:tags', function (j) {
    if (NATIVE_TAGS) return;
    var L; try { L = JSON.parse(j) || []; } catch (e) { return; }
    var W = window.innerWidth, Hh = window.innerHeight, seen = {};
    for (var i = 0; i < L.length; i++) {
      var t = L[i]; if (!(t[0] >= 0)) { var bn = String(t[8]).replace(/\s*\(\d+\)\s*$/, ''); if (NM[bn] !== undefined) t[0] = +NM[bn]; } var id = String(t[0] >= 0 ? t[0] : 'n' + t[8]); seen[id] = 1;
      var e = el(id), nk = t[8] + '|' + t[7];
      if (e.k !== nk) { e.k = nk; var nm = String(t[8]).replace(/\s*\(\d+\)\s*$/, '').replace(/_/g, ' '); e.nm.innerHTML = esc(nm) + (t[0] >= 0 ? '<s>' + t[0] + '</s>' : ''); e.nm.style.color = hex(t[7]); }
      var hp = Math.max(0, Math.min(100, +t[4] || 0)), ar = Math.max(0, Math.min(100, +t[5] || 0));
      e.hp.style.width = hp + '%'; e.ar.style.width = ar + '%'; e.ar.style.display = ar > 0 ? 'block' : 'none';
      e.d.classList.toggle('af', !!t[6]);
      meta(e, String(t[0]));
      var s = Math.max(0.55, Math.min(1.1, 1.18 - (+t[3] || 0) / 32));
      e.d.style.transform = 'translate(' + Math.round(t[1] * W) + 'px,' + Math.round(t[2] * Hh) + 'px) translate(-50%,-100%) scale(' + s.toFixed(2) + ')';
      e.d.style.display = '';
    }
    for (var k in E) if (!seen[k]) { E[k].d.remove(); delete E[k]; }
  });
})();

// DRAY: GPS-маршрут и бег CJ -> DrayUI
(function () { try {

  cef.on("dray:cjrun", function (v) { try { cef.emit("dray:cjrunset", String(v)); } catch (e) {} });
} catch (e) {} })();

/* DRAY: GPS-маршрут по дорогам (A* по маске road.png), рисуется на мини-карте и на карте M */
(function () {
  if (typeof cef === 'undefined') return;
  var N = 1024, KM = N / 6000, mask = null, wk = null, tgt = null, me = null, busy = false, lastReq = 0, subs = [];
  window.__drRoute = null; window.__drGpsT = null;
  window.__drRouteSub = function (f) { subs.push(f); };
  function notify() { if (window.__drMiniDirty) window.__drMiniDirty(); subs = subs.filter(function (f) { try { f(window.__drRoute, window.__drGpsT); return true; } catch (e) { return false; } }); }
  var WSRC = "var M=null,N=1024;onmessage=function(e){var d=e.data;if(d.mask){M=d.mask;return;}if(!M)return;postMessage({id:d.id,p:astar(d.s,d.g)});};" +
    "function near(p){var x=p[0],y=p[1];if(M[y*N+x])return p;for(var r=1;r<40;r++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){if(Math.abs(dx)!==r&&Math.abs(dy)!==r)continue;var X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<N&&Y<N&&M[Y*N+X])return[X,Y];}return p;}" +
    "function astar(s,g){s=near(s);g=near(g);var T=N*N,G=new Float32Array(T),C=new Int32Array(T),cl=new Uint8Array(T);for(var i=0;i<T;i++)G[i]=1e30;" +
    "var hk=new Float32Array(1<<21),hv=new Int32Array(1<<21),hn=0;function push(k,v){var i=hn++;while(i>0){var p=(i-1)>>1;if(hk[p]<=k)break;hk[i]=hk[p];hv[i]=hv[p];i=p;}hk[i]=k;hv[i]=v;}" +
    "function pop(){var r=hv[0],k=hk[--hn],v=hv[hn],i=0;for(;;){var l=2*i+1;if(l>=hn)break;var rr=l+1;if(rr<hn&&hk[rr]<hk[l])l=rr;if(hk[l]>=k)break;hk[i]=hk[l];hv[i]=hv[l];i=l;}hk[i]=k;hv[i]=v;return r;}" +
    "var si=s[1]*N+s[0],gi=g[1]*N+g[0],gx=g[0],gy=g[1];G[si]=0;C[si]=-1;push(0,si);var DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1],DC=[1,1,1,1,1.414,1.414,1.414,1.414],it=0;" +
    "while(hn>0&&hn<(1<<21)-8){var c=pop();if(cl[c])continue;cl[c]=1;if(c===gi)break;if(++it>1500000)return null;var cx=c%N,cy=(c/N)|0;" +
    "for(var k=0;k<8;k++){var nx=cx+DX[k],ny=cy+DY[k];if(nx<0||ny<0||nx>=N||ny>=N)continue;var ni=ny*N+nx;if(cl[ni])continue;var w=DC[k]*(M[ni]?1:14),ng=G[c]+w;if(ng<G[ni]){G[ni]=ng;C[ni]=c;var ax=Math.abs(nx-gx),ay=Math.abs(ny-gy);push(ng+(ax+ay-0.586*Math.min(ax,ay)),ni);}}}" +
    "if(!cl[gi])return null;var out=[],c2=gi,n=0;while(c2>=0){if(n++%3===0||C[c2]<0)out.push(c2%N,(c2/N)|0);c2=C[c2];}return out.reverse();}";
  // out reverse даёт [y,x,y,x...] — переставим ниже
  function initMask() {
    var im = new Image();
    im.onload = function () {
      try {
        var c = document.createElement('canvas'); c.width = N; c.height = N; var g = c.getContext('2d'); g.drawImage(im, 0, 0, N, N);
        var d = g.getImageData(0, 0, N, N).data, m = new Uint8Array(N * N);
        for (var i = 0; i < N * N; i++) m[i] = d[i * 4] > 110 ? 1 : 0;
        // закрываем мелкие разрывы (дилатация 1px)
        var m2 = new Uint8Array(m);
        for (var y = 1; y < N - 1; y++) for (var x = 1; x < N - 1; x++) { var j = y * N + x; if (!m[j] && (m[j - 1] + m[j + 1] + m[j - N] + m[j + N]) >= 2) m2[j] = 1; }
        mask = m2;
        wk = new Worker(URL.createObjectURL(new Blob([WSRC], { type: 'application/javascript' })));
        wk.onmessage = onRes; wk.postMessage({ mask: mask });
        if (tgt) req(true);
      } catch (e) { mask = null; }
    };
    im.src = '/cef/Hud/amazing/map/road.png?v=1';
  }
  function w2p(x, y) { return [Math.max(0, Math.min(N - 1, Math.round((x + 3000) * KM))), Math.max(0, Math.min(N - 1, Math.round((3000 - y) * KM)))]; }
  function p2w(px, py) { return [(px + 0.5) / KM - 3000, 3000 - (py + 0.5) / KM]; }
  var rid = 0;
  function req(force) {
    if (!tgt || !me) return;
    if (!wk) { window.__drRoute = [[me[0], me[1]], [tgt[0], tgt[1]]]; notify(); return; }
    var now = Date.now(); if (busy || (!force && now - lastReq < 3000)) return;
    busy = true; lastReq = now; rid++;
    wk.postMessage({ id: rid, s: w2p(me[0], me[1]), g: w2p(tgt[0], tgt[1]) });
  }
  function onRes(e) {
    busy = false; if (!tgt || e.data.id !== rid) return;
    var p = e.data.p, r = [];
    if (p) { for (var i = 0; i + 1 < p.length; i += 2) r.push(p2w(p[i + 1], p[i])); }
    if (r.length < 2) r = [[me[0], me[1]], [tgt[0], tgt[1]]];
    else { r.unshift([me[0], me[1]]); r.push([tgt[0], tgt[1]]); }
    window.__drRoute = r; notify();
  }
  window.__drOnPos = function (x, y, int) {
    me = [x, y];
    if (!tgt || int > 0) return;
    var dx = tgt[0] - x, dy = tgt[1] - y;
    if (dx * dx + dy * dy < 18 * 18) { tgt = null; window.__drRoute = null; window.__drGpsT = null; notify(); return; }
    var R = window.__drRoute;
    if (!R || R.length < 2) { req(false); return; }
    var bi = 0, bd = 1e12, lim = Math.min(R.length, 80);
    for (var i = 0; i < lim; i++) { var ex = R[i][0] - x, ey = R[i][1] - y, d = ex * ex + ey * ey; if (d < bd) { bd = d; bi = i; } }
    if (bd > 45 * 45) { req(false); return; }
    if (bi > 0) R.splice(0, bi);
    R[0] = [x, y]; if (window.__drMiniDirty) window.__drMiniDirty();
  };
  function setT(v) {
    v = String(v || '');
    if (v === 'clear' || v === '') { tgt = null; window.__drRoute = null; window.__drGpsT = null; notify(); return; }
    var a = v.split(/[ ,]+/); if (a.length < 2) return;
    tgt = [+a[0], +a[1]]; window.__drGpsT = tgt; window.__drRoute = null; notify(); req(true);
  }
  cef.on('dray:gps', setT);
  window.__drSetGps = setT;
  initMask();
})();

/* DRAY: ESP для админов (/esp) — позиции считает DrayUI, рисуем здесь */
(function () {
  if (typeof cef === 'undefined') return;
  cef.on('dray:esp', function (v) { try { cef.emit('dray:espset', String(v)); } catch (e) {} if (String(v) === 'off') draw('[]'); });
  var box = document.createElement('div'); box.id = 'drEsp';
  box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4';
  document.body.appendChild(box);
  var st = document.createElement('style');
  st.textContent = '#drEsp div{position:absolute;transform:translate(-50%,-100%);text-align:center;font:700 12px Arial;color:#fff;text-shadow:0 0 3px #000,0 0 2px #000;white-space:nowrap}' +
    '#drEsp i{display:block;width:54px;height:4px;margin:2px auto 0;background:rgba(0,0,0,.6);border-radius:2px;overflow:hidden}#drEsp i b{display:block;height:100%;background:#e53935}' +
    '#drEsp span{color:#ffb547;font-weight:600;font-size:11px}';
  document.head.appendChild(st);
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function draw(j) {
    var L; try { L = JSON.parse(j) || []; } catch (e) { L = []; }
    var W = innerWidth, H = innerHeight, h = '';
    for (var i = 0; i < L.length; i++) {
      var e = L[i], hp = Math.max(0, Math.min(100, e[3]));
      h += '<div style="left:' + (e[0] * W).toFixed(0) + 'px;top:' + (e[1] * H).toFixed(0) + 'px">' + esc(String(e[5]).replace(/_/g, ' ')) + ' (' + e[4] + ') <span>' + e[2] + ' м</span><i><b style="width:' + hp + '%"></b></i></div>';
    }
    box.innerHTML = h;
  }
  cef.on('dray:espdraw', draw);
})();

/* DRAY: interface sounds + HUD heartbeat */
(function(){
 if(typeof cef==='undefined')return; var ui=null,last=0;
 function play(){var n=Date.now();if(n-last<70)return;last=n;try{if(!ui)ui=new Audio('/cef/Hud/sfx/ui_click.wav');var v=localStorage.getItem('dray:interfaceVolume');ui.volume=(v===null?0.45:Math.max(0,Math.min(1,(+v||0)/100)));ui.currentTime=0;var p=ui.play();if(p&&p.catch)p.catch(function(){});}catch(e){}}
 document.addEventListener('click',function(e){if(e.target.closest('button,.btn,.nb,.chip,.it,[onclick],input,select'))play();},true);
 setInterval(function(){try{cef.emit('hud:ready','1');}catch(e){}},30000);
})();

// Reliable E interaction fallback through the always-listening HUD browser.
(function(){
  let eDown=false,last=0;
  document.addEventListener("keydown",function(ev){
    if(ev.code!=="KeyE"||ev.repeat||eDown)return;
    const t=ev.target, tag=t&&t.tagName;
    if(tag==="INPUT"||tag==="TEXTAREA"||(t&&t.isContentEditable))return;
    eDown=true; const n=Date.now(); if(n-last>280){last=n;try{cef.emit("dray:ekey","1")}catch(_){}}
  },true);
  document.addEventListener("keyup",function(ev){if(ev.code==="KeyE")eDown=false},true);
  window.addEventListener("blur",function(){eDown=false});
})();

/* DRAY: сирены — бесшовная петля в CEF, громкость присылает сервер (vid|type|vol) */
(function () {
  if (typeof cef === 'undefined') return;
  var S = {}, H = null, K = {};
  function setting(k,v){if(k==='sirenVolume'||k==='audioSystemVolume'||k==='carAudio'){try{localStorage.setItem('dray:'+k,String(v))}catch(e){}}}
  cef.on('client:setting',setting);cef.on('esc:set',setting);
  function smooth(o,target){o.g=Number.isFinite(o.g)?o.g:0;o.g+= (target-o.g)*0.35;if(Math.abs(target-o.g)<0.001)o.g=target;o.a.volume=Math.max(0,Math.min(1,o.g));}
  function gv() { try { var v = localStorage.getItem('dray:sirenVolume'); return v === null ? 1 : Math.max(0, Math.min(1, (+v || 0) / 100)); } catch (e) { return 1; } }
  function stop(id) { var o = S[id]; if (!o) return; try { o.a.pause(); o.a.src = ''; } catch (e) {} delete S[id]; }
  cef.on('dray:srn', function (v) {
    var p = String(v).split('|'), id = p[0], t = +p[1] || 0, vol = Math.max(0, Math.min(100, +p[2] || 0)) / 100;
    if (t === 3 || t === 4) {
      var k = K[id];
      if (t === 4 || vol <= 0) { if (k) { try { k.a.pause(); k.a.src = ''; } catch (e) {} delete K[id]; } return; }
      if (!k) { k = K[id] = { a: new Audio('/cef/Hud/sfx/kryak_full.mp3'), v:0,g:0 }; k.a.volume=0;var el = +p[4] || 0; if (el > 0) { try { k.a.currentTime = el; } catch (e) {} } k.a.onended = function () { delete K[id]; }; var pr3 = k.a.play(); if (pr3 && pr3.catch) pr3.catch(function () {}); }
      k.t = Date.now(); k.v=vol; return;
    }
    if (t === 2) { try { if (!H) H = new Audio('/cef/Hud/sfx/kryak.mp3'); var h = H.cloneNode(); h.volume = Math.min(1, vol * gv() * 0.35); var pr = h.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} return; }
    if (t !== 1 || vol <= 0) { stop(id); return; }
    var o = S[id];
    var kd = ['police', 'medic', 'fire'][+p[3] || 0] || 'police';
    if (o && o.k !== kd) { stop(id); o = null; }
    if (!o) { o = S[id] = { a: new Audio('/cef/Hud/sfx/sr_' + kd + '.wav'), t: 0, k: kd }; o.a.loop = true; o.a.volume = 0; var pr2 = o.a.play(); if (pr2 && pr2.catch) pr2.catch(function () {}); }
    o.t = Date.now(); o.v = vol;
  });
  setInterval(function(){for(var id in S)smooth(S[id],S[id].v*gv());for(var id in K)smooth(K[id],K[id].v*gv()*0.6);},50);
  setInterval(function () { var n = Date.now(); for (var k in S) if (n - S[k].t > 1600) stop(k); for (var q in K) if (n - K[q].t > 1600) { try { K[q].a.pause(); K[q].a.src = ''; } catch (e) {} delete K[q]; } }, 500);
})();

/* DRAY: короткие звуки (двери и т.п.): "имя|громкость 0..100" */
(function () {
  if (typeof cef === 'undefined') return;
  var C = {};
  cef.on('dray:sfx', function (v) {
    var p = String(v).split('|'), n = p[0], vol = Math.max(0, Math.min(100, +p[1] || 0)) / 100;
    if (!/^[a-z0-9_-]{1,32}$/.test(n) || vol <= 0) return;
    try { if (!C[n]) C[n] = new Audio('/cef/Hud/sfx/' + n + '.mp3'); var a = C[n].cloneNode(); a.volume = Math.min(1, vol * 0.8); var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
  });
})();

/* DRAY: карточка предложения (Y — принять, N — отклонить) */
(function () {
  if (typeof cef === 'undefined') return;
  var st = document.createElement('style');
  st.textContent =
    '#drOf{position:fixed;right:28px;top:36%;width:350px;padding:16px 18px 18px;border-radius:18px;box-sizing:border-box;' +
    'background:linear-gradient(135deg,rgba(30,40,74,.97),rgba(19,25,47,.97));box-shadow:0 12px 34px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.07);' +
    'font-family:"Proxima Nova Rg",Arial,sans-serif;color:#fff;z-index:950;transform:translateX(130%);opacity:0;transition:transform .28s ease,opacity .28s ease;pointer-events:none}' +
    '#drOf.on{transform:none;opacity:1}' +
    '#drOf .hd{display:flex;align-items:center;gap:13px}' +
    '#drOf .ic{width:46px;height:46px;border-radius:50%;background:#2f6bff;display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 0 14px rgba(47,107,255,.55)}' +
    '#drOf .ic svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}' +
    '#drOf .nm{font-weight:800;font-size:17px;display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden}' +
    '#drOf .id{background:#f5c400;color:#1a1400;font-size:12px;font-weight:900;border-radius:5px;padding:1px 6px}' +
    '#drOf .tx{font-size:15px;color:#d9ddeb;margin-top:3px;line-height:1.25}' +
    '#drOf .bt{display:flex;gap:12px;margin-top:15px}' +
    '#drOf .b{flex:1;display:flex;align-items:center;justify-content:center;gap:10px;height:44px;border-radius:10px;font-size:15px;font-weight:700;transition:transform .12s,background .12s}' +
    '#drOf .b i{font-style:normal;width:26px;height:26px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900}' +
    '#drOf .y{background:rgba(47,107,255,.16);box-shadow:inset 0 0 0 2px #2f6bff}#drOf .y i{box-shadow:inset 0 0 0 2px #6f9bff;color:#cfe0ff}' +
    '#drOf .n{background:rgba(229,57,83,.16);box-shadow:inset 0 0 0 2px #e53953}#drOf .n i{box-shadow:inset 0 0 0 2px #ff7d8f;color:#ffd5db}' +
    '#drOf .b.pr{transform:scale(.95)}#drOf .y.pr{background:rgba(47,107,255,.5)}#drOf .n.pr{background:rgba(229,57,83,.5)}' +
    '#drOf .tm{position:absolute;left:18px;right:18px;bottom:7px;height:3px;border-radius:2px;background:rgba(255,255,255,.08);overflow:hidden}' +
    '#drOf .tm b{display:block;height:100%;width:100%;background:#6f9bff}';
  document.head.appendChild(st);
  var el = document.createElement('div'); el.id = 'drOf';
  el.innerHTML = '<div class="hd"><div class="ic"><svg viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg></div><div style="min-width:0"><div class="nm"><span></span><b class="id"></b></div><div class="tx"></div></div></div>' +
    '<div class="bt"><div class="b y"><i>Y</i>Принять</div><div class="b n"><i>N</i>Отклонить</div></div><div class="tm"><b></b></div>';
  (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener('DOMContentLoaded', r); })).then(function () { document.body.appendChild(el); });
  var T = null, nm = el.querySelector('.nm span'), id = el.querySelector('.id'), tx = el.querySelector('.tx'), bar = el.querySelector('.tm b');
  function hide() { clearTimeout(T); el.classList.remove('on'); }
  cef.on('offer:show', function (v) {
    var a = String(v).split('|'), sec = +a[2] || 20;
    nm.textContent = a[0] || ''; id.textContent = (+a[1] >= 0 ? a[1] : ''); id.style.display = (+a[1] >= 0 ? '' : 'none');
    tx.textContent = a.slice(3).join('|');
    el.querySelectorAll('.b').forEach(function (b) { b.classList.remove('pr'); });
    bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth;
    bar.style.transition = 'width ' + sec + 's linear'; bar.style.width = '0%';
    el.classList.add('on'); clearTimeout(T); T = setTimeout(hide, sec * 1000);
  });
  cef.on('offer:hide', function (y) {
    var b = el.querySelector(+y ? '.y' : '.n'); if (b) b.classList.add('pr');
    clearTimeout(T); T = setTimeout(hide, 220);
  });
})();
// DRAY: дамаг-информер (кому, чем, сколько) — сервер шлёт dmg:hit "ник|оружие|урон"
(function () {
  if (window.__drDmg) return; window.__drDmg = 1;
  var off = function (v) { return /^(ВЫКЛЮЧЕН[ОА]?|НЕТ|0|false|off)$/i.test(String(v)); };
  var on = true; try { var sv = localStorage.getItem('dray:dmgIndicator'); if (sv !== null && off(sv)) on = false; } catch (e) {}
  var st = document.createElement('style');
  st.textContent = '#drdmg{position:fixed;left:28px;bottom:32vh;display:flex;flex-direction:column-reverse;align-items:flex-start;gap:3px;pointer-events:none;z-index:60}' +
    '#drdmg .r{background:rgba(22,22,24,.82);border-radius:3px;padding:.32vh .7vh;font:700 1.45vh "Proxima Nova Bold","Proxima Nova",Arial,sans-serif;color:#fff;white-space:nowrap;transition:opacity .3s,transform .15s;text-shadow:0 1px 1px rgba(0,0,0,.6)}' +
    '#drdmg .r.p{transform:scale(1.08)}#drdmg .w{color:#f0a030;margin-left:.6vh}#drdmg .a{color:#62e05c;margin-left:.5vh}';
  document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'drdmg'; document.body.appendChild(box);
  var R = {};
  function pos() {   // над мини-картой (CEF-радар или стандартный блок радара HUD)
    var c = [document.getElementById('drMini'), document.querySelector('.radar-container')], r = null;
    for (var i = 0; i < c.length && !r; i++) { if (!c[i]) continue; var b = c[i].getBoundingClientRect(), cs = getComputedStyle(c[i]); if (b.width > 20 && b.height > 20 && cs.display !== 'none' && cs.visibility !== 'hidden' && b.top > 0 && b.bottom <= innerHeight + 2) r = b; }
    if (r) { box.style.left = Math.round(r.left) + 'px'; box.style.bottom = Math.round(innerHeight - r.top + 8) + 'px'; }
    else { box.style.left = '28px'; box.style.bottom = '32vh'; }
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function kill(k) { var r = R[k]; if (!r) return; delete R[k]; r.el.style.opacity = '0'; setTimeout(function () { r.el.remove(); }, 320); }
  cef.on('dmg:hit', function (v) {
    if (!on) return;
    var a = String(v).split('|'); if (a.length < 3) return;
    pos();
    var k = a[0] + '|' + a[1], r = R[k], d = +a[2] || 0;
    if (!r) {
      var el = document.createElement('div'); el.className = 'r';
      box.appendChild(el);
      r = R[k] = { el: el, sum: 0, t: 0 };
      var ks = Object.keys(R); if (ks.length > 4) kill(ks[0]);
    }
    r.sum += d;
    r.el.innerHTML = esc(a[0]) + '<span class="w">' + esc(a[1]) + '</span><span class="a">+' + r.sum + '</span>';
    r.el.classList.add('p'); setTimeout(function () { r.el.classList.remove('p'); }, 120);
    clearTimeout(r.t); r.t = setTimeout(function () { kill(k); }, 2600);
  });
  cef.on('client:setting', function (k, v) {
    if (k !== 'dmgIndicator') return;
    on = !off(v); try { localStorage.setItem('dray:dmgIndicator', String(v)); } catch (e) {}
    if (!on) Object.keys(R).forEach(kill);
  });
})();

/* DRAY: нужды — голод / жажда (рядом с мини-картой) */
(function () {
  if (typeof cef === 'undefined') return;
  var st = document.createElement('style');
  st.textContent = '#drNeeds{position:fixed;left:270px;bottom:70px;display:none;flex-direction:column;gap:6px;pointer-events:none;z-index:6}' +
    '#drNeeds.on{display:flex}#drNeeds .n{display:flex;align-items:center;gap:6px;background:rgba(14,15,19,.72);border-radius:9px;padding:5px 8px;box-shadow:0 4px 14px rgba(0,0,0,.35)}' +
    '#drNeeds .i{width:18px;text-align:center;font:15px "Segoe UI Emoji",Arial}#drNeeds .b{width:64px;height:6px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden}' +
    '#drNeeds .b i{display:block;height:100%;border-radius:4px;transition:width .5s}#drNeeds .v{font:700 11px Arial;color:#fff;min-width:26px;text-align:right}' +
    '#drNeeds .f i{background:linear-gradient(90deg,#ff9a1a,#ffd36b)}#drNeeds .d i{background:linear-gradient(90deg,#2f8cff,#7fd3ff)}#drNeeds .low{animation:drNdP 1s infinite}' +
    '@keyframes drNdP{50%{background:rgba(160,30,30,.75)}}';
  document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'drNeeds';
  box.innerHTML = '<div class="n f"><span class="i">🍔</span><span class="b"><i></i></span><span class="v">100</span></div><div class="n d"><span class="i">💧</span><span class="b"><i></i></span><span class="v">100</span></div>';
  document.body.appendChild(box);
  function pos() {
    var c = [document.getElementById('drMini'), document.querySelector('.radar-container')], r = null;
    for (var i = 0; i < c.length && !r; i++) { if (!c[i]) continue; var b = c[i].getBoundingClientRect(), cs = getComputedStyle(c[i]); if (b.width > 20 && b.height > 20 && cs.display !== 'none' && cs.visibility !== 'hidden') r = b; }
    if (r) { box.style.left = Math.round(r.right + 10) + 'px'; box.style.bottom = Math.round(innerHeight - r.bottom) + 'px'; box.style.visibility = 'visible'; }
    else box.style.visibility = 'hidden';
  }
  function set(el, v) { v = Math.max(0, Math.min(100, +v || 0)); el.querySelector('i').style.width = v + '%'; el.querySelector('.v').textContent = v; el.classList.toggle('low', v <= 15); }
  cef.on('dray:needs', function (v) {
    var a = String(v).split('|'); if (a.length < 2) return;
    set(box.querySelector('.f'), a[0]); set(box.querySelector('.d'), a[1]);
    box.classList.remove('on'); // DRAY: потребности показываются в инвентаре (TAB)
  });
  setInterval(function () { if (box.classList.contains('on')) pos(); }, 1000);
})();

// Inventory notifications live in HUD, never chat.
(function(){if(typeof cef==='undefined')return;cef.on('dray:notify',function(title,text){if(typeof window.showNotify==='function')window.showNotify(title,text,'info',5);});})();

/* DRAY QUEST: трекер текущего квеста (событие qs:track "заголовок","цель","прогресс") */
(function(){if(typeof cef==='undefined')return;var st=document.createElement('style');
st.textContent='#drQs{position:fixed;right:24px;top:46%;width:300px;z-index:950;pointer-events:none;font-family:"Proxima Nova Rg",Arial,sans-serif;display:none;background:linear-gradient(90deg,rgba(15,18,24,0),rgba(15,18,24,.88) 18%);padding:12px 16px 12px 40px;border-radius:0 10px 10px 0;border-right:3px solid #ffcc00;text-align:right;animation:drqs .25s ease-out}'+
'#drQs .h{font-size:11px;font-weight:800;color:#ffcc00;text-transform:uppercase;letter-spacing:.08em}#drQs .t{font-size:16px;font-weight:800;color:#fff;margin-top:2px;text-shadow:0 1px 2px #000}'+
'#drQs .o{font-size:13px;color:#d9dde5;margin-top:4px;line-height:1.35}#drQs .p{display:inline-block;margin-top:6px;font-size:12px;font-weight:800;color:#1a1400;background:#ffcc00;border-radius:5px;padding:2px 8px}#drQs .p:empty{display:none}@keyframes drqs{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}';
document.head.appendChild(st);var d=document.createElement('div');d.id='drQs';d.innerHTML='<div class="h">Квест · /quest</div><div class="t"></div><div class="o"></div><div class="p"></div>';document.body.appendChild(d);
cef.on('qs:track',function(t,o,p){t=String(t||'').trim();if(!t){d.style.display='none';return;}d.children[1].textContent=t;d.children[2].textContent=String(o||'').trim();d.children[3].textContent=String(p||'').trim();d.style.display='block';});})();


/* DRAY FCAM: скрытие всего интерфейса + перехват клавиши F4 для выхода */
(function(){
  if (typeof cef === 'undefined') return;

  cef.on('dray:fcam', function(v){
    var on = Boolean(+v);
    var app = document.getElementById('app');
    if (app) app.style.display = on ? 'none' : '';
    var notif = document.getElementById('myNotifyContainer');
    if (notif) notif.style.display = on ? 'none' : '';
    var qtr = document.getElementById('drQs');
    if (qtr) qtr.style.display = on ? 'none' : '';
    var nds = document.getElementById('drNeeds');
    if (nds) nds.style.display = on ? 'none' : '';
    try { cef.emit('game:hud:setComponentVisible', 'interface', !on); } catch(e){}
    try { cef.emit('game:hud:setComponentVisible', 'radar', !on); } catch(e){}
  });

  document.addEventListener("keydown", function(ev){
    if (ev.key === "F4" || ev.code === "F4" || ev.keyCode === 115) {
      try { cef.emit("dray:fcam:exit", "1"); } catch(e){}
    }
  }, true);
})();

/* DRAY JOBS: панель смены (событие job:hud "работа|сдано|заработано|подсказка|навык" или " ") */
(function(){if(typeof cef==='undefined')return;var st=document.createElement('style');
st.textContent='#drJb{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:950;pointer-events:none;font-family:"Proxima Nova Rg",Arial,sans-serif;display:none;background:rgba(15,18,24,.86);border-radius:12px;padding:10px 18px;border-bottom:3px solid #3ddc84;text-align:center;min-width:300px;box-shadow:0 8px 24px rgba(0,0,0,.35)}'+
'#drJb .h{font-size:11px;font-weight:800;color:#3ddc84;text-transform:uppercase;letter-spacing:.08em}#drJb .r{display:flex;gap:18px;justify-content:center;margin-top:4px;font-size:15px;font-weight:800;color:#fff}#drJb .r b{color:#ffcc00}#drJb .o{font-size:13px;color:#d9dde5;margin-top:4px}';
document.head.appendChild(st);var d=document.createElement('div');d.id='drJb';d.innerHTML='<div class="h"></div><div class="r"><span class="u"></span><b class="m"></b></div><div class="o"></div>';document.body.appendChild(d);
function fm(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
cef.on('job:hud',function(v){var a=String(v||'').trim().split('|');if(a.length<4){d.style.display='none';return;}
d.querySelector('.h').textContent=a[0]+' · навык '+(a[4]||0)+'/5';d.querySelector('.u').textContent='Сдано: '+a[1];d.querySelector('.m').textContent=fm(a[2])+' ₽';d.querySelector('.o').textContent=a[3];d.style.display='block';});})();
;(function(){if(typeof cef==='undefined')return;cef.on('sc:status',function(on){try{cef.emit('sc:clientstate',String(+on?1:0))}catch(e){}})})();

// Bus HUD: distinct route, driving checkpoints and passenger-stop progress.
(function(){if(typeof cef==='undefined')return;var st=document.createElement('style');st.textContent='#drBus{position:fixed;right:24px;bottom:32px;width:320px;box-sizing:border-box;padding:20px;background:rgba(20,23,29,.96);border:1px solid #ffffff24;border-left:3px solid #efbb65;border-radius:10px;font-family:Montserrat,Arial,sans-serif;pointer-events:none;color:#fff;display:none}#drBus small{font-size:11px;color:#efbb65;letter-spacing:.08em}#drBus h3{font-size:17px;margin:10px 0}#drBus p{white-space:pre-line;font-size:13px;color:#c4cbd8;line-height:1.7;margin:0}#drBus .st{margin:12px 0;font-size:13px;color:#efcf98}';document.head.appendChild(st);var d=document.createElement('section');d.id='drBus';d.innerHTML='<small>АВТОБУС · СМЕНА</small><h3></h3><div class="st"></div><p></p>';document.body.appendChild(d);var route='Автобусный маршрут',stop='',done=0,totalStops=4,laps=0;
cef.on('bus:route',function(r,s,n,total,l){route=String(r);stop=String(s);done=+n;totalStops=+total;laps=+l;d.querySelector('.st').textContent=stop+' · Остановки: '+done+' / '+totalStops;});
cef.on('bus:status',function(on,step,total,earned,wait,back){d.style.display=+on?'block':'none';d.querySelector('h3').textContent=+back>0?'Вернитесь в автобус: '+back+' с':+wait>0?'Посадка и высадка: '+wait+' с':route;d.querySelector('p').textContent='Точка '+step+' / '+total+' · Кругов '+laps+'\nЗаработано '+Number(earned).toLocaleString('ru-RU')+' ₽\n'+(+wait>0?'Стойте на месте до конца отсчёта':'Следуйте к отмеченной точке')+'\nЗавершить смену: /bus stop';});})();

// Only an actually missing browser triggers server recovery; live windows stay untouched.
(function(){if(typeof cef==='undefined')return;cef.on('ui:ensure',function(id){id=Number(id);if(id===4||id===10||id===16)cef.emit('ui:clientensure',String(id));});})();

/* u4 physical key fallback, ESP armor and spectate mode heartbeat */
(function(){if(typeof cef==='undefined')return;
 cef.on('work:state',function(v){cef.emit('dray:u4work',String(v))});
 cef.on('work:stop',function(){cef.emit('dray:u4work','0')});
 cef.on('dray:workkey',function(v){cef.emit('work:key',String(v))});
 cef.on('dray:esparmor',function(v){cef.emit('dray:u4armor',String(v))});
 cef.on('dray:specmode',function(v){cef.emit('dray:u4spec',String(v))});
})();
/* Dedicated global music channel, respecting F2 audio-system volume. */
(function(){if(typeof cef==='undefined')return;var a=new Audio(),seq=null;function volume(){try{var v=localStorage.getItem('dray:audioSystemVolume'),on=localStorage.getItem('dray:carAudio');a.volume=/^(0|false|НЕТ|ВЫКЛЮЧЕНО)$/i.test(on||'')?0:Math.max(0,Math.min(1,v===null?1:Number(v)/100));}catch(e){a.volume=1;}}
 cef.on('music:global',function(raw){var v=String(raw).split('|'),n=v.shift(),offset=Number(v.shift())||0,url=v.join('|');if(seq===n)return;seq=n;a.pause();a.removeAttribute('src');if(!/^https?:\/\//i.test(url))return;a.src=url;a.onloadedmetadata=function(){if(offset>0&&isFinite(a.duration)&&offset<a.duration)try{a.currentTime=offset}catch(e){}};volume();var p=a.play();if(p&&p.catch)p.catch(function(){console.warn('Global music could not play')});});
 cef.on('client:setting',volume);cef.on('esc:set',volume);setInterval(volume,500);
})();
