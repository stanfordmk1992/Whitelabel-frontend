/* 頁面:VIP 俱樂部 — 訪客版(等級卡軌道、規則說明)與會員版(等級摘要、結算倒數、等級卡軌道、我的獎勵、規則說明)。
   獎勵屬後置派彩:領取直接入真實餘額,不再套流水。領取前一律過風險評分(示範略過)。
   等級計算全在 assets/vip.js(UI.vip);全部元件沿用共用元件庫,本頁只負責組裝。登入狀態改變時由路由整頁重畫 */
(function () {
  let countdownTimer = 0; /* 全頁同一時間只有一個倒數計時器:每次建頁(含登出、重畫)先停掉舊的 */
  const stopCountdown = () => { clearInterval(countdownTimer); countdownTimer = 0; };

  Pages.vip = function () {
    const { h } = UI, v = UI.vip;
    stopCountdown();
    const levels = v.levels();
    const member = UI.state.loggedIn ? v.summary(MOCK.member.vip) : null;

    /* 等級卡軌道;會員預設定位在目前等級(只捲動軌道本身,不帶動整頁) */
    const track = () => {
      if (!levels.length) return h('p', { class: 'lobby-empty' }, '等級資料準備中');
      const rail = UI.rail({ title: '等級與特權', variant: 'vip',
        items: levels.map((l) => UI.vipLevelCard({ level: l, state: member ? v.status(l.vip_level, member.level.vip_level) : null })) });
      if (member) setTimeout(() => {
        const tr = rail.querySelector('.ui-rail__track'), cur = rail.querySelector('.ui-vipcard.is-current');
        if (tr && cur) tr.scrollLeft += cur.getBoundingClientRect().left - tr.getBoundingClientRect().left;
      }, 0);
      return rail;
    };
    const rules = h('section', { class: 'vip-rules' }, UI.sectionHeader({ title: '規則說明' }),
      h('ul', { class: 'vip-rules__list' }, v.rules().map((t) => h('li', null, t))));

    if (!member) {
      return h('div', { class: 'page page--wide' },
        h('header', null, h('h1', { class: 'page-title' }, 'VIP 俱樂部')),
        h('div', { class: 'vip-cta' },
          UI.button({ label: '登入', onClick: () => Features.openAuth('login') }),
          UI.button({ label: '註冊', variant: 'secondary', onClick: () => Features.openAuth('register') })),
        track(), rules);
    }

    const root = h('div', { class: 'page page--wide' });
    const rewardsBox = h('section', { class: 'vip-rewards' });
    /* 領取的邏輯只有一份(UI.vip.claim / claimAll,後置派彩:入真實餘額);這裡只負責登入檢查、錢包變動通知與提示。
       通知發出後由下方的訂閱重畫「我的獎勵」(獎勵面板領取時也會走同一條路) */
    const claimOne = (r) => Features.requireLogin(() => {
      if (!UI.vip.claim(r.content_id).count) return;
      Features.emitWalletChange(); UI.toast(`已領取 ${UI.money.format(r.amount, r.currency_code)},入帳真實錢包`);
    });
    const claimAll = () => Features.requireLogin(() => {
      const res = UI.vip.claimAll();
      if (!res.count) return;
      Features.emitWalletChange(); UI.toast(`已領取 ${res.count} 筆共 ${UI.money.number(res.total, 'USDT')} USDT,入帳真實錢包`);
    });
    function paintRewards() {
      const claimable = v.claimable();
      const total = claimable.reduce((s, r) => s + r.amount, 0);
      const rewardRow = (r) => UI.listItem({
        icon: 'gift', title: r.title, desc: r.status === 'in_progress' ? `${r.summary}(升級後開放)` : `${r.summary} · 領取期限 ${r.end_at}`,
        meta: `${UI.money.number(r.amount, r.currency_code)} ${r.currency_code}`, chevron: false,
        trailing: r.status === 'claimable' ? UI.button({ label: '領取', size: 'sm', onClick: () => claimOne(r) })
          : UI.badge({ label: r.status === 'claimed' ? '已領取' : '未達成', tone: r.status === 'claimed' ? 'new' : 'neutral' }) });
      rewardsBox.replaceChildren(UI.sectionHeader({ title: '我的獎勵' }),
        h('div', { class: 'li-group' }, MOCK.vipRewards.map(rewardRow)),
        ...(claimable.length > 1 ? [UI.button({ label: `全部領取 ${UI.money.number(total, 'USDT')} USDT`, size: 'lg', full: true, onClick: claimAll })] : []));
    }
    paintRewards();
    Features.onWalletChange(() => { if (rewardsBox.isConnected) paintRewards(); }); /* 別處領取後自己重畫;頁面不在畫面上時不動作(訂閱只增不減是既有的做法,見 pages/wallet.js) */

    /* 摘要卡:等級、升級進度(條上標出保級線)、保級狀態、結算倒數、經驗來源小計 */
    const keep = member.keep;
    const keepText = member.lowest ? null : keep.reached ? '已達保級' : `距離保級還差 ${v.formatExp(keep.short)}`;
    const countdown = h('strong', { class: 'num vip-sum__count' });
    const setText = () => { const now = new Date(), end = v.settleEnd(MOCK.member.vip, now); if (end) countdown.textContent = v.formatRemain(end - now); };
    const tick = () => { if (!countdown.isConnected) return stopCountdown(); setText(); }; /* 離開頁面、登出或重畫後節點已不在頁面上,自行停止 */
    const src = member.sources, srcItems = [['帶入', src.carry], ['流水', src.turnover], ['活動', src.promo], ['簽到', src.checkin], ['邀請', src.invite]];
    const summary = h('section', { class: 'vip-sum' },
      h('div', { class: 'vip-sum__head' }, UI.vipBadge({ level: member.level, loading: 'eager' }),
        h('div', { class: 'vip-sum__who' }, h('strong', { class: 'vip-sum__name' }, member.name),
          h('span', { class: 'num' }, `經驗 ${v.formatExp(member.exp)}`))),
      UI.progress({ label: member.top ? '保級進度' : `距離 ${v.name(member.up)}(需 ${v.formatExp(member.max)} 經驗)`, value: member.percent, valueText: `${member.percent}%`,
        mark: member.markPct, markLabel: member.markPct == null ? null : `保級線 ${v.formatExp(keep.line)}` }),
      member.lowest ? h('p', { class: 'vip-sum__note' }, '最低等級不會降級,經驗持續累積')
        : h('div', { class: 'vip-sum__keep' },
          UI.badge({ label: keepText, tone: keep.reached ? 'new' : 'hot' }),
          h('span', { class: 'num' }, `保級線 ${v.formatExp(keep.line)}`),
          member.end ? h('span', { class: 'vip-sum__settle' }, '距離結算 ', countdown) : null),
      h('dl', { class: 'vip-sum__src' }, srcItems.map(([k, n]) => h('div', null, h('dt', null, k), h('dd', { class: 'num' }, v.formatExp(n)))),
        h('div', { class: 'vip-sum__total' }, h('dt', null, '合計'), h('dd', { class: 'num' }, v.formatExp(member.sourcesTotal)))));
    root.append(h('header', null, h('h1', { class: 'page-title' }, 'VIP 俱樂部'), h('p', { class: 'page-lead' }, '獎勵領取後直接入真實錢包,不需額外流水。')),
      summary, track(), rewardsBox, rules);
    if (member.end) { setText(); countdownTimer = setInterval(tick, 1000); }
    return root;
  };
})();
