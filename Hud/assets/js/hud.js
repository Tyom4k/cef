window.__msk=window.__msk||function(t){var d=(t==null)?new Date():new Date(t);return new Date(d.getTime()+(d.getTimezoneOffset()+180)*60000)};
const HUD_CONFIG = {
  DATE_UPDATE_INTERVAL_MS: 500,
};

const numberFormatter = new Intl.NumberFormat('ru-RU');

window.hudApp = new Vue({
  el: "#app",
  data: {
    active: true,
    reports: -1, // Declared before first Vue render; -1 hides the counter for regular players.
    health: 160,
    armour: 160,
    id: 777,
    name: "Zenettany",
    currentDate: "",
    currentTime: "",
    wanted: 3,
    money: 987654,
    weapon: 24,
    ammo: "12/48",
    isAdmin: true,

    roulette: {
      visible: false,
      secondsLeft: 0,
      rolls: 0
    },

    radar: {
      active: true,
      location: "Вокзал пгт. Батырево",
      street: "ул. Ленина 2"
    },

    hints: [
      { key: "F1", text: "Помощь" },
      { key: "F6", text: "Чат" }
    ]
  },

  computed: {
    healthIcon() {
      return this.health >= 150 ? 'assets/images/gm-health.png' : 'assets/images/health.png';
    },

    armourIcon() {
      return this.armour >= 160 ? 'assets/images/gm-armour.png' : 'assets/images/armour.png';
    },

    isWeaponFire() {
      return (this.weapon >= 22 && this.weapon <= 38) || this.weapon === 41 || this.weapon === 42;
    },

    idClass() {
      return {
        'admin-id': this.isAdmin,
        'user-id': !this.isAdmin
      };
    },

    formattedName() {
      return this.name ? this.name.replace(/_/g, ' ') : '';
    },

    rouletteTimeText() {
      if(this.roulette.rolls>0)return 'Доступно: '+this.roulette.rolls;
      const s=Math.max(0,Math.floor(this.roulette.secondsLeft));
      return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
    }
  },

  methods: {
    formatNumber(value) {
      return numberFormatter.format(value);
    },

    updateDateTime() {
      const now = window.__msk();
      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = String(now.getFullYear()).slice(-2);
      this.currentDate = `${day}.${month}.${year}`;

      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      this.currentTime = `${hours}:${minutes}:${seconds}`;
    }
  },

  mounted() {
    this.updateDateTime();
    setInterval(() => this.updateDateTime(), HUD_CONFIG.DATE_UPDATE_INTERVAL_MS);

    if (typeof cef === 'undefined' || !cef.on) return;

    cef.emit("game:hud:setComponentVisible", "interface", false);
    cef.emit("game:hud:setComponentVisible", "radar", true);

    cef.on("Lethality(executeEvent['main.hud.active'])", (v) => { this.active = Boolean(v); });
    cef.on("Lethality(executeEvent['main.hud.update'])", (cash, name, id) => {
      this.money = cash;
      this.name = name;
      this.id = id;
    });
    cef.on("Lethality(executeEvent['main.hud.admin'])", (v) => { this.isAdmin = Boolean(v); });
    cef.on("Lethality(executeEvent['main.hud.wanted'])", (v) => { this.wanted = v; });

    cef.on('roulette:state', (raw) => {const v=String(raw).split('|');this.roulette.rolls=Math.max(0,+v[0]||0);});
    cef.on('roulette:setSeconds', (sec) => { this.roulette.secondsLeft = parseInt(sec, 10) || 0; });
    cef.on('roulette:setVisible', (toggle) => { this.roulette.visible = toggle; });

    cef.on("Lethality(executeEvent['main.radar.active'])", (v) => {
      this.radar.active = Boolean(v);
      cef.emit("game:hud:setComponentVisible", "radar", Boolean(v));
    });
    cef.on("Lethality(executeEvent['main.radar.location'])", (loc) => { this.radar.location = loc; });
    cef.on("Lethality(executeEvent['main.radar.street'])", (str) => { this.radar.street = str; });
    cef.on("Lethality(executeEvent['main.hints.set'])", (data) => {
      this.hints = typeof data === 'string' ? JSON.parse(data) : data;
    });
    cef.on("Lethality(executeEvent['main.hints.clear'])", () => { this.hints = []; });
  }
});

if (typeof cef !== 'undefined') {
  cef.emit("game:hud:setComponentVisible", "interface", false);
  cef.emit("game:hud:setComponentVisible", "radar", true);
  cef.emit("game:data:pollPlayerStats", true, 50);

  cef.on("game:data:playerStats", (hp, maxHp, arm, breath, wanted, weapon, ammo, maxAmmo, money, speed) => {
    window.hudApp.health = Math.round(hp);
    window.hudApp.armour = Math.round(arm);
    window.hudApp.weapon = weapon;
    const remainingAmmo = Math.max(0, maxAmmo - ammo);
    window.hudApp.ammo = `${ammo}/${remainingAmmo}`;

    if (typeof state !== 'undefined') state.speed = speed;
    if (typeof updateSpeedometer === 'function') updateSpeedometer();
  });
}