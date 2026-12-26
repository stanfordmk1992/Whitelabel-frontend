/* 元件:VipLevelCard — 單一 VIP 等級卡。level:等級物件;state:'unlocked' | 'current' | 'locked' | null(訪客沒有狀態)。
   內容只有三塊(REQ-0054):升到本級所需經驗、經驗取得方式(五項名稱,不含數字,見 UI.vip.expWays)、保級線。權益改由下方的 UI.vipPerkPanel 顯示。
   onSelect:有傳才可點選(整張 article 加 role="button"、tabindex、aria-pressed,Enter 與空白鍵也能選);selected:初始是否為選取中(is-active)。
   選取只存在畫面上:由呼叫端在選取改變時對每張卡呼叫 UI.vipLevelCard.select(卡片節點, 是否選取中)。「目前等級」(is-current)與選取(is-active)各自獨立。 */
(function () {
  const WAY_ICONS = ['receipt', 'wallet', 'gift', 'calendar', 'users']; /* 與 UI.vip.expWays() 的順序對應:流水、存款、活動、簽到、邀請 */
  UI.vipLevelCard = function ({ level, state = null, loading = 'lazy', onSelect = null, selected = false } = {}) {
    const { h } = UI, v = UI.vip, no = level.vip_level;
    const line = v.keepLine(no), fmt = v.formatExp;
    const stateBadge = state === 'current' ? UI.badge({ label: UI.t('vip.card.current', '目前等級'), tone: 'brand' })
      : state === 'unlocked' ? UI.badge({ label: UI.t('vip.card.unlocked', '已解鎖'), tone: 'new' })
        : state === 'locked' ? h('span', { class: 'ui-badge ui-vipcard__lock' }, UI.icon('lock', 12), UI.t('vip.card.locked', '待解鎖')) : null;
    const row = (k, val) => h('div', { class: 'ui-vipcard__row' }, h('dt', null, k), h('dd', { class: 'num' }, val));
    const pick = () => onSelect(level);
    const select = typeof onSelect === 'function' ? {
      role: 'button', tabindex: '0', 'aria-pressed': selected ? 'true' : 'false', onClick: pick,
      onKeydown: (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); pick(); } },
    } : {};
    return h('article', { class: `ui-vipcard${state ? ` is-${state}` : ''}${selected ? ' is-active' : ''}`, 'data-vip-level': no, ...select },
      h('header', { class: 'ui-vipcard__head' }, UI.vipBadge({ level, loading }), h('strong', { class: 'ui-vipcard__name' }, v.name(level)), stateBadge),
      h('dl', { class: 'ui-vipcard__rows' }, row(UI.t('vip.card.expneed', '升到本級所需經驗'), fmt(level.exp_need))),
      h('div', { class: 'ui-vipcard__sec' }, h('h3', null, UI.t('vip.card.ways', '經驗取得方式')),
        h('ul', { class: 'ui-vipcard__ways' }, v.expWays().map((name, i) => h('li', { class: 'ui-vipcard__way' }, UI.icon(WAY_ICONS[i], 14), h('span', null, name))))),
      h('dl', { class: 'ui-vipcard__rows' }, row(UI.t('vip.card.keepline', '保級線'), line == null ? UI.t('vip.card.nodrop', '不降級') : fmt(line))));
  };
  /* 切換一張卡的選取狀態(只動 is-active 與 aria-pressed;沒有 onSelect 的卡沒有 aria-pressed,不加) */
  UI.vipLevelCard.select = function (el, on) {
    el.classList.toggle('is-active', !!on);
    if (el.getAttribute('aria-pressed') != null) el.setAttribute('aria-pressed', on ? 'true' : 'false');
  };
})();
