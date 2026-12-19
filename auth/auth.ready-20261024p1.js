/*  CEF-авторизация WMAZING Online
 *  Сервер -> CEF : auth:init(name, mode, attempts), auth:error(code, attempts), auth:wait()
 *  CEF -> сервер : auth:ready, auth:login(pass), auth:register("pass sex promo"), auth:quit
 *  mode: 0 = вход, 1 = регистрация. Коды ошибок совпадают с AUTH_ERR_* в modules/config/cef_config.pwn
 */
(function bootDrayAuth() {
  'use strict';

  // The native CEF bridge can be injected after this script executes.
  // Do not install a fake bridge: it traps the real server handshake.
  if(!window.cef || typeof window.cef.on!=='function' || typeof window.cef.emit!=='function') {
    setTimeout(bootDrayAuth,100);return;
  }
  if(window.__drayAuthBound)return;
  window.__drayAuthBound=true;

  const ERR = {
    1: 'Неверный пароль',
    2: 'Неверная длина пароля',
    3: 'Пароль: только латинские буквы и цифры',
    4: 'Выберите пол персонажа',
    5: 'Промокод слишком длинный',
    6: 'Не так быстро, подождите секунду',
    7: 'Запрос уже обрабатывается…'
  };

  const $ = (id) => document.getElementById(id);
  const root = $('auth'), msg = $('msg');
  let mode = -1, sex = 1, busy = false, handedOff = false, focusTimer = 0, readyTimer = 0, readyAttempts = 0;

  // A surviving CEF surface must not cover the second authentication step.
  function hideForHandoff() {
    handedOff = true;
    clearTimeout(readyTimer);
    clearTimeout(focusTimer);
    root.classList.remove('is-visible');
    root.hidden = true;
    const bg = document.querySelector('.auth-bg');
    if (bg) bg.hidden = true;
    document.documentElement.style.visibility = 'hidden';
    document.documentElement.style.pointerEvents = 'none';
    ['loginPass', 'regPass', 'regPass2'].forEach((id) => { $(id).value = ''; });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    // The server releases this browser; the dialog owns cef.set_focus(true).
    // Do not issue a late global focus(false) that can steal focus from it.
  }

  function setMsg(text, ok) {
    msg.textContent = text || '';
    msg.classList.toggle('is-ok', !!ok);
    msg.classList.remove('shake');
    if (text && !ok) { void msg.offsetWidth; msg.classList.add('shake'); }
  }

  function setBusy(state) {
    busy = state;
    ['btnLogin', 'btnReg'].forEach((id) => {
      const b = $(id);
      b.disabled = state;
      b.classList.toggle('is-loading', state);
    });
  }

  function plural(n) {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return 'попытка';
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'попытки';
    return 'попыток';
  }

  function setAttempts(n) {
    $('attempts').innerHTML = n > 0 ? `Осталось <b>${n}</b> ${plural(n)}` : '';
  }

  function show(name, m, attempts) {
    if (handedOff) return;
    clearTimeout(readyTimer);
    mode = Number(m);
    $('nick').textContent = String(name || '—').replace(/_/g, ' ');
    const login = mode === 0;
    $('title').textContent = login ? 'Авторизация' : 'Регистрация';
    $('subtitle').textContent = login
      ? 'Рады видеть вас снова! Введите пароль от аккаунта.'
      : 'Аккаунт не найден. Придумайте пароль, чтобы начать игру.';
    $('formLogin').hidden = !login;
    $('formReg').hidden = login;
    setAttempts(login ? Number(attempts) : 0);
    setBusy(false);
    setMsg('');
    root.classList.add('is-visible');
    clearTimeout(focusTimer);
    focusTimer = setTimeout(() => { if (!handedOff) (login ? $('loginPass') : $('regPass')).focus(); }, 50);
    cef.set_focus && cef.set_focus(true);
  }

  function fieldError(id) {
    const el = $(id);
    el.classList.add('is-error');
    el.focus();
    setTimeout(() => el.classList.remove('is-error'), 1500);
  }

  // ---------- Вход ----------
  $('formLogin').addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy || mode !== 0) return;
    const pass = $('loginPass').value;
    if (!pass.length) { fieldError('loginPass'); return setMsg('Введите пароль'); }
    if (pass.length > 32) { fieldError('loginPass'); return setMsg(ERR[2]); }
    setMsg('');
    setBusy(true);
    cef.emit('auth:login', pass);
  });

  // ---------- Регистрация ----------
  document.querySelectorAll('.sex__btn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.sex__btn').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    sex = Number(b.dataset.sex);
  }));

  $('formReg').addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy || mode !== 1) return;
    const p1 = $('regPass').value, p2 = $('regPass2').value;
    const promo = $('regPromo').value.trim().replace(/\s+/g, '');
    if (p1.length < 6 || p1.length > 15) { fieldError('regPass'); return setMsg('Пароль должен быть от 6 до 15 символов'); }
    if (!/^[A-Za-z0-9]+$/.test(p1)) { fieldError('regPass'); return setMsg(ERR[3]); }
    if (p1 !== p2) { fieldError('regPass2'); return setMsg('Пароли не совпадают'); }
    if (promo.length > 32) { fieldError('regPromo'); return setMsg(ERR[5]); }
    if (!$('regRules').checked) return setMsg('Подтвердите согласие с правилами');
    setMsg('');
    setBusy(true);
    cef.emit('auth:register', `${p1} ${sex} ${promo || 'None'}`);
  });

  // ---------- Общее ----------
  document.querySelectorAll('[data-eye]').forEach((b) => b.addEventListener('click', () => {
    const input = $(b.dataset.eye);
    const on = input.type === 'password';
    input.type = on ? 'text' : 'password';
    b.classList.toggle('is-on', on);
    input.focus();
  }));

  $('btnQuit').addEventListener('click', () => cef.emit('auth:quit'));

  cef.on('auth:init', show);
  cef.on('auth:wait', () => { if (!handedOff) setBusy(true); });
  cef.on('auth:hide', hideForHandoff);
  cef.on('show_dialog', (id) => {
    // Only the actual server-side 2FA dialogs, not unrelated dialogs.
    if (Number(id) === 31001 || Number(id) === 31002) hideForHandoff();
  });
  cef.on('classic:hud:active', (active) => { if (Number(active) === 1) hideForHandoff(); });
  cef.on('auth:error', (code, attempts) => {
    if (handedOff) return;
    setBusy(false);
    setMsg(ERR[code] || 'Ошибка, попробуйте ещё раз');
    if (mode === 0) {
      setAttempts(Number(attempts));
      if (Number(code) === 1) { $('loginPass').value = ''; fieldError('loginPass'); }
    }
  });

  function signalReady(){
    if(handedOff || mode!==-1)return;
    readyAttempts++;
    try{cef.emit('auth:ready');}catch(e){}
    if(readyAttempts<30 && !handedOff && mode===-1)readyTimer=setTimeout(signalReady,1000);
  }
  signalReady();
})();
