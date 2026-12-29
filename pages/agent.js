/* 頁面:代理計畫(全員代理制)— 每位會員自動擁有邀請碼與下線。顯示邀請碼與連結、各層下線與有效投注、佣金(每週結算後直接入帳真金錢包)、下線名單(遮罩)。
   層數與比例由商戶後台配置、受市場上限約束;Demo 資料為示意。舊網址 #/invite 同樣指向此頁。訪客先登入 */
Pages.agent = function () {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, UI.t('nav.agent', '代理計畫')),
      UI.callout({ icon: 'users', title: UI.t('agent.login.title', '登入後成為代理'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const ag = MOCK.agent, link = `${location.origin}${location.pathname}#/home?ref=${ag.code}`;
  const members = ag.levels.reduce((s, l) => s + l.members, 0);
  const commissionOf = (l) => l.turnover * l.rate;
  return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, UI.t('nav.agent', '代理計畫')),
    h('section', { class: 'invite-card' },
      h('span', { class: 'ui-member__cap' }, UI.t('agent.code.title', '我的邀請碼')), h('strong', { class: 'invite-code num' }, ag.code),
      h('div', { class: 'invite-acts' },
        UI.button({ label: UI.t('agent.code.copy', '複製邀請碼'), icon: 'copy', onClick: () => UI.copy(ag.code, UI.t('agent.code.label', '邀請碼')) }),
        UI.button({ label: UI.t('agent.link.copy', '複製邀請連結'), icon: 'link', variant: 'secondary', onClick: () => UI.copy(link, UI.t('agent.link.label', '邀請連結')) }))),
    h('section', null, UI.sectionHeader({ title: UI.t('agent.commission', '佣金') }),
      h('div', { class: 'invite-stats' }, UI.statTile({ label: UI.t('agent.pending', '本週待入帳'), value: UI.money.usdt(ag.pending_week) }), UI.statTile({ label: UI.t('agent.paid', '累計已入帳'), value: UI.money.usdt(ag.paid_total) }))),
    h('section', null, UI.sectionHeader({ title: UI.t('agent.downline.title', '我的下線(共 {n} 人)', { n: members }) }),
      h('div', { class: 'li-group' }, ag.levels.map((l) => UI.listItem({ icon: 'users', title: UI.t('agent.level.title', '第 {level} 層 · {members} 人', { level: l.level, members: l.members }), chevron: false,
        desc: UI.t('agent.level.desc', '有效投注 {turnover} · 佣金比例 {rate}', { turnover: UI.money.usdt(l.turnover), rate: `${+(l.rate * 100).toFixed(2)}%` }), trailing: UI.badge({ label: UI.money.usdt(commissionOf(l)), tone: 'brand' }) })))),
    h('section', null, UI.sectionHeader({ title: UI.t('agent.downlist', '下線名單') }),
      h('div', { class: 'li-group' }, ag.downlines.map((d) => UI.listItem({ icon: 'user', title: d.name, chevron: false, desc: UI.t('agent.downline.desc', '第 {level} 層 · 加入 {joined}', { level: d.level, joined: d.joined }), meta: UI.t('agent.downline.meta', '投注 {amount}', { amount: UI.money.usdt(d.turnover) }) })))),
    h('section', null, UI.sectionHeader({ title: UI.t('agent.how', '如何運作') }),
      UI.steps({ items: [
        { title: UI.t('agent.step1.title', '分享邀請碼或連結'), desc: UI.t('agent.step1.desc', '每位會員都能邀請') },
        { title: UI.t('agent.step2.title', '好友註冊並完成驗證'), desc: UI.t('agent.step2.desc', '綁定後不可自行更改上線') },
        { title: UI.t('agent.step3.title', '下線投注,逐層計佣'), desc: UI.t('agent.step3.desc', '依有效投注額計算;對壓與被風控標記的局不計入') },
        { title: UI.t('agent.step4.title', '每週結算,入帳{wallet}', { wallet: UI.td(ag.wallet) }), desc: UI.t('agent.step4.desc', '佣金直接入帳,不經獎金帳戶、無流水要求') }] })),
    UI.callout({ icon: 'shield', title: UI.t('rules.title', '規則說明'), desc: UI.t('agent.rules.desc', '{notice};同一裝置、IP 或身分資料視為同一會員,不得自我邀請。', { notice: UI.td(ag.cap_notice) }) }));
};
