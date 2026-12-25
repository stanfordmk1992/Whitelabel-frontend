/* 元件:Input — 全站唯一文字輸入框。可帶前置圖示、提示文字、錯誤狀態。回傳的元素上有 .field 指向 <input> */
(function () {
  UI.input = function ({ label, name, type = 'text', placeholder, hint, icon, value, autocomplete, onInput, hideLabel = false } = {}) {
    const input = UI.h('input', { class: 'ui-input__field', name, type, placeholder, value, autocomplete, onInput });
    const wrap = UI.h('label', { class: 'ui-input' },
      label ? UI.h('span', { class: hideLabel ? 'sr-only' : 'ui-input__label' }, label) : null,
      UI.h('span', { class: 'ui-input__box' }, icon ? UI.icon(icon, 18) : null, input),
      hint ? UI.h('span', { class: 'ui-input__hint' }, hint) : null);
    wrap.field = input;
    wrap.setError = (msg) => {
      wrap.classList.toggle('is-error', !!msg);
      let el = wrap.querySelector('.ui-input__error');
      if (!msg) { if (el) el.remove(); return; }
      if (!el) { el = UI.h('span', { class: 'ui-input__error', role: 'alert' }); wrap.append(el); }
      el.textContent = msg;
    };
    return wrap;
  };
})();
