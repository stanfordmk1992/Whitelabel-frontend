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

    /* 等級卡軌道加下方的特權面板(REQ-0054);會員預設選取並定位在目前等級、訪客選最低級(整頁重畫時回到預設,選取只存在畫面上、不寫入儲存)。
       選取改變只更新各卡的 is-active 與面板內容,不整頁重畫、軌道捲動位置不變;is-current(目前等級)不受選取影響 */
    const track = () => {
      if (!levels.length) return h('p', { class: 'lobby-empty' }, UI.t('vip.page.nolevels', '等級資料準備中'));
      const first = (member && levels.find((l) => l.vip_level === member.level.vip_level)) || levels[0];
      const panelBox = h('div', { class: 'vip-perks' });
      const cards = [];
      const choose = (lv) => {
        cards.forEach((c) => UI.vipLevelCard.select(c.el, c.no === lv.vip_level));
        panelBox.replaceChildren(UI.vipPerkPanel({ level: lv }));
      };
      const rail = UI.rail({ title: UI.t('vip.page.rail', '等級與特權'), variant: 'vip',
        items: levels.map((l) => {
          const el = UI.vipLevelCard({ level: l, state: member ? v.status(l.vip_level, member.level.vip_level) : null, selected: l === first, onSelect: choose });
          cards.push({ no: l.vip_level, el });
          return el;
        }) });
      panelBox.replaceChildren(UI.vipPerkPanel({ level: first }));
      if (member) setTimeout(() => {
        const tr = rail.querySelector('.ui-rail__track'), cur = rail.querySelector('.ui-vipcard.is-current');
        if (tr && cur) tr.scrollLeft += cur.getBoundingClientRect().left - tr.getBoundingClientRect().left;
      }, 0);
      return h('div', { class: 'vip-levels' }, rail, panelBox);
    };
    const rules = h('section', { class: 'vip-rules' }, UI.sectionHeader({ title: UI.t('rules.title', '規則說明') }),
      h('ul', { class: 'vip-rules__list' }, v.rules().map((t) => h('li', null, t))));

    if (!member) {
      return h('div', { class: 'page page--wide' },
        h('header', null, h('h1', { class: 'page-title' }, UI.t('nav.vip', 'VIP 俱樂部'))),
        h('div', { class: 'vip-cta' },
          UI.button({ label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') }),
          UI.button({ label: UI.t('auth.register', '註冊'), variant: 'secondary', onClick: () => Features.openAuth('register') })),
        track(), rules);
    }

    const root = h('div', { class: 'page page--wide' });
    const rewardsBox = h('section', { class: 'vip-rewards' });
    /* 領取的邏輯只有一份(UI.vip.claim / claimAll,後置派彩:入真實餘額);這裡只負責登入檢查、錢包變動通知與提示。
       通知發出後由下方的訂閱重畫「我的獎勵」(獎勵面板領取時也會走同一條路) */
    const claimOne = (r) => Features.requireLogin(() => {
      const res = UI.vip.claim(r.content_id);
      if (!res.count) { UI.toast(UI.vip.claimError(res.error_code)); Features.emitWalletChange(); return; } /* 失敗:提示並重畫清單(別處已領走或已逾期的列就消失) */
      if (UI.track) UI.track('reward_claim', { content_id: r.content_id, amount: r.amount, currency_code: r.currency_code, claim_source: 'vip_page' });
      const amount = UI.money.format(r.amount, r.currency_code);
      Features.emitWalletChange();
      UI.toast(res.exp_amount ? UI.t('rewards.claimed.exp', '已領取 {amount} 與 {exp} 點經驗', { amount, exp: res.exp_amount }) : res.grant_id ? UI.t('rewards.claimed.bonus', '已領取 {amount},入帳彩金', { amount }) : UI.t('rewards.claimed', '已領取 {amount},入帳真實錢包', { amount }));
    });
    const claimAll = () => Features.requireLogin(() => {
      const res = UI.vip.claimAll();
      if (!res.count) { UI.toast(UI.t('rewards.err.none', '目前沒有可領取的獎勵')); Features.emitWalletChange(); return; }
      if (UI.track) UI.track('reward_claim_all', { claim_count: res.count, claim_source: 'vip_page' });
      Features.emitWalletChange();
      Features.openClaimResult(res.items, () => [...rewardsBox.querySelectorAll('button')].find((b) => !b.disabled) || (rewardsBox.setAttribute('tabindex', '-1'), rewardsBox)); /* 關閉後焦點:區塊內還能按的按鈕,沒有就落在「我的獎勵」區塊本身(按鈕因領完而消失)。結果彈窗(逐筆列出,不加總)在 features/rewards.js,和獎勵面板共用 */
    });
    function paintRewards() {
      const claimable = v.claimable();
      const rewardRow = (r) => UI.listItem({
        icon: 'gift', title: UI.td(r.title), desc: v.rewardDesc(r),
        meta: `${UI.money.number(r.amount, r.currency_code)} ${r.currency_code}`, chevron: false,
        trailing: r.status === 'claimable' ? UI.button({ label: UI.t('rewards.claim', '領取'), size: 'sm', onClick: () => claimOne(r) })
          : UI.badge({ label: r.status === 'claimed' ? UI.t('rewards.claimedtag', '已領取') : UI.t('vip.page.notmet', '未達成'), tone: r.status === 'claimed' ? 'new' : 'neutral' }) });
      rewardsBox.replaceChildren(UI.sectionHeader({ title: UI.t('vip.page.myrewards', '我的獎勵') }),
        h('div', { class: 'li-group' }, v.visibleRewards().map(rewardRow)), /* 已逾期而且還沒領的獎勵不列(已領取的照常顯示) */
        ...(claimable.length > 0 ? [UI.button({ label: UI.t('rewards.claimall.count', '全部領取({count} 筆)', { count: claimable.length }), size: 'lg', full: true, onClick: claimAll })] : []));
    }
    paintRewards();
    Features.onWalletChange(() => { if (rewardsBox.isConnected) paintRewards(); }); /* 別處領取後自己重畫;頁面不在畫面上時不動作(訂閱只增不減是既有的做法,見 pages/wallet.js) */

    /* 摘要卡:等級、升級進度(條上標出保級線)、保級狀態、結算倒數、經驗來源小計 */
    const keep = member.keep;
    const keepText = member.lowest ? null : keep.reached ? UI.t('vip.page.keepreached', '已達保級') : UI.t('vip.page.keepshort', '距離保級還差 {exp}', { exp: v.formatExp(keep.short) });
    const countdown = h('strong', { class: 'num vip-sum__count' });
    const setText = () => { const now = new Date(), end = v.settleEnd(MOCK.member.vip, now); if (end) countdown.textContent = v.formatRemain(end - now); };
    const tick = () => { if (!countdown.isConnected) return stopCountdown(); setText(); }; /* 離開頁面、登出或重畫後節點已不在頁面上,自行停止 */
    const summary = h('section', { class: 'vip-sum' },
      h('div', { class: 'vip-sum__head' }, UI.vipBadge({ level: member.level, loading: 'eager' }),
        h('div', { class: 'vip-sum__who' }, h('strong', { class: 'vip-sum__name' }, member.name),
          h('span', { class: 'num' }, UI.t('vip.page.exp', '經驗 {exp}', { exp: v.formatExp(member.exp) })))),
      UI.progress({ label: member.top ? UI.t('member.keep', '保級進度') : UI.t('vip.page.toward', '距離 {name}(需 {exp} 經驗)', { name: v.name(member.up), exp: v.formatExp(member.max) }), value: member.percent, valueText: `${member.percent}%`,
        mark: member.markPct, markLabel: member.markPct == null ? null : UI.t('vip.page.keepline', '保級線 {line}', { line: v.formatExp(keep.line) }) }),
      member.lowest ? h('p', { class: 'vip-sum__note' }, UI.t('vip.page.lowest', '最低等級不會降級,經驗持續累積'))
        : h('div', { class: 'vip-sum__keep' },
          UI.badge({ label: keepText, tone: keep.reached ? 'new' : 'hot' }),
          h('span', { class: 'num' }, UI.t('vip.page.keepline', '保級線 {line}', { line: v.formatExp(keep.line) })),
          member.end ? h('span', { class: 'vip-sum__settle' }, UI.t('vip.page.settle', '距離結算') + ' ', countdown) : null));
    root.append(h('header', null, h('h1', { class: 'page-title' }, UI.t('nav.vip', 'VIP 俱樂部')), h('p', { class: 'page-lead' }, UI.t('vip.page.lead', '獎勵領取後直接入真實錢包,不需額外流水。'))),
      summary, track(), rewardsBox, rules);
    if (member.end) { setText(); countdownTimer = setInterval(tick, 1000); }
    return root;
  };
})();
