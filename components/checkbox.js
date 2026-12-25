/* 元件:Checkbox — 全站唯一勾選框(註冊年齡確認等使用) */
(function () {
  UI.checkbox = function ({ label, name, checked = false, onChange } = {}) {
    const input = UI.h('input', { class: 'ui-check__input', type: 'checkbox', name, checked, onChange: (e) => onChange && onChange(e.target.checked) });
    const wrap = UI.h('label', { class: 'ui-check' }, input, UI.h('span', { class: 'ui-check__box' }, UI.icon('check', 14)), UI.h('span', null, label));
    wrap.field = input;
    return wrap;
  };
})();
