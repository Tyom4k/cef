/**
Вызов Квартиры:
cef_emit_event(playerid, "ShowApartmentInfo", 
    CEFINT(2),                  // aptNum (№2)
    CEFINT(92),                 // entranceNum (Парадная 92)
    CEFINT(1),                  // isClosed (1 - Закрыто, 0 - Открыто)
    CEFSTR("Andrey_Pligin"),    // owner
    CEFSTR("250 000"),          // price
    CEFSTR("375")               // hourPay
);
Вызов Дома (с классом):

cef_emit_event(playerid, "ShowHouseInfo", 
    CEFINT(45),                 // houseNum
    CEFINT(0),                  // isClosed
    CEFSTR("Danil_Kravtsov"),   // owner
    CEFSTR("1 200 000"),        // price
    CEFSTR("400"),              // hourPay
    CEFINT(2)                   // houseClass (1-Низкий, 2-Средний, 3-Высокий)
);
Вызов Коттеджа / Особняка:

cef_emit_event(playerid, "ShowCottageInfo", 
    CEFINT(1),                  // houseNum
    CEFINT(1),                  // isClosed
    CEFSTR("Mikhail_Gromov"),   // owner
    CEFSTR("25 000 000"),       // price
    CEFSTR("2 500")             // hourPay
);
Вызов Бизнеса:

cef_emit_event(playerid, "ShowBizInfo", 
    CEFSTR("ПРОДУКТОВЫЙ 24/7"), // type
    CEFINT(0),                  // isClosed
    CEFSTR("Перекресток"),     // name
    CEFINT(16),                 // number
    CEFSTR("Nick_Paholko"),     // owner
    CEFSTR("27 187 501"),       // price
    CEFSTR("CASCADE SYSTEMS")   // roof
);
 */
(function initCef() {
    if (typeof window.cef === 'undefined') {
        window.cef = {
            listeners: new Map(),
            
            on(eventName, callback) {
                if (!this.listeners.has(eventName)) {
                    this.listeners.set(eventName, []);
                }
                this.listeners.get(eventName).push(callback);
            },

            emit(eventName, ...args) {
                console.log(`%c[CEF OUTGOING] %c${eventName}`, 'color: #00aaff; font-weight: bold;', 'color: #fff;', args);
                if (this.listeners.has(eventName)) {
                    this.listeners.get(eventName).forEach(cb => cb(...args));
                }
            }
        };
        console.log('%c[CEF] Мокап/Интерфейс инициализирован', 'color: #00ff88; font-weight: bold;');
    }
})();


function setElementText(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = text;
}

function setColumn(index, val, label) {
    setElementText(`stat-val-${index}`, val);
    setElementText(`stat-lbl-${index}`, label);
}

function setIcon(iconName) {
    const iconEl = document.getElementById('prop-icon');
    if (iconEl) {
        iconEl.src = `img/${iconName}`;
    }
}

function setStatus(isClosed) {
    const statusEl = document.getElementById('status-text');
    if (statusEl) {
        const closed = Boolean(isClosed); 
        if (closed) {
            statusEl.textContent = "З А К Р Ы Т О";
            statusEl.className = "status-glow red";
        } else {
            statusEl.textContent = "О Т К Р Ы Т О";
            statusEl.className = "status-glow green";
        }
    }
}

function showContainer() {
    const container = document.getElementById('bizInfoContainer');
    if (container) {
        container.style.display = 'flex';
    }
}

function HideBizInfo() {
    const container = document.getElementById('bizInfoContainer');
    if (container) {
        container.style.display = 'none';
    }
}

function ShowApartmentInfo(aptNum, entranceNum, isClosed, owner, price, hourPay) {
    showContainer();
    setIcon('build-flat.svg');

    setElementText('station-type', 'КВАРТИРА');
    setElementText('station-name', `№${aptNum}`);
    setStatus(isClosed);

    setColumn(1, owner, 'Владелец');
    setColumn(2, `№${entranceNum}`, 'Парадная');
    setColumn(3, `${price} <span class="ruble">₽</span>`, 'Цена');
    setColumn(4, `${hourPay} <span class="ruble">₽</span>`, 'Оплата в час');
}

function ShowHouseInfo(houseNum, isClosed, owner, price, hourPay, houseClass) {
    showContainer();
    setIcon('build-house.svg');

    setElementText('station-type', 'ЖИЛОЙ ДОМ');
    setElementText('station-name', `№${houseNum}`);
    setStatus(isClosed);

    let className = houseClass;
    if (houseClass == 1) className = "Низкий";
    else if (houseClass == 2) className = "Средний";
    else if (houseClass == 3) className = "Высокий";

    setColumn(1, owner, 'Владелец');
    setColumn(2, `${price} <span class="ruble">₽</span>`, 'Цена');
    setColumn(3, `${hourPay} <span class="ruble">₽</span>`, 'Оплата в час');
    setColumn(4, className, 'Класс');
}

function ShowCottageInfo(houseNum, isClosed, owner, price, hourPay) {
    showContainer();
    setIcon('build-cottage.svg');

    setElementText('station-type', 'ОСОБНЯК');
    setElementText('station-name', `№${houseNum}`);
    setStatus(isClosed);

    setColumn(1, owner, 'Владелец');
    setColumn(2, `${price} <span class="ruble">₽</span>`, 'Цена');
    setColumn(3, `${hourPay} <span class="ruble">₽</span>`, 'Оплата в час');
    setColumn(4, `—`, 'Статус'); 
}

function ShowBizInfo(type, isClosed, name, number, owner, price, roof) {
    showContainer();
    setIcon('build-business.svg');

    setElementText('station-type', type);
    setElementText('station-name', name);
    setStatus(isClosed);

    setColumn(1, number, 'Номер');
    setColumn(2, owner, 'Владелец');
    setColumn(3, `${price} <span class="ruble">₽</span>`, 'Цена');
    setColumn(4, roof, 'Крыша');
}

cef.on("game:ShowApartmentInfo", ShowApartmentInfo);
cef.on("ShowApartmentInfo", ShowApartmentInfo);

cef.on("game:ShowHouseInfo", ShowHouseInfo);
cef.on("ShowHouseInfo", ShowHouseInfo);

cef.on("game:ShowCottageInfo", ShowCottageInfo);
cef.on("ShowCottageInfo", ShowCottageInfo);

cef.on("game:ShowBizInfo", ShowBizInfo);
cef.on("ShowBizInfo", ShowBizInfo);

cef.on("game:HideBizInfo", HideBizInfo);
cef.on("HideBizInfo", HideBizInfo);

window.ShowApartmentInfo = ShowApartmentInfo;
window.ShowHouseInfo = ShowHouseInfo;
window.ShowCottageInfo = ShowCottageInfo;
window.ShowBizInfo = ShowBizInfo;
window.HideBizInfo = HideBizInfo;