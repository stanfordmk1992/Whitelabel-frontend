/* 元件:Button — 全站唯一按鈕。變體:primary / secondary / ghost;尺寸:sm / md / lg;可只有圖示;dot 為紅點(通知中心未讀),count 為右上角的數量文字(獎勵面板可領取數,空字串不顯示) */
(function () {
  UI.button = function ({ label, variant = 'primary', size = 'md', icon, href, onClick, type = 'button', full = false, disabled = false, ariaLabel, dot = false, count } = {}) {
    const cls = `ui-btn ui-btn--${variant} ui-btn--${size}${full ? ' ui-btn--full' : ''}${label ? '' : ' ui-btn--icon'}${dot ? ' ui-btn--dot' : ''}${count ? ' ui-btn--count' : ''}`;
    return UI.h(href ? 'a' : 'button', {
      class: cls, href, type: href ? null : type, disabled: disabled && !href, 'aria-label': ariaLabel || (label ? null : UI.t('button.default.aria', '按鈕')), onClick,
    }, icon ? UI.icon(icon, size === 'sm' ? 16 : 18) : null, label ? UI.h('span', null, label) : null, count ? UI.h('span', { class: 'ui-btn__count', 'aria-hidden': 'true' }, count) : null);
  };
  /* 就地更新按鈕的數量標記(入口按鈕只建立一次,之後只改數字):空字串或不給 → 移除標記 */
  UI.button.setCount = function (btn, count) {
    const old = btn.querySelector('.ui-btn__count');
    if (old) old.remove();
    btn.classList.toggle('ui-btn--count', !!count);
    if (count) btn.append(UI.h('span', { class: 'ui-btn__count', 'aria-hidden': 'true' }, count));
  };
})();
