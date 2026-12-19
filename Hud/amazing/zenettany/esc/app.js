(function () {
  "use strict";

  /* ------------------------------ вспомогательное ------------------------------ */

  function hexToRgb(hex) {
    var h = String(hex || "#3d7fd6").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return { r: 61, g: 127, b: 214 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function parseNum(val) {
    if (typeof val === "number") return val;
    var n = parseFloat(String(val || "0").replace(",", "."));
    return isNaN(n) ? 0 : n;
  }

  function formatNum(n, dec) {
    return n.toFixed(dec == null ? 4 : dec).replace(".", ",");
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function el(tag, cls, text) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text != null) d.textContent = text;
    return d;
  }

  /* имя клавиши/кнопки мыши для переназначения */
  function keyLabel(e) {
    if (e.type === "mousedown" || e.type === "mouseup") {
      if (e.button === 0) return "LKM";
      if (e.button === 1) return "SKM";
      if (e.button === 2) return "PKM";
      return "MOUSE" + e.button;
    }
    var c = e.code || "";
    if (c === "Escape") return null;
    var map = {
      Space: "SPACE", Tab: "TAB", Enter: "ENTER", NumpadEnter: "ENTER",
      Backspace: "BKSP", Delete: "DEL", Insert: "INS", Home: "HOME", End: "END",
      PageUp: "PGUP", PageDown: "PGDN", CapsLock: "CAPS",
      ControlLeft: "LCTRL", ControlRight: "RCTRL",
      ShiftLeft: "LSHIFT", ShiftRight: "RSHIFT",
      AltLeft: "LALT", AltRight: "RALT",
      MetaLeft: "WIN", MetaRight: "WIN",
      ArrowUp: "UP", ArrowDown: "DOWN", ArrowLeft: "LEFT", ArrowRight: "RIGHT"
    };
    if (map[c]) return map[c];
    if (c.indexOf("Key") === 0) return c.slice(3);
    if (c.indexOf("Digit") === 0) return c.slice(5);
    if (c.indexOf("Numpad") === 0) return "NUM" + c.slice(6);
    if (c.charAt(0) === "F" && c.length <= 3) return c;
    if (e.key && e.key.length === 1) {
      var ch = e.key.toUpperCase();
      if (/[A-Z0-9]/.test(ch)) return ch;
    }
    return (c || e.key || "?").toUpperCase();
  }

  /* ------------------------------ списки значений ------------------------------ */

  var OPT = {
    tab: ["ИНВЕНТАРЬ", "КАРТА", "СТАТИСТИКА", "ДОСТИЖЕНИЯ"],
    toggle: ["ВКЛЮЧЕНО", "ВЫКЛЮЧЕНО"],
    onOff: ["ВКЛЮЧЕН", "ВЫКЛЮЧЕН"],
    onOffA: ["ВКЛЮЧЕНА", "ВЫКЛЮЧЕНА"],
    yesNo: ["ДА", "НЕТ"],
    timecycles: ["СТАНДАРТНЫЙ", "НЕОН", "ОСЕНЬ", "РЕАЛИСТИЧНЫЙ"],
    crosshairs: ["СТАНДАРТНЫЙ", "ТОЧКА", "КРЕСТ", "КРУГ"],
    streamMems: ["512", "1024", "2048", "4096"],
    displayModes: ["ПОЛНОЭКРАННЫЙ", "ОКОННЫЙ", "БЕЗРАМОЧНЫЙ"],
    fpsLimits: ["ВЫКЛЮЧЕН", "30", "60", "120", "144"],
    aaLevels: ["ВЫКЛЮЧЕНО", "1X", "2X", "4X", "8X"],
    details: ["НИЗКОЕ", "СРЕДНЕЕ", "ВЫСОКОЕ", "ОЧЕНЬ ВЫСОКОЕ"],
    hitTypes: ["1", "2", "3", "4"],
    resolutions: [
      "640 X 480", "720 X 480", "720 X 576", "800 X 600",
      "1024 X 768", "1128 X 634", "1280 X 720", "1280 X 768",
      "1280 X 1024", "1366 X 768", "1600 X 900", "1680 X 1050",
      "1760 X 990", "1920 X 1080"
    ]
  };

  var ROWS = {
    gameplay: [
      { key: "pauseColor", type: "color", label: "Цвет интерфейса паузы" },
      { key: "tabMain", type: "select", label: "Главная страница TAB", opt: "tab" },
      { key: "rouletteNotify", type: "select", label: "Уведомление о выдаче рулетки", opt: "toggle" },
      { key: "timecycle", type: "select", label: "Таймцикл", opt: "timecycles" },
      { key: "crosshair", type: "select", label: "Прицел", opt: "crosshairs" },
      { key: "streamMem", type: "select", label: "Стриминговая память", opt: "streamMems" },
      { key: "silentPatch", type: "select", label: "Silent Patch", opt: "onOff" },
      { key: "heavyFist", type: "select", label: "Heavy Fist", opt: "onOff" },
      { key: "dmgIndicator", type: "select", label: "Индикатор получения урона", opt: "onOff" },
      { key: "aimAnim", type: "select", label: "Анимированный индикатор прицеливания", opt: "onOff" },
      { key: "keyHelp", type: "select", label: "Помощь по клавишам", opt: "onOffA" },
      { key: "show3d", type: "select", label: "Отображать 3D тексты", opt: "yesNo" },
      { key: "showNicks", type: "select", label: "Отображать ники игроков", opt: "yesNo" },
      { key: "familyLabel", type: "select", label: "Отображение лейбла семьи", opt: "toggle" }
    ],
    graphics: [
      { key: "resolution", type: "dropdown", label: "Разрешение", opt: "resolutions" },
      { key: "displayMode", type: "select", label: "Режим отображения", opt: "displayModes" },
      { key: "widescreen", type: "select", label: "Широкоэкранный режим", opt: "onOff" },
      { key: "brightness", type: "slider", label: "Яркость", min: 0, max: 100 },
      { key: "fpsLimit", type: "select", label: "Ограничитель FPS", opt: "fpsLimits" },
      { key: "aa", type: "select", label: "Сглаживание", opt: "aaLevels" },
      { key: "detail", type: "select", label: "Качество деталей", opt: "details" },
      { key: "drawDistance", type: "slider", label: "Дальность прорисовки", min: 200, max: 2000, step: 50 },
      { key: "effects", type: "select", label: "Эффекты", opt: "onOff" }
    ],
    sound: [
      { key: "envVolume", type: "slider", label: "Окружение", min: 0, max: 100 },
      { key: "fractionVolume", type: "slider", label: "Громкость фракционного канала", min: 0, max: 100 },
      { key: "radioVolume", type: "slider", label: "Громкость звуков рации", min: 0, max: 100 },
      { key: "interfaceVolume", type: "slider", label: "Громкость интерфейсов", min: 0, max: 100 },
      { key: "shootVolume", type: "slider", label: "Стрельба", min: 0, max: 100 },
      { key: "hitSound", type: "select", label: "Звук попадания по противнику", opt: "onOff" },
      { key: "hitType", type: "select", label: "Тип звука при попадании по противнику", opt: "hitTypes" },
      { key: "muteExcept", type: "select", label: "Отключить все звуки, кроме стрельбы", opt: "toggle" },
      { key: "dmgSound", type: "select", label: "Звук при получении урона", opt: "onOff" },
      { key: "muteOthers", type: "select", label: "Отключить звук чужих выстрелов", opt: "yesNo" },
      { key: "bgMusic", type: "select", label: "Фоновое звуковое сопровождение", opt: "toggle" },
      { key: "carAudio", type: "select", label: "Аудиосистемы транспорта и муз. центры", opt: "onOff" }
    ],
    controls: [
      { key: "sensitivity", type: "slider", label: "Чувствительность", min: 1, max: 100 },
      { key: "aimSens", type: "number", label: "Чувствительность при прицеливании", step: 0.0005, decimals: 4 },
      { key: "sniperSens", type: "number", label: "Чувствительность в снайперском режиме", step: 0.0005, decimals: 4 },
      { key: "invertMouse", type: "select", label: "Инверсия мыши", opt: "yesNo" },
      { key: "flyControl", type: "select", label: "Управление полетом", opt: "toggle" },
      { key: "autoCenter", type: "select", label: "Авто-центрирование камеры в транспорте", opt: "onOff" }
    ]
  };

  var TABS = [
    { id: "gameplay", name: "Геймплей" },
    { id: "graphics", name: "Графика" },
    { id: "sound", name: "Звук" },
    { id: "controls", name: "Управление" }
  ];

  var KEY_GROUPS = [
    { id: "special", title: "Особые клавиши" },
    { id: "voice", title: "Войс-чат" },
    { id: "move", title: "Управление персонажем" }
  ];

  /* ------------------------------ состояние ------------------------------ */

  var DEFAULT_ACCENT = "#3d7fd6";

  var S = {
    visible: false,
    settingsView: false,
    tab: "gameplay",
    dropdownOpen: null,
    accent: DEFAULT_ACCENT,
    afkSeconds: 0,
    afkTimer: null,

    sysInfo: { os: "-", cpu: "-", gpu: "-", ram: "-" },

    idx: {},

    settings: {
      resolution: "1366 X 768",
      brightness: 66,
      drawDistance: 1500,
      envVolume: 13,
      shootVolume: 100,
      sensitivity: 11,
      aimSens: "0,0125",
      sniperSens: "0,0125"
    },

    keybinds: {
      special: {
        "Действие": "F",
        "Круговое меню": "R",
        "Замок транспорта": "SKM"
      },
      voice: {
        "Рядом": "X",
        "Рация (организация)": "Z",
        "Семья": "U",
        "Мегафон": "G",
        "Для администрации": "T",
        "Транспортная компания": "I"
      },
      move: {
        "Вперед": "W",
        "Назад": "S",
        "Влево": "A",
        "Вправо": "D"
      }
    },

    rebind: { active: false, group: null, key: null },
    confirm: { active: false, action: null, title: "" },

    _rbKey: null,
    _rbMouse: null
  };

  /* начальные позиции селекторов */
  (function initIdx() {
    Object.keys(ROWS).forEach(function (t) {
      ROWS[t].forEach(function (r) {
        if (r.type === "select") S.idx[r.key] = 0;
      });
    });
    S.idx.streamMem = 1;
    S.idx.heavyFist = 1;
    S.idx.keyHelp = 1;
    S.idx.muteExcept = 1;
    S.idx.muteOthers = 1;
    S.idx.invertMouse = 1;
    S.idx.autoCenter = 1;
    S.idx.aa = 1;
    S.idx.detail = 2;
  })();

  /* ------------------------------ мост в игру ------------------------------ */

  function emit() {
    if (typeof cef !== "undefined" && cef && typeof cef.emit === "function") {
      cef.emit.apply(cef, arguments);
    }
  }

  function emitAction(action) {
    emit("cef:esc:action", action);
  }

  function changeSetting(key, value) {
    try { localStorage.setItem("dray:" + key, String(value)); } catch (e) {}
    emit("cef:esc:changeSetting", key, value);
  }

  /* ------------------------------ узлы ------------------------------ */

  var DOM = {
    root: document.getElementById("esc"),
    nav: document.getElementById("nav"),
    body: document.getElementById("body"),
    ov: document.getElementById("ov"),
    afk: document.getElementById("afkTime"),
    sys: document.getElementById("sysRows")
  };

  /* ------------------------------ отрисовка контролов ------------------------------ */

  function ctlSelect(row) {
    var list = OPT[row.opt] || [];
    var i = S.idx[row.key] || 0;

    var wrap = el("div", "sel");

    var prev = el("button", "sel-btn", "‹");
    prev.type = "button";
    prev.onclick = function () { stepOpt(row, -1); };

    var box = el("div", "sel-box");
    box.appendChild(el("div", "sel-val", list[i] || ""));

    var dashes = el("div", "sel-dashes");
    list.forEach(function (_, j) {
      dashes.appendChild(el("span", "dash" + (j === i ? " on" : "")));
    });
    box.appendChild(dashes);

    var next = el("button", "sel-btn", "›");
    next.type = "button";
    next.onclick = function () { stepOpt(row, 1); };

    wrap.appendChild(prev);
    wrap.appendChild(box);
    wrap.appendChild(next);

    wrap.onwheel = function (e) {
      e.preventDefault();
      stepOpt(row, e.deltaY < 0 ? -1 : 1);
    };
    return wrap;
  }

  function ctlSlider(row) {
    var min = Number(row.min) || 0;
    var max = Number(row.max) || 100;
    var step = Number(row.step) || 1;
    var v = Number(S.settings[row.key]);
    if (isNaN(v)) v = min;
    var pct = max > min ? clamp(((v - min) / (max - min)) * 100, 0, 100) : 0;

    var wrap = el("div", "sld");
    var track = el("div", "sld-track");
    var fill = el("div", "sld-fill");
    fill.style.width = pct + "%";

    var inp = document.createElement("input");
    inp.type = "range";
    inp.min = min; inp.max = max; inp.step = step; inp.value = v;
    inp.oninput = function () {
      S.settings[row.key] = Number(inp.value);
      fill.style.width = (max > min ? ((Number(inp.value) - min) / (max - min)) * 100 : 0) + "%";
      val.textContent = S.settings[row.key];
      changeSetting(row.key, S.settings[row.key]);
    };

    track.appendChild(fill);
    track.appendChild(inp);

    var val = el("span", "sld-val", String(v));

    wrap.appendChild(track);
    wrap.appendChild(val);

    wrap.onwheel = function (e) {
      e.preventDefault();
      var nv = clamp(Number(S.settings[row.key]) + (e.deltaY < 0 ? step : -step), min, max);
      S.settings[row.key] = nv;
      inp.value = nv;
      fill.style.width = (max > min ? ((nv - min) / (max - min)) * 100 : 0) + "%";
      val.textContent = nv;
      changeSetting(row.key, nv);
    };
    return wrap;
  }

  function ctlDropdown(row) {
    var list = OPT[row.opt] || [];
    var cur = S.settings[row.key];
    var open = S.dropdownOpen === row.key;

    var wrap = el("div", "dd");

    var trig = el("button", "dd-trig");
    trig.type = "button";
    trig.appendChild(el("span", null, cur));
    trig.appendChild(el("span", "dd-arrow", "▾"));
    trig.onclick = function (e) {
      e.stopPropagation();
      S.dropdownOpen = open ? null : row.key;
      render();
    };
    wrap.appendChild(trig);

    if (open) {
      var listEl = el("div", "dd-list");
      list.forEach(function (v) {
        var it = el("div", "dd-item" + (v === cur ? " active" : ""), v);
        it.onclick = function (e) {
          e.stopPropagation();
          S.settings[row.key] = v;
          S.dropdownOpen = null;
          changeSetting(row.key, v);
          render();
        };
        listEl.appendChild(it);
      });
      wrap.appendChild(listEl);
    }
    return wrap;
  }

  function ctlNumber(row) {
    var wrap = el("div", "num");
    var inp = document.createElement("input");
    inp.type = "text";
    inp.className = "txt-in";
    inp.value = S.settings[row.key];

    function apply(v) {
      var dec = row.decimals != null ? row.decimals : 4;
      if (v < 0) v = 0;
      var f = formatNum(v, dec);
      S.settings[row.key] = f;
      inp.value = f;
      changeSetting(row.key, f);
    }

    function nudge(dir) {
      apply(parseNum(S.settings[row.key]) + dir * (Number(row.step) || 0.0005));
    }

    inp.onchange = function () { apply(parseNum(inp.value)); };
    inp.onwheel = function (e) { e.preventDefault(); nudge(e.deltaY < 0 ? 1 : -1); };
    inp.onkeydown = function (e) {
      if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); nudge(1); }
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); nudge(-1); }
    };

    wrap.appendChild(inp);
    return wrap;
  }

  function ctlColor(row) {
    var wrap = el("div", "clr");

    wrap.appendChild(el("div", "clr-bar"));

    var inp = document.createElement("input");
    inp.type = "color";
    inp.className = "clr-in";
    inp.value = S.accent;
    inp.oninput = function () {
      S.accent = inp.value;
      applyAccent();
      changeSetting("pauseColor", S.accent);
    };
    wrap.appendChild(inp);

    var rst = el("button", "clr-rst", "↻");
    rst.type = "button";
    rst.title = "Сброс";
    rst.onclick = function () {
      S.accent = DEFAULT_ACCENT;
      applyAccent();
      changeSetting("pauseColor", S.accent);
      render();
    };
    wrap.appendChild(rst);

    return wrap;
  }

  function stepOpt(row, dir) {
    var list = OPT[row.opt] || [];
    if (!list.length) return;
    var i = ((S.idx[row.key] || 0) + dir + list.length) % list.length;
    S.idx[row.key] = i;
    changeSetting(row.key, list[i]);
    render();
  }

  function buildRow(row) {
    var r = el("div", "row");
    r.appendChild(el("div", "row-label", row.label));

    var ctl = el("div", "row-ctl");
    if (row.type === "select") ctl.appendChild(ctlSelect(row));
    else if (row.type === "slider") ctl.appendChild(ctlSlider(row));
    else if (row.type === "dropdown") ctl.appendChild(ctlDropdown(row));
    else if (row.type === "number") ctl.appendChild(ctlNumber(row));
    else if (row.type === "color") ctl.appendChild(ctlColor(row));

    r.appendChild(ctl);
    return r;
  }

  /* ------------------------------ отрисовка экранов ------------------------------ */

  function renderNav() {
    DOM.nav.innerHTML = "";

    if (!S.settingsView) {
      addNav("Продолжить", false, false, function () { emitAction("resume"); ESCMenu.hide(); });
      addNav("Настройки", false, false, openSettings);
      addNav("Переподключиться", false, true, function () { askConfirm("reconnect"); });
      addNav("Выйти из игры", false, true, function () { askConfirm("exit"); });
    } else {
      TABS.forEach(function (t) {
        addNav(t.name, S.tab === t.id, false, function () {
          S.tab = t.id;
          S.dropdownOpen = null;
          render();
        });
      });
      addNav("Назад", false, false, function () {
        S.settingsView = false;
        S.dropdownOpen = null;
        render();
      });
    }
  }

  function addNav(text, active, danger, fn) {
    var b = el("button", "nav-btn" + (active ? " active" : "") + (danger ? " danger" : ""), text);
    b.type = "button";
    b.onclick = fn;
    DOM.nav.appendChild(b);
  }

  function renderBody() {
    DOM.body.innerHTML = "";

    if (!S.settingsView) {
      var hint = el("div", "hint");
      hint.innerHTML = "Игра приостановлена &middot; нажмите <b>ESC</b> или &laquo;Продолжить&raquo;, чтобы вернуться";
      DOM.body.appendChild(hint);
      return;
    }

    (ROWS[S.tab] || []).forEach(function (row) {
      DOM.body.appendChild(buildRow(row));
    });

    if (S.tab === "controls") {
      KEY_GROUPS.forEach(function (g) {
        DOM.body.appendChild(el("div", "sec", g.title));
        var binds = S.keybinds[g.id] || {};
        Object.keys(binds).forEach(function (k) {
          var r = el("div", "row");
          r.appendChild(el("div", "row-label", k));
          var ctl = el("div", "row-ctl");
          var b = el("button", "key", binds[k]);
          b.type = "button";
          b.onclick = function () { startRebind(g.id, k); };
          ctl.appendChild(b);
          r.appendChild(ctl);
          DOM.body.appendChild(r);
        });
      });
    }
  }

  function renderOverlays() {
    DOM.ov.innerHTML = "";

    if (S.rebind.active) {
      var back = el("div", "ov-back");
      back.onclick = function (e) { if (e.target === back) cancelRebind(); };
      var box = el("div", "rb-box");
      box.appendChild(el("div", "rb-title", "Нажмите клавишу, которую хотите назначить"));
      box.appendChild(el("div", "rb-sub", S.rebind.key));
      box.appendChild(el("div", "rb-hint", "ESC — отмена · ЛКМ / ПКМ / СКМ — мышь"));
      back.appendChild(box);
      DOM.ov.appendChild(back);
    }

    if (S.confirm.active) {
      var cb = el("div", "ov-back");
      cb.appendChild(el("div", "cf-title", S.confirm.title));
      var acts = el("div", "cf-acts");

      var yes = el("button", "cf-btn yes", "Да");
      yes.type = "button";
      yes.onclick = confirmYes;

      var no = el("button", "cf-btn no", "Нет");
      no.type = "button";
      no.onclick = confirmNo;

      acts.appendChild(yes);
      acts.appendChild(no);
      cb.appendChild(acts);
      DOM.ov.appendChild(cb);
    }
  }

  function renderSys() {
    DOM.sys.innerHTML = "";
    ["os", "cpu", "gpu", "ram"].forEach(function (k) {
      DOM.sys.appendChild(el("div", null, S.sysInfo[k] || "-"));
    });
  }

  function render() {
    if (S.visible) DOM.root.classList.remove("is-hidden");
    else DOM.root.classList.add("is-hidden");
    renderNav();
    renderBody();
    renderOverlays();
    renderSys();
    renderAfk();
  }

  function renderAfk() {
    DOM.afk.textContent = pad2(Math.floor(S.afkSeconds / 60)) + ":" + pad2(S.afkSeconds % 60);
  }

  function applyAccent() {
    var c = hexToRgb(S.accent);
    var root = document.documentElement.style;
    root.setProperty("--acc", S.accent);
    root.setProperty("--acc-soft", "rgba(" + c.r + "," + c.g + "," + c.b + ",0.22)");
  }

  /* ------------------------------ действия ------------------------------ */

  function openSettings() {
    S.settingsView = true;
    S.tab = "gameplay";
    S.dropdownOpen = null;
    emitAction("open_settings");
    render();
  }

  function askConfirm(action) {
    S.confirm.action = action;
    S.confirm.title = action === "reconnect" ? "Переподключиться?"
      : action === "exit" ? "Выйти из игры?"
      : "Подтвердите";
    S.confirm.active = true;
    render();
  }

  function confirmYes() {
    var a = S.confirm.action;
    S.confirm.active = false;
    S.confirm.action = null;
    render();
    if (a) emitAction(a);
  }

  function confirmNo() {
    S.confirm.active = false;
    S.confirm.action = null;
    render();
  }

  function startRebind(group, key) {
    S.rebind.active = true;
    S.rebind.group = group;
    S.rebind.key = key;

    S._rbKey = function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") { cancelRebind(); return; }
      var label = keyLabel(e);
      if (!label) return;
      S.keybinds[group][key] = label;
      changeSetting("bind:" + group + ":" + key, label);
      cancelRebind();
    };

    S._rbMouse = function (e) {
      e.preventDefault();
      e.stopPropagation();
      var label = keyLabel(e);
      if (!label) return;
      S.keybinds[group][key] = label;
      changeSetting("bind:" + group + ":" + key, label);
      cancelRebind();
    };

    window.addEventListener("keydown", S._rbKey, true);
    window.addEventListener("mousedown", S._rbMouse, true);
    render();
  }

  function cancelRebind() {
    S.rebind.active = false;
    S.rebind.group = null;
    S.rebind.key = null;
    if (S._rbKey) { window.removeEventListener("keydown", S._rbKey, true); S._rbKey = null; }
    if (S._rbMouse) { window.removeEventListener("mousedown", S._rbMouse, true); S._rbMouse = null; }
    render();
  }

  function startAfk() {
    stopAfk();
    S.afkSeconds = 0;
    S.afkTimer = setInterval(function () {
      S.afkSeconds++;
      renderAfk();
    }, 1000);
  }

  function stopAfk() {
    if (S.afkTimer) { clearInterval(S.afkTimer); S.afkTimer = null; }
  }

  /* подхват железа из браузера, если сервер не прислал esc:sysinfo */
  function autoSysInfo() {
    try {
      var cores = navigator.hardwareConcurrency || 0;
      if (cores) S.sysInfo.cpu = cores + " потоков CPU";
      var canvas = document.createElement("canvas");
      var gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (gl) {
        var ext = gl.getExtension("WEBGL_debug_renderer_info");
        if (ext) {
          var g = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
          if (g) S.sysInfo.gpu = String(g);
        }
      }
      if (navigator.deviceMemory) S.sysInfo.ram = navigator.deviceMemory + " GB";
      if (navigator.platform) S.sysInfo.os = navigator.platform;
    } catch (e) {}
  }

  /* ------------------------------ глобальные события ------------------------------ */

  document.addEventListener("click", function () {
    if (S.dropdownOpen) { S.dropdownOpen = null; render(); }
  });

  document.addEventListener("keydown", function (e) {
    if (!S.visible) return;
    if (S.rebind.active) return;
    if (e.key !== "Escape") return;
    if (S.confirm.active) { confirmNo(); return; }
    if (S.settingsView) { S.settingsView = false; S.dropdownOpen = null; render(); return; }
    emitAction("resume");
    ESCMenu.hide();
  });

  document.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  /* ------------------------------ публичный API ------------------------------ */

  var ESCMenu = {
    show: function () {
      S.visible = true;
      S.settingsView = false;
      S.dropdownOpen = null;
      startAfk();
      render();
    },
    hide: function () {
      cancelRebind();
      S.confirm.active = false;
      S.visible = false;
      S.settingsView = false;
      S.dropdownOpen = null;
      stopAfk();
      render();
    },
    openSettings: function () {
      S.visible = true;
      if (!S.afkTimer) startAfk();
      openSettings();
    },
    closeSettings: function () {
      S.settingsView = false;
      render();
    },
    setAfk: function (sec) {
      S.afkSeconds = Number(sec) || 0;
      renderAfk();
    },
    setColor: function (hex) {
      if (!hex) return;
      S.accent = hex;
      applyAccent();
      render();
    },
    setSysInfo: function (info) {
      if (!info) return;
      ["os", "cpu", "gpu", "ram"].forEach(function (k) {
        if (info[k]) S.sysInfo[k] = info[k];
      });
      renderSys();
    },
    setSetting: function (key, value) {
      if (key === "pauseColor") { ESCMenu.setColor(value); return; }

      if (String(key).indexOf("bind:") === 0) {
        var p = String(key).split(":");
        if (p.length >= 3 && S.keybinds[p[1]]) {
          S.keybinds[p[1]][p.slice(2).join(":")] = value;
          render();
        }
        return;
      }

      var found = null;
      Object.keys(ROWS).forEach(function (t) {
        ROWS[t].forEach(function (r) { if (r.key === key) found = r; });
      });

      if (found && found.type === "select") {
        var opts = OPT[found.opt] || [];
        var i = opts.indexOf(String(value));
        if (i < 0) i = parseInt(value, 10) || 0;
        S.idx[key] = clamp(i, 0, Math.max(0, opts.length - 1));
      } else {
        S.settings[key] = value;
      }
      render();
    },
    getState: function () { return S; }
  };

  window.ESCMenu = ESCMenu;

  /* ------------------------------ подписки на события сервера ------------------------------ */

  if (typeof cef !== "undefined" && cef && typeof cef.on === "function") {
    cef.on("esc:show", function () { ESCMenu.show(); });
    cef.on("esc:hide", function () { ESCMenu.hide(); });
    cef.on("esc:settings", function () { ESCMenu.openSettings(); });
    cef.on("esc:color", function (hex) { ESCMenu.setColor(hex); });
    cef.on("esc:afk", function (sec) { ESCMenu.setAfk(sec); });
    cef.on("esc:sysinfo", function (os, cpu, gpu, ram) {
      ESCMenu.setSysInfo({ os: os, cpu: cpu, gpu: gpu, ram: ram });
    });
    cef.on("esc:set", function (key, value) { ESCMenu.setSetting(key, value); });
  }

  autoSysInfo();
  applyAccent();
  render();
})();
