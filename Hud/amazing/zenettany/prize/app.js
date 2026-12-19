new Vue({
    el: '#app',
    data: {
        visible: false,
        secondsLeft: 59
    },
    computed: {
        timeText() {
            if (this.secondsLeft <= 0) {
                return 'ГОТОВО';
            }

            if (this.secondsLeft < 60) {
                return `${this.secondsLeft} сек.`;
            }

            const hours = Math.floor(this.secondsLeft / 3600);
            const minutes = Math.floor((this.secondsLeft % 3600) / 60);

            let result = '';
            if (hours > 0) {
                result += `${hours} ч. `;
            }
            if (minutes > 0 || hours === 0) {
                result += `${minutes} мин.`;
            }

            return result.trim();
        }
    },
    methods: {
        setSeconds(sec) {
            this.secondsLeft = parseInt(sec, 10) || 0;
        },
        show() {
            this.visible = true;
        },
        hide() {
            this.visible = false;
        }
    },
    mounted() {
        if ('cef' in window && window.cef) {
            cef.on('roulette:setSeconds', (sec) => {
                this.setSeconds(sec);
            });
            cef.on('roulette:setVisible', (toggle) => {
                this.visible = toggle;
            });
        }
    }
});