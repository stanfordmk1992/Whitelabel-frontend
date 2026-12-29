/* 元件:Input — 全站唯一文字輸入框。可帶前置圖示、提示文字、錯誤狀態。回傳的元素上有 .field 指向 <input>
   金額欄形態(REQ-0077 R-02):amount: true 加 scale(小數位數,由呼叫端傳入,元件不讀資料)。只留半形數字與一個小數點、整數最多 9 位、小數不超過 scale 位;
   打字、貼上、拖入、輸入法組字結束後都套同一個過濾(UI.money.filter),不顯示錯誤;手機叫出含小數點的數字鍵盤;回傳的元素多一個 setScale(n)(截掉多餘小數並呼叫一次 onInput)
   更新說明文字(REQ-0085):回傳的元素有 setHint(text),就地換說明文字(沒有說明節點時建立在輸入框之後、錯誤訊息之前;空字串移除),不重建輸入框、不動輸入值與錯誤狀態 */
(function () {
  UI.input = function ({ label, name, type = 'text', placeholder, hint, icon, value, autocomplete, onInput, hideLabel = false, amount = false, scale = 2 } = {}) {
    let sc = scale, composing = false, input;
    /* 過濾欄位值;值有變才改,並把游標放在原本打進去的字元之後(元素不支援設定游標位置時略過) */
    const apply = (cutAtDot = false) => {
      if (cutAtDot && typeof input.value === 'string') input.value = input.value.split('.')[0]; /* setScale(0):整個小數部分截掉(一般過濾遇到位數 0 只是丟掉小數點) */
      const v = input.value, caret = typeof input.selectionStart === 'number' ? input.selectionStart : null;
      const r = UI.money.filterAt(v, sc, caret);
      if (r.text === v) return;
      input.value = r.text;
      if (caret != null && typeof input.setSelectionRange === 'function') { try { input.setSelectionRange(r.caret, r.caret); } catch (e) { /* 此型別的欄位不支援游標位置 */ } }
    };
    const attrs = { class: 'ui-input__field', name, type, placeholder, value, autocomplete, onInput };
    if (amount) {
      attrs.inputmode = 'decimal';
      attrs.onInput = (e) => { if (composing || (e && e.isComposing)) return; apply(); if (onInput) onInput(e); };
      attrs.onCompositionstart = () => { composing = true; };
      attrs.onCompositionend = (e) => { composing = false; apply(); if (onInput) onInput(e); };
    }
    input = UI.h('input', attrs);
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
    wrap.setHint = (text) => {
      let el = wrap.querySelector('.ui-input__hint');
      if (!text) { if (el) el.remove(); return; }
      if (!el) { el = UI.h('span', { class: 'ui-input__hint' }); const err = wrap.querySelector('.ui-input__error'); if (err) wrap.insertBefore(el, err); else wrap.append(el); }
      el.textContent = text;
    };
    if (amount) {
      wrap.setScale = (n) => {
        sc = n; apply(n === 0);
        if (onInput) onInput({ target: input });
      };
    }
    return wrap;
  };
})();
