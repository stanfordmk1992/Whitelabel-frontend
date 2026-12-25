/* 元件:MemberCard — 個人中心資訊卡(姓名、VIP 等級與進度(讀 UI.vip 算出,與 VIP 頁一致)、下一級權益、驗證狀態、錢包合併估值,點擊進錢包二級頁)。名稱下一行是「UID <uid>」加複製按鈕(REQ-0029;按鈕不放在連結裡) */
(function () {
  UI.memberCard = function () {
    const m = MOCK.member, vip = UI.vip.summary(m.vip) || { name: 'VIP', percent: 0, top: true, up: null };
    return UI.h('section', { class: 'ui-member', 'aria-label': '會員資訊' },
      UI.h('div', { class: 'ui-member__head' },
        UI.h('span', { class: 'ui-member__avatar', 'aria-hidden': 'true' }, m.name.slice(0, 1)),
        UI.h('div', { class: 'ui-member__who' }, UI.h('strong', null, m.name), UI.h('div', { class: 'ui-member__uid' }, UI.h('span', { class: 'ui-member__id' }, `UID ${m.uid}`),
          UI.button({ icon: 'copy', variant: 'ghost', size: 'sm', ariaLabel: '複製 UID', onClick: () => UI.copy(m.uid, 'UID ') }))),
        UI.badge({ label: vip.name, tone: 'brand' }),
        UI.badge({ label: m.kyc_level >= m.kyc_required ? '已驗證' : '待驗證' })),
      UI.progress({ label: vip.top ? '保級進度' : `距離 ${UI.vip.name(vip.up)}`, value: vip.percent, valueText: `${vip.percent}%` }),
      UI.h('p', { class: 'ui-member__perks' }, vip.top ? UI.h('span', { class: 'ui-member__cap' }, '已是最高等級') : [UI.h('span', { class: 'ui-member__cap' }, `升至 ${UI.vip.name(vip.up)} 可獲得`), vip.up.perks.join('、')]),
      UI.h('a', { class: 'ui-member__wallet', href: '#/wallet', 'aria-label': '進入錢包' },
        UI.h('span', { class: 'ui-member__bal' }, UI.h('span', { class: 'ui-member__cap' }, '錢包合併估值'),
          UI.h('strong', { class: 'num' }, UI.money.number(UI.money.total(), 'USDT'), UI.h('span', { class: 'ui-member__unit' }, ' USDT'))),
        UI.icon('chevR', 18)));
  };
})();
