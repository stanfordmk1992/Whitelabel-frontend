/* 外殼與路由。
   版面順序(REQ-0026):.app 的子節點依序是頂部列(橫跨整個畫面,Logo 在最左)、PC 側導航、.main(捲動區與懸浮按鈕)、手機底部導航;PC 側導航與 .main 都在頂部列之下。
   頂部列:Logo(點擊回首頁)/ 錢包標籤(左段金額進錢包二級頁、右段加號開存款,合成一顆)/ 獎勵 / 通知中心 / 個人中心圖示(只有桌面;訪客點了先登入);訪客為登入註冊。
   手機底部導航固定 5 項:選單、娛樂城、體育、活動、個人中心(首頁一律點 Logo)。登出只在個人中心。
   PC 側導航(最上面直接是大類入口,Logo 在頂部列):大類入口 8 格(233)、主清單 11 項、底部深淺色與語言(UI.sideNav);展開或收合由頁面決定(首頁展開、其他頁收合成窄欄,UI.lobby.sideCollapsed);收合時滑鼠滑過或鍵盤聚焦浮出(REQ-0025)。
   手機點底部「選單」從左側滑出 H5 側導航(features/menu.js)。目前頁標示由 UI.lobby.active() 判定,PC 側導航、H5 側導航、手機底部導航各自標示(R-12);PC 頂部列的個人中心圖示由 UI.lobby.activeTop() 判定(REQ-0010 R-06)。
   浮動按鈕群組(fab 組件)只有一顆客服(全站、手機與桌面,放在 .main 內;點了提示即將開放),只建立一次。獎勵入口的數量含「今天還沒簽到」(UI.rewards.pendingCount)。 */
(function () {
  const { h } = UI;
  const app = document.getElementById('app');
  let theme = 'dark';
  try { theme = localStorage.getItem('demo-theme') || 'dark'; } catch (e) { /* 預覽環境可能禁用儲存 */ }
  document.documentElement.dataset.theme = theme;

  Features.theme = () => theme;
  Features.themeLabel = () => (theme === 'dark' ? '切換為淺色' : '切換為深色');
  Features.toggleTheme = function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('demo-theme', theme); } catch (e) { /* 忽略 */ }
    UI.sideTools.repaintAll();
    if (currentPath() === '/tokens') route();
  };

  /* 左側欄(桌面):由 UI.sideNav 組裝。預設展開或收合只看頁面(UI.lobby.sideCollapsed,不記在瀏覽器);收合的頁面上,滑鼠(只認滑鼠裝置)移入或鍵盤聚焦(:focus-visible,滑鼠點擊留下的焦點不算)就浮出展開:
     data-collapsed = 收合而且沒有浮出;data-peek = 收合的頁面正在浮出;兩者不會同時是 true(規則在 assets/base.css,REQ-0025) */
  const sidebar = UI.sideNav();
  let hover = false, keyFocus = false;
  function applySide() {
    const base = UI.lobby.sideCollapsed(location.hash), open = hover || keyFocus;
    app.dataset.collapsed = base && !open ? 'true' : 'false';
    app.dataset.peek = base && open ? 'true' : 'false';
  }
  sidebar.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; applySide(); } });
  sidebar.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; applySide(); } });
  sidebar.addEventListener('focusin', (e) => { keyFocus = e.target.matches(':focus-visible'); applySide(); });
  sidebar.addEventListener('focusout', (e) => { if (e.relatedTarget && sidebar.contains(e.relatedTarget)) return; keyFocus = false; applySide(); });

  /* 頂部列搜尋(PC):Enter 去搜尋頁並帶關鍵字(REQ-0019 R-17) */
  const searchBox = UI.input({ label: '搜尋遊戲', hideLabel: true, icon: 'search', placeholder: '搜尋遊戲名稱' });
  searchBox.classList.add('topbar__search');
  searchBox.querySelector('.ui-input__field').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const q = e.target.value.trim(); location.hash = '#/search' + (q ? '?q=' + encodeURIComponent(q) : '');
  });

  /* 頂部列:Logo / 錢包、存款、獎勵(會員)或登入註冊(訪客)/ 通知中心 */
  const actions = h('div', { class: 'topbar__actions' });
  const topbar = h('header', { class: 'topbar' },
    UI.logo({ variant: 'top' }), searchBox,
    h('div', { class: 'topbar__spacer' }), actions);
  /* 獎勵入口:只建立一次(R-09),重畫頂部列時沿用同一顆,只更新數量與輔助名稱;aria-expanded 由 features/rewards.js 開關面板時維護 */
  const rewardBtn = UI.button({ icon: 'medal', variant: 'ghost', ariaLabel: '獎勵', onClick: () => Features.openRewards() });
  rewardBtn.setAttribute('aria-expanded', 'false');
  Features.rewardEntry = rewardBtn;
  function paintRewardEntry() {
    const n = UI.rewards.pendingCount(); /* 可領取筆數 + 今天還沒簽到 */
    UI.button.setCount(rewardBtn, UI.vip.claimBadge(n));
    rewardBtn.setAttribute('aria-label', n ? `獎勵,${n} 項待處理` : '獎勵');
    return rewardBtn;
  }
  /* 個人中心圖示(只有桌面,assets/base.css):只建立一次(R-05),重畫頂部列時沿用同一顆,目前頁標示(data-nav=top-me)才不會消失;訪客點了先登入、登入成功才進個人中心(R-13) */
  const meBtn = UI.button({ icon: 'user', variant: 'ghost', ariaLabel: '個人中心', onClick: () => Features.requireLogin(() => { location.hash = '#/me'; }) });
  meBtn.classList.add('topbar__me'); meBtn.setAttribute('data-nav', 'top-me');
  /* 錢包標籤的幣種清單(REQ-0023):點清單的幣種切換後頂部列會重畫(錢包標籤是新的節點);旗標讓新標籤一開始就是「已收起」,並把焦點放回新標籤(展開邏輯在 components/wallet-chip.js) */
  let keepMenuClosed = false;
  function pickCurrency(code) {
    keepMenuClosed = true; Features.selectCurrency(code); keepMenuClosed = false;
    const chip = actions.querySelector('.ui-wallet'); if (chip) chip.focus();
  }
  function paintTop() {
    const s = UI.state;
    const menuClosed = keepMenuClosed; keepMenuClosed = false;
    const bell = UI.button({ icon: 'bell', variant: 'ghost', ariaLabel: '通知中心', dot: Features.hasUnread(), onClick: () => Features.openNotifications(paintTop) });
    /* 順序:會員 錢包、獎勵、個人中心、通知中心;訪客 登入、註冊、通知中心(個人中心圖示訪客不放進頂部列,通知中心永遠在最右) */
    actions.replaceChildren(...(s.loggedIn
      ? [UI.walletChip({ amount: s.wallets[s.currency]?.cash ?? 0, code: s.currency, onClick: () => Features.openWalletEntry(), onDeposit: () => Features.openWallet('deposit'),
        menu: Features.walletRows({ onSelect: pickCurrency }), menuClosed }), paintRewardEntry(), meBtn, bell]
      : [UI.button({ label: '登入', variant: 'secondary', size: 'sm', onClick: () => Features.openAuth('login') }),
        UI.button({ label: '註冊', size: 'sm', onClick: () => Features.openAuth('register') }), bell]));
  }

  /* 手機底部導航 */
  const bottom = h('nav', { class: 'bottomnav', 'aria-label': '手機導覽' },
    UI.navItem({ key: 'menu', label: '選單', icon: 'menu', variant: 'stack', onClick: Features.openMenu }),
    UI.navItem({ key: 'games', label: '娛樂城', icon: 'grid', href: '#/games', variant: 'stack' }),
    UI.navItem({ key: 'cat-sports', label: '體育', icon: 'sports', href: '#/games?group=sports', variant: 'stack' }),
    UI.navItem({ key: 'promos', label: '活動', icon: 'gift', href: '#/promos', variant: 'stack' }),
    UI.navItem({ key: 'me', label: '個人中心', icon: 'user', href: '#/me', variant: 'stack',
      /* 訪客不換頁,直接開登入視窗(R-13);登入成功才進個人中心 */
      onClick: (e) => { if (!UI.state.loggedIn) { e.preventDefault(); Features.requireLogin(() => { location.hash = '#/me'; }); } } }));

  const view = h('main', { class: 'view', id: 'view', tabindex: '-1' });
  const scroller = h('div', { class: 'scroller', id: 'scroller' }, view, UI.footer()); /* 頁尾:所有頁面共用一個,只建立一次(REQ-0007) */
  /* 浮動按鈕群組:全站只有客服一顆;放在 .main 內、捲動區之後(手機才會落在底部導航上方),只建立一次、不跟登入狀態重畫 */
  const floating = UI.fabGroup([{ label: '客服', icon: 'headset', onClick: UI.soon('線上客服') }]);
  app.append(topbar, sidebar, h('div', { class: 'main' }, scroller, floating), bottom);

  /* 路由 */
  function currentPath() { return location.hash.slice(1).split('?')[0] || '/home'; }
  /* 站內導覽深度:只記路徑(不含查詢),供返回列判斷有沒有上一頁 */
  const trail = [];
  UI.navDepth = 0;
  function track() {
    const here = currentPath();
    if (trail[trail.length - 1] === here) return;
    if (trail[trail.length - 2] === here) trail.pop(); else trail.push(here);
    UI.navDepth = trail.length;
  }
  function route() {
    track();
    const [path, qs] = (location.hash.slice(1) || '/home').split('?');
    const params = new URLSearchParams(qs || '');
    let page, title = '首頁';
    if (path === '/games') { page = Pages.games(params); title = UI.lobby.title(UI.lobby.normalize(params)); }
    else if (path === '/search') { page = Pages.search(params); title = '搜尋遊戲'; }
    else if (path.startsWith('/game/')) { page = Pages.game(path.split('/')[2]); title = '遊戲介紹'; }
    else if (path === '/promos') { page = Pages.promos(); title = '活動中心'; }
    else if (path.startsWith('/promos/')) { page = Pages.promoDetail(path.split('/')[2]); title = '活動詳情'; }
    else if (path === '/providers') { page = Pages.providers(params); title = '供應商'; }
    else if (path === '/news') { page = Pages.news(); title = '最新消息'; }
    else if (path === '/wallet') { page = Pages.wallet(params); title = '我的錢包'; }
    else if (path === '/agent' || path === '/invite') { page = Pages.agent(); title = '代理計畫'; }
    else if (path === '/vip') { page = Pages.vip(); title = 'VIP 俱樂部'; }
    else if (path === '/me') { page = Pages.me(); title = '個人中心'; }
    else if (path === '/kyc') { page = Pages.kyc(); title = '身分驗證'; }
    else if (path === '/settings') { page = Pages.settings(); title = '設定'; }
    else if (path === '/about') { page = Pages.about(); title = '品牌簡介'; }
    else if (path.startsWith('/doc/')) { let code = path.split('/')[2] || ''; try { code = decodeURIComponent(code); } catch (e) { /* 無效編碼:當作找不到 */ } const d = (MOCK.docs || []).find((x) => x.doc_id === code); page = Pages.doc(code); title = d ? d.title : '文件'; }
    else if (path === '/tokens') { page = Pages.tokens(); title = 'Token 與元件'; }
    else { page = Pages.home(); }
    view.replaceChildren(page);
    document.title = `${title}｜${MOCK.tenant.brand_name}`;
    paintNav();
    applySide();
    scroller.scrollTop = 0;
  }
  /* 目前頁標示(R-12):PC 側導航、手機底部導航各自標示;H5 側導航若開著也一併更新(它每次開啟時另依當下頁面標示) */
  function paintNav() {
    const a = UI.lobby.active(location.hash);
    UI.setNavActive(sidebar, a.pc); UI.setNavActive(bottom, a.bottom); UI.setNavActive(topbar, UI.lobby.activeTop(location.hash));
    const drawer = document.querySelector('.ui-modal--left'); if (drawer) UI.setNavActive(drawer, a.h5);
  }
  UI.refreshNav = paintNav;
  /* 鎖定縮放:iOS Safari 會忽略 user-scalable=no,另外擋掉雙指與雙擊縮放手勢 */
  ['gesturestart', 'gesturechange'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault()));
  window.addEventListener('hashchange', route);
  Features.onAuthChange(() => { paintTop(); route(); });
  Features.onWalletChange(() => { paintTop(); });
  paintTop(); route();
})();
