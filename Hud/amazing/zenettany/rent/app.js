if (typeof window.cef === 'undefined') {
    window.cef = {
        events: {},
        on(event, cb) { this.events[event] = cb; },
        emit(event, ...args) { console.log(`[CEF EVENT] -> ${event}`, args); }
    };
}

const { createApp, ref, computed, onMounted, onUnmounted } = Vue;

createApp({
    setup() {
        const visible = ref(false);
        const title = ref('В пути');
        const rate = ref('100₽/мин');
        const seconds = ref(0);
        let timer = null;

        const formattedTime = computed(() => {
            const mins = Math.floor(seconds.value / 60);
            const secs = seconds.value % 60;
            return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        });

        const toggleWidget = (state) => {
            visible.value = !!state;
            if (visible.value) {
                startTimer();
            } else {
                stopTimer();
            }
        };

        const updateData = (newRate, newTitle) => {
            if (newRate) rate.value = newRate;
            if (newTitle) title.value = newTitle;
        };

        const setTime = (sec) => {
            if (sec !== undefined) seconds.value = sec;
        };

        const startTimer = () => {
            if (timer) clearInterval(timer);
            timer = setInterval(() => {
                seconds.value++;
            }, 1000);
        };

        const stopTimer = () => {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        };

        onMounted(() => {
            cef.on("scooter:toggle", toggleWidget);
            cef.on("scooter:update", updateData);
            cef.on("scooter:setTime", setTime);
        });

        onUnmounted(() => {
            stopTimer();
        });

        return {
            visible,
            title,
            rate,
            formattedTime
        };
    }
}).mount('#app');