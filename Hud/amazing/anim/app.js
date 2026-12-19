if (typeof window.cef === 'undefined') {
    window.cef = {
        events: {},
        on(event, cb) { this.events[event] = cb; },
        emit(event, ...args) { console.log(`[CEF EVENT] -> ${event}`, args); }
    };
}

const { createApp, ref, computed, onMounted } = Vue;

createApp({
    setup() {
        const visible = ref(false);
        const searchQuery = ref('');
        const favorites = ref([]);

        const categories = ref([
            { id: 'favorite', name: 'Избранное', icon: 'favorite.svg', color: '#ff2a6d' },
            { id: 'emotes', name: 'Эмоции', icon: 'emotes.svg', color: '#3296ff' },
            { id: 'dance', name: 'Танцы', icon: 'dance.svg', color: '#ffffff' },
            { id: 'gestures', name: 'Жесты', icon: 'gestures.svg', color: '#ffffff' },
            { id: 'other', name: 'Разное', icon: 'other.svg', color: '#ffffff' },
            { id: 'aggression', name: 'Агрессия', icon: 'aggression.svg', color: '#ffffff' },
            { id: 'relax', name: 'Отдых', icon: 'relax.svg', color: '#ffffff' },
            { id: 'exclusive', name: 'Эксклюзивные', icon: 'exclusive.svg', color: '#ffd232' }
        ]);

        const currentCategory = ref(categories.value[1]);

        const animations = ref([]);

        const filteredAnimations = computed(() => {
            return animations.value.filter(anim => {
                const matchesCategory = (currentCategory.value.id === 'favorite') 
                    ? favorites.value.includes(anim.id) 
                    : anim.cat === currentCategory.value.id;

                const matchesSearch = anim.name.toLowerCase().includes(searchQuery.value.toLowerCase());
                return matchesCategory && matchesSearch;
            });
        });

        const selectCategory = (cat) => {
            currentCategory.value = cat;
            searchQuery.value = '';
        };

        const isFavorite = (id) => favorites.value.includes(id);

        const toggleFavorite = (id) => {
            if (isFavorite(id)) {
                favorites.value = favorites.value.filter(fId => fId !== id);
            } else {
                favorites.value.push(id);
            }
            cef.emit("anim:updateFavorites", JSON.stringify(favorites.value));
        };

        const playAnimation = (anim) => {
            if (!anim.available) return;
            cef.emit("anim:play", String(anim.id));
        };

        const closeMenu = () => {
            visible.value = false;
            cef.emit("anim:close", "1");
        };

        onMounted(() => {
            cef.on("anim:toggle", (state) => { visible.value = !!(+state); if (visible.value) searchQuery.value = ""; });
            cef.on("anim:loadList", (json) => { try { animations.value = JSON.parse(json); } catch (e) {} });
            cef.on("anim:addList", (json) => { try { animations.value = animations.value.concat(JSON.parse(json)); } catch (e) {} });
            cef.on("anim:loadFavs", (json) => { try { const f = JSON.parse(json); favorites.value = Array.isArray(f) ? f : []; } catch (e) { favorites.value = []; } });

            window.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && visible.value) closeMenu();
            });
            cef.emit("anim:ready", "1");
        });

        return {
            visible,
            categories,
            currentCategory,
            searchQuery,
            filteredAnimations,
            selectCategory,
            isFavorite,
            toggleFavorite,
            playAnimation,
            closeMenu
        };
    }
}).mount('#app');