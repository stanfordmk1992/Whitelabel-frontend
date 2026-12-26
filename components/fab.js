/* 元件:FabGroup — 全站唯一浮動按鈕組(右下,手機位於底部導航上方、桌面位於內容區右下角;全站所有寬度都顯示):目前只有客服一顆(REQ-0018)。
   items: [{ label, icon, onClick, dot }];dot 為紅點(選用,可以是布林或回傳布林的函式;目前沒有按鈕使用)。
   label 可以是字串,或回傳字串的函式(REQ-0047:函式在每次重畫時呼叫,切換語言後取新語言的文字)。
   切換語言時自己重畫(在建立時向 UI.i18n 訂閱一次;沒有 UI.i18n 的環境略過,節點已不在文件中時不重畫);目前全站只有一組,沒有取消訂閱的機制。 */
(function () {
  UI.fabGroup = function (items) {
    const root = UI.h('div', { class: 'ui-fab-group', role: 'group', 'aria-label': UI.t('fab.group.aria', '快捷入口') });
    const labelOf = (it) => (typeof it.label === 'function' ? it.label() : it.label);
    function paint() {
      root.replaceChildren(...items.map((it) => {
        const dot = typeof it.dot === 'function' ? it.dot() : !!it.dot;
        const label = labelOf(it);
        return UI.h('button', { class: `ui-fab${dot ? ' has-dot' : ''}`, type: 'button', onClick: it.onClick, 'aria-label': label, title: label },
          UI.icon(it.icon, 20), UI.h('span', { class: 'ui-fab__label' }, label));
      }));
    }
    root.repaint = paint; paint();
    if (UI.i18n && typeof UI.i18n.onChange === 'function') {
      UI.i18n.onChange(() => {
        if (root.isConnected === false) return;
        root.setAttribute('aria-label', UI.t('fab.group.aria', '快捷入口'));
        paint();
      });
    }
    return root;
  };
})();
