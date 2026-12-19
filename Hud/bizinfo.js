/* DRAY ONLINE — инфо-плашка недвижимости: бизнес / дом / особняк / квартира
   game:ShowBizInfo(type, open, name, number, owner, price, roof)
   game:ShowHouseInfo(num, isClosed, owner, price, klass)
   game:ShowCottageInfo(num, isClosed, owner, price)
   game:ShowApartmentInfo(num, entrance, isClosed, owner, dayPay)
   game:HideBizInfo() */
(function () {
  if (window.__drayBizInfo) return; window.__drayBizInfo = 1;
  var IMG = '/cef/Hud/propinfo/img/';
  var css = '' +
    '#propInfo{display:none;position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:50;pointer-events:none;align-items:center;justify-content:center;font-family:Montserrat,"Inter",Arial,sans-serif;user-select:none}' +
    '#propInfo.show{animation:piIn .35s ease-out}#propInfo.hide{animation:piOut .35s ease-in forwards}' +
    '#propInfo .pi-bg{position:absolute;left:0;top:0;width:100%;height:100%;background:url(' + IMG + 'property-info.png) center center no-repeat;background-size:cover}' +
    '#propInfo .pi-c{position:relative;display:flex;flex-direction:column;align-items:center;width:100%;margin-top:40vh}' +
    '#propInfo h2{font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.7);margin:0 0 4px;position:relative;z-index:3}' +
    '#propInfo .pi-t{position:relative;display:flex;align-items:center;justify-content:center}' +
    '#propInfo h1{font-size:32px;font-weight:800;color:#fff;letter-spacing:.5px;text-shadow:0 0 10px rgba(0,0,0,.6);margin:0;position:relative;z-index:3;max-width:900px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#propInfo .pi-ic{position:absolute;top:50%;left:50%;transform:translate(-50%,-80%);z-index:1}' +
    '#propInfo .pi-ic img{height:95px;width:auto;filter:brightness(0) invert(.4);opacity:.22}' +
    '#propInfo .pi-st{margin:14px 0 35px;font-size:18px;font-weight:800;letter-spacing:6px;text-transform:uppercase}' +
    '#propInfo .red{color:#ff3333;text-shadow:0 0 12px rgba(255,51,51,.9),0 0 25px rgba(255,51,51,.6)}' +
    '#propInfo .green{color:#55ff33;text-shadow:0 0 12px rgba(85,255,51,.9),0 0 25px rgba(85,255,51,.6)}' +
    '#propInfo .pi-stats{display:flex;justify-content:center;align-items:flex-start;gap:65px;width:100%}' +
    '#propInfo .pi-s{display:flex;flex-direction:column;align-items:center;text-align:center}' +
    '#propInfo .pi-v{font-size:20px;font-weight:700;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.8);white-space:nowrap}' +
    '#propInfo .pi-l{font-size:13px;font-weight:500;color:rgba(255,255,255,.5);margin-top:4px}' +
    '#propInfo .rub{color:#55ff33;font-weight:700}' +
    '@keyframes piIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}' +
    '@keyframes piOut{from{opacity:1}to{opacity:0;transform:translateY(20px)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var root = document.createElement('div'); root.id = 'propInfo';
  root.innerHTML = '<div class="pi-bg"></div><div class="pi-c"><h2 id="pi-type"></h2><div class="pi-t"><h1 id="pi-name"></h1>' +
    '<div class="pi-ic"><img id="pi-icon" src="' + IMG + 'build-business.svg"></div></div>' +
    '<div class="pi-st" id="pi-status"></div><div class="pi-stats" id="pi-stats"></div></div>';
  function mount() { if (document.body) document.body.appendChild(root); else setTimeout(mount, 50); }
  mount();
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(n) { n = Math.floor(+String(n).replace(/\s/g, '') || 0); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' <span class="rub">₽</span>'; }
  function owner(o) { o = String(o || ''); return (!o || o === 'None' || o === '0') ? 'Государство' : esc(o.replace(/_/g, ' ')); }
  var tHide = 0, tEnd = 0;
  function hide(now) {
    clearTimeout(tHide); clearTimeout(tEnd);
    if (root.style.display !== 'flex') return;
    if (now) { root.style.display = 'none'; root.className = ''; return; }
    root.className = 'hide'; tEnd = setTimeout(function () { root.style.display = 'none'; root.className = ''; }, 350);
  }
  function show(icon, type, name, open, cols) {
    $('pi-icon').src = IMG + icon;
    $('pi-type').textContent = type; $('pi-name').textContent = name;
    var s = $('pi-status'); s.textContent = open ? 'О Т К Р Ы Т О' : 'З А К Р Ы Т О'; s.className = 'pi-st ' + (open ? 'green' : 'red');
    var h = '';
    cols.forEach(function (c) { if (c && c[0] !== '' && c[0] != null) h += '<div class="pi-s"><span class="pi-v">' + c[0] + '</span><span class="pi-l">' + esc(c[1]) + '</span></div>'; });
    $('pi-stats').innerHTML = h;
    clearTimeout(tHide); clearTimeout(tEnd);
    root.style.display = 'flex'; root.className = ''; void root.offsetWidth; root.className = 'show';
    tHide = setTimeout(function () { hide(false); }, 6000);
  }
  function isOpen(v) { return +v === 1 || v === true || v === 'true'; }
  function biz(type, open, name, number, own, price, roof) {
    type = String(type || 'Бизнес'); name = String(name || '');
    if (!name || /^[\d\s]*$/.test(name)) name = type;
    roof = String(roof || ''); if (!roof || roof === '0' || roof === 'None') roof = 'Отсутствует';
    show('build-business.svg', type, name, isOpen(open), [['№' + (+number || 0), 'Номер'], [owner(own), 'Владелец'], [money(price), 'Цена'], [esc(roof), 'Крыша']]);
  }
  function house(num, closed, own, price, klass) {
    show('build-house.svg', 'Жилой дом', '№' + (+num || 0), !isOpen(closed), [[owner(own), 'Владелец'], [money(price), 'Цена'], [klass ? esc(klass) : '', 'Класс']]);
  }
  function cottage(num, closed, own, price) {
    show('build-cottage.svg', 'Особняк', '№' + (+num || 0), !isOpen(closed), [[owner(own), 'Владелец'], [money(price), 'Цена']]);
  }
  function flat(num, entr, closed, own, pay) {
    show('build-flat.svg', 'Квартира', '№' + (+num || 0), !isOpen(closed), [[owner(own), 'Владелец'], ['№' + (+entr || 0), 'Подъезд'], [money(pay), 'Оплата в сутки']]);
  }
  window.ShowBizInfo = biz;
  if (typeof cef !== 'undefined') {
    cef.on('game:ShowBizInfo', biz);
    cef.on('game:ShowHouseInfo', house);
    cef.on('game:ShowCottageInfo', cottage);
    cef.on('game:ShowApartmentInfo', flat);
    cef.on('game:HideBizInfo', function () { hide(false); });
  }
})();
