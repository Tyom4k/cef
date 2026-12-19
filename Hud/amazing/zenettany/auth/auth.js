/**
 * 1. СОБЫТИЯ В МОД
 * 
 *    cef.emit("auth:login", passVal)
 *    - Аргументы: password (string)
 *    - Описание: Игрок нажал "Войти". Передает введенный пароль.
 * 
 *    cef.emit("auth:register", pass, ref, skinId, gender)
 *    - Аргументы: password (string), promo (string), skinId (int), gender (string: "male" / "female")
 *    - Описание: Игрок завершил регистрацию.
 * 
 *    cef.emit("reg:previewSkin", skinId, gender)
 *    - Аргументы: skinId (int), gender (string: "male" / "female")
 *    - Описание: Игрок листает скины стрелками. Нужен спавн/смена скина персонажа в игре.
 * 
 *    cef.emit("auth:close")
 *    - Аргументы: нет
 *    - Описание: Нажат ESC для закрытия диалога.
 * 
 *    cef.emit("server:recovery")
 *    - Аргументы: нет
 *    - Описание: Нажата кнопка "Забыли пароль?".
 * 
 * ----------------------------------------------------------------------------
 * 
 * 2. СОБЫТИЯ ИЗ МОДА
 * 
 *    cef.emit(playerid, "showAuth", state, isRegistered, serverID, nickname)
 *    - Аргументы:
 *        state (bool): true - показать окно, false - скрыть окно.
 *        isRegistered (bool): true - аккаунт есть (покажет входу), false - отправит на регистрацию.
 *        serverID (string): "01" (TEST), "02" (RED), "03" (ROSE), "04" (AZURE).
 *        nickname (string): никнейм игрока.
 * 
 *    cef.emit(playerid, "setRegSkins", maleJson, femaleJson)
 *    - Аргументы:
 *        maleJson (string): JSON-массив ID мужских скинов, напр. "[1, 2, 23]"
 *        femaleJson (string): JSON-массив ID женских скинов, напр. "[12, 13, 192]"
 * 
 * ============================================================================
 */

const amz_servers = {
    "01": { name: "TEST", color: "#000000" },
    "02": { name: "RED", color: "#F44336" },
    "03": { name: "ROSE", color: "#E91E63" },
    "04": { name: "AZURE", color: "#03A9F4" }
};

let currentLang = 'RU';
let regData = {
    pass: "",
    ref: "",
    gender: "male",
    skinIndex: 0
};

let regSkins = {
    male: [4, 6, 71, 290],
    female: [834, 835, 842, 882]
};

document.addEventListener('keydown', (e) => {
    if ((e.altKey || e.ctrlKey) && e.key === 'Shift') {
        currentLang = currentLang === 'RU' ? 'EN' : 'RU';
        const langBadge = document.getElementById('amz-lang-badge');
        if (langBadge) langBadge.innerText = currentLang;
    }

    const root = document.getElementById('amz-portal');
    if (e.keyCode === 27 && root && root.style.display === 'block') {
        if (typeof cef !== 'undefined') {
            cef.emit("auth:close");
        } else {
            window.showAuth(false);
        }
    }
});

if (typeof cef !== 'undefined') {
    cef.on("showAuth", (state, isRegistered, serverID, nickname) => {
        window._isAccountRegistered = (isRegistered === 1 || isRegistered === true);
        window.showAuth(state, serverID, nickname);
    });
}

window.showAuth = (state, serverID, nickname) => {
    const root = document.getElementById('amz-portal');
    
    if (!root) {
        console.error("Элемент #amz-portal не найден на странице!");
        return;
    }

    if (state) {
        if (serverID && amz_servers[serverID]) {
            const srv = amz_servers[serverID];
            const bSrv = document.getElementById('srv-badge');
            if (bSrv) {
                bSrv.innerText = srv.name;
                bSrv.style.backgroundColor = srv.color;
            }
        }

        if (nickname) {
            const usrBadge = document.getElementById('usr-badge') || document.querySelector('.usr-badge') || document.querySelector('.username');
            if (usrBadge) {
                usrBadge.innerText = nickname;
            }
        }

        root.style.display = 'block';
        switchMainTab('auth');
    } else {
        root.style.display = 'none';
        
        if (document.activeElement) {
            document.activeElement.blur();
        }
        
        const formContainer = document.getElementById('amz-form-container');
        if (formContainer) {
            formContainer.innerHTML = '';
        }
    }
};


function switchMainTab(tab) {
    restoreMainLayout();
    
    const tabAuth = document.getElementById('tab-auth');
    const tabReg = document.getElementById('tab-reg');
    const tabsHeader = document.querySelector('.amz-tabs-v4');
    const statusBar = document.getElementById('amz-status-bar');
    
    if (tabsHeader) tabsHeader.style.display = 'flex';
    if (statusBar) statusBar.style.display = 'flex';

    if (tab === 'auth') {
        if (tabAuth) tabAuth.className = "amz-t-btn amz-t-active";
        if (tabReg) tabReg.className = "amz-t-btn amz-t-dark";
        renderAuth();
    } else {
        if (tabAuth) tabAuth.className = "amz-t-btn amz-t-dark";
        if (tabReg) tabReg.className = "amz-t-btn amz-t-active";
        
        if (window._isAccountRegistered) {
            renderRegStepSkin();
        } else {
            renderRegStep1();
        }
    }
}

function restoreMainLayout() {
    const root = document.getElementById('amz-portal');
    const boxMain = document.querySelector('.amz-box-main');
    const leftFeatures = document.querySelector('.amz-left-features');
    const tabsHeader = document.querySelector('.amz-tabs-v4');

    if (root) root.classList.remove('skin-step-active');
    if (boxMain) boxMain.classList.remove('skin-box-mode');
    if (leftFeatures) leftFeatures.style.display = 'flex';
    if (tabsHeader) tabsHeader.style.display = 'flex';
}

function renderAuth() {
    restoreMainLayout();
    const title = document.getElementById('amz-title');
    if (title) title.innerText = "Авторизация";
    const formContainer = document.getElementById('amz-form-container');
    if (!formContainer) return;
    
    formContainer.innerHTML = `
        <div class="amz-input-v4">
            <i class="amz-icon-v4 amz-ic-lock"></i>
            <input type="password" id="amz-input-pass" placeholder="Введите пароль..." class="amz-field-v4">
            <div id="amz-lang-badge" class="amz-lang-badge">${currentLang}</div>
            <i id="amz-eye-v4" class="amz-icon-v4 amz-ic-eye"></i>
        </div>
        <div id="err-pass" class="amz-error-text" style="display:none;"></div>
        <button id="amz-btn-go" class="amz-btn-v4">Войти</button>
        <button id="amz-btn-lost" class="amz-btn-lost">Забыли пароль?</button>
    `;
    
    initInputSecurity('amz-input-pass');
    
    const eyeBtn = document.getElementById('amz-eye-v4');
    if (eyeBtn) {
        eyeBtn.onclick = function() {
            const pass = document.getElementById('amz-input-pass');
            if (!pass) return;
            pass.type = pass.type === 'password' ? 'text' : 'password';
            this.style.opacity = pass.type === 'text' ? "1" : "0.35";
        };
    }

    const btnGo = document.getElementById('amz-btn-go');
    if (btnGo) {
        btnGo.onclick = () => {
            const passField = document.getElementById('amz-input-pass');
            const errDiv = document.getElementById('err-pass');
            if (!passField) return;
            const passVal = passField.value;

            if (!passVal) {
                passField.classList.add('error');
                if (errDiv) {
                    errDiv.innerText = "Поле не заполнено";
                    errDiv.style.display = 'block';
                }
                return;
            }

            if(typeof cef !== 'undefined') {
                cef.emit("auth:login", passVal);
            } else {
                console.log("Локальный тест (Авторизация): Пароль - " + passVal);
            }
        };
    }

    const btnLost = document.getElementById('amz-btn-lost');
    if (btnLost) {
        btnLost.onclick = () => {
            if(typeof cef !== 'undefined') {
                cef.emit("server:recovery");
            } else {
                console.log("Локальный тест: Запрос восстановления пароля");
            }
        };
    }
}

function renderRegStep1() {
    restoreMainLayout();
    const title = document.getElementById('amz-title');
    if (title) title.innerText = "Регистрация";
    const statusBar = document.getElementById('amz-status-bar');
    if (statusBar) statusBar.style.display = 'flex';
    const formContainer = document.getElementById('amz-form-container');
    if (!formContainer) return;

    formContainer.innerHTML = `
        <div class="amz-input-v4">
            <i class="amz-icon-v4 amz-ic-lock"></i>
            <input type="password" id="amz-input-pass" placeholder="Введите пароль..." class="amz-field-v4" value="${regData.pass}">
            <div id="amz-lang-badge" class="amz-lang-badge">${currentLang}</div>
            <i id="amz-eye-v4" class="amz-icon-v4 amz-ic-eye"></i>
        </div>
        <div id="err-pass1" class="amz-error-text" style="display:none;"></div>

        <div class="amz-input-v4">
            <i class="amz-icon-v4 amz-ic-lock"></i>
            <input type="password" id="amz-input-pass2" placeholder="Повторите пароль..." class="amz-field-v4" value="${regData.pass}">
        </div>
        <div id="err-pass2" class="amz-error-text" style="display:none;"></div>

        <button id="amz-reg-next1" class="amz-btn-v4">Далее</button>
    `;

    initInputSecurity('amz-input-pass');
    initInputSecurity('amz-input-pass2');

    const eyeBtn = document.getElementById('amz-eye-v4');
    if (eyeBtn) {
        eyeBtn.onclick = function() {
            const p1 = document.getElementById('amz-input-pass');
            const p2 = document.getElementById('amz-input-pass2');
            if (!p1 || !p2) return;
            const type = p1.type === 'password' ? 'text' : 'password';
            p1.type = type;
            p2.type = type;
            this.style.opacity = type === 'text' ? "1" : "0.35";
        };
    }

    const nextBtn1 = document.getElementById('amz-reg-next1');
    if (nextBtn1) {
        nextBtn1.onclick = () => {
            const p1Field = document.getElementById('amz-input-pass');
            const p2Field = document.getElementById('amz-input-pass2');
            const err1 = document.getElementById('err-pass1');
            const err2 = document.getElementById('err-pass2');
            
            if (!p1Field || !p2Field) return;
            const p1 = p1Field.value;
            const p2 = p2Field.value;

            let hasError = false;

            p1Field.classList.remove('error');
            p2Field.classList.remove('error');
            if (err1) err1.style.display = 'none';
            if (err2) err2.style.display = 'none';

            if (!p1) {
                p1Field.classList.add('error');
                if (err1) { err1.innerText = "Поле не заполнено"; err1.style.display = 'block'; }
                hasError = true;
            }
            if (!p2) {
                p2Field.classList.add('error');
                if (err2) { err2.innerText = "Поле не заполнено"; err2.style.display = 'block'; }
                hasError = true;
            }

            if (hasError) return;

            if (p1.length < 6 || p1.length > 15) {
                p1Field.classList.add('error');
                if (err1) { err1.innerText = "Длина пароля от 6-ти до 15-ти символов"; err1.style.display = 'block'; }
                return;
            }

            if (p1 !== p2) {
                p2Field.classList.add('error');
                if (err2) { err2.innerText = "Пароли не совпадают"; err2.style.display = 'block'; }
                return;
            }

            regData.pass = p1;
            renderRegStepPromo();
        };
    }
}

function renderRegStepPromo() {
    restoreMainLayout();
    const title = document.getElementById('amz-title');
    if (title) title.innerText = "Промокод";
    const statusBar = document.getElementById('amz-status-bar');
    if (statusBar) statusBar.style.display = 'none';
    const formContainer = document.getElementById('amz-form-container');
    if (!formContainer) return;

    formContainer.innerHTML = `
        <div class="amz-promo-desc">
            У Вас есть промокод? Введите его в поле ниже и получите небольшой подарок.<br><br>
            Вы также можете сделать это после регистрации при помощи команды /menu до 5-го уровня включительно.
        </div>
        <div class="amz-input-v4">
            <i class="amz-icon-v4 amz-ic-gift"></i>
            <input type="text" id="amz-input-ref" placeholder="Введите промокод" class="amz-field-v4" value="${regData.ref}">
        </div>
        <button id="amz-reg-next2" class="amz-btn-v4">Далее</button>
        <button id="amz-reg-back2" class="amz-btn-back">Назад</button>
    `;

    const nextBtn2 = document.getElementById('amz-reg-next2');
    if (nextBtn2) {
        nextBtn2.onclick = () => {
            const refInput = document.getElementById('amz-input-ref');
            regData.ref = refInput ? refInput.value : "";
            renderRegStepTerms();
        };
    }

    const backBtn2 = document.getElementById('amz-reg-back2');
    if (backBtn2) {
        backBtn2.onclick = () => {
            renderRegStep1();
        };
    }
}

function renderRegStepTerms() {
    restoreMainLayout();
    const title = document.getElementById('amz-title');
    if (title) title.innerText = "Лицензионное соглашение";
    const statusBar = document.getElementById('amz-status-bar');
    if (statusBar) statusBar.style.display = 'none';
    const formContainer = document.getElementById('amz-form-container');
    if (!formContainer) return;

    let dummyText = "";
    for (let i = 1; i <= 20; i++) {
        dummyText += `${i}. Лицензионные условия использования игры DRAY ONLINE. `;
    }

    formContainer.innerHTML = `
        <div class="amz-terms-box" id="terms-scroll">
            Лицензионное соглашение на Игру DRAY ONLINE.<br><br>
            ${dummyText}
        </div>
        <div class="amz-checkboxes">
            <label class="amz-checkbox-label">
                <input type="checkbox" id="chk-1"> Я ознакомился и принимаю лицензионное соглашение
            </label>
            <label class="amz-checkbox-label">
                <input type="checkbox" id="chk-2"> Я ознакомился и соглашаюсь с правилами проекта
            </label>
            <label class="amz-checkbox-label">
                <input type="checkbox" id="chk-3"> Я даю согласие на обработку персональных данных
            </label>
        </div>
        <button id="amz-reg-terms-next" class="amz-btn-v4" disabled>Далее</button>
        <button id="amz-reg-terms-back" class="amz-btn-back">Назад</button>
    `;

    const chk1 = document.getElementById('chk-1');
    const chk2 = document.getElementById('chk-2');
    const chk3 = document.getElementById('chk-3');
    const nextBtn = document.getElementById('amz-reg-terms-next');

    function checkFormStatus() {
        if (!chk1 || !chk2 || !chk3 || !nextBtn) return;
        nextBtn.disabled = !(chk1.checked && chk2.checked && chk3.checked);
    }

    if (chk1) chk1.onchange = checkFormStatus;
    if (chk2) chk2.onchange = checkFormStatus;
    if (chk3) chk3.onchange = checkFormStatus;

    if (nextBtn) {
        nextBtn.onclick = () => {
            renderRegStepSkin();
        };
    }

    const backBtn = document.getElementById('amz-reg-terms-back');
    if (backBtn) {
        backBtn.onclick = () => {
            renderRegStepPromo();
        };
    }
}

function renderRegStepSkin() {
    const root = document.getElementById('amz-portal');
    const boxMain = document.querySelector('.amz-box-main');
    const leftFeatures = document.querySelector('.amz-left-features');
    const tabsHeader = document.querySelector('.amz-tabs-v4');
    const statusBar = document.getElementById('amz-status-bar');

    if (root) root.classList.add('skin-step-active');
    if (boxMain) boxMain.classList.add('skin-box-mode');
    
    if (leftFeatures) leftFeatures.style.setProperty('display', 'none', 'important');
    if (tabsHeader) tabsHeader.style.setProperty('display', 'none', 'important');
    if (statusBar) statusBar.style.setProperty('display', 'none', 'important');

    const title = document.getElementById('amz-title');
    if (title) title.style.setProperty('display', 'none', 'important');
    
    updateSkinView();
}

function updateSkinView() {
    const formContainer = document.getElementById('amz-form-container');
    if (!formContainer) return;

    const currentSkinsList = regSkins[regData.gender] || [];
    if (currentSkinsList.length === 0) {
        currentSkinsList.push(0);
    }
    
    if (regData.skinIndex >= currentSkinsList.length) regData.skinIndex = 0;
    if (regData.skinIndex < 0) regData.skinIndex = currentSkinsList.length - 1;
    
    const currentSkinId = currentSkinsList[regData.skinIndex];

    const oldLogo = document.querySelector('.amz-logo-v4');
    if (oldLogo) oldLogo.style.setProperty('display', 'none', 'important');
    
    const skinImgPath = `images/skin/${currentSkinId}.png`;

    formContainer.innerHTML = `
        <div class="amz-skin-logo-top">
            <img src="images/amazing-logo.svg" alt="DRAY ONLINE" onerror="this.style.display='none'">
        </div>

        <div class="amz-skin-wrapper">
            <div class="amz-skin-title">Выбор пола и внешности</div>

            <div class="amz-gender-toggle">
                <button class="amz-g-btn ${regData.gender === 'male' ? 'active' : ''}" onclick="setGender('male')">Мужчина</button>
                <button class="amz-g-btn ${regData.gender === 'female' ? 'active' : ''}" onclick="setGender('female')">Женщина</button>
            </div>

            <div class="amz-skin-slider-box">
                <button class="amz-arrow-btn" onclick="changeSkinIndex(-1)">&lt;</button>
                
                <div class="amz-skin-img-wrapper" style="display:flex; align-items:center; justify-content:center; flex-direction:column;">
                    <img src="${skinImgPath}" alt="Skin ${currentSkinId}" style="max-height: 180px; object-fit: contain;" onerror="this.style.display='none';">
                    <span style="margin-top: 10px; color: #fff; font-weight: bold;">ID: ${currentSkinId}</span>
                </div>

                <button class="amz-arrow-btn" onclick="changeSkinIndex(1)">&gt;</button>
            </div>

            <button id="amz-final-register" class="amz-skin-btn-submit">ЗАРЕГИСТРИРОВАТЬСЯ</button>
            <button id="amz-skin-back-btn" class="amz-skin-btn-back">Назад</button>
        </div>
    `;

    if (typeof cef !== 'undefined') {
        cef.emit("reg:previewSkin", currentSkinId, regData.gender);
    }

    const finalBtn = document.getElementById('amz-final-register');
    if (finalBtn) {
        finalBtn.onclick = () => {
            if (typeof cef !== 'undefined') {
                cef.emit("auth:register", regData.pass, regData.ref, currentSkinId, regData.gender);
            } else {
                console.log(`[РЕГИСТРАЦИЯ ЗАВЕРШЕНА]: Пароль=${regData.pass}, Промокод=${regData.ref}, Пол=${regData.gender}, СкинID=${currentSkinId}`);
            }
        };
    }

    const backBtn = document.getElementById('amz-skin-back-btn');
    if (backBtn) {
        backBtn.onclick = () => {
            const root = document.getElementById('amz-portal');
            const boxMain = document.querySelector('.amz-box-main');
            if (root) root.classList.remove('skin-step-active');
            if (boxMain) boxMain.classList.remove('skin-box-mode');
            if (oldLogo) oldLogo.style.removeProperty('display');

            const title = document.getElementById('amz-title');
            if (title) title.style.removeProperty('display');
            
            renderRegStepTerms();
        };
    }
}

function setGender(gender) {
    regData.gender = gender;
    regData.skinIndex = 0;
    updateSkinView();
}

function changeSkinIndex(dir) {
    const skinsList = regSkins[regData.gender] || [];
    if (skinsList.length === 0) return;
    
    regData.skinIndex += dir;
    if (regData.skinIndex >= skinsList.length) regData.skinIndex = 0;
    if (regData.skinIndex < 0) regData.skinIndex = skinsList.length - 1;
    updateSkinView();
}

function initInputSecurity(inputId) {
    const passInput = document.getElementById(inputId);
    const langBadge = document.getElementById('amz-lang-badge');

    if (passInput) {
        passInput.addEventListener('beforeinput', (e) => {
            if (e.data && /[а-яА-ЯёЁ]/.test(e.data)) {
                e.preventDefault();
                currentLang = 'RU';
                if (langBadge) langBadge.innerText = currentLang;
            }
        });

        passInput.addEventListener('input', () => {
            const val = passInput.value;
            if (val.length > 0) {
                const lastChar = val.slice(-1);
                if (/[a-zA-Z]/.test(lastChar)) {
                    currentLang = 'EN';
                } else if (/[а-яА-ЯёЁ]/.test(lastChar)) {
                    currentLang = 'RU';
                }
                if (langBadge) langBadge.innerText = currentLang;
                passInput.classList.remove('error');
            }
        });
    }

    if (langBadge) {
        langBadge.onclick = () => {
            currentLang = currentLang === 'RU' ? 'EN' : 'RU';
            langBadge.innerText = currentLang;
        };
    }
}

if (typeof cef !== 'undefined') {
    cef.on("setRegSkins", (maleJson, femaleJson) => {
        try {
            regSkins.male = JSON.parse(maleJson);
            regSkins.female = JSON.parse(femaleJson);
            regData.skinIndex = 0;
            updateSkinView();
        } catch(e) {
            console.error("Ошибка парсинга скинов: ", e);
        }
    });
}

