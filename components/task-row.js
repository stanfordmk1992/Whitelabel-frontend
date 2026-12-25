/* 元件:TaskRow — 任務列(REQ-0017)。獎勵抽屜的清單只用這一種列:可領取、簽到、進行中的獎勵與活動進度都用它,取代原本的 ProgressCard。
   參數:icon、title、desc(單行,太長以省略號截斷)、meta(金額文字)、progress({ percent, label, text };有就畫 UI.progress,label 在左、text 在右)、
   action({ label, onClick, disabled };有就畫 UI.button size sm)、href(有 href 時整列是 <a>,沒有時是 <div>)、onClick(點整列時另外執行)。
   href 與 action 不同時使用。每一條列高度固定(css 的 --taskrow-h),不論內容。
   UI.taskRow.list(nodes):清單容器,可視高度 3.2 條列(含間距),自己捲動;不足時依內容縮短(不單獨登記) */
(function () {
  UI.taskRow = function ({ icon, title, desc, meta, progress, action, href, onClick } = {}) {
    const main = UI.h('span', { class: 'ui-taskrow__main' },
      UI.h('span', { class: 'ui-taskrow__title' }, title),
      progress ? UI.progress({ value: progress.percent, max: 100, label: progress.label, valueText: progress.text }) : null,
      !progress && desc ? UI.h('span', { class: 'ui-taskrow__desc' }, desc) : null);
    return UI.h(href ? 'a' : 'div', { class: 'ui-taskrow', href, onClick },
      icon ? UI.h('span', { class: 'ui-taskrow__icon' }, UI.icon(icon, 20)) : null,
      main,
      meta ? UI.h('span', { class: 'ui-taskrow__meta num' }, meta) : null,
      action ? UI.button({ label: action.label, size: 'sm', disabled: !!action.disabled, onClick: action.onClick }) : null);
  };
  UI.taskRow.list = function (nodes) {
    return UI.h('div', { class: 'ui-taskrow-list' }, nodes);
  };
})();
