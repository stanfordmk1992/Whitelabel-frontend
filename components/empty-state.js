/* 元件:EmptyState — 沒有內容時的空狀態(REQ-0058)。UI.emptyState({ icon, title, action, actions }):圖示、一句說明、可選的按鈕(action: { label, onClick },沒傳就不顯示)。
   actions(REQ-0059,多按鈕變體):按鈕陣列,每顆 { label, onClick, variant };第一顆預設主要、其餘次要;有傳 actions 時忽略 action;沒傳 actions 的用法輸出不變。
   間距、置中與文字色沿用 .lobby-empty;之後既有兩處 .lobby-empty 統一遷移到這裡(組件清單已知不一致 B1) */
(function () {
  UI.emptyState = function ({ icon, title, action, actions } = {}) {
    const many = Array.isArray(actions) && actions.length ? actions : null;
    return UI.h('div', { class: `ui-empty${many ? ' ui-empty--actions' : ''}` },
      icon ? UI.h('span', { class: 'ui-empty__icon' }, UI.icon(icon, 32)) : null,
      UI.h('p', { class: 'ui-empty__title' }, title),
      many ? UI.h('div', { class: 'ui-empty__actions' }, many.map((a, i) => UI.button({ label: a.label, variant: a.variant || (i === 0 ? 'primary' : 'secondary'), size: 'sm', onClick: a.onClick })))
        : action ? UI.button({ label: action.label, variant: 'secondary', size: 'sm', onClick: action.onClick }) : null);
  };
})();
