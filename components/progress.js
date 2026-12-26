/* 元件:Progress — 全站唯一進度條(VIP 進度、任務進度共用)。
   mark:可選,0~100 的位置,在條上標出一條標記線(例如 VIP 保級線);markLabel 為標記線的說明文字。不傳 mark 時結構與外觀不變 */
(function () {
  UI.progress = function ({ value = 0, max = 100, label, valueText, mark, markLabel } = {}) {
    const pct = Math.max(0, Math.min(100, Math.round(value / max * 100)));
    const bar = UI.h('div', { class: 'ui-progress__bar', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': label || UI.t('progress.default', '進度') },
      UI.h('span', { class: 'ui-progress__fill', style: `width:${pct}%` }));
    const track = mark == null ? bar : UI.h('div', { class: 'ui-progress__track' }, bar,
      UI.h('span', { class: 'ui-progress__mark', style: `left:${Math.max(0, Math.min(100, mark))}%`, title: markLabel || null, 'data-mark': String(mark) }));
    return UI.h('div', { class: 'ui-progress' },
      label || valueText ? UI.h('div', { class: 'ui-progress__head' }, UI.h('span', null, label), UI.h('span', { class: 'num' }, valueText || `${pct}%`)) : null,
      track);
  };
})();
