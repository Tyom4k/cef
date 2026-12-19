/**
 * Warehouse Interface Controller (Vue.js CDN)
 * Single block initialization with CEF event handling.
 */

if (typeof window.cef === 'undefined') {
  window.cef = {
    events: {},
    on(event, callback) {
      this.events[event] = callback;
    },
    emit(event, ...args) {
      if (this.events[event]) this.events[event](...args);
      console.log('[CEF EMIT]', event, args);
    }
  };
}

const app = new Vue({
  el: '#app',
  data: {
    visible: false,
    title: 'Склад',
    items: [
      { id: '24', reqs: [{ icon: 'ammo', val: 35 }] },
      { id: '27', reqs: [{ icon: 'ammo', val: 150 }] },
      { id: '34', reqs: [{ icon: 'ammo', val: 120 }] },
      { id: '31', reqs: [{ icon: 'ammo', val: 80 }] },
      { id: '22', reqs: [{ icon: 'ammo', val: 35 }] },
      { id: '29', reqs: [{ icon: 'ammo', val: 150 }] },
      { id: '83', reqs: [{ icon: 'ammo', val: 60 }] },
      { id: 'bronik', reqs: [] },
      { id: '10', reqs: [] },
      { id: '23', reqs: [{ icon: 'ammo', val: 30 }] },
      { id: 'adric', reqs: [] },
      { id: 'heal', name: 'Армейская аптечка', reqs: [] }
    ]
  },
  mounted() {
    window.addEventListener('keydown', this.handleKeyDown);

    window.cef.on('warehouse:open', this.openWarehouse);
    window.cef.on('WarehouseOpen', this.openWarehouse);
    window.cef.on('warehouse:hide', this.hideWarehouse);
    try { window.cef.emit('warehouse:ready', '1'); } catch (e) {}
    setTimeout(() => { if (!this.visible) try { window.cef.emit('warehouse:ready', '1'); } catch (e) {} }, 1200);
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
  },
  methods: {
    openWarehouse(title, itemsData) {
      this.title = title || 'Склад';

      let parsedItems = itemsData;
      if (typeof itemsData === 'string') {
        try {
          parsedItems = JSON.parse(itemsData);
        } catch (e) {
          console.error('[Warehouse] JSON parse error:', e);
          parsedItems = [];
        }
      }

      this.items = Array.isArray(parsedItems) ? parsedItems : [];
      this.visible = true;
    },
    takeItem(itemId) {
      if (window.cef && window.cef.emit) {
        window.cef.emit('OnWarehouseTakeItem', String(itemId));
      const c = event && event.currentTarget; if (c) { c.classList.add('zenettany__taken'); setTimeout(() => c.classList.remove('zenettany__taken'), 350); }
      } else {
        console.log('[CEF] Взять предмет:', itemId);
      }
    },
    closeWarehouse() {
      this.visible = false;
      if (window.cef && window.cef.emit) {
        window.cef.emit('CloseWarehouse');
      } else {
        console.log('[CEF] Закрытие окна');
      }
    },
    hideWarehouse() {
      this.visible = false;
    },
    handleKeyDown(event) {
      if (event.key === 'Escape' || event.keyCode === 27) {
        if (this.visible) {
          this.closeWarehouse();
        }
      }
    },
    onImageError(event) {
      event.target.style.opacity = '0.2';
    }
  }
});