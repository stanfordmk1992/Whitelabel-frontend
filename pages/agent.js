/* 頁面:代理計畫(全員代理制)— 每位會員自動擁有邀請碼與下線。顯示邀請碼與連結、各層下線與有效投注、佣金(每週結算後直接入帳真金錢包)、下線名單(遮罩)。
   層數與比例由商戶後台配置、受市場上限約束;Demo 資料為示意。舊網址 #/invite 同樣指向此頁。訪客先登入 */
Pages.agent = function () {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: '返回' });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, '代理計畫'),
      UI.callout({ icon: 'users', title: '登入後成為代理', cta: { label: '登入', onClick: () => Features.openAuth('login') } }));
  }
  const ag = MOCK.agent, link = `${location.origin}${location.pathname}#/home?ref=${ag.code}`;
  const members = ag.levels.reduce((s, l) => s + l.members, 0);
  const commissionOf = (l) => l.turnover * l.rate;
  return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, '代理計畫'),
    h('section', { class: 'invite-card' },
      h('span', { class: 'ui-member__cap' }, '我的邀請碼'), h('strong', { class: 'invite-code num' }, ag.code),
      h('div', { class: 'invite-acts' },
        UI.button({ label: '複製邀請碼', icon: 'copy', onClick: () => UI.copy(ag.code, '邀請碼') }),
        UI.button({ label: '複製邀請連結', icon: 'link', variant: 'secondary', onClick: () => UI.copy(link, '邀請連結') }))),
    h('section', null, UI.sectionHeader({ title: '佣金' }),
      h('div', { class: 'invite-stats' }, UI.statTile({ label: '本週待入帳', value: UI.money.usdt(ag.pending_week) }), UI.statTile({ label: '累計已入帳', value: UI.money.usdt(ag.paid_total) }))),
    h('section', null, UI.sectionHeader({ title: `我的下線(共 ${members} 人)` }),
      h('div', { class: 'li-group' }, ag.levels.map((l) => UI.listItem({ icon: 'users', title: `第 ${l.level} 層 · ${l.members} 人`, chevron: false,
        desc: `有效投注 ${UI.money.usdt(l.turnover)} · 佣金比例 ${(l.rate * 100).toFixed(0)}%`, trailing: UI.badge({ label: UI.money.usdt(commissionOf(l)), tone: 'brand' }) })))),
    h('section', null, UI.sectionHeader({ title: '下線名單' }),
      h('div', { class: 'li-group' }, ag.downlines.map((d) => UI.listItem({ icon: 'user', title: d.name, chevron: false, desc: `第 ${d.level} 層 · 加入 ${d.joined}`, meta: `投注 ${UI.money.usdt(d.turnover)}` })))),
    h('section', null, UI.sectionHeader({ title: '如何運作' }),
      UI.steps({ items: [{ title: '分享邀請碼或連結', desc: '每位會員都能邀請' }, { title: '好友註冊並完成驗證', desc: '綁定後不可自行更改上線' }, { title: '下線投注,逐層計佣', desc: '依有效投注額計算;對壓與被風控標記的局不計入' }, { title: `每週結算,入帳${ag.wallet}`, desc: '佣金直接入帳,不經獎金帳戶、無流水要求' }] })),
    UI.callout({ icon: 'shield', title: '規則說明', desc: `${ag.cap_notice};同一裝置、IP 或身分資料視為同一會員,不得自我邀請。` }));
};
