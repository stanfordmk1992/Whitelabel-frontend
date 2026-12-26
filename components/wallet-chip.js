/* 元件:WalletChip — 全站唯一錢包標籤(頂部列使用),錢包與存款合成一顆(REQ-0018):外層群組裡並排兩個按鈕,不互相包含。
   左段(ui-wallet):錢包圖示 + 當前幣種的真實餘額(REQ-0023,amount 與 code 由使用端給,用 UI.money.format 顯示),點了開錢包入口(onClick);
   右段(ui-wallet__deposit):只有加號圖示,點了開存款(onDeposit)。存款段由這個組件自己畫(不呼叫 UI.button),底色與文字色用 --action-primary*;沒有右側箭頭。
   menu(節點陣列,可不傳):持有幣種清單,畫在外層群組裡的下拉容器(ui-wallet__menu);只在寬 960 以上才會顯示(規則在 css)。
   展開狀態用外層群組的 is-open 表示,錢包標籤的 aria-expanded 同步;展開邏輯都在這裡:滑鼠(只認 pointerType mouse)移入標籤、加號或下拉,或鍵盤聚焦(:focus-visible)在其中就展開;
   滑鼠移出且焦點不在裡面、Esc、點下拉、點錢包標籤或加號就收起。收起之後要等滑鼠重新移入、或(滑鼠不在上面時)焦點離開群組後再回來才會再展開。
   menuClosed:一開始就是「已收起、等待重新移入或焦點離開再回來」的狀態(頂部列重畫後用,見 app.js) */
(function () {
  UI.walletChip = function ({ amount = 0, code = 'USDT', onClick, onDeposit, menu, menuClosed = false } = {}) {
    const text = UI.money.format(amount, code);
    const items = [].concat(menu || []).filter((n) => n);
    let hover = false, kbd = false, closed = !!menuClosed, open = false;

    const wallet = UI.h('button', { class: 'ui-wallet', type: 'button', onClick: (e) => { dismiss(); if (onClick) onClick(e); }, 'aria-label': UI.t('wallet.aria', '錢包,{amount}', { amount: text }) },
      UI.icon('wallet', 16), UI.h('span', { class: 'num' }, text));
    const deposit = UI.h('button', { class: 'ui-wallet__deposit', type: 'button', onClick: (e) => { dismiss(); if (onDeposit) onDeposit(e); }, 'aria-label': UI.t('wallet.deposit', '存款'), title: UI.t('wallet.deposit', '存款') }, UI.icon('plus', 16));
    const list = items.length ? UI.h('div', { class: 'ui-wallet__menu', role: 'group', 'aria-label': UI.t('wallet.held', '持有幣種'), onClick: dismiss }, items) : null;
    const group = UI.h('div', {
      class: 'ui-wallet-group', role: 'group', 'aria-label': UI.t('wallet.group', '錢包'),
      onPointerenter: list ? (e) => { if (e.pointerType !== 'mouse') return; hover = true; closed = false; sync(); } : null,
      onPointerleave: list ? (e) => { if (e.pointerType !== 'mouse') return; hover = false; sync(); } : null,
      onFocusin: list ? (e) => { kbd = !!(e.target && e.target.matches && e.target.matches(':focus-visible')); sync(); } : null,
      onFocusout: list ? (e) => { if (e.relatedTarget && group.contains(e.relatedTarget)) return; kbd = false; if (!hover) closed = false; sync(); } : null,
    }, wallet, deposit, list);
    if (list) wallet.setAttribute('aria-expanded', 'false');

    /* 展開時在 document 掛 keydown(只靠滑鼠移入時焦點不在群組內,Esc 事件不會到群組);收起或元素已不在頁面上就移除 */
    function onDocKey(e) {
      if (!group.isConnected) { document.removeEventListener('keydown', onDocKey); return; }
      if (e.key === 'Escape') { closed = true; sync(); }
    }
    function sync() {
      const want = !closed && (hover || kbd);
      if (want === open) return;
      open = want;
      group.className = open ? 'ui-wallet-group is-open' : 'ui-wallet-group';
      wallet.setAttribute('aria-expanded', String(open));
      if (open) document.addEventListener('keydown', onDocKey); else document.removeEventListener('keydown', onDocKey);
    }
    /* 點了清單、錢包標籤或加號:收起,等滑鼠重新移入或焦點離開再回來才會再展開 */
    function dismiss() { if (!list) return; closed = true; sync(); }
    return group;
  };
})();
