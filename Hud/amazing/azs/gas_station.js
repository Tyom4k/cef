const { createApp, ref, computed, onMounted } = Vue;

const app = createApp({
    setup() {
        const visible = ref(false);

        const maxCapacity = ref(60); 
        const currentAmount = ref(17); 
        const selectedLitres = ref(12);

        const fuelList = ref([
            { id: '92', name: 'АИ-92', price: 126, type: 'gasoline', image: 'images/gas-92.png', color: '#8bc34a', recommended: true, disabled: false },
            { id: '95', name: 'АИ-95', price: 135, type: 'gasoline', image: 'images/gas-95.png', color: '#e53935', recommended: false, disabled: false },
            { id: '98', name: 'АИ-98', price: 144, type: 'gasoline', image: 'images/gas-98.png', color: '#546e7a', recommended: false, disabled: false },
            { id: 'diesel', name: 'Дизель', price: 153, type: 'gasoline', image: 'images/diesel.png', color: '#fb8c00', recommended: false, disabled: false },
            { id: 'eco', name: 'ЭКО', price: 162, type: 'electric', image: 'images/electric.png', color: 'transparent', recommended: false, disabled: true }
        ]);

        const selectedFuelId = ref('98');

        const activeFuel = computed(() => {
            return fuelList.value.find(f => f.id === selectedFuelId.value) || fuelList.value[0];
        });

        const isElectric = computed(() => activeFuel.value.type === 'electric');

        const maxRefuelPossible = computed(() => maxCapacity.value - currentAmount.value);

        const sliderPercent = computed(() => {
            if (maxRefuelPossible.value === 0) return 0;
            return (selectedLitres.value / maxRefuelPossible.value) * 100;
        });

        const totalPrice = computed(() => selectedLitres.value * activeFuel.value.price);
        const fullTankPrice = computed(() => maxRefuelPossible.value * activeFuel.value.price);

        const formatPrice = (val) => {
            if (!val) return "0";
            return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        };

        const selectFuel = (fuel) => {
            if (fuel.disabled) return;
            selectedFuelId.value = fuel.id;

            if (selectedLitres.value > maxRefuelPossible.value) {
                selectedLitres.value = maxRefuelPossible.value;
            }


        };

        const setFullTank = () => {
            selectedLitres.value = maxRefuelPossible.value;
            refuel();
        };

        const refuel = () => {
            if (selectedLitres.value < 1) return;
            emitServer('gasstation:refuel', {
                fuelId: activeFuel.value.id,
                amount: selectedLitres.value,
                price: totalPrice.value
            });
        };

        const closeUI = () => {
            visible.value = false;
            emitServer('gasstation:close', {});
        };

        const emitServer = (eventName, data) => {
            if (typeof cef !== 'undefined' && typeof cef.emit === 'function') {
                cef.emit(eventName, JSON.stringify(data));
            } else {
                console.log(`[CEF EMIT]: ${eventName}`, data);
            }
        };

        const showUI = () => {
            visible.value = true;
            window.focus();
        };

        window.testGasStation = {
            show() {
                maxCapacity.value = 40;
                currentAmount.value = 17;
                selectedLitres.value = 12;
                selectedFuelId.value = '98';
                showUI();
            },
            hide() { visible.value = false; }
        };

        onMounted(() => {
            document.addEventListener('keydown', (e) => { if (visible.value && (e.key === 'Escape' || e.keyCode === 27)) closeUI(); });
            if (typeof cef !== 'undefined' && typeof cef.on === 'function') {
                cef.on('gasstation:show', (data) => {
                    if (data) {
                        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
                        if (parsed.fuels) fuelList.value = parsed.fuels;
                        if (parsed.maxCapacity) maxCapacity.value = parsed.maxCapacity;
                        if (parsed.currentAmount != null) currentAmount.value = parsed.currentAmount;
                        if (parsed.selectedFuelId) selectedFuelId.value = parsed.selectedFuelId;
                    }
                    selectedLitres.value = maxCapacity.value - currentAmount.value;
                    showUI();
                });

                cef.on('gasstation:hide', () => {
                    visible.value = false;
                });
                emitServer('gasstation:ready', {});
            }
        });

        return {
            visible,
            fuelList,
            selectedFuelId,
            activeFuel,
            isElectric,
            maxCapacity,
            currentAmount,
            selectedLitres,
            maxRefuelPossible,
            sliderPercent,
            totalPrice,
            fullTankPrice,
            formatPrice,
            selectFuel,
            setFullTank,
            refuel,
            closeUI
        };
    },
template: `
    <div v-if="visible" class="zenettany__wrapper">

        <div class="zenettany__header">
            <div class="zenettany__title">Колонка АЗС</div>
            <div class="zenettany__close-button" @click="closeUI">✕</div>
        </div>

        <div class="zenettany__cards-container">
            <div 
                v-for="fuel in fuelList" 
                :key="fuel.id"
                class="zenettany__card-item"
                :class="{ 
                    'zenettany__card-item--active': selectedFuelId === fuel.id, 
                    'zenettany__card-item--disabled': fuel.disabled 
                }"
                @click="selectFuel(fuel)"
            >
                <div class="zenettany__card-line" :style="{ backgroundColor: fuel.color }"></div>

                <div class="zenettany__card-badge" :class="{
                    'zenettany__card-badge--recommended': fuel.recommended,
                    'zenettany__card-badge--disabled': fuel.disabled
                }">
                    <span v-if="fuel.disabled" style="display:flex;align-items:center;">
                        <svg class="zenettany__lightning-icon" viewBox="0 0 10 14" xmlns="http://www.w3.org/2000/svg">
                            <path d="M0 8l6-8v5h4l-6 8V8H0z"/>
                        </svg>
                        Недоступно
                    </span>
                    <span v-else-if="fuel.recommended">Рекомендуется</span>
                </div>

                <div class="zenettany__card-preview">
                    <img :src="fuel.image" :alt="fuel.name">
                </div>

                <div class="zenettany__card-info-box">
                    <div class="zenettany__card-title">{{ fuel.name }}</div>
                    <div class="zenettany__card-price">
                        ₽ {{ fuel.price }} / {{ fuel.type === 'electric' ? 'кВт' : 'литр' }}
                    </div>
                </div>

                <div class="zenettany__card-button">
                    {{ selectedFuelId === fuel.id ? 'Выбрано' : 'Выбрать' }}
                </div>
            </div>
        </div>

        <div class="zenettany__footer">
            <div class="zenettany__stats-group">
                <div class="zenettany__selected-box">
                    <span class="zenettany__stat-label">Выбрано</span>
                    <span class="zenettany__stat-value">{{ activeFuel.name }}</span>
                </div>

                <div class="zenettany__stat-column">
                    <span class="zenettany__stat-label">{{ isElectric ? 'Заряжено' : 'Заправлено' }}</span>
                    <span class="zenettany__stat-value">{{ currentAmount }} {{ isElectric ? 'кВт' : 'л' }}</span>
                </div>

                <input 
                    type="range" 
                    class="zenettany__slider-track"
                    v-model.number="selectedLitres"
                    :min="1"
                    :max="maxRefuelPossible"
                    :style="{ background: \`linear-gradient(to right, #fb8c00 \${sliderPercent}%, #2d3038 \${sliderPercent}%)\` }"
                >

                <div class="zenettany__stat-column zenettany__stat-column--align-right">
                    <span class="zenettany__stat-label">{{ isElectric ? 'Зарядить' : 'Заправить' }}</span>
                    <span class="zenettany__stat-value">{{ selectedLitres }} {{ isElectric ? 'кВт' : 'л' }}</span>
                </div>
            </div>

            <div class="zenettany__action-buttons">
                <button class="zenettany__button zenettany__button--full" @click="setFullTank">
                    <div class="zenettany__hex-badge">
                        <svg class="zenettany__hex-bg" viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 0L23.2487 6.5V19.5L12 26L0.751289 19.5V6.5L12 0Z" />
                        </svg>
                        <span class="zenettany__hex-text">₽</span>
                    </div>
                    <div class="zenettany__button-content">
                        <span class="zenettany__button-title">{{ isElectric ? 'Полный заряд' : 'Полный бак' }}</span>
                        <span class="zenettany__button-subtitle">₽ {{ formatPrice(fullTankPrice) }} ({{ maxRefuelPossible }} {{ isElectric ? 'кВт' : 'л' }})</span>
                    </div>
                </button>

                <button class="zenettany__button zenettany__button--submit" @click="refuel">
                    <div class="zenettany__hex-badge">
                        <svg class="zenettany__hex-bg" viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 0L23.2487 6.5V19.5L12 26L0.751289 19.5V6.5L12 0Z" />
                        </svg>
                        <span class="zenettany__hex-text">₽</span>
                    </div>
                    <div class="zenettany__button-content">
                        <span class="zenettany__button-title">{{ isElectric ? 'Зарядить' : 'Заправить' }}</span>
                        <span class="zenettany__button-subtitle">₽ {{ formatPrice(totalPrice) }} ({{ selectedLitres }} {{ isElectric ? 'кВт' : 'л' }})</span>
                    </div>
                </button>
            </div>
        </div>
    </div>
`
});

app.mount('#app');