/* 頁面:挑戰任務清單 #/quests(REQ-0067)。頁面標題「挑戰」;Tabs pill「每日」「每週」、摘要「已完成 n/m」、任務列(TaskRow:圖示、標題、進度條、獎勵為 meta,直接放在 .quest-list,不用 UI.taskRow.list 那個 3.2 列內捲容器)、
   提示「完成後到頂部獎勵面板領取」加「打開獎勵面板」鈕、示範控制(模擬進度、模擬隔日)。任務頁沒有領取鈕:達標後在頂部獎勵面板領(領取與入帳在 assets/rewards.js)。
   訪客可看清單(進度 0)並顯示登入提示;示範鈕需登入(訪客開登入視窗)。資料與期別在 assets/quests.js(UI.quests)。只做組裝。
   重畫:登入狀態改變時整頁重建(app.js);獎勵面板領取、模擬隔日等發出錢包通知時,只重畫摘要與清單(本檔訂閱一次)。 */
(function () {
  let current = null; /* 目前這一頁 { root, paint } */
  Features.onWalletChange(() => { if (current && current.root.isConnected !== false) current.paint(); });

  Pages.quests = function () {
    const { h } = UI;
    let period = 'daily';
    const summaryNode = h('p', { class: 'quest-summary num' });
    const listNode = h('div', { class: 'quest-list' });
    const paint = () => {
      const items = UI.quests.view(period), s = UI.quests.summary(period);
      summaryNode.textContent = UI.t('quests.summary', '已完成 {n}/{m}', { n: s.done, m: s.total });
      listNode.replaceChildren(...items.map(({ def, row }) => UI.taskRow({ icon: 'trophy', title: UI.td(def.title), meta: UI.money.format(def.reward_amount, def.currency_code),
        progress: { percent: UI.quests.percent(def, row), label: UI.td(def.metric_label), text: UI.quests.progressText(def, row) } })));
    };
    const simulate = () => Features.requireLogin(() => {
      UI.quests.simulate();
      if (UI.track) UI.track('quest_demo_progress');
      Features.emitWalletChange(); /* 獎勵入口與面板重算數量;本頁也由它重畫 */
    });
    const nextDay = () => Features.requireLogin(() => {
      const res = UI.rewards.nextDay();
      if (!res.done) return;
      if (UI.track) UI.track('checkin_next_day_demo', { checkin_day_offset: res.offset });
      Features.emitWalletChange();
      UI.toast(res.monthChanged ? UI.t('rewards.nextday.newmonth', '已模擬隔日,進入新的月份,本月簽到天數重新計算') : UI.t('rewards.nextday.done', '已模擬隔日,今天可以再簽到'));
    });
    const tabs = UI.tabs({ label: UI.t('quests.tabs.aria', '任務週期'), variant: 'pill', items: [{ value: 'daily', label: UI.t('limit.period.daily', '每日') }, { value: 'weekly', label: UI.t('promos.period.weekly', '每週') }],
      onChange: (v) => { period = v; if (UI.track) UI.track('quest_view', { quest_period: v }); paint(); } });
    const root = h('div', { class: 'page' },
      h('header', null, h('h1', { class: 'page-title' }, UI.t('lobby.quest', '挑戰'))),
      UI.state.loggedIn ? null : UI.callout({ icon: 'lock', title: UI.t('quests.login', '登入後才會記錄任務進度'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.requireLogin() } }),
      tabs, summaryNode, listNode,
      UI.callout({ icon: 'gift', title: UI.t('quests.claimhint', '完成後到頂部獎勵面板領取'), cta: { label: UI.t('quests.openrewards', '打開獎勵面板'), onClick: () => Features.openRewards() } }),
      h('section', { class: 'wallet-card deposit-demo' }, h('p', { class: 'deposit-demo__title' }, UI.t('dep.demo.title', '示範控制(正式環境沒有這一塊)')),
        h('div', { class: 'deposit-acts' }, UI.button({ label: UI.t('quests.demo.progress', '模擬進度'), variant: 'secondary', size: 'sm', onClick: simulate }),
          UI.button({ label: UI.t('rewards.demo.nextday', '模擬隔日'), variant: 'secondary', size: 'sm', onClick: nextDay }))));
    paint();
    current = { root, paint };
    if (UI.track && UI.track.fresh()) UI.track('quest_view', { quest_period: period });
    return root;
  };
})();
