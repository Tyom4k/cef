/* Мост событий мода amazingcopy -> HUD (Hud/index.html) */
(function () {
  if (typeof cef === 'undefined') return;
  function app() { return window.hudApp; }
  function init() {
    var a = app(); if (!a) return setTimeout(init, 100);
    a.name = ''; a.id = 0; a.money = 0; if(a.$set)a.$set(a,'reports',-1);else a.reports=-1; a.wanted = 0; a.health = 100; a.armour = 0; a.weapon = 0; a.ammo = 0;
    a.roulette.visible = false; a.hints = []; a.radar.location = ''; a.radar.street = '';
  }
  init();
  cef.on('classic:hud:update', function (cash, name, id, reports) { var a = app(); if (!a) return; a.money = +cash || 0; a.name = String(name); a.id = +id || 0; var n=Number(reports); if(!Number.isFinite(n))n=-1; if(a.$set)a.$set(a,'reports',n);else a.reports=n; });
  cef.on('classic:hud:active', function (v) { var a = app(); if (a) a.active = !!(+v); });
  cef.on('classic:hud:location', function (zone, street) { var a = app(); if (!a) return; a.radar.location = zone || ''; a.radar.street = street || ''; });
  // Identity ticks are emitted only for authenticated players; recover a lost HUD-enable event.
  cef.on('hud:identity', function (name, id) { var a = app(); if (!a) return; a.name = String(name); a.id = +id || 0; a.active = true; });
  cef.on('hud:stats', function (hp, ar, cash, wanted, weapon, ammo) {
    var a = app(); if (!a) return;
    a.health = +hp || 0; a.armour = +ar || 0; a.money = +cash || 0; a.wanted = +wanted || 0; a.weapon = +weapon || 0; a.ammo = +ammo || 0;
  });
  cef.on('hide_dialog', function () {
    var c = document.getElementById('dialog_container');
    if (c) { c.remove(); try { removeDialogEventListeners(); } catch (e) {} try { currentDialog = null; } catch (e) {} cef.set_focus(false); }
  });
  cef.on('game:showCursor', function (v) { cef.set_focus(!!(+v)); });
  cef.emit('hud:ready', '1');
  setTimeout(function () { cef.emit('hud:ready', '1'); }, 1500);
  setTimeout(function () { cef.emit('hud:ready', '1'); }, 5000);
})();

window.addEventListener('keydown', function (e) {
  if ((e.keyCode === 9 || e.key === 'Tab') && !window.__chatLocked) { e.preventDefault(); try { cef.emit('tab:key', '1'); } catch (x) {} }
});
window.addEventListener('keydown', function (e) {
  if (e.keyCode === 121 || e.key === 'F10') { e.preventDefault(); try { cef.emit('esc:key', '1'); } catch (x) {} }
});

/* DrayUI.asi: ESC из плагина и настройки клиента */
(function () {
  if (typeof cef === 'undefined') return;
  cef.on('dray:esc', function () { try { cef.emit('esc:key', '1'); } catch (x) {} });
  cef.on('dray:siredit', function (v) { try { cef.emit('dray:sireditset', String(v)); } catch (x) {} });
  cef.on('dray:sirl', function (v) { try { cef.emit('dray:sirlset', String(v)); } catch (x) {} });
  cef.on('dray:pogon', function (v) { try { cef.emit('dray:pogonset', String(v)); } catch (x) {} });
  cef.on('dray:ab', function (id, on, self) { try { cef.emit('dray:abset', String(id), String(on), String(self)); } catch (x) {} });
  cef.on('dray:closeall', function () { try { cef.emit('page:close', ''); } catch (x) {} });
  var st = document.createElement('style');
  st.textContent = 'body.dray-nohints .hints-block{display:none!important}';
  document.head.appendChild(st);
  function on(v) { return /^(ВКЛЮЧЕН[ОА]?|ДА|1|true)$/.test(String(v)); }
  function apply(k, v) {
    try { localStorage.setItem('dray:' + k, String(v)); } catch (e) {}
    if (k === 'keyHelp') document.body.classList.toggle('dray-nohints', !on(v));
  }
  cef.on('client:setting', apply);
  try { var kh = localStorage.getItem('dray:keyHelp'); if (kh !== null) apply('keyHelp', kh); } catch (e) {}
})();

/* DRAY: подсказка «Используйте клавишу E» */
(function () {
  if (typeof cef === 'undefined') return;
  var st = document.createElement('style');
  st.textContent = '#drayHint{position:fixed;left:50%;bottom:17%;transform:translate(-50%,12px);display:flex;align-items:center;gap:12px;padding:9px 10px 9px 20px;border-radius:999px;background:rgba(18,19,24,.82);box-shadow:0 8px 30px rgba(0,0,0,.35);color:#fff;font:600 16px "Proxima Nova Rg",Arial,sans-serif;opacity:0;transition:opacity .18s,transform .18s;pointer-events:none;z-index:50}' +
    '#drayHint.on{opacity:1;transform:translate(-50%,0)}#drayHint b{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:#fff;color:#111;font:800 15px Arial,sans-serif}';
  document.head.appendChild(st);
  var el = document.createElement('div'); el.id = 'drayHint'; el.innerHTML = '<span>Используйте клавишу</span><b>E</b>';
  (document.body || document.documentElement).appendChild(el);
  cef.on('dray:hint', function (on, text, key) {
    if (text) el.firstChild.textContent = String(text);
    if (key) el.lastChild.textContent = String(key);
    el.classList.toggle('on', !!(+on));
  });
})();

(function effectBridge(){var bus=window.cef;if(!bus||typeof bus.on!=='function'||typeof bus.emit!=='function'){setTimeout(effectBridge,100);return;}bus.on('dray:tint',function(v){bus.emit('dray:tintset',String(v))});bus.on('dray:neon',function(v){bus.emit('dray:neonset',String(v))});bus.on('dray:lights',function(v){bus.emit('dray:lightset',String(v))});bus.on('dray:smoke',function(v){bus.emit('dray:smokeset',String(v))});bus.on('dray:tint:ready',function(v){bus.emit('tint:ready',String(v||'1'))});bus.emit('tint:ready','1');})();

