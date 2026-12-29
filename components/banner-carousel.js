/* 元件:BannerCarousel — 全站唯一輪播。圖片鋪滿(PC 與 H5 共用同一張圖),整張可點擊;text_tone 為 none 的那一張圖已含文字,只顯示圖、不疊前台文字(無障礙名稱仍含活動標題)。
   Demo 以 UI.art 程式生成圖代替後台上傳圖;正式版改讀 image_url。自動播放 3 秒(使用者決議,輪播張數不設上限),滑過/聚焦暫停,支援左右鍵、點點、滑動切換(無左右按鈕);尊重 prefers-reduced-motion */
(function () {
  UI.bannerCarousel = function (items, { interval = 3000, perView = 1 } = {}) {
    let i = 0, timer = null, startX = null;
    const multi = perView > 1; // 多張模式(REQ-0056):桌面一次顯示 perView 張,一次前進一張;手機與 perView 為 1 時行為不變
    const mq = multi ? window.matchMedia('(min-width: 960px)') : null;
    const wide = () => !!(mq && mq.matches);
    const count = () => (wide() ? Math.max(1, items.length - 1) : items.length);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slides = items.map((it, n) => UI.h('a', { class: 'ui-banner__slide', href: it.href || '#/promos', role: 'group', 'aria-roledescription': 'slide', 'aria-label': `${n + 1} / ${items.length}:${UI.td(it.title)}` },
      UI.promoArt({ kind: 'banner', src: it.image_url, tone: it.text_tone, kicker: UI.td(it.kicker), title: UI.td(it.title), cta: UI.td(it.cta_label) })));
    const track = UI.h('div', { class: 'ui-banner__track' }, slides);
    const dots = items.map((it, n) => UI.h('button', { class: 'ui-banner__dot', type: 'button', 'aria-label': UI.t('banner.dot.aria', '第 {n} 張', { n: n + 1 }), onClick: () => go(n, true) }));
    const root = UI.h('section', { class: multi ? 'ui-banner ui-banner--multi' : 'ui-banner', style: multi ? `--ui-banner-per-view: ${perView}` : null, 'aria-roledescription': 'carousel', 'aria-label': UI.t('banner.aria', '主視覺活動輪播'), tabindex: '0' },
      multi ? UI.h('div', { class: 'ui-banner__viewport' }, track) : track, // 多張模式多一層外框,把卡片裁在內容寬度內(REQ-0057)
      UI.h('div', { class: 'ui-banner__dots' }, dots));

    function go(n, user) {
      const w = wide(), c = count();
      i = (n + c) % c;
      if (!w) track.style.transform = `translateX(${-100 * i}%)`;
      else {
        const step = `((100% - 2 * var(--space-3)) / ${perView} + var(--space-3))`; // 一張寬加間距
        track.style.transform = i === c - 1 && items.length > 2 ? `translateX(calc(-1 * (${items.length} * ${step} - var(--space-3) - 100%)))` : `translateX(calc(${-i} * ${step}))`; // 最後一格:最後兩張靠右對齊
      }
      slides.forEach((s, k) => s.setAttribute('aria-hidden', w ? k !== i && k !== i + 1 : k !== i));
      dots.forEach((d, k) => { d.classList.toggle('is-active', k === i); d.setAttribute('aria-current', k === i); if (multi) d.hidden = k >= c; });
      if (user) restart();
    }
    function stop() { clearInterval(timer); timer = null; }
    function restart() {
      stop(); if (reduce) return;
      timer = setInterval(() => { if (!root.isConnected) return stop(); go(i + 1); }, interval);
    }
    root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', restart);
    root.addEventListener('focusin', stop); root.addEventListener('focusout', restart);
    root.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(i - 1, true); if (e.key === 'ArrowRight') go(i + 1, true); });
    // 滑動切換(滑鼠拖曳與觸控共用);拖曳超過門檻時吞掉點擊,避免誤開連結
    let moved = false;
    root.addEventListener('pointerdown', (e) => { startX = e.clientX; moved = false; });
    root.addEventListener('pointerup', (e) => { if (startX == null) return; const dx = e.clientX - startX; startX = null; if (Math.abs(dx) > 48) { moved = true; go(i + (dx < 0 ? 1 : -1), true); } });
    root.addEventListener('pointercancel', () => { startX = null; });
    /* 埋點:只記點在輪播圖(slide)上、而且不是拖曳的點擊;點圓點、自動播放、方向鍵不記 */
    root.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); moved = false; return; }
      const n = slides.findIndex((s) => s === e.target || (s.contains && s.contains(e.target)));
      if (n >= 0 && items[n] && UI.track) UI.track('banner_click', { content_id: items[n].content_id, slot_code: items[n].slot_code });
    }, true);
    root.addEventListener('dragstart', (e) => e.preventDefault());
    if (mq) { const onMq = () => go(Math.min(i, count() - 1)); if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }
    go(0); restart();
    return root;
  };
})();
