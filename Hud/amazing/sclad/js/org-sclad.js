/* Склады ФСБ и ППС/ГАИ. Ключи предметов совпадают с обработчиками в моде:
 * ФСБ  -> cef.emit('fsb:take', key) / cef.emit('fsb:close')   (OnFsbWarehouseTake_CEF)
 * ППС  -> cef.emit('pps:take', key) / cef.emit('pps:close')   (OnPoliceWarehouseTake_CEF)
 */
if (typeof window.cef === 'undefined') {
  window.cef = { on() {}, emit(e, ...a) { console.log('[cef.emit]', e, a); }, set_focus() {} };
}
(function () {
  const org = document.body.dataset.org;
  const ITEMS = {
    fsb: {
      title: 'Склад ФСБ',
      items: [
        { key: 'svd',          img: '34',     name: 'СВД ПСО',            ammo: 50 },
        { key: 'aks74u',       img: '29',     name: 'АКС-74У',            ammo: 150 },
        { key: 'saiga',        img: '27',     name: 'Сайга',              ammo: 60 },
        { key: 'as_val',       img: '31',     name: 'АС «Вал»',           ammo: 100 },
        { key: 'vss_vintorez', img: '33',     name: 'ВСС «Винторез»',     ammo: 120 },
        { key: 'ap_stechkina', img: '22',     name: 'АП Стечкина',        ammo: 40 },
        { key: 'tt_pistol',    img: '24',     name: 'Пистолет ТТ',        ammo: 35 },
        { key: 'baton',        img: '10',     name: 'Резиновая дубинка' },
        { key: 'armor',        img: 'bronik', name: 'Бронежилет' },
        { key: 'medkit',       img: 'heal',   name: 'Армейская аптечка' },
        { key: 'adric',        img: 'adric',  name: 'Адреналин' },
        { key: 'energy_drink', img: 'energy-drink', name: 'Энергетик' },
        { key: 'repkit',       img: 'repkit', name: 'Ремкомплект' }
      ]
    },
    pps: {
      title: 'Склад ППС / ГАИ',
      items: [
        { key: 'tt_pistol',    img: '24',     name: 'Пистолет ТТ',        ammo: 35 },
        { key: 'taser',        img: '23',     name: 'Тайзер',             ammo: 10 },
        { key: 'aks74u',       img: '29',     name: 'АКС-74У',            ammo: 150 },
        { key: 'saiga',        img: '27',     name: 'Сайга',              ammo: 60 },
        { key: 'as_val',       img: '31',     name: 'АС «Вал»',           ammo: 100 },
        { key: 'svd',          img: '34',     name: 'СВД ПСО',            ammo: 50 },
        { key: 'baton',        img: '10',     name: 'Резиновая дубинка' },
        { key: 'baton_police', img: '12',     name: 'Жезл' },
        { key: 'armor',        img: 'bronik', name: 'Бронежилет' },
        { key: 'medkit',       img: 'heal',   name: 'Аптечка' }
      ]
    }
  }[org];

  new Vue({
    el: '#app',
    data: { visible: true, title: ITEMS.title, items: ITEMS.items },
    mounted() {
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.close(); });
      cef.on('warehouse:hide', () => { this.visible = false; });
      cef.set_focus && cef.set_focus(true);
    },
    methods: {
      take(key) { cef.emit(org + ':take', key); },
      close() { this.visible = false; cef.emit(org + ':close'); }
    }
  });
})();
