/* 元件:VipBadge — 全站唯一的 VIP 等級徽章(固定 36×36)。level:等級物件(MOCK.vipLevels 的一筆)或等級數字。
   圖檔載入失敗時改顯示同尺寸的圓形底加等級數字,版面不位移(全站第一個圖片失敗處理)。loading:'eager'(側欄、摘要)或 'lazy'(軌道內) */
(function () {
  UI.vipBadge = function ({ level, loading = 'lazy' } = {}) {
    const lv = level && typeof level === 'object' ? level : UI.vip.at(level);
    const no = lv ? lv.vip_level : '';
    const wrap = UI.h('span', { class: 'ui-vipbadge', role: 'img', 'aria-label': lv ? UI.vip.name(lv) : 'VIP' });
    const fallback = () => { wrap.classList.add('is-fallback'); wrap.replaceChildren(UI.h('span', { class: 'ui-vipbadge__num', 'aria-hidden': 'true' }, String(no))); };
    if (!lv || !lv.badge_url) { fallback(); return wrap; }
    wrap.append(UI.h('img', { src: lv.badge_url, alt: '', width: 36, height: 36, loading, decoding: 'async', draggable: 'false', onError: fallback }));
    return wrap;
  };
})();
