/* 元件:Select — 全站唯一下拉選單(原生 select,保留手機原生選單體驗) */
(function () {
  UI.select = function ({ label, name, options = [], value, onChange, hideLabel = false } = {}) {
    const sel = UI.h('select', { class: 'ui-select__field', name, onChange: (e) => onChange && onChange(e.target.value) },
      options.map((o) => UI.h('option', { value: o.value, selected: o.value === value }, o.label)));
    const wrap = UI.h('label', { class: 'ui-select' },
      label ? UI.h('span', { class: hideLabel ? 'sr-only' : 'ui-select__label' }, label) : null, sel);
    wrap.field = sel;
    return wrap;
  };
})();
