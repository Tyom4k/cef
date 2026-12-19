// DrayUI — общий скрипт для CEF-страниц.
// 1) Перед любым событием закрытия снимает фокус со страницы (cef.set_focus(false)).
//    Старый клиент CEF не сбрасывает фокус при удалении браузера сервером — отсюда «залипший» курсор.
// 2) Клавиша ` (ё): DrayUI.asi шлёт dray:closeall, открытая страница отправляет своё событие закрытия.
// 3) Отключает backdrop-filter (размытие фона) — в программном рендеринге CEF это главный источник лагов.
(function () {
  try {
    var st = document.createElement('style');
    st.textContent = '*,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (x) {}
  if (typeof cef === 'undefined' || !cef || typeof cef.emit !== 'function') return;

  function isClose(name, arg) {
    name = String(name || ''); arg = String(arg == null ? '' : arg);
    if (/close/i.test(name)) return true;                              // *:close, closeFIND, page:close, tab:closed
    if (name === 'cef:esc:action') return /^(resume|exit|reconnect|help|rules)$/i.test(arg);
    if (name === 'wardrobe:select') return true;
    if (name === 'game:CallbackATMAction') return /^100(\s|$)/.test(arg);
    if (name === 'auth:quit') return true;
    return false;
  }
  var emit = cef.emit;
  var quitRequested = false;
  function requestQuit() {
    if (quitRequested) return;
    quitRequested = true;
    try { if (typeof cef.set_focus === 'function') cef.set_focus(false); } catch (x) {}
    // Existing DrayUI.asi subscription closes the game process, not just the connection.
    try { emit.call(cef, 'cef:esc:action', 'exit'); } catch (x) { quitRequested = false; }
  }
  if (typeof cef.on === 'function') cef.on('dray:quit', requestQuit);
  cef.emit = function (name, arg) {
    if (name === 'send:chat:message:result' && /^\/(q|quit)\s*$/i.test(String(arg || '').trim())) {
      requestQuit();
      return;
    }
    if (isClose(name, arg) && typeof cef.set_focus === 'function') { try { cef.set_focus(false); } catch (x) {} }
    return emit.apply(cef, arguments);
  };

  // причина отключения (кик/бан/рестарт) -> DrayUI.asi показывает экран отключения
  if (/^\/cef\/(chat|auth)\/index\.html$/.test(location.pathname) && typeof cef.on === 'function')
    cef.on('dray:kick', function (t, r) { try { emit.call(cef, 'dray:kickreason', String(t || 'kick'), String(r || '')); } catch (x) {} });

  var map = {
    '/cef/Hud/amazing/udo/udostoverenie.html': ['udo:close', '1'],
    '/cef/Hud/amazing/find/index.html': ['closeFIND'],
    '/cef/Hud/amazing/sclad/fsbsclad.html': ['fsb:close'],
    '/cef/Hud/amazing/sclad/ppsgai.html': ['pps:close'],
    '/cef/Hud/amazing/otdel.html': ['otdel:close', '1'],
    '/cef/Hud/amazing/tablet/index.html': ['tablet:close', '1'],
    '/cef/Hud/amazing/RadMenu/radmenu.html': ['radmenu:close']
  };
  var e = map[location.pathname];
  if (e && typeof cef.on === 'function') cef.on('dray:closeall', function () {
    try { if (e.length > 1) cef.emit(e[0], e[1]); else cef.emit(e[0]); } catch (x) {}
  });
})();
