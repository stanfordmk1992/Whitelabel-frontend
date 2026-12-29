/* 元件:ListItem — 全站唯一列表列(通知、個人中心捷徑、選單、任務共用)。可帶圖示、說明、右側 meta 或 trailing 節點、未讀紅點。
   aside(REQ-0058):右側兩行靠右的欄位 { top, bottom, topTone },top 是字串或片段陣列(片段不斷行、放不下時整段折到下一行),bottom 是節點(例:標籤),
   topTone 'muted' / 'success' 換上方文字色;內部只用 span,所以可放在 button、a 裡。detail(REQ-0058):「名稱—值」的詳情列,meta 可換行、長字串可斷行。
   lead(REQ-0083):前置節點(例:幣種圖標 UI.coinIcon),放在標題之前,沒有底色方塊;與 icon 不並用(都傳時只畫 lead)。
   ariaLabel(REQ-0083):輔助名稱,同時當作滑鼠停留提示(title);標題只有數字、幣種代碼不在畫面上時用它讓讀屏念得到。 */
(function () {
  UI.listItem = function ({ icon, title, desc, meta, href, onClick, trailing, aside, unread = false, chevron = true, iconVariant = 'line', detail = false, lead, ariaLabel } = {}) {
    const tag = href ? 'a' : onClick ? 'button' : 'div';
    const nav = !!(href || onClick);
    const segs = aside && (Array.isArray(aside.top) ? aside.top.map((s) => UI.h('span', { class: 'ui-li__seg' }, s)).flatMap((n, i) => (i ? [' ', n] : [n])) : aside.top);
    return UI.h(tag, { class: `ui-li${detail ? ' ui-li--detail' : ''}${unread ? ' is-unread' : ''}`, href, type: tag === 'button' ? 'button' : null, onClick, 'aria-label': ariaLabel || null, title: ariaLabel || null },
      lead ? UI.h('span', { class: 'ui-li__lead' }, lead) : icon ? UI.h('span', { class: 'ui-li__icon' }, UI.icon(icon, 20, iconVariant)) : null,
      UI.h('span', { class: 'ui-li__main' }, UI.h('span', { class: 'ui-li__title' }, title), desc ? UI.h('span', { class: 'ui-li__desc' }, desc) : null),
      meta ? UI.h('span', { class: 'ui-li__meta num' }, meta) : null,
      aside ? UI.h('span', { class: 'ui-li__aside' },
        UI.h('span', { class: `ui-li__aside-top num${aside.topTone ? ` ui-li__aside-top--${aside.topTone}` : ''}` }, segs),
        aside.bottom ? UI.h('span', { class: 'ui-li__aside-bottom' }, aside.bottom) : null) : null,
      trailing || null,
      nav && chevron ? UI.icon('chevR', 16) : null);
  };
})();
