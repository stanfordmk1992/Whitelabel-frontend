/* 元件:VipPerkPanel — VIP 頁「所選等級」的特權面板(REQ-0054)。level:等級物件或等級數字。
   面板標題下面沒有小標題(v1.4):先是保有的特權(低於本級各級的權益,勾號加名稱文字,一排),再是同一個清單的權益卡片(先提升、後新增:圖標加名稱加一句說明加「升級」或「新增」標籤);
   沒有項目的部分不顯示。卡片桌面(寬 960 以上)一列 3 個、手機一列 1 個,見 css。資料由 UI.vip.perkPanel / UI.vip.perkText 提供(R-01~R-03、R-08)。圖標 assets/vip/perk-<代碼>.svg(裝飾用,alt 空);
   載入失敗改顯示同尺寸的底色方塊(is-fallback),名稱與說明照常,版面不位移 */
(function () {
  UI.vipPerkPanel = function ({ level } = {}) {
    const { h } = UI, v = UI.vip;
    const lv = level && typeof level === 'object' ? level : v.at(level);
    const data = lv ? v.perkPanel(lv.vip_level) : null;
    const root = h('section', { class: 'ui-vipperk', 'data-vip-level': lv ? lv.vip_level : '' });
    if (!data) return root;
    const icon = (code) => {
      const wrap = h('span', { class: 'ui-vipperk__icon' });
      wrap.append(h('img', { src: `assets/vip/perk-${code}.svg`, alt: '', width: 48, height: 48, loading: 'lazy', decoding: 'async', draggable: 'false',
        onError: () => { wrap.classList.toggle('is-fallback', true); wrap.replaceChildren(); } }));
      return wrap;
    };
    const item = (code, upgraded) => {
      const t = v.perkText(code, upgraded);
      return h('li', { class: 'ui-vipperk__item', 'data-perk': code }, icon(code),
        h('div', { class: 'ui-vipperk__body' },
          h('div', { class: 'ui-vipperk__head' }, h('strong', { class: 'ui-vipperk__name' }, t.name),
            upgraded ? UI.badge({ label: UI.t('vip.panel.tag.upgrade', '升級'), tone: 'brand' }) : UI.badge({ label: UI.t('vip.panel.tag.added', '新增'), tone: 'new' })),
          h('p', { class: 'ui-vipperk__desc' }, t.desc)));
    };
    root.append(h('h3', { class: 'ui-vipperk__title' }, UI.t('vip.panel.title', '{name} 特權', { name: v.name(lv) })));
    if (data.keep.length) root.append(h('ul', { class: 'ui-vipperk__keep' }, data.keep.map((c) => h('li', null, UI.icon('check', 14), v.perkText(c, false).name))));
    if (data.upgrade.length || data.added.length) root.append(h('ul', { class: 'ui-vipperk__list' }, [...data.upgrade.map((c) => item(c, true)), ...data.added.map((c) => item(c, false))]));
    return root;
  };
})();
