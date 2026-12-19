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
            visible: true,
            activePage: 1,
            data: {
                skinId: 230,
                lastName: 'DEPT',
                firstName: 'GALLERY',
                gender: 'МУЖ',
                birthDate: 'НЕ УКАЗАНА',
                birthPlace: 'НЕ УКАЗАНО',
                docNumber: '2026 397266',
                categories: [
                    { name: 'A', active: true },
                    { name: 'B', active: true },
                    { name: 'C', active: false },
                    { name: 'D', active: false }
                ],
                otherLicenses: [
                    { name: 'Хранение и ношение оружия', status: 'Срок истек' },
                    { name: 'Управление самолетом и вертолетом', status: 'Срок истек' },
                    { name: 'Ведение коммерческой деятельности', status: 'Срок истек' }
                ]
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
        },
        handleKeyDown(e) {
            if (!this.visible) return;
            if (e.key === 'q' || e.key === 'Q' || e.key === 'й' || e.key === 'Й') {
                this.setPage(1);
            } else if (e.key === 'e' || e.key === 'E' || e.key === 'у' || e.key === 'У') {
                this.setPage(2);
            }
        }
    },
    mounted() {
        cef.on('licenses:show', (inputData) => {
            if (inputData) {
                const pd = (typeof inputData === 'string') ? JSON.parse(inputData) : inputData;
                this.data = { ...this.data, ...pd };
            }
            this.activePage = 1;
            this.visible = true;
        });

        cef.on('licenses:hide', () => {
            this.visible = false;
        });

        window.addEventListener('keydown', this.handleKeyDown);
    },
    beforeUnmount() {
        window.removeEventListener('keydown', this.handleKeyDown);
    },
    template: `
        <div class="license-wrapper" v-if="visible">
            
            <div 
                class="lic-page page-1" 
                :class="activePage === 1 ? 'active' : 'inactive'"
                :style="{ zIndex: activePage === 1 ? 10 : 5 }"
                @click="setPage(1)"
            >
                <div class="lic-title-vu">ВОДИТЕЛЬСКОЕ УДОСТОВЕРЕНИЕ</div>

                <div class="lic-content">
                    <div class="photo-container">
                        <img :src="'images/skin/' + data.skinId + '.png'" class="skin-photo" alt="Skin" @error="handlePhotoError">
                    </div>

                    <div class="lic-grid">
                        <div class="lic-row">
                            <span class="lic-label">Фамилия</span>
                            <span class="lic-val uppercase">{{ data.lastName }}</span>
                        </div>
                        <div class="lic-row">
                            <span class="lic-label">Имя</span>
                            <span class="lic-val uppercase">{{ data.firstName }}</span>
                        </div>
                        <div class="lic-row">
                            <span class="lic-label">Пол</span>
                            <span class="lic-val uppercase">{{ data.gender }}</span>
                        </div>
                        <div class="lic-row">
                            <span class="lic-label">Дата рождения</span>
                            <span class="lic-val uppercase">{{ data.birthDate }}</span>
                        </div>
                        <div class="lic-row">
                            <span class="lic-label">Место рождения</span>
                            <span class="lic-val uppercase">{{ data.birthPlace }}</span>
                        </div>
                        <div class="lic-row">
                            <span class="lic-label">Номер документа</span>
                            <span class="lic-val">{{ data.docNumber }}</span>
                        </div>
                        <div class="categories-section">
                            <div class="categories-title">Категории</div>
                            <div class="categories-list">
                                <div 
                                    v-for="cat in data.categories" 
                                    :key="cat.name"
                                    class="category-box"
                                    :class="cat.active ? 'active' : 'disabled'"
                                >
                                    {{ cat.name }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div 
                class="lic-page page-2" 
                :class="activePage === 2 ? 'active' : 'inactive'"
                :style="{ zIndex: activePage === 2 ? 10 : 5 }"
                @click="setPage(2)"
            >
                <div class="lic-title">ПРОЧИЕ РАЗРЕШЕНИЯ</div>

                <div class="lic-content">
                    <div class="lic-grid">
                        <div class="lic-row" v-for="(lic, index) in data.otherLicenses" :key="index">
                            <span class="lic-label" style="width: 250px;">{{ lic.name }}</span>
                            <span class="lic-val" :class="lic.status === 'Срок истек' ? 'status-expired' : 'status-active'">
                                {{ lic.status }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="controls-hint">
                <span class="key-badge">Q</span>
                <span>Разрешения</span>
                <span class="key-badge">E</span>
            </div>

        </div>
    `
};

createApp(App).mount('#app');

/**
 * cef.emit('licenses:show', {
    skinId: 230,
    lastName: 'RAZRABOTAL',
    firstName: 'ZENETTANY',
    gender: 'МУЖ',
    birthDate: '29.05.1970',
    birthPlace: 'НЬЮ-ЙОРК',
    docNumber: '7777 999888',
    categories: [
        { name: 'A', active: true },
        { name: 'B', active: true },
        { name: 'C', active: true },
        { name: 'D', active: false }
    ],
    otherLicenses: [
        { name: 'Хранение и ношение оружия', status: 'Активна' },
        { name: 'Управление самолетом и вертолетом', status: 'Активна' },
        { name: 'Ведение коммерческой деятельности', status: 'Срок истек' }
    ]
});
 */