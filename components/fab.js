/* 元件:FabGroup — 全站唯一浮動按鈕組(右下,手機位於底部導航上方、桌面位於內容區右下角;全站所有寬度都顯示):目前只有客服一顆(REQ-0018)。
   items: [{ label, icon, onClick, dot }];dot 為紅點(選用,可以是布林或回傳布林的函式;目前沒有按鈕使用) */
(function () {
  UI.fabGroup = function (items) {
    const root = UI.h('div', { class: 'ui-fab-group', role: 'group', 'aria-label': '快捷入口' });
    function paint() {
      root.replaceChildren(...items.map((it) => {
        const dot = typeof it.dot === 'function' ? it.dot() : !!it.dot;
        return UI.h('button', { class: `ui-fab${dot ? ' has-dot' : ''}`, type: 'button', onClick: it.onClick, 'aria-label': it.label },
          UI.icon(it.icon, 20), UI.h('span', { class: 'ui-fab__label' }, it.label));
      }));
    }
    root.repaint = paint; paint();
    return root;
  };
})();
