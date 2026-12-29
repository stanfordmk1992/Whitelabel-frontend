/* 元件:FileUpload — 全站唯一的檔案選擇(REQ-0061)。用法:UI.fileUpload({ label, hint, accept, value, error, disabled, variant, name, onSelect, onRemove })。
   變體:預設(標籤、說明、選擇或重選與移除按鈕、已選時顯示縮圖與檔名、錯誤訊息)、'preview' 唯讀預覽(只有縮圖與檔名,沒有按鈕與檔案輸入)。
   「已選」的畫面由參數 value 決定:{ name, url }(檔名與現成的預覽網址);組件自己不建立也不釋放暫時網址,不讀檔案內容,選好的檔案物件原樣交給 onSelect(file)。
   選擇按鈕沿用 Button,按下時打開隱藏的檔案輸入(系統的檔案選擇;手機上系統自己會提供拍照),所以鍵盤可以操作;取消選擇不呼叫 onSelect;每一格只收一個檔。
   狀態:已選 is-active、錯誤 is-error(錯誤訊息在下方,role=alert)、停用 aria-disabled(按鈕停用)。 */
(function () {
  UI.fileUpload = function ({ label, hint, accept, value, error, disabled = false, variant = 'default', name, onSelect, onRemove } = {}) {
    const preview = variant === 'preview';
    const picked = !!(value && value.url);
    const input = preview ? null : UI.h('input', { type: 'file', class: 'ui-file__input', name, accept, tabindex: '-1', 'aria-hidden': 'true', disabled,
      onChange: (e) => { const t = e.target, f = t && t.files && t.files[0]; if (f && onSelect) onSelect(f); if (t) t.value = ''; } });
    const choose = picked ? UI.t('file.replace', '重選') : UI.t('file.choose', '選擇檔案');
    const acts = preview ? null : UI.h('div', { class: 'ui-file__acts' },
      UI.button({ label: choose, variant: 'secondary', size: 'sm', disabled, ariaLabel: `${label || ''} ${choose}`.trim(), onClick: () => { if (input && input.click) input.click(); } }),
      picked ? UI.button({ label: UI.t('file.remove', '移除'), variant: 'ghost', size: 'sm', disabled, ariaLabel: `${label || ''} ${UI.t('file.remove', '移除')}`.trim(), onClick: () => { if (onRemove) onRemove(); } }) : null);
    /* 子節點一律交給 UI.h(它會略過空值),不用原生 append 傳空值 */
    const wrap = UI.h('div', { class: `ui-file${preview ? ' ui-file--preview' : ''}${picked ? ' is-active' : ''}${error ? ' is-error' : ''}`, 'aria-disabled': disabled ? 'true' : null },
      label ? UI.h('span', { class: 'ui-file__label' }, label) : null,
      UI.h('div', { class: 'ui-file__box' },
        picked ? UI.h('img', { class: 'ui-file__thumb', src: value.url, alt: value.name || label || '' })
          : UI.h('span', { class: 'ui-file__thumb ui-file__thumb--empty', 'aria-hidden': 'true' }, UI.icon('idcard', 24)),
        UI.h('span', { class: 'ui-file__name' }, picked ? (value.name || '') : (hint || '')),
        acts),
      picked && hint ? UI.h('span', { class: 'ui-file__hint' }, hint) : null,
      error ? UI.h('span', { class: 'ui-file__error', role: 'alert' }, error) : null,
      input);
    wrap.field = input;
    return wrap;
  };
})();
