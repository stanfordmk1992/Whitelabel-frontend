/* 元件:CodeInput — 全站唯一的 N 格驗證碼輸入(預設 6 格,每格一位數字)。
   UI.codeInput({ label, name, length, onInput, onComplete });回傳元素帶 getValue()、setValue(str)、clear()(清空並聚焦第一格)、setError(msg)(空字串清除)、focus()。
   只收數字;輸入後焦點跳下一格;一格收到多位(貼上、簡訊自動帶入)依序分配到後面的格子;在已有數字的格子再輸入數字:取代本格、焦點到下一格、其他格不變;輸入非數字:本格不變、焦點不動;Backspace 在空格時回上一格並清掉它;左右方向鍵移動焦點(REQ-0029) */
(function () {
  UI.codeInput = function ({ label = UI.t('code.label', '驗證碼'), name = 'verify_code', length = 6, onInput, onComplete } = {}) {
    const digits = (s) => String(s || '').replace(/\D/g, '');
    const cells = Array.from({ length }, (_, i) => UI.h('input', {
      class: 'ui-code__cell', type: 'text', inputmode: 'numeric', maxlength: String(length), 'aria-label': UI.t('code.cell.aria', '第 {n} 位', { n: i + 1 }),
      autocomplete: i === 0 ? 'one-time-code' : 'off', name: i === 0 ? name : null,
      onInput: (e) => typed(i, e.target.value), onPaste: (e) => { e.preventDefault(); fill(0, (e.clipboardData && e.clipboardData.getData('text')) || '', true); },
      onKeydown: (e) => key(i, e),
    }));
    const group = UI.h('div', { class: 'ui-code__cells', role: 'group', 'aria-label': label }, cells);
    const wrap = UI.h('div', { class: 'ui-code' }, UI.h('span', { class: 'ui-code__label' }, label), group);
    const getValue = () => cells.map((c) => c.value).join('');
    let last = cells.map(() => ''); /* 每格目前已確認的內容,用來分辨「在有數字的格子再打一個字」 */
    function changed() {
      last = cells.map((c) => c.value);
      const v = getValue();
      if (onInput) onInput(v);
      if (v.length === length && onComplete) onComplete(v);
    }
    /* 空格子:一次進來多位依序分配(fill);已有數字的格子再輸入:數字取代本格並跳下一格、其他格不變,非數字則本格不變、焦點不動 */
    function typed(i, raw) {
      const prev = last[i];
      if (!prev || raw === '') return fill(i, raw);
      const at = raw.length > prev.length ? raw.indexOf(prev) : -1;
      const d = digits(at >= 0 ? raw.slice(0, at) + raw.slice(at + prev.length) : raw);
      if (!d) { cells[i].value = prev; return; }
      cells[i].value = d[0];
      if (i < length - 1) cells[i + 1].focus();
      changed();
    }
    function fill(start, raw, replaceAll) {
      const d = digits(raw).slice(0, replaceAll ? length : length - start);
      if (replaceAll) { if (!d) return; cells.forEach((c) => { c.value = ''; }); }
      if (!d) { cells[start].value = ''; changed(); return; }
      [...d].forEach((ch, k) => { cells[start + k].value = ch; });
      cells[Math.min(start + d.length, length - 1)].focus();
      changed();
    }
    function key(i, e) {
      if (e.key === 'Backspace' && !cells[i].value && i > 0) { e.preventDefault(); cells[i - 1].value = ''; cells[i - 1].focus(); changed(); }
      else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); cells[i - 1].focus(); }
      else if (e.key === 'ArrowRight' && i < length - 1) { e.preventDefault(); cells[i + 1].focus(); }
    }
    wrap.getValue = getValue;
    wrap.setValue = (s) => { const d = digits(s).slice(0, length); cells.forEach((c, k) => { c.value = d[k] || ''; }); last = cells.map((c) => c.value); };
    wrap.clear = () => { cells.forEach((c) => { c.value = ''; }); last = cells.map(() => ''); cells[0].focus(); };
    wrap.focus = () => cells[0].focus();
    wrap.setError = (msg) => {
      wrap.classList.toggle('is-error', !!msg);
      let el = wrap.querySelector('.ui-code__error');
      if (!msg) { if (el) el.remove(); return; }
      if (!el) { el = UI.h('span', { class: 'ui-code__error', role: 'alert' }); wrap.append(el); }
      el.textContent = msg;
    };
    return wrap;
  };
})();
