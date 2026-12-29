/* 元件:Modal — 全站唯一彈層,以抽屜呈現(手機:自底部滑出;桌面:置中彈窗)。side: 'left' 為 H5 側導航專用的「從左側滑出」呈現(寬為畫面 86%、最多 320、高度填滿),只給選單用;
   side: 'top' 為獎勵抽屜專用的「從畫面最上緣往下展開、蓋住頂部列」呈現(遮罩全畫面;對話框不捲動,body 捲動、底部區固定,做法比照 left)。
   side: 'center'(REQ-0029)為滑動驗證專用:所有寬度都置中(寬度上限 480、四邊圓角、左右留白),不從底部滑出。
   head: false 不建立標題列與關閉鈕(對話框的輔助名稱仍取自 title);預設 true。回傳物件另有 setActions(nodes) 換掉底部區內容(建立時有傳 actions 才有底部區)。
   pc(REQ-0022;'right' 只影響視窗寬 960 以上、手機照 side 或預設):'right' 為右側抽屜(通知中心,寬 400、高度填滿,不搭配 side);'center' 搭配 side: 'top' 為獎勵彈窗(REQ-0031:所有寬度都有標題列與右上動作、
   沒有底部區;手機維持頂部下展、不顯示關閉鈕,桌面置中並顯示關閉鈕)。headActions(節點陣列)放在標題列右側、關閉鈕之前;setHeadActions(nodes) 換掉它們(關閉鈕留著;建立時沒傳 headActions 就不做事)。
   其餘呼叫處不傳 side、head、pc、headActions,外觀與行為不變。
   REQ-0079 80-R-06:全站一份彈窗堆疊(開啟時推入、關閉時移出);Esc 一次只關最上層;Tab、Shift+Tab 只在最上層的對話框內循環(焦點在對話框外或在最後一個再按 Tab 回到第一個,在第一個或對話框本身按 Shift+Tab 到最後一個)。
   Esc 或點遮罩關閉;關閉前先 blur,避免手機軟鍵盤殘留造成版面偏移;開啟時鎖定背景捲動 */
(function () {
  const stack = []; /* 全站的彈窗堆疊(最後一個是最上層) */
  const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';
  UI.modal = function ({ title, body, actions = [], onClose, side, head = true, pc, headActions } = {}) {
    const prev = document.activeElement;
    const closeBtn = head ? UI.button({ icon: 'close', variant: 'ghost', size: 'sm', ariaLabel: UI.t('modal.close', '關閉'), onClick: close }) : null;
    if (closeBtn) closeBtn.className += ' ui-modal__close'; /* 樣式用類別選取,不靠中文無障礙名稱(REQ-0047 FP-08);不用 classList.add:既有測試的假 DOM 沒有 */
    const headActs = [].concat(headActions || []).filter((n) => n);
    const dialog = UI.h('div', { class: 'ui-modal__dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' },
      head ? UI.h('div', { class: 'ui-modal__head' }, UI.h('h2', { class: 'ui-modal__title' }, title),
        headActs.length ? UI.h('div', { class: 'ui-modal__head-acts' }, headActs, closeBtn) : closeBtn) : null,
      UI.h('div', { class: 'ui-modal__body' }, body),
      actions.length ? UI.h('div', { class: 'ui-modal__foot' }, actions) : null);
    const overlay = UI.h('div', { class: `ui-modal${side === 'left' ? ' ui-modal--left' : side === 'top' ? ' ui-modal--top' : side === 'center' ? ' ui-modal--center' : ''}${pc === 'right' || pc === 'center' ? ` ui-modal--pc-${pc}` : ''}`, onClick: (e) => { if (e.target === overlay) close(); } }, dialog);
    let closed = false;
    const me = {};
    /* 對話框內目前可以用 Tab 走到的元素(排除停用與 tabindex -1);用屬性判斷、不靠版面,假 DOM 也能跑 */
    const tabbables = () => Array.from(dialog.querySelectorAll(FOCUSABLE)).filter((el) => !el.disabled && el.getAttribute('tabindex') !== '-1' && el.getAttribute('hidden') == null);
    function onKey(e) {
      if (stack[stack.length - 1] !== me) return; /* 只有最上層的彈窗處理鍵盤 */
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      const list = tabbables(), active = document.activeElement;
      if (!list.length) { if (e.preventDefault) e.preventDefault(); dialog.focus(); return; }
      const first = list[0], last = list[list.length - 1], inside = active && dialog.contains(active);
      if (e.shiftKey ? (!inside || active === first || active === dialog) : (!inside || active === last)) { if (e.preventDefault) e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    }
    function close() {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey);
      const at = stack.indexOf(me); if (at >= 0) stack.splice(at, 1);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      overlay.remove(); document.body.style.overflow = '';
      if (prev && prev.isConnected && prev.focus && prev.tagName !== 'INPUT') prev.focus();
      if (onClose) onClose();
    }
    document.addEventListener('keydown', onKey);
    stack.push(me);
    document.body.append(overlay); document.body.style.overflow = 'hidden';
    const first = side === 'left' || side === 'top' ? dialog : dialog.querySelector('input, select, [role=tab][tabindex="0"], button:not(.ui-btn--ghost)') || dialog;
    first.focus();
    return { close, el: overlay,
      setBody(n) { dialog.querySelector('.ui-modal__body').replaceChildren(n); },
      setActions(nodes) { const foot = dialog.querySelector('.ui-modal__foot'); if (foot) foot.replaceChildren(...[].concat(nodes || []).filter((n) => n)); },
      setHeadActions(nodes) { const acts = dialog.querySelector('.ui-modal__head-acts'); if (acts) acts.replaceChildren(...[].concat(nodes || []).filter((n) => n), closeBtn); } };
  };
})();
