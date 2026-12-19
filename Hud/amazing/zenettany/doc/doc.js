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
            doc: {
                type: 'single', // 'fsb', 'mvd' или 'single' / 'pravo' / 'ess' / 'trk' / 'army' / 'fsin'
                skinId: 0,
                orgTitle: '',
                orgSubTitle: '',
                docTypeName: 'УДОСТОВЕРЕНИЕ СОТРУДНИКА',
                validUntil: '',
                issueDate: '',
                prkNum: '',
                mkvNum: '',
                personalNum: '',
                rank: '',
                name: '',
                firstName: '',
                lastName: '',
                gender: 'МУЖ',
                organization: '',
                department: 'Отсутствует',
                permissionText: '',
                signerTitle: ''
            }
        }
    },
    computed: {
        isSingleCard() {
            return ['pravo', 'fsin', 'ess', 'army', 'trk', 'single'].includes(this.doc.type);
        }
    },
    methods: {
        handlePhotoError(e) {
            e.target.src = 'images/skin/0.png';
        },
        closeBadge() {
            this.visible = false;
            cef.emit('badge:requestClose');
        },
        handleKeyDown(e) {
            if (e.key === 'Escape' && this.visible) {
                this.closeBadge();
            }
        }
    },
    mounted() {
        cef.on('badge:show', (data) => {
            if (data) {
                const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
                this.doc = { ...this.doc, ...parsedData };
            }
            this.visible = true;
        });

        cef.on('badge:hide', () => {
            this.visible = false;
        });

        window.addEventListener('keydown', this.handleKeyDown);
    },
    beforeUnmount() {
        window.removeEventListener('keydown', this.handleKeyDown);
    },
    template: `
        <div class="badge-wrapper" v-if="visible" :class="isSingleCard ? 'wrapper-single' : ''" @click.self="closeBadge">
            
            <!-- Одиночные удостоверения (ПР, ЕСС, ТРК, ВЧ, ФСИН) -->
            <div v-if="isSingleCard" class="badge-card-single">
                <div class="pravo-title">{{ doc.docTypeName || 'УДОСТОВЕРЕНИЕ СОТРУДНИКА' }}</div>
                
                <div class="pravo-content">
                    <div class="pravo-photo-container">
                        <img :src="'images/skin/' + doc.skinId + '.png'" class="skin-photo" alt="Skin" @error="handlePhotoError">
                    </div>

                    <div class="pravo-info-grid">
                        <div class="pravo-row">
                            <span class="pravo-label">Фамилия</span>
                            <span class="pravo-val uppercase">{{ doc.lastName || (doc.name ? doc.name.split(' ')[1] : '') || doc.name }}</span>
                        </div>
                        <div class="pravo-row">
                            <span class="pravo-label">Имя</span>
                            <span class="pravo-val uppercase">{{ doc.firstName || (doc.name ? doc.name.split(' ')[0] : '') }}</span>
                        </div>
                        <div class="pravo-row">
                            <span class="pravo-label">Пол</span>
                            <span class="pravo-val uppercase">{{ doc.gender || 'МУЖ' }}</span>
                        </div>

                        <div class="pravo-spacer"></div>

                        <div class="pravo-row">
                            <span class="pravo-label">Организация</span>
                            <span class="pravo-val">{{ doc.organization }}</span>
                        </div>
                        <div class="pravo-row">
                            <span class="pravo-label">Должность (звание)</span>
                            <span class="pravo-val">{{ doc.rank }}</span>
                        </div>
                        <div class="pravo-row">
                            <span class="pravo-label">Отдел</span>
                            <span class="pravo-val">{{ doc.department }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Двойные удостоверения (МВД, ФСБ) -->
            <div v-else class="badge-card" :class="'type-' + doc.type">
                
                <div class="badge-side badge-left">
                    <div v-if="doc.type === 'fsb'" class="side-left-text-wrap">
                        <span class="vertical-text">Действительно до {{ doc.validUntil }}</span>
                    </div>
                    
                    <div class="photo-container">
                        <img :src="'images/skin/' + doc.skinId + '.png'" class="skin-photo" alt="Skin" @error="handlePhotoError">
                        <img src="images/hologram.png" class="hologram" alt="Hologram">
                    </div>

                    <div v-if="doc.type === 'mvd'" class="mvd-center-brand">
                        <div class="mvd-title-red">МВД РОССИИ</div>
                        <div class="mvd-mkv-text">МКВ № <span class="mkv-num-red">{{ doc.mkvNum || doc.prkNum }}</span></div>
                    </div>

                    <div v-if="doc.type === 'fsb'" class="bottom-info-left">
                        <div class="prk-block">
                            <span class="prk-label">ПРК №</span>
                            <span class="prk-val">{{ doc.prkNum }}</span>
                        </div>
                        <div class="personal-num">
                            Л. № <strong>{{ doc.personalNum }}</strong>
                        </div>
                    </div>

                    <div v-if="doc.type === 'mvd'" class="mvd-left-info">
                        <div class="mvd-personal-num">
                            <span>Личный №</span>
                            <span class="num-underline">{{ doc.personalNum }}</span>
                        </div>
                        <div class="mvd-valid-block">
                            <div class="valid-title">Действительно</div>
                            <div class="valid-date"><span class="po-label">по</span> <span class="date-underline">{{ doc.validUntil }}</span></div>
                        </div>
                    </div>
                </div>

                <div class="badge-side badge-right">
                    <div v-if="doc.type === 'fsb'" class="header-banner">
                        {{ doc.orgTitle }}
                    </div>

                    <div v-if="doc.type === 'mvd'" class="mvd-header-title">
                        <div class="mvd-org-line1">{{ doc.orgTitle }}</div>
                        <div class="mvd-org-line2">{{ doc.orgSubTitle }}</div>
                        <div class="mvd-header-line"></div>
                    </div>

                    <div class="right-content">
                        <div class="doc-title">
                            {{ doc.docTypeName }} № <span :class="{'doc-num-red': doc.type === 'mvd'}">{{ doc.prkNum }}</span>
                        </div>

                        <div class="rank">{{ doc.rank }}</div>
                        <div class="full-name">{{ doc.name }}</div>

                        <div class="department-row">
                            <span class="dept-label">отдел</span>
                            <span class="dept-value">{{ doc.department }}</span>
                        </div>

                        <div class="permission-text">
                            {{ doc.permissionText }}
                        </div>

                        <div v-if="doc.type === 'mvd'" class="barcode-wrap">
                            <img src="images/barcode.svg" class="barcode-img" alt="Barcode">
                        </div>

                        <div class="signature-block">
                            <div class="signer-title">
                                <div class="signer-name-italic">{{ doc.signerTitle }}</div>
                                <div v-if="doc.type === 'mvd'" class="issue-date-underline">{{ doc.issueDate }}</div>
                            </div>
                            <div class="signature-text">wmz</div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    `
};

createApp(App).mount('#app');