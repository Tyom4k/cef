if (typeof window.cef === 'undefined') {
    window.cef = {
        events: {},
        on(event, callback) {
            this.events[event] = callback;
        },
        emit(event, ...args) {
            if (this.events[event]) {
                this.events[event](...args);
            }
        }
    };
}

const { createApp } = Vue;

const App = {
    data() {
        return {
            visible: false,
            activePage: 1,
            passport: {
                skinId: 230,
                lastName: 'RAZRABOTAL',
                firstName: 'ZENETTANY',
                gender: 'МУЖ',
                birthDate: 'НЕ УКАЗАНА',
                birthPlace: 'НЕ УКАЗАНО',
                serialNum: '2025 31',
                militaryTicket: 'Нет',
                lawfulness: '100',
                maritalStatus: 'Не женат',
                registration: 'Нет'
            }
        }
    },
    methods: {
        setPage(page) {
            if (this.activePage === page) return;
            this.activePage = page;
        },
        handlePhotoError(e) {
            e.target.src = 'images/skin/0.png';
        }
    },
    mounted() {
        cef.on('passport:show', (data) => {
            if (data) {
                const parsedData = (typeof data === 'string') ? JSON.parse(data) : data;
                this.passport = { ...this.passport, ...parsedData };
            }
            this.activePage = 1;
            this.visible = true;
        });

        cef.on('passport:hide', () => {
            this.visible = false;
        });
        window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.visible) {
            this.visible = false;
        }
    });
    },
    template: `
        <div class="passport-wrapper" v-if="visible">
            <div 
                class="pass-page page-1" 
                :class="activePage === 1 ? 'active' : 'inactive'"
                :style="{ zIndex: activePage === 1 ? 10 : 5 }"
                @click="setPage(1)">
                <div class="pass-title">ПАСПОРТ</div>

                <div class="pass-content">
                    <div class="photo-container">
                        <img :src="'images/skin/' + passport.skinId + '.png'" class="skin-photo" alt="Skin" @error="handlePhotoError">
                    </div>

                    <div class="pass-grid">
                        <div class="pass-row">
                            <span class="pass-label">Фамилия</span>
                            <span class="pass-val uppercase">{{ passport.lastName }}</span>
                        </div>
                        <div class="pass-row">
                            <span class="pass-label">Имя</span>
                            <span class="pass-val uppercase">{{ passport.firstName }}</span>
                        </div>
                        <div class="pass-row">
                            <span class="pass-label">Пол</span>
                            <span class="pass-val uppercase">{{ passport.gender }}</span>
                        </div>
                        <div class="pass-row">
                            <span class="pass-label">Дата рождения</span>
                            <span class="pass-val uppercase">{{ passport.birthDate }}</span>
                        </div>
                        <div class="pass-row">
                            <span class="pass-label">Место рождения</span>
                            <span class="pass-val uppercase">{{ passport.birthPlace }}</span>
                        </div>
                    </div>
                </div>

                <div class="pass-footer">
                    <span class="pass-label">Серия и номер</span>
                    <span class="pass-val">{{ passport.serialNum }}</span>
                </div>
            </div>

            <div 
                class="pass-page page-2" 
                :class="activePage === 2 ? 'active' : 'inactive'"
                :style="{ zIndex: activePage === 2 ? 10 : 5 }"
                @click="setPage(2)">
                <div class="pass-title">ПАСПОРТ</div>

                <div class="pass-content">
                    <div class="pass-grid">
                        <div class="pass-row">
                            <span class="pass-label">Военный билет</span>
                            <span class="pass-val">{{ passport.militaryTicket }}</span>
                        </div>
                        <div class="pass-row">
                            <span class="pass-label">Законопослушность</span>
                            <span class="pass-val">{{ passport.lawfulness }}</span>
                        </div>
                        <div class="pass-row">
                            <span class="pass-label">Семейное положение</span>
                            <span class="pass-val">{{ passport.maritalStatus }}</span>
                        </div>
                        <div class="pass-row">
                            <span class="pass-label">Адрес регистрации</span>
                            <span class="pass-val">{{ passport.registration }}</span>
                        </div>
                    </div>
                </div>

                <div class="pass-footer">
                    <span class="pass-label">Серия и номер</span>
                    <span class="pass-val">{{ passport.serialNum }}</span>
                </div>
            </div>

        </div>
    `
};

createApp(App).mount('#app');