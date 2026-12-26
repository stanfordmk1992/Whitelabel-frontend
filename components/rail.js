/* 元件:Rail — 全站唯一橫向列(取代舊 .rail / .rail--film / .rail--promo)。區塊標題 + 橫向可滑動軌道;
   PC 於滑過/聚焦時在標題右側顯示左右箭頭(滑鼠不便橫滑),手機只用觸控滑動。
   icon:可選,區塊標題左側的圖示(轉給 UI.sectionHeader);more:{ href, label }(可選)= 在最後多畫一張「更多」卡(連結,與遊戲圖塊同比例 845:1184);不給時外觀與行為不變。取哪幾款、要不要「更多」由呼叫端決定,元件只負責畫。
   variant:tile = 遊戲海報(PC 一列 7 張、手機約 3.5 張);promo = 活動小 Banner(PC 固定寬、手機約 1.2 張);vip = VIP 等級卡(固定寬 280px,手機約 1 張多一點、桌面約 3 張)。 */
(function () {
  UI.rail = function ({ title, icon, linkLabel, href, variant = 'tile', items = [], more } = {}) {
    const moreCard = more ? UI.h('a', { class: 'ui-rail__more', href: more.href }, UI.icon('chevR', 24), UI.h('span', null, more.label || UI.t('rail.more', '更多'))) : null;
    const track = UI.h('div', { class: `ui-rail__track ui-rail__track--${variant}` }, items, moreCard);
    const step = (dir) => track.scrollBy({ left: dir * track.clientWidth * 0.85, behavior: 'smooth' });
    const arrows = UI.h('span', { class: 'ui-rail__arrows' },
      UI.button({ icon: 'chevL', variant: 'ghost', size: 'sm', ariaLabel: UI.t('rail.left', '向左'), onClick: () => step(-1) }),
      UI.button({ icon: 'chevR', variant: 'ghost', size: 'sm', ariaLabel: UI.t('rail.right', '向右'), onClick: () => step(1) }));
    return UI.h('section', { class: 'ui-rail' }, UI.sectionHeader({ title, icon, linkLabel, href, tools: arrows }), track);
  };
})();
