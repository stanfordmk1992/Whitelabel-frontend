/* 元件:WalletChip — 全站唯一錢包標籤(頂部列使用),錢包與存款合成一顆(REQ-0018):外層群組裡並排兩個按鈕,不互相包含。
   左段(ui-wallet):當前幣種的圖標(UI.coinIcon,16)+ 真實餘額的數字(REQ-0023;REQ-0083 起不顯示幣種代碼,amount 與 code 由使用端給),點了開錢包入口(onClick);
   輔助名稱(aria-label)與滑鼠停留提示(title)恆為「錢包,842.50 USDT」(UI.money.format 的完整金額與代碼),不受顯示級別影響。
   level(REQ-0083,由使用端以參數傳入,組件不讀 UI.state):顯示級別。0 完整數字;1 去小數(UI.money.integer,無條件捨去);2 去小數並緊湊(類別 ui-wallet--compact:字級 --fs-12、圖標 14、間距與內距縮小)。
   金額大於 0 而整數部分是 0 時不去小數(第 1 級跳過,第 2 級只做緊湊)。UI.walletChip.fit(標籤, 放不下嗎) 從第 0 級依序試,放得下就停;在原節點上就地改,不重建標籤(下拉與焦點不丟);量測由使用端(app.js)傳入。
   右段(ui-wallet__deposit):只有加號圖示,點了開存款(onDeposit)。存款段由這個組件自己畫(不呼叫 UI.button),底色與文字色用 --action-primary*;沒有右側箭頭。
   menu(節點陣列,可不傳):持有幣種清單,畫在外層群組裡的下拉容器(ui-wallet__menu);只在寬 960 以上才會顯示(規則在 css)。
   展開狀態用外層群組的 is-open 表示,錢包標籤的 aria-expanded 同步;展開邏輯都在這裡:滑鼠(只認 pointerType mouse)移入標籤、加號或下拉,或鍵盤聚焦(:focus-visible)在其中就展開;
   滑鼠移出且焦點不在裡面、Esc、點下拉、點錢包標籤或加號就收起。收起之後要等滑鼠重新移入、或(滑鼠不在上面時)焦點離開群組後再回來才會再展開。
   menuClosed:一開始就是「已收起、等待重新移入或焦點離開再回來」的狀態(頂部列重畫後用,見 app.js) */
(function () {
  UI.walletChip = function ({ amount = 0, code = 'USDT', onClick, onDeposit, menu, menuClosed = false, level = 0 } = {}) {
    const text = UI.money.format(amount, code);
    const keepFrac = amount > 0 && UI.money.integer(amount) === '0'; /* 整數部分是 0 的金額不去小數(R-09) */
    const levels = keepFrac ? [0, 2] : [0, 1, 2];
    const numberAt = (lv) => (lv >= 1 && !keepFrac ? UI.money.integer(amount) : UI.money.number(amount, code));
    let cur = level === 1 || level === 2 ? level : 0;
    const icon = UI.coinIcon({ code, size: cur === 2 ? 14 : 16 });
    const num = UI.h('span', { class: 'num' }, numberAt(cur));
    const items = [].concat(menu || []).filter((n) => n);
    let hover = false, kbd = false, closed = !!menuClosed, open = false;

    const name = UI.t('wallet.aria', '錢包,{amount}', { amount: text });
    const wallet = UI.h('button', { class: cur === 2 ? 'ui-wallet ui-wallet--compact' : 'ui-wallet', type: 'button', 'data-level': String(cur), onClick: (e) => { dismiss(); if (onClick) onClick(e); }, 'aria-label': name, title: name },
      icon, num);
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
    /* 就地改級別:只換數字文字、類別與圖標,節點與事件都不動 */
    group.setLevel = function (lv) {
      const next = levels.indexOf(lv) >= 0 ? lv : 0;
      if (next === cur) return cur;
      cur = next;
      num.textContent = numberAt(cur);
      wallet.className = cur === 2 ? 'ui-wallet ui-wallet--compact' : 'ui-wallet';
      wallet.setAttribute('data-level', String(cur));
      const px = String(cur === 2 ? 14 : 16);
      icon.setAttribute('width', px); icon.setAttribute('height', px); /* 同一個圖標節點,只改寬高(R-07) */
      return cur;
    };
    group.levels = () => levels.slice();
    group.getLevel = () => cur;
    return group;
  };
  /* 定級(R-08):從第 0 級依序試,overflows() 為假(放得下)就停;最後一級放不下也停在那一級。回傳最後的級別。不碰版面,量測由呼叫端傳入 */
  UI.walletChip.fit = function (group, overflows) {
    if (!group || typeof group.setLevel !== 'function') return 0;
    let lv = 0;
    for (const l of group.levels()) { lv = group.setLevel(l); if (!overflows()) break; }
    return lv;
  };
})();
