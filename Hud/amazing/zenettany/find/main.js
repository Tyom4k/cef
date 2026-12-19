const { createApp, ref, computed, nextTick, onMounted, onUnmounted } = Vue;

createApp({
    setup() {
        const visible = ref(false);
    
        const orgTitle = ref('');
        const orgSubtitle = ref('');
        const members = ref([]);
        const customTags = ref({
            dismiss: ["Нарушение устава", "Неактив", "Собственное желание", "Прогул"],
            warn: ["Нарушение устава", "Опоздание", "Неисполнение приказа", "Н/У"]
        });
        const filterStatus = ref('all');
        const filterRank = ref('all');
        const filterDept = ref('all');
        const activeDropdown = ref(null);
        const activePhoneMenuId = ref(null);
        const selectedMember = ref(null);
        const overlayRect = ref(null);
        const activeModal = ref(null);
        const punishReason = ref('');
        const modalInput = ref(null);
        const statusMap = {
            working: { text: 'На работе', cls: 'working' },
            vacation: { text: 'На выходном', cls: 'vacation' },
            suspended: { text: 'Отстранён', cls: 'suspended' }
        };
        const availableRanks = computed(() => [...new Set(members.value.map(m => m.rank))]);
        const availableDepts = computed(() => [...new Set(members.value.map(m => m.dept))]);
        const filteredMembers = computed(() => {
            return members.value.filter(m => {
                const matchS = filterStatus.value === 'all' || m.status === filterStatus.value;
                const matchR = filterRank.value === 'all' || m.rank === filterRank.value;
                const matchD = filterDept.value === 'all' || m.dept === filterDept.value;
                return matchS && matchR && matchD;
            });
        });
        const overlayStyle = computed(() => {
            if (!overlayRect.value) return {};
            return {
                left: `${overlayRect.value.left}px`,
                top: `${overlayRect.value.top}px`,
                width: `${overlayRect.value.width}px`,
                height: `${overlayRect.value.height}px`
            };
        });
        const currentModalTags = computed(() => customTags.value[activeModal.value] || []);

        const openPanel = (payload) => {
            let data = typeof payload === 'string' ? JSON.parse(payload) : payload;
            
            if (data) {
                orgTitle.value = data.title || 'Организация';
                orgSubtitle.value = data.subtitle || 'Список сотрудников';
                members.value = data.members || [];
                if (data.tags) {
                    customTags.value = { ...customTags.value, ...data.tags };
                }
            }

            visible.value = true;
            if (typeof cef !== 'undefined') {
                cef.set_focus(true);
            }
        };

        const closePanel = () => {
            visible.value = false;
            closeOverlay();
            closeModal();
            activePhoneMenuId.value = null;
            activeDropdown.value = null;
            if (typeof cef !== 'undefined') {
                cef.set_focus(false);
                cef.emit('game:CallbackOrgPanelClosed');
            }
        };

        const countByStatus = (st) => members.value.filter(m => m.status === st).length;
        const getStatusText = (st) => statusMap[st]?.text || st;
        const getStatusClass = (st) => statusMap[st]?.cls || '';

        const getStatusFilterLabel = () => {
            if (filterStatus.value === 'all') return 'Все статусы';
            return statusMap[filterStatus.value]?.text || filterStatus.value;
        };

        const toggleDropdown = (name) => {
            activeDropdown.value = activeDropdown.value === name ? null : name;
            activePhoneMenuId.value = null;
        };

        const togglePhoneMenu = (memberId, event) => {
            event.stopPropagation();
            activePhoneMenuId.value = activePhoneMenuId.value === memberId ? null : memberId;
            activeDropdown.value = null;
            closeOverlay();
        };

        const callPhone = (phone) => {
            if (typeof cef !== 'undefined') {
                cef.emit('game:CallbackMemberCallPhone', phone);
            }
            activePhoneMenuId.value = null;
        };

        const setFilter = (type, val) => {
            if (type === 'rank') filterRank.value = val;
            if (type === 'dept') filterDept.value = val;
            if (type === 'status') filterStatus.value = val;
            activeDropdown.value = null;
        };

        const resetFilters = () => {
            filterRank.value = 'all';
            filterDept.value = 'all';
            filterStatus.value = 'all';
        };

        const selectMember = (member, event) => {
            activePhoneMenuId.value = null;
            activeDropdown.value = null;
            selectedMember.value = member;
            const rect = event.currentTarget.getBoundingClientRect();
            overlayRect.value = {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height
            };
        };

        const closeOverlay = () => {
            selectedMember.value = null;
            overlayRect.value = null;
        };

        const openModal = (type) => {
            activeModal.value = type;
            punishReason.value = '';
            closeOverlay();
            nextTick(() => {
                if (modalInput.value) modalInput.value.focus();
            });
        };

        const closeModal = () => {
            activeModal.value = null;
        };

        const submitPunish = () => {
            if (!punishReason.value.trim() || !selectedMember.value) return;
            
            if (typeof cef !== 'undefined') {
                if (activeModal.value === 'dismiss') {
                    cef.emit('game:CallbackMemberDismiss', selectedMember.value.id, punishReason.value);
                } else {
                    cef.emit('game:CallbackMemberWarn', selectedMember.value.id, punishReason.value);
                }
            }
            closeModal();
        };

        const emitPromote = () => {
            if (selectedMember.value && typeof cef !== 'undefined') {
                cef.emit('game:CallbackMemberPromote', selectedMember.value.id);
            }
            closeOverlay();
        };

        const emitDemote = () => {
            if (selectedMember.value && typeof cef !== 'undefined') {
                cef.emit('game:CallbackMemberDemote', selectedMember.value.id);
            }
            closeOverlay();
        };

        const handleGlobalClick = () => {
            activeDropdown.value = null;
            activePhoneMenuId.value = null;
            closeOverlay();
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (activeModal.value) closeModal();
                else if (selectedMember.value) closeOverlay();
                else if (activePhoneMenuId.value) activePhoneMenuId.value = null;
                else if (visible.value) closePanel();
            }
        };

        const handleCustomDevShow = (e) => openPanel(e.detail);
        const handleCustomDevHide = () => closePanel();

        onMounted(() => {
            window.addEventListener('keydown', handleKeyDown);
            window.addEventListener('dev:showOrgPanel', handleCustomDevShow);
            window.addEventListener('dev:hideOrgPanel', handleCustomDevHide);

            if (typeof cef !== 'undefined') {
                cef.on('org:showPanel', (payload) => openPanel(payload));
                cef.on('org:hidePanel', () => closePanel());
            }
        });

        onUnmounted(() => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('dev:showOrgPanel', handleCustomDevShow);
            window.removeEventListener('dev:hideOrgPanel', handleCustomDevHide);
        });

        return {
            visible,
            orgTitle,
            orgSubtitle,
            members,
            filterStatus,
            filterRank,
            filterDept,
            activeDropdown,
            activePhoneMenuId,
            selectedMember,
            overlayRect,
            overlayStyle,
            activeModal,
            punishReason,
            modalInput,
            currentModalTags,
            availableRanks,
            availableDepts,
            filteredMembers,
            openPanel,
            closePanel,
            countByStatus,
            getStatusText,
            getStatusClass,
            getStatusFilterLabel,
            toggleDropdown,
            togglePhoneMenu,
            callPhone,
            setFilter,
            resetFilters,
            selectMember,
            closeOverlay,
            openModal,
            closeModal,
            submitPunish,
            emitPromote,
            emitDemote,
            handleGlobalClick
        };
    }
}).mount('#c-members-app');


(() => {
    if (typeof window.cef === 'undefined') {
        window.cef = {
            set_focus: (s) => console.log(`[CEF FOCUS] ${s}`),
            emit: (name, ...a) => console.log(`[CEF EMIT] ${name}`, a),
            on: () => {}
        };
    }
})();
