(function () {
  var VOICE_DEF = { 'Рядом': 88, 'Фракционный': 90, 'Семейный': 85, 'Админский': 74 };
  function keyVk(e) {
    var k = e.keyCode;
    if (k === 16) return e.location === 2 ? 0xA1 : 0xA0;
    if (k === 17) return e.location === 2 ? 0xA3 : 0xA2;
    if (k === 18) return e.location === 2 ? 0xA5 : 0xA4;
    return k;
  }
  function voiceKeys() {
    var out = [];
    for (var n in VOICE_DEF) {
      var v = 0; try { v = parseInt(localStorage.getItem('dray:vk:voice:' + n), 10) || 0; } catch (x) {}
      out.push(v || VOICE_DEF[n]);
    }
    return out.join(',');
  }
  function sendVoiceKeys() { try { if (typeof cef !== 'undefined') cef.emit('voice:keys', voiceKeys()); } catch (x) {} }
  window.addEventListener('storage', function (ev) {
    if (!ev.key || ev.key.indexOf('dray:bind:') !== 0 || !window.ESCMenu) return;
    try { window.ESCMenu.setSetting(ev.key.substr(5), ev.newValue); } catch (x) {}
  });
  function keyLabel(e) {
    if (e.type === 'mousedown' || e.type === 'mouseup') {
      if (e.button === 0) return 'ЛКМ';
      if (e.button === 2) return 'ПКМ';
      if (e.button === 1) return 'СКМ';
      return 'MOUSE' + e.button;
    }
    if (e.code === 'Escape') return null;
    if (e.code === 'Space') return 'SPACE';
    if (e.code === 'Tab') return 'TAB';
    if (e.code === 'Enter' || e.code === 'NumpadEnter') return 'ENTER';
    if (e.code === 'Backspace') return 'BKSP';
    if (e.code === 'ControlLeft') return 'LCTRL';
    if (e.code === 'ControlRight') return 'RCTRL';
    if (e.code === 'ShiftLeft') return 'LSHIFT';
    if (e.code === 'ShiftRight') return 'RSHIFT';
    if (e.code === 'AltLeft') return 'LALT';
    if (e.code === 'AltRight') return 'RALT';
    if (e.code === 'ArrowUp') return 'UP';
    if (e.code === 'ArrowDown') return 'DOWN';
    if (e.code === 'ArrowLeft') return 'LEFT';
    if (e.code === 'ArrowRight') return 'RIGHT';
    if (e.code && e.code.indexOf('Key') === 0) return e.code.slice(3);
    if (e.code && e.code.indexOf('Digit') === 0) return e.code.slice(5);
    if (e.code && e.code.indexOf('Numpad') === 0) return 'NUM' + e.code.slice(6);
    if (e.code && e.code.indexOf('F') === 0 && e.code.length <= 3) return e.code;
    if (e.key && e.key.length === 1) {
      var ch = e.key.toUpperCase();
      if (/[A-Z0-9]/.test(ch)) return ch;
    }
    return (e.code || e.key || '?').toUpperCase();
  }

  function parseNum(val) {
    if (typeof val === 'number') return val;
    var n = parseFloat(String(val || '0').replace(',', '.'));
    return isNaN(n) ? 0 : n;
  }

  function formatNum(n, decimals) {
    if (decimals == null) decimals = 4;
    return n.toFixed(decimals).replace('.', ',');
  }

  var app = new Vue({
    el: '#app',
    data: {
      visible: false,
      afkSeconds: 0,
      afkTimer: null,
      isSettingsView: false,
      currentTab: 'gameplay',
      dropdownOpen: false,
      pauseColor: '#e85a2a',
      defaultPauseColor: '#e85a2a',
      sysInfo: {
        os: 'Windows 10 Pro',
        cpu: 'AMD Ryzen 7 5700X 8-Core @ 3.40GHz',
        gpu: 'NVIDIA GeForce RTX 3060',
        ram: '12.1 / 16.0 GB (WMAZING: 0.97)'
      },
      settingsTabs: [
        { id: 'gameplay', name: 'Геймплей' },
        { id: 'graphics', name: 'Графика' },
        { id: 'sound', name: 'Звук' },
        { id: 'controls', name: 'Управление' }
      ],
      idx: {},
      options: {
        tab: ['ИНВЕНТАРЬ', 'КАРТА', 'СТАТИСТИКА', 'ДОСТИЖЕНИЯ'],
        toggle: ['ВКЛЮЧЕНО', 'ВЫКЛЮЧЕНО'],
        onOff: ['ВКЛЮЧЕН', 'ВЫКЛЮЧЕН'],
        onOffA: ['ВКЛЮЧЕНА', 'ВЫКЛЮЧЕНА'],
        yesNo: ['ДА', 'НЕТ'],
        timecycles: ['СТАНДАРТНЫЙ', 'ЛАВАНДА', 'ЛАЙМ', 'ПЕРСИК', 'РОЗА', 'ЖЁЛТЫЙ'],
        crosshairs: ['СТАНДАРТНЫЙ', 'ТОЧКА', 'КРЕСТ', 'КРУГ'],
        streamMems: ['256', '512', '768', '1024'],
        displayModes: ['ПОЛНОЭКРАННЫЙ', 'ОКОННЫЙ', 'БЕЗРАМОЧНЫЙ'],
        fpsLimits: ['ВЫКЛЮЧЕН', '30', '60', '120', '144'],
        aaLevels: ['ВЫКЛЮЧЕНО', '1X', '2X', '4X', '8X'],
        details: ['НИЗКОЕ', 'СРЕДНЕЕ', 'ВЫСОКОЕ', 'ОЧЕНЬ ВЫСОКОЕ'],
        hitTypes: ['1', '2', '3', '4'],
        resolutions: [
          '640 X 480', '720 X 480', '720 X 576', '800 X 600',
          '1024 X 768', '1128 X 634', '1280 X 720', '1280 X 768',
          '1280 X 1024', '1366 X 768', '1600 X 900', '1680 X 1050',
          '1760 X 990', '1920 X 1080', '2560 X 1440', '3840 X 2160'
        ]
      },
      gameplayRows: [
        { key: 'tabMain', type: 'select', label: 'Главная страница TAB', opt: 'tab' },
        { key: 'timecycle', type: 'select', label: 'Таймцикл', opt: 'timecycles' },
        { key: 'streamMem', type: 'select', label: 'Стриминговая память', opt: 'streamMems' },
        { key: 'silentPatch', type: 'select', label: 'Silent Patch', opt: 'onOff' },
        { key: 'keyHelp', type: 'select', label: 'Помощь по клавишам', opt: 'onOffA' },
        { key: 'show3d', type: 'select', label: 'Отображать 3D тексты', opt: 'yesNo' },
        { key: 'showNicks', type: 'select', label: 'Отображать ники игроков', opt: 'yesNo' },
        { key: 'headMove', type: 'select', label: 'Движение головы за камерой (/headmove)', opt: 'onOff' }
      ],
      graphicsRows: [
        { key: 'widescreen', type: 'select', label: 'Широкоэкранный режим', opt: 'onOff' },
        { key: 'cefRadar', type: 'select', label: 'Квадратная мини-карта (CEF)', opt: 'onOff' },
        { key: 'brightness', type: 'slider', label: 'Яркость', min: 0, max: 100 },
        { key: 'fpsLimit', type: 'select', label: 'Ограничитель FPS', opt: 'fpsLimits' },
        { key: 'aa', type: 'select', label: 'Сглаживание (после перезапуска)', opt: 'aaLevels' },
        { key: 'detail', type: 'select', label: 'Качество деталей', opt: 'details' },
        { key: 'drawDistance', type: 'slider', label: 'Дальность прорисовки', min: 200, max: 2000, step: 50 },
        { key: 'effects', type: 'select', label: 'Эффекты', opt: 'onOff' }
      ],
      soundRows: [
        { key: 'envVolume', type: 'slider', label: 'Окружение', min: 0, max: 100 },
        { key: 'musicVolume', type: 'slider', label: 'Радио GTA', min: 0, max: 100 },
        { key: 'audioSystemVolume', type: 'slider', label: 'Аудиосистемы и музыкальные центры', min: 0, max: 100 },
        { key: 'sirenVolume', type: 'slider', label: 'Сирены и крякалки', min: 0, max: 100 },
        { key: 'voiceVolume', type: 'slider', label: 'Весь голосовой чат: рядом, рация, телефон (%)', min: 0, max: 200 },
        { key: 'carAudio', type: 'select', label: 'Аудиосистемы транспорта и муз. центры', opt: 'onOff' }
      ],
      controlsTopRows: [
        { key: 'sensitivity', type: 'slider', label: 'Чувствительность', min: 1, max: 100 },
        { key: 'aimSens', type: 'number', label: 'Чувствительность при прицеливании', step: 0.0005, decimals: 4 },
        { key: 'sniperSens', type: 'number', label: 'Чувствительность в снайперском режиме', step: 0.0005, decimals: 4 },
        { key: 'invertMouse', type: 'select', label: 'Инверсия мыши', opt: 'yesNo' },
        { key: 'flyControl', type: 'select', label: 'Управление полетом', opt: 'toggle' },
      ],
      settings: {
        resolution: '1366 X 768',
        brightness: 66,
        drawDistance: 1500,
        envVolume: 13,
        shootVolume: 100,
        musicVolume: 80,
        audioSystemVolume: 100,
        sirenVolume: 100,
        voiceVolume: 100,
        sensitivity: 11,
        aimSens: '0,0125',
        sniperSens: '0,0125'
      },
      keybinds: {
        special: { 'Действие': 'E / ALT', 'Круговое меню': 'R', 'Карта': 'M', 'Голосовой чат': 'F2', 'Репорт / жалобы': 'F3', 'Взаимодействие с игроком': 'ПКМ + E', 'Замок транспорта': 'СКМ', 'Анимации': 'O', 'Подсказки': 'F1', 'Мигалки': 'ЛКМ (в т/с)', 'Сирена': 'зажать ЛКМ', 'Крякалка': 'зажать ПКМ' },
        voice: {
          'Рядом': 'X', 'Фракционный': 'Z', 'Семейный': 'U', 'Админский': 'J'
        },
        move: { 'Вперед': 'W', 'Назад': 'S', 'Влево': 'A', 'Вправо': 'D' }
      },
      rebind: { active: false, group: null, key: null, label: '' },
      confirm: { active: false, action: null, title: '' },
      toast: '', _toastTimer: null,
      footerTip: '',
      colorBarPct: 12,
      events: {
        doomsday: true,
        doomsdayLabel: '',
        elections: false,
        doubleDonate: true,
        dayMultiplier: 2,
        giftsCount: 0,
        banner: false,
        bannerLabel: ''
      },
      _onRebindKey: null,
      _onRebindMouse: null
    },
    created: function () {
      var self = this;
      [].concat(this.gameplayRows, this.graphicsRows, this.soundRows, this.controlsTopRows).forEach(function (row) {
        if (row.type === 'select') self.$set(self.idx, row.key, 0);
      });
      this.idx.streamMem = 2;
      this.idx.heavyFist = 1;
      this.idx.keyHelp = 1;
      this.idx.muteExcept = 1;
      this.idx.muteOthers = 1;
      this.idx.invertMouse = 1;
      this.idx.autoCenter = 1;
      this.idx.aa = 1;
      this.idx.detail = 2;
      this._onDocClick = function () { self.dropdownOpen = false; };
      document.addEventListener('click', this._onDocClick);
    },
    beforeDestroy: function () {
      if (this._onDocClick) document.removeEventListener('click', this._onDocClick);
    },
    computed: {
      afkFormatted: function () {
        var m = Math.floor(this.afkSeconds / 60).toString().padStart(2, '0');
        var s = (this.afkSeconds % 60).toString().padStart(2, '0');
        return m + ':' + s;
      }
    },
    mounted: function () {
      var self = this;
      document.addEventListener('keydown', function (e) {
        if (!self.visible) return;
        if (self.rebind.active) return;
        if (e.key === 'Escape') {
          if (self.confirm.active) { self.confirmNo(); return; }
          if (self.isSettingsView) self.isSettingsView = false;
          else self.emitAction('resume');
        }
      });
      if (typeof cef !== 'undefined' && typeof cef.on === 'function') {
        cef.on('ui:visible', function (id) { if (+id === 16) self.visible = true; });
        cef.on('esc:show', function () { window.ESCMenu.show(); try { cef.emit('esc:ready', '1'); } catch (e) {} sendVoiceKeys(); });
        cef.on('esc:hide', function () { window.ESCMenu.hide(); });
        cef.on('esc:noexit', function (v) { window.__drNoExit = +v === 1; });
        cef.on('esc:vip', function (v) { var l = app.options.timecycles; var i = l.indexOf('ЧЁРНЫЙ'); if (+v === 1 && i < 0) l.push('ЧЁРНЫЙ'); else if (+v !== 1 && i >= 0) l.splice(i, 1); });
        cef.on('esc:settings', function () { window.ESCMenu.openSettings(); });
        cef.on('esc:color', function (hex) { window.ESCMenu.setColor(hex); });
        cef.on('esc:afk', function (sec) { window.ESCMenu.setAfk(sec); });
        cef.on('esc:sysinfo', function (os, cpu, gpu, ram) {
          window.ESCMenu.setSysInfo({ os: os, cpu: cpu, gpu: gpu, ram: ram });
        });
        cef.on('esc:set', function (key, value) { window.ESCMenu.setSetting(key, value); });
        /* DrayUI */
        cef.on('esc:tip', function (t) {
          self.toast = String(t || '');
          clearTimeout(self._toastTimer);
          self._toastTimer = setTimeout(function () { self.toast = ''; }, 4000);
        });
        setTimeout(function () {
          try {
            for (var i = 0; i < localStorage.length; i++) {
              var k = localStorage.key(i);
              if (k && k.indexOf('dray:') === 0) window.ESCMenu.setSetting(k.substr(5), localStorage.getItem(k));
            }
          } catch (e) {}
          cef.emit('esc:ready', '1');
          sendVoiceKeys(); setTimeout(sendVoiceKeys, 15000);
        }, 0);
        cef.on('esc:events', function (data) {
          try {
            if (typeof data === 'string') data = JSON.parse(data);
            window.ESCMenu.setEvents(data);
          } catch (err) {}
        });
      }
    },
    methods: {
      optText: function (row) {
        var list = this.options[row.opt] || [];
        return list[this.idx[row.key] || 0] || '';
      },
      sliderPct: function (row) {
        var v = Number(this.settings[row.key]);
        var min = Number(row.min) || 0;
        var max = Number(row.max) || 100;
        if (max <= min) return 0;
        return Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));
      },
      prevOpt: function (row) {
        var list = this.options[row.opt] || [];
        if (!list.length) return;
        var i = ((this.idx[row.key] || 0) - 1 + list.length) % list.length;
        this.$set(this.idx, row.key, i);
        this.updateSetting(row.key, list[i]);
      },
      nextOpt: function (row) {
        var list = this.options[row.opt] || [];
        if (!list.length) return;
        var i = ((this.idx[row.key] || 0) + 1) % list.length;
        this.$set(this.idx, row.key, i);
        this.updateSetting(row.key, list[i]);
      },
      restartVoice: function () {
        if(this._voiceRestartAt&&Date.now()-this._voiceRestartAt<5000)return;
        this._voiceRestartAt=Date.now();
        try{if(typeof cef!=='undefined')cef.emit('dray:voice:restart','1');}catch(e){}
      },
      selectResolution: function (res) {
        this.settings.resolution = res;
        this.dropdownOpen = false;
        this.updateSetting('resolution', res);
      },
      hueToHex: function (h) {
        h = ((h % 360) + 360) % 360;
        var s = 1, l = 0.5;
        var c = (1 - Math.abs(2 * l - 1)) * s;
        var x = c * (1 - Math.abs((h / 60) % 2 - 1));
        var m = l - c / 2;
        var r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; }
        else if (h < 120) { r = x; g = c; }
        else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; }
        else if (h < 300) { r = x; b = c; }
        else { r = c; b = x; }
        function hex(v) {
          var n = Math.round((v + m) * 255);
          var s = n.toString(16);
          return s.length < 2 ? '0' + s : s;
        }
        return '#' + hex(r) + hex(g) + hex(b);
      },
      setColorFromBar: function (clientX, el) {
        var rect = el.getBoundingClientRect();
        var t = 0;
        if (rect.width > 0) t = (clientX - rect.left) / rect.width;
        t = Math.max(0, Math.min(1, t));
        this.colorBarPct = t * 100;
        this.pauseColor = this.hueToHex(t * 360);
        this.updateSetting('pauseColor', this.pauseColor);
      },
      colorBarDown: function (e) {
        var self = this;
        var el = e.currentTarget;
        this.setColorFromBar(e.clientX, el);
        var move = function (ev) { self.setColorFromBar(ev.clientX, el); };
        var up = function () {
          window.removeEventListener('mousemove', move);
          window.removeEventListener('mouseup', up);
        };
        window.addEventListener('mousemove', move);
        window.addEventListener('mouseup', up);
      },
      colorBarTouch: function (e) {
        var self = this;
        var el = e.currentTarget;
        var t = e.touches[0];
        if (t) this.setColorFromBar(t.clientX, el);
        var move = function (ev) {
          if (ev.touches[0]) self.setColorFromBar(ev.touches[0].clientX, el);
        };
        var up = function () {
          window.removeEventListener('touchmove', move);
          window.removeEventListener('touchend', up);
        };
        window.addEventListener('touchmove', move, { passive: false });
        window.addEventListener('touchend', up);
      },
      onSliderWheel: function (row, e) {
        var step = Number(row.step) || 1;
        var dir = e.deltaY < 0 ? 1 : -1;
        var min = Number(row.min) || 0;
        var max = Number(row.max) || 100;
        var v = Math.max(min, Math.min(max, Number(this.settings[row.key]) + dir * step));
        this.$set(this.settings, row.key, v);
        this.updateSetting(row.key, v);
      },
      nudgeNumber: function (row, dir) {
        var step = Number(row.step) || 0.0005;
        var dec = row.decimals != null ? row.decimals : 4;
        var v = parseNum(this.settings[row.key]) + dir * step;
        if (v < 0) v = 0;
        var formatted = formatNum(v, dec);
        this.$set(this.settings, row.key, formatted);
        this.updateSetting(row.key, formatted);
      },
      onNumberWheel: function (row, e) {
        this.nudgeNumber(row, e.deltaY < 0 ? 1 : -1);
      },
      onNumberKey: function (row, e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); this.nudgeNumber(row, -1); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); this.nudgeNumber(row, 1); }
      },
      onNumberInput: function (row, e) {
        var dec = row.decimals != null ? row.decimals : 4;
        var v = parseNum(e.target.value);
        if (v < 0) v = 0;
        var formatted = formatNum(v, dec);
        this.$set(this.settings, row.key, formatted);
        e.target.value = formatted;
        this.updateSetting(row.key, formatted);
      },
      openSettings: function () {
        this.isSettingsView = true;
        this.currentTab = 'gameplay';
        this.emitAction('open_settings');
      },
      askConfirm: function (action) {
        if (action === 'exit' && window.__drNoExit) { var me = this; me.toast = 'Выйти из игры нельзя, пока идёт лечение'; clearTimeout(me._toastTimer); me._toastTimer = setTimeout(function () { me.toast = ''; }, 4000); return; }
        this.confirm.action = action;
        this.confirm.title = action === 'reconnect' ? 'ПЕРЕПОДКЛЮЧИТЬСЯ?' : action === 'exit' ? 'ВЫЙТИ ИЗ ИГРЫ?' : 'ПОДТВЕРДИТЕ';
        this.confirm.active = true;
      },
      confirmYes: function () {
        var a = this.confirm.action;
        this.confirm.active = false;
        this.confirm.action = null;
        if (a) this.emitAction(a);
      },
      confirmNo: function () {
        this.confirm.active = false;
        this.confirm.action = null;
      },
      updateSetting: function (key, val) {
        var value = val !== undefined ? val : this.settings[key];
        try { localStorage.setItem('dray:' + key, String(value)); } catch (e) {}
        this.emit('cef:esc:changeSetting', key, value);
      },
      emitAction: function (action) {
        this.emit('cef:esc:action', action);
      },
      emit: function () {
        if (typeof cef !== 'undefined' && typeof cef.emit === 'function') {
          cef.emit.apply(cef, arguments);
        }
      },
      startRebind: function (group, key) {
        var self = this;
        this.rebind.active = true;
        this.rebind.group = group;
        this.rebind.key = key;
        this.rebind.label = key;
        this._onRebindKey = function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (e.key === 'Escape') { self.cancelRebind(); return; }
          var label = keyLabel(e);
          if (!label) return;
          if (group === 'voice') {
            var vk = keyVk(e);
            if (vk === 113 || vk === 114 || vk === 13 || vk === 8) { self.toast = 'Эту клавишу нельзя назначить на голосовой чат'; return; }
            for (var on in self.keybinds.voice) {
              if (on !== key && self.keybinds.voice[on] === label) {
                var ov = 0; try { ov = parseInt(localStorage.getItem('dray:vk:voice:' + key), 10) || VOICE_DEF[key]; } catch (x) {}
                self.$set(self.keybinds.voice, on, self.keybinds.voice[key]);
                try { localStorage.setItem('dray:bind:voice:' + on, self.keybinds.voice[key]); localStorage.setItem('dray:vk:voice:' + on, String(ov)); } catch (x) {}
              }
            }
            try { localStorage.setItem('dray:vk:voice:' + key, String(vk)); } catch (x) {}
          }
          self.$set(self.keybinds[group], key, label);
          try { localStorage.setItem('dray:bind:' + group + ':' + key, label); } catch (x) {}
          self.emit('cef:esc:changeSetting', 'bind:' + group + ':' + key, label);
          if (group === 'voice') sendVoiceKeys();
          self.cancelRebind();
        };
        this._onRebindMouse = function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (group === 'voice') return; // голосовой чат — только клавиатура
          var label = keyLabel(e);
          if (!label) return;
          self.$set(self.keybinds[group], key, label);
          try { localStorage.setItem('dray:bind:' + group + ':' + key, label); } catch (x) {}
          self.emit('cef:esc:changeSetting', 'bind:' + group + ':' + key, label);
          self.cancelRebind();
        };
        window.addEventListener('keydown', this._onRebindKey, true);
        window.addEventListener('mousedown', this._onRebindMouse, true);
      },
      cancelRebind: function () {
        this.rebind.active = false;
        this.rebind.group = null;
        this.rebind.key = null;
        this.rebind.label = '';
        if (this._onRebindKey) { window.removeEventListener('keydown', this._onRebindKey, true); this._onRebindKey = null; }
        if (this._onRebindMouse) { window.removeEventListener('mousedown', this._onRebindMouse, true); this._onRebindMouse = null; }
      },
      startAfk: function () {
        var self = this;
        this.stopAfk();
        this.afkSeconds = 0;
        this.afkTimer = setInterval(function () { self.afkSeconds++; }, 1000);
      },
      stopAfk: function () {
        if (this.afkTimer) { clearInterval(this.afkTimer); this.afkTimer = null; }
      }
    }
  });

  window.ESCMenu = {
    show: function () {
      app.visible = true;
      app.isSettingsView = false;
      app.startAfk();
    },
    hide: function () {
      app.cancelRebind();
      app.confirm.active = false;
      app.visible = false;
      app.isSettingsView = false;
      app.dropdownOpen = false;
      app.stopAfk();
    },
    openSettings: function () {
      app.visible = true;
      app.isSettingsView = true;
      app.currentTab = 'gameplay';
      if (!app.afkTimer) app.startAfk();
    },
    closeSettings: function () { app.isSettingsView = false; },
    setAfk: function (sec) { app.afkSeconds = Number(sec) || 0; },
    setColor: function (hex) { if (hex) app.pauseColor = hex; },
    setEvents: function (ev) {
      if (!ev) return;
      var e = app.events;
      if (ev.doomsday !== undefined) e.doomsday = !!ev.doomsday;
      if (ev.doomsdayLabel !== undefined) e.doomsdayLabel = ev.doomsdayLabel;
      if (ev.elections !== undefined) e.elections = !!ev.elections;
      if (ev.doubleDonate !== undefined) e.doubleDonate = !!ev.doubleDonate;
      if (ev.dayMultiplier !== undefined) e.dayMultiplier = Number(ev.dayMultiplier) || 1;
      if (ev.giftsCount !== undefined) e.giftsCount = Number(ev.giftsCount) || 0;
      if (ev.banner !== undefined) e.banner = !!ev.banner;
      if (ev.bannerLabel !== undefined) e.bannerLabel = ev.bannerLabel || '';
    },
    setSysInfo: function (info) {
      if (!info) return;
      if (info.os) app.sysInfo.os = info.os;
      if (info.cpu) app.sysInfo.cpu = info.cpu;
      if (info.gpu) app.sysInfo.gpu = info.gpu;
      if (info.ram) app.sysInfo.ram = info.ram;
    },
    setSetting: function (key, value) {
      if (key === 'pauseColor') { app.pauseColor = value; return; }
      if (key === 'resolution') { app.settings.resolution = value; return; }
      if (app.settings.hasOwnProperty(key)) { app.settings[key] = value; return; }
      var lists = [app.gameplayRows, app.graphicsRows, app.soundRows, app.controlsTopRows];
      for (var i = 0; i < lists.length; i++) {
        for (var j = 0; j < lists[i].length; j++) {
          var row = lists[i][j];
          if (row.key !== key) continue;
          if (row.type === 'select') {
            var opts = app.options[row.opt] || [];
            var idx = opts.indexOf(String(value));
            if (idx < 0) idx = parseInt(value, 10) || 0;
            app.$set(app.idx, key, Math.max(0, Math.min(opts.length - 1, idx)));
          } else if (row.type === 'slider' || row.type === 'number') {
            app.$set(app.settings, key, value);
          }
          return;
        }
      }
      if (String(key).indexOf('bind:') === 0) {
        var parts = String(key).split(':');
        if (parts.length >= 3 && app.keybinds[parts[1]]) {
          app.$set(app.keybinds[parts[1]], parts.slice(2).join(':'), value);
        }
      }
    },
    getVue: function () { return app; }
  };
})();
