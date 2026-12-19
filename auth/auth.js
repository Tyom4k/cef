/*  CEF-авторизация WMAZING Online (единый файл, заменяет auth.js + auth.ready-*.js)
 *  Сервер -> CEF : auth:init(name, mode, attempts), auth:error(code, attempts), auth:wait(), auth:hide()
 *  CEF -> сервер : auth:ready, auth:login(pass), auth:register("pass sex promo"), auth:quit
 *  mode: 0 = вход, 1 = регистрация. Коды ошибок = AUTH_ERR_* в моде.
 *  Вне игры страница показывает форму только при ?dev=1 (локальная проверка с заглушкой cef).
 */
(function () {
  'use strict';

  var DEV = /[?&]dev=1/.test(location.search) || location.protocol === 'file:';
  var ERR = {
    1: 'Неверный пароль',
    2: 'Неверная длина пароля',
    3: 'Пароль: только латинские буквы и цифры',
    4: 'Выберите пол персонажа',
    5: 'Промокод слишком длинный',
    6: 'Не так быстро, подождите секунду',
    7: 'Запрос уже обрабатывается…'
  };
  var NO_REPLY_MS = 12000;   // сколько ждём auth:init, прежде чем предложить «Повторить»
  var READY_EVERY_MS = 1000; // период повторной отправки auth:ready
  var READY_MAX = 60;

  function $(id) { return document.getElementById(id); }
  var root = $('auth'), msg = $('msg');
  var mode = -1, sex = 1, busy = false, handedOff = false;
  var focusTimer = 0, readyTimer = 0, noReplyTimer = 0, readyCount = 0, bound = false;

  // ---------- заглушка только для локальной отладки ----------
  function installDevStub() {
    var h = {};
    window.cef = {
      on: function (e, f) { h[e] = f; },
      emit: function (e, a) {
        console.log('[cef.emit]', e, a);
        if (e === 'auth:ready') setTimeout(function () { h['auth:init'] && h['auth:init']('Ivan_Ivanov', /reg=1/.test(location.search) ? 1 : 0, 3); }, 200);
        if (e === 'auth:login') setTimeout(function () { h['auth:error'] && h['auth:error'](1, 2); }, 600);
        if (e === 'auth:register') setTimeout(function () { h['auth:hide'] && h['auth:hide'](); }, 600);
      },
      set_focus: function () {}
    };
  }

  function bridgeReady() {
    return window.cef && typeof window.cef.on === 'function' && typeof window.cef.emit === 'function';
  }

  function send(ev, arg) {
    try { if (arg === undefined) window.cef.emit(ev); else window.cef.emit(ev, arg); return true; }
    catch (e) { console.error('[auth] emit failed', ev, e); return false; }
  }

  // ---------- UI ----------
  function setMsg(text, ok) {
    msg.textContent = text || '';
    msg.classList.toggle('is-ok', !!ok);
    msg.classList.remove('shake');
    if (text && !ok) { void msg.offsetWidth; msg.classList.add('shake'); }
  }

  function setBusy(state) {
    busy = state;
    ['btnLogin', 'btnReg'].forEach(function (id) {
      var b = $(id); b.disabled = state; b.classList.toggle('is-loading', state);
    });
  }

  function plural(n) {
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return 'попытка';
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'попытки';
    return 'попыток';
  }

  function setAttempts(n) {
    $('attempts').innerHTML = n > 0 ? 'Осталось <b>' + n + '</b> ' + plural(n) : '';
  }

  function fieldError(id) {
    var el = $(id);
    el.classList.add('is-error'); el.focus();
    setTimeout(function () { el.classList.remove('is-error'); }, 1500);
  }

  function hideForHandoff() {
    handedOff = true;
    clearTimeout(readyTimer); clearTimeout(focusTimer); clearTimeout(noReplyTimer);
    root.classList.remove('is-visible');
    root.hidden = true;
    var bg = document.querySelector('.auth-bg'); if (bg) bg.hidden = true;
    document.documentElement.style.visibility = 'hidden';
    document.documentElement.style.pointerEvents = 'none';
    ['loginPass', 'regPass', 'regPass2'].forEach(function (id) { $(id).value = ''; });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function show(name, m, attempts) {
    if (handedOff) return;
    clearTimeout(readyTimer); clearTimeout(noReplyTimer);
    mode = Number(m) === 1 ? 1 : 0;
    var login = mode === 0;
    $('nick').textContent = String(name || '—').replace(/_/g, ' ');
    $('title').textContent = login ? 'Авторизация' : 'Регистрация';
    $('subtitle').textContent = login
      ? 'Рады видеть вас снова! Введите пароль от аккаунта.'
      : 'Аккаунт не найден. Придумайте пароль, чтобы начать игру.';
    $('formLogin').hidden = !login;
    $('formReg').hidden = login;
    $('btnRetry').hidden = true;
    setAttempts(login ? Number(attempts) || 0 : 0);
    setBusy(false);
    setMsg('');
    root.classList.add('is-visible');
    clearTimeout(focusTimer);
    focusTimer = setTimeout(function () { if (!handedOff) (login ? $('loginPass') : $('regPass')).focus(); }, 50);
    try { window.cef.set_focus && window.cef.set_focus(true); } catch (e) {}
  }

  // ---------- «ready» с повторами и таймаутом ----------
  function signalReady() {
    if (handedOff || mode !== -1) return;
    readyCount++;
    send('auth:ready');
    if (readyCount < READY_MAX) readyTimer = setTimeout(signalReady, READY_EVERY_MS);
  }

  function startHandshake() {
    readyCount = 0;
    clearTimeout(readyTimer); clearTimeout(noReplyTimer);
    $('btnRetry').hidden = true;
    $('subtitle').textContent = 'Подключение к серверу…';
    root.classList.add('is-visible');          // карточка видна сразу, а не после ответа
    $('formLogin').hidden = true; $('formReg').hidden = true;
    signalReady();
    noReplyTimer = setTimeout(function () {
      if (handedOff || mode !== -1) return;
      $('subtitle').textContent = 'Сервер не отвечает.';
      setMsg('Нет ответа от сервера. Нажмите «Повторить подключение».');
      $('btnRetry').hidden = false;
    }, NO_REPLY_MS);
  }

  // ---------- привязка событий (один раз) ----------
  function bind() {
    if (bound) return; bound = true;

    $('formLogin').addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy || mode !== 0) return;
      var pass = $('loginPass').value;
      if (!pass.length) { fieldError('loginPass'); return setMsg('Введите пароль'); }
      if (pass.length > 32) { fieldError('loginPass'); return setMsg(ERR[2]); }
      setMsg(''); setBusy(true);
      if (!send('auth:login', pass)) { setBusy(false); setMsg('Не удалось отправить запрос'); }
    });

    document.querySelectorAll('.sex__btn').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.sex__btn').forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        sex = Number(b.dataset.sex);
      });
    });

    $('formReg').addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy || mode !== 1) return;
      var p1 = $('regPass').value, p2 = $('regPass2').value;
      var promo = $('regPromo').value.trim().replace(/\s+/g, '');
      if (p1.length < 6 || p1.length > 15) { fieldError('regPass'); return setMsg('Пароль должен быть от 6 до 15 символов'); }
      if (!/^[A-Za-z0-9]+$/.test(p1)) { fieldError('regPass'); return setMsg(ERR[3]); }
      if (p1 !== p2) { fieldError('regPass2'); return setMsg('Пароли не совпадают'); }
      if (promo.length > 32) { fieldError('regPromo'); return setMsg(ERR[5]); }
      if (!$('regRules').checked) return setMsg('Подтвердите согласие с правилами');
      setMsg(''); setBusy(true);
      if (!send('auth:register', p1 + ' ' + sex + ' ' + (promo || 'None'))) { setBusy(false); setMsg('Не удалось отправить запрос'); }
    });

    document.querySelectorAll('[data-eye]').forEach(function (b) {
      b.addEventListener('click', function () {
        var input = $(b.dataset.eye), on = input.type === 'password';
        input.type = on ? 'text' : 'password';
        b.classList.toggle('is-on', on);
        input.focus();
      });
    });

    $('btnQuit').addEventListener('click', function () { send('auth:quit'); });
    $('btnRetry').addEventListener('click', function () { mode = -1; setMsg(''); startHandshake(); });

    var cef = window.cef;
    cef.on('auth:init', show);
    cef.on('auth:wait', function () { if (!handedOff) setBusy(true); });
    cef.on('auth:hide', hideForHandoff);
    cef.on('show_dialog', function (id) { if (Number(id) === 31001 || Number(id) === 31002) hideForHandoff(); });
    cef.on('classic:hud:active', function (a) { if (Number(a) === 1) hideForHandoff(); });
    cef.on('auth:error', function (code, attempts) {
      if (handedOff) return;
      setBusy(false);
      setMsg(ERR[code] || 'Ошибка, попробуйте ещё раз');
      if (mode === 0) {
        setAttempts(Number(attempts) || 0);
        if (Number(code) === 1) { $('loginPass').value = ''; fieldError('loginPass'); }
      }
    });
  }

  // ---------- запуск: ждём нативный мост cef, он может появиться позже скрипта ----------
  function boot() {
    if (!bridgeReady()) {
      if (DEV && !window.__cefStubTried) { window.__cefStubTried = true; installDevStub(); }
      else { setTimeout(boot, 100); return; }
    }
    if (window.__drayAuthBound) return;
    window.__drayAuthBound = true;
    bind();
    startHandshake();
  }
  boot();
})();
