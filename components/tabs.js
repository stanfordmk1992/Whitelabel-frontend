/* 元件:Tabs — 全站唯一分頁/篩選頁籤(遊戲分類、活動分類、登入註冊切換共用)。支援方向鍵;fill 等寬填滿;項目 dot 帶紅點(has-dot,輔助名稱加「,有未讀」) */
(function () {
  UI.tabs = function ({ items, value, onChange, label = UI.t('tabs.default.aria', '分類'), variant = 'line', fill = false } = {}) {
    let cur = value ?? items[0].value;
    const list = UI.h('div', { class: `ui-tabs ui-tabs--${variant}${fill ? ' ui-tabs--fill' : ''}`, role: 'tablist', 'aria-label': label });
    const btns = items.map((it) => {
      const b = UI.h('button', { class: it.dot ? 'ui-tabs__tab has-dot' : 'ui-tabs__tab', role: 'tab', type: 'button', 'aria-label': it.dot ? UI.t('tabs.unread', '{label},有未讀', { label: it.label }) : null, 'data-value': it.value, onClick: () => select(it.value, true) },
        it.icon ? UI.icon(it.icon, 16) : null, UI.h('span', null, it.label));
      return b;
    });
    list.append(...btns);
    function paint() { btns.forEach((b) => { const on = b.dataset.value === String(cur); b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); }
    function select(v, fire) { cur = v; paint(); if (fire && onChange) onChange(v); }
    list.addEventListener('keydown', (e) => {
      const i = btns.findIndex((b) => b.dataset.value === String(cur));
      const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n == null) return;
      const t = btns[(n + btns.length) % btns.length]; t.focus(); select(t.dataset.value, true);
    });
    paint();
    list.setValue = (v) => select(v, false);
    return list;
  };
})();
