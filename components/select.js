/* 元件:Select — 全站唯一下拉選單(原生 select,保留手機原生選單體驗)。錯誤狀態(REQ-0061)寫法比照 Input:回傳元素有 .field 與 setError(msg),有訊息時加 is-error 並在下方顯示錯誤文字,沒有訊息時清掉 */
(function () {
  UI.select = function ({ label, name, options = [], value, onChange, hideLabel = false } = {}) {
    const sel = UI.h('select', { class: 'ui-select__field', name, onChange: (e) => onChange && onChange(e.target.value) },
      options.map((o) => UI.h('option', { value: o.value, selected: o.value === value }, o.label)));
    const wrap = UI.h('label', { class: 'ui-select' },
      label ? UI.h('span', { class: hideLabel ? 'sr-only' : 'ui-select__label' }, label) : null, sel);
    wrap.field = sel;
    wrap.setError = (msg) => {
      wrap.classList.toggle('is-error', !!msg);
      let el = wrap.querySelector('.ui-select__error');
      if (!msg) { if (el) el.remove(); return; }
      if (!el) { el = UI.h('span', { class: 'ui-select__error', role: 'alert' }); wrap.append(el); }
      el.textContent = msg;
    };
    return wrap;
  };
})();
