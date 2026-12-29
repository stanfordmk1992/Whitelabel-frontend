/* 功能:獎勵抽屜(頂部列「獎勵」入口,REQ-0004、REQ-0011、REQ-0017)。
   手機:從畫面最上緣往下展開、蓋住頂部列的抽屜(UI.modal side: 'top'),有標題「獎勵」,「全部領取」是標題列右側的次要小按鈕(headActions),沒有關閉鈕與底部區(點外面或按 Esc 關閉,REQ-0031);
   桌面(REQ-0022,pc: 'center'):畫面正中的彈窗,同樣的標題列,另有關閉鈕。
   內容只有一份任務列清單(UI.taskRow):可領取的顯示「領取」、簽到顯示「簽到」或「今日已簽到」、進行中的顯示進度條。
   清單的內容、排序與文字都由 UI.rewards.rows() 提供;資料、領取與簽到都在 assets/rewards.js(UI.rewards);本檔只負責畫面、登入檢查、發錢包變動通知與 Toast。
   入口按鈕由 app.js 建立一次並放在 Features.rewardEntry;本檔只更新它的 aria-expanded、並在關閉時把焦點還給它 */
window.Features = window.Features || {};
(function () {
  let current = null; /* 開著的獎勵抽屜(同時只有一個) */
  const entry = () => Features.rewardEntry;

  /* 領取失敗(REQ-0078 R-05):照錯誤代碼出提示,再發通知讓面板、VIP 頁的清單與入口數量重畫(別處已領走或已逾期的列就消失) */
  function claimFailed(res) {
    UI.toast(UI.vip.claimError(res.error_code));
    Features.emitWalletChange();
  }
  function claimOne(r) {
    Features.requireLogin(() => {
      const res = UI.rewards.claim(r.content_id);
      if (!res.count) return claimFailed(res);
      if (UI.track) UI.track('reward_claim', { content_id: r.content_id, amount: r.amount, currency_code: r.currency_code, claim_source: 'panel' });
      const amount = UI.money.format(r.amount, r.currency_code);
      Features.emitWalletChange();
      UI.toast(res.exp_amount ? UI.t('rewards.claimed.exp', '已領取 {amount} 與 {exp} 點經驗', { amount, exp: res.exp_amount }) : res.grant_id ? UI.t('rewards.claimed.bonus', '已領取 {amount},入帳彩金', { amount }) : UI.t('rewards.claimed', '已領取 {amount},入帳真實錢包', { amount }));
    });
  }
  /* 全部領取結果彈窗(REQ-0078 R-04;面板與 VIP 頁共用):標題「已領取 N 筆獎勵」,逐筆一列(幣種圖標、獎勵名稱、金額加幣種代碼,簽到額外獎勵另標「+n 經驗」),不顯示合計,底部「確定」 */
  /* returnFocus:關閉時要把焦點放回的節點(函式,關閉當下才解析;領取通知會重畫頂部列、畫面上的按鈕,事先記下的節點可能已被換掉或失焦,UI.modal 記的「開啟前焦點」會落在 BODY) */
  Features.openClaimResult = function (items, returnFocus) {
    const rows = (items || []).map((it) => UI.listItem({ lead: UI.coinIcon({ code: it.currency_code, size: 20 }), title: it.title, chevron: false,
      ...(it.exp_amount ? { aside: { top: `${UI.money.number(it.amount, it.currency_code)} ${it.currency_code}`, bottom: UI.badge({ label: UI.t('rewards.result.exp', '+{exp} 經驗', { exp: it.exp_amount }), tone: 'new' }) } }
        : { meta: `${UI.money.number(it.amount, it.currency_code)} ${it.currency_code}` }) }));
    const m = UI.modal({ title: UI.t('rewards.result.title', '已領取 {count} 筆獎勵', { count: rows.length }), body: UI.h('div', { class: 'li-group' }, rows),
      actions: [UI.button({ label: UI.t('rewards.result.ok', '確定'), full: true, onClick: () => m.close() })],
      onClose: () => { const t = returnFocus && returnFocus(); if (t && t.isConnected && t.focus) t.focus(); } });
    return m;
  };
  function claimAll() {
    Features.requireLogin(() => {
      const res = UI.rewards.claimAll();
      if (!res.count) { UI.toast(UI.t('rewards.err.none', '目前沒有可領取的獎勵')); Features.emitWalletChange(); return; }
      if (UI.track) UI.track('reward_claim_all', { claim_count: res.count, claim_source: 'panel' });
      if (current) current.close(); /* 先關面板(焦點回入口、解除背景鎖定)再開結果彈窗,不疊兩層 */
      Features.emitWalletChange();
      Features.openClaimResult(res.items, () => Features.rewardEntry); /* 焦點回「當下的」獎勵入口 */
    });
  }
  /* 簽到:不入帳、不改餘額;成功才發通知(領取也走同一條通知,抽屜與頂部列入口都靠它重畫)並提示;今天已簽到提示後重畫 */
  function checkin() {
    Features.requireLogin(() => {
      const { done, streak, exp, unlocked } = UI.rewards.checkin();
      if (!done) { UI.toast(UI.t('rewards.err.checkindone', '今天已經簽到過了')); Features.emitWalletChange(); return; }
      if (UI.track) UI.track('checkin_submit', { streak });
      Features.emitWalletChange();
      UI.toast(unlocked.length ? UI.t('rewards.checkin.done.unlocked', '簽到完成,獲得 {exp} 點經驗。本月已簽到 {n} 天,額外獎勵可領取', { exp, n: streak }) : UI.t('rewards.checkin.done', '簽到完成,獲得 {exp} 點經驗', { exp }));
    });
  }
  /* 模擬隔日(示範控制,正式環境沒有):邏輯在 UI.rewards.nextDay,這裡只呼叫、記事件、通知重畫並提示 */
  function nextDay() {
    Features.requireLogin(() => {
      const res = UI.rewards.nextDay();
      if (!res.done) return;
      if (UI.track) UI.track('checkin_next_day_demo', { checkin_day_offset: res.offset });
      Features.emitWalletChange();
      UI.toast(res.monthChanged ? UI.t('rewards.nextday.newmonth', '已模擬隔日,進入新的月份,本月簽到天數重新計算') : UI.t('rewards.nextday.done', '已模擬隔日,今天可以再簽到'));
    });
  }
  function demoNode() {
    return UI.h('section', { class: 'wallet-card deposit-demo' }, UI.h('p', { class: 'deposit-demo__title' }, UI.t('dep.demo.title', '示範控制(正式環境沒有這一塊)')),
      UI.h('div', { class: 'deposit-acts' }, UI.button({ label: UI.t('rewards.demo.nextday', '模擬隔日'), variant: 'secondary', size: 'sm', onClick: nextDay })));
  }

  function rowNode(r) {
    if (r.kind === 'claim') return UI.taskRow({ icon: 'gift', title: r.title, desc: r.desc, meta: r.meta, action: { label: UI.t('rewards.claim', '領取'), onClick: () => claimOne(r) } });
    if (r.kind === 'checkin') return UI.taskRow({ icon: 'calendar', title: r.title, desc: r.desc, action: { label: r.done ? UI.t('rewards.checkedin', '今日已簽到') : UI.t('vip.card.checkin', '簽到'), disabled: r.done, onClick: checkin } });
    if (r.kind === 'vip_progress' || r.kind === 'checkin_progress') return UI.taskRow({ icon: 'gift', title: r.title, progress: { percent: r.percent, label: r.desc, text: r.text } });
    /* promo_progress:整列是連結,進該活動詳情頁前先關閉抽屜 */
    return UI.taskRow({ icon: 'gift', title: r.title, progress: { percent: r.percent, label: r.desc, text: r.text }, href: r.href, onClick: () => current && current.close() });
  }
  function listNode() { return UI.h('div', null, UI.taskRow.list(UI.rewards.rows().map(rowNode)), demoNode()); }
  /* 「全部領取」(標題列右側的次要小按鈕):有可領取(含 1 筆)時顯示筆數且可按,沒有時只有文字且不能按 */
  function allButton() {
    const claimable = UI.rewards.rows().filter((r) => r.kind === 'claim');
    const o = { label: claimable.length ? UI.t('rewards.claimall.count', '全部領取({count} 筆)', { count: claimable.length }) : UI.t('rewards.claimall', '全部領取'), disabled: !claimable.length, onClick: claimAll };
    return UI.button({ ...o, variant: 'secondary', size: 'sm' });
  }

  Features.openRewards = function () {
    Features.requireLogin(() => {
      if (current) return; /* 已經開著:不開第二個 */
      const btn = entry();
      const m = UI.modal({ title: UI.t('reward.label', '獎勵'), side: 'top', pc: 'center', body: listNode(), headActions: [allButton()], onClose: () => {
        current = null;
        if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.focus(); } /* 不論有沒有領取,關閉後焦點回到入口 */
      } });
      current = m;
      if (UI.track) UI.track('reward_panel_open');
      if (btn) btn.setAttribute('aria-expanded', 'true');
    });
  };

  /* 任一處領取或簽到後(含 VIP 頁)重畫清單與標題列按鈕;焦點若隨被換掉的按鈕消失,移回抽屜 */
  Features.onWalletChange(() => {
    if (!current) return;
    current.setBody(listNode());
    current.setHeadActions([allButton()]);
    const dlg = current.el.querySelector('.ui-modal__dialog');
    if (dlg && !dlg.contains(document.activeElement)) dlg.focus();
  });
  Features.onAuthChange(() => { if (current && !UI.state.loggedIn) current.close(); });
})();
