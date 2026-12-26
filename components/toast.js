/* 元件:Toast — 全站唯一輕提示,固定在畫面正中(aria-live,自動消失,不攔截點擊)。
   UI.toast(msg, opts):opts 為數字(停留毫秒,預設 2600)或 { ms, onClick };有 onClick 時這一則是可點、可鍵盤聚焦的按鈕,點了先移除再呼叫 onClick(REQ-0029)。
   UI.copy(text, label):共用的複製輔助,成功提示「<label>已複製」、失敗提示「無法自動複製,請手動選取」 */
(function () {
  let box;
  UI.toast = function (msg, opts = 2600) {
    const { ms = 2600, onClick } = typeof opts === 'object' && opts ? opts : { ms: opts };
    if (!box) { box = UI.h('div', { class: 'ui-toast-box', 'aria-live': 'polite' }); document.body.append(box); }
    let t;
    const remove = () => { t.classList.add('is-out'); setTimeout(() => t.remove(), 200); };
    t = onClick
      ? UI.h('button', { class: 'ui-toast ui-toast--action', type: 'button', onClick: () => { t.remove(); onClick(); } }, msg)
      : UI.h('div', { class: 'ui-toast' }, msg);
    box.append(t);
    setTimeout(remove, ms);
  };
  UI.soon = () => () => UI.toast(UI.t('toast.soon', '即將開放'));
  UI.copy = function (text, label) {
    const done = () => UI.toast(UI.t('toast.copied', '{label}已複製', { label }));
    try { navigator.clipboard.writeText(text).then(done, () => UI.toast(UI.t('toast.copyfail', '無法自動複製,請手動選取'))); } catch (e) { UI.toast(UI.t('toast.copyfail', '無法自動複製,請手動選取')); }
  };
})();
