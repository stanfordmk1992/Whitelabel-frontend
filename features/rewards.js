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

  function claimOne(r) {
    Features.requireLogin(() => {
      const res = UI.rewards.claim(r.content_id);
      if (!res.count) return; /* 已經不是可領取:不入帳、不提示 */
      Features.emitWalletChange(); UI.toast(UI.t('rewards.claimed', '已領取 {amount},入帳真實錢包', { amount: UI.money.format(r.amount, r.currency_code) }));
    });
  }
  function claimAll() {
    Features.requireLogin(() => {
      const res = UI.rewards.claimAll();
      if (!res.count) return;
      Features.emitWalletChange(); UI.toast(UI.t('rewards.claimedall', '已領取 {count} 筆共 {total} USDT,入帳真實錢包', { count: res.count, total: UI.money.number(res.total, 'USDT') }));
    });
  }
  /* 簽到:不入帳、不改餘額;成功才發通知(領取也走同一條通知,抽屜與頂部列入口都靠它重畫)並提示 */
  function checkin() {
    Features.requireLogin(() => {
      const res = UI.rewards.checkin();
      if (!res.done) return;
      Features.emitWalletChange(); UI.toast(UI.t('rewards.checkin.done', '簽到完成'));
    });
  }

  function rowNode(r) {
    if (r.kind === 'claim') return UI.taskRow({ icon: 'gift', title: r.title, desc: r.desc, meta: r.meta, action: { label: UI.t('rewards.claim', '領取'), onClick: () => claimOne(r) } });
    if (r.kind === 'checkin') return UI.taskRow({ icon: 'calendar', title: r.title, desc: r.desc, action: { label: r.done ? UI.t('rewards.checkedin', '今日已簽到') : UI.t('vip.card.checkin', '簽到'), disabled: r.done, onClick: checkin } });
    if (r.kind === 'vip_progress') return UI.taskRow({ icon: 'gift', title: r.title, progress: { percent: r.percent, label: r.desc, text: r.text } });
    /* promo_progress:整列是連結,進該活動詳情頁前先關閉抽屜 */
    return UI.taskRow({ icon: 'gift', title: r.title, progress: { percent: r.percent, label: r.desc, text: r.text }, href: r.href, onClick: () => current && current.close() });
  }
  function listNode() { return UI.taskRow.list(UI.rewards.rows().map(rowNode)); }
  /* 「全部領取」(標題列右側的次要小按鈕):有可領取(含 1 筆)時顯示合計且可按,沒有時只有文字且不能按 */
  function allButton() {
    const claimable = UI.rewards.rows().filter((r) => r.kind === 'claim');
    const total = claimable.reduce((s, r) => s + r.amount, 0);
    const o = { label: claimable.length ? UI.t('rewards.claimall.amount', '全部領取 {amount} USDT', { amount: UI.money.number(total, 'USDT') }) : UI.t('rewards.claimall', '全部領取'), disabled: !claimable.length, onClick: claimAll };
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
