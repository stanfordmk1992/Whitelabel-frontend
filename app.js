/* 外殼與路由。
   版面順序(REQ-0026):.app 的子節點依序是頂部列(橫跨整個畫面,Logo 在最左)、PC 側導航、.main(捲動區與懸浮按鈕)、手機底部導航;PC 側導航與 .main 都在頂部列之下。
   頂部列:Logo(點擊回首頁)/ 錢包標籤(左段金額進錢包二級頁、右段加號開存款,合成一顆)/ 獎勵 / 通知中心 / 個人中心圖示(只有桌面;訪客點了先登入);訪客為登入註冊。
   手機底部導航固定 5 項:選單、娛樂城、體育、活動、個人中心(首頁一律點 Logo)。登出只在個人中心。
   PC 側導航(最上面直接是大類入口,Logo 在頂部列):大類入口 8 格(233)、主清單 11 項、底部深淺色與語言(UI.sideNav);展開或收合由頁面決定(首頁展開、其他頁收合成窄欄,UI.lobby.sideCollapsed);收合時滑鼠滑過或鍵盤聚焦浮出(REQ-0025)。
   手機點底部「選單」從左側滑出 H5 側導航(features/menu.js)。目前頁標示由 UI.lobby.active() 判定,PC 側導航、H5 側導航、手機底部導航各自標示(R-12);PC 頂部列的個人中心圖示由 UI.lobby.activeTop() 判定(REQ-0010 R-06)。
   浮動按鈕群組(fab 組件)只有一顆客服(全站、手機與桌面,放在 .main 內;點了開客服對話視窗 Features.openSupport,REQ-0066),只建立一次。獎勵入口的數量含「今天還沒簽到」(UI.rewards.pendingCount)。 */
(function () {
  const { h } = UI;
  const app = document.getElementById('app');
  let theme = 'dark';
  try { theme = localStorage.getItem('demo-theme') || 'dark'; } catch (e) { /* 預覽環境可能禁用儲存 */ }
  document.documentElement.dataset.theme = theme;

  Features.theme = () => theme;
  Features.themeLabel = () => (theme === 'dark' ? UI.t('theme.aria.tolight', '切換為淺色') : UI.t('theme.aria.todark', '切換為深色'));
  Features.toggleTheme = function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('demo-theme', theme); } catch (e) { /* 忽略 */ }
    if (UI.track) UI.track('theme_switch', { 'demo-theme': theme });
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
  const searchBox = UI.input({ label: UI.t('search.label', '搜尋遊戲'), hideLabel: true, icon: 'search', placeholder: UI.t('search.placeholder', '搜尋遊戲名稱') });
  searchBox.classList.add('topbar__search');
  searchBox.querySelector('.ui-input__field').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const q = e.target.value.trim();
    if (q && UI.track) UI.track('search_submit', { keyword: q });
    location.hash = '#/search' + (q ? '?q=' + encodeURIComponent(q) : '');
  });

  /* 頂部列:Logo / 錢包、存款、獎勵(會員)或登入註冊(訪客)/ 通知中心 */
  const actions = h('div', { class: 'topbar__actions' });
  const logo = UI.logo({ variant: 'top' }); /* 無障礙名稱隨語言更新(onChange 內 setAttribute) */
  const spacer = h('div', { class: 'topbar__spacer' });
  const topbar = h('header', { class: 'topbar' },
    logo, searchBox,
    spacer, actions);
  /* 錢包標籤的顯示級別(REQ-0083 R-08):每次重畫頂部列、視窗寬度改變、字型載入完成後,從第 0 級重新判斷,放不下(填充區 .topbar__spacer 寬度不大於 0.5px)才升一級;
     就地改原節點,不重建標籤。定級邏輯在 UI.walletChip.fit(不碰版面),量測在這裡傳入;頂部列沒有版面(寬 0)時不判斷 */
  function fitChip() {
    const chip = actions.querySelector('.ui-wallet-group');
    if (!chip || !topbar.offsetWidth) return;
    UI.walletChip.fit(chip, () => spacer.getBoundingClientRect().width <= 0.5);
  }
  let fitQueued = false;
  function queueFit() { if (fitQueued) return; fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitChip(); }); }
  /* 獎勵入口:只建立一次(R-09),重畫頂部列時沿用同一顆,只更新數量與輔助名稱;aria-expanded 由 features/rewards.js 開關面板時維護 */
  const rewardBtn = UI.button({ icon: 'medal', variant: 'ghost', ariaLabel: UI.t('reward.label', '獎勵'), onClick: () => Features.openRewards() });
  rewardBtn.setAttribute('aria-expanded', 'false');
  Features.rewardEntry = rewardBtn;
  function paintRewardEntry() {
    const n = UI.rewards.pendingCount(); /* 可領取筆數 + 今天還沒簽到 */
    UI.button.setCount(rewardBtn, UI.vip.claimBadge(n));
    rewardBtn.setAttribute('aria-label', n ? UI.t('reward.pending', '獎勵,{n} 項待處理', { n }) : UI.t('reward.label', '獎勵'));
    return rewardBtn;
  }
  /* 個人中心圖示(只有桌面,assets/base.css):只建立一次(R-05),重畫頂部列時沿用同一顆,目前頁標示(data-nav=top-me)才不會消失;訪客點了先登入、登入成功才進個人中心(R-13) */
  const meBtn = UI.button({ icon: 'user', variant: 'ghost', ariaLabel: UI.t('nav.profile', '個人中心'), onClick: () => Features.requireLogin(() => { location.hash = '#/me'; }) });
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
    const bell = UI.button({ icon: 'bell', variant: 'ghost', ariaLabel: UI.t('topbar.bell', '通知中心'), dot: Features.hasUnread(), onClick: () => Features.openNotifications(paintTop) });
    /* 順序:會員 錢包、獎勵、個人中心、通知中心;訪客 登入、註冊、通知中心(個人中心圖示訪客不放進頂部列,通知中心永遠在最右) */
    actions.replaceChildren(...(s.loggedIn
      ? [UI.walletChip({ amount: Features.walletBalance(s.currency), code: s.currency, onClick: () => Features.openWalletEntry(), onDeposit: () => Features.openWallet('deposit'),
        menu: Features.walletRows({ onSelect: pickCurrency }), menuClosed }), paintRewardEntry(), meBtn, bell]
      : [UI.button({ label: UI.t('auth.login', '登入'), variant: 'secondary', size: 'sm', onClick: () => Features.openAuth('login') }),
        UI.button({ label: UI.t('auth.register', '註冊'), size: 'sm', onClick: () => Features.openAuth('register') }), bell]));
    fitChip();
  }

  /* 手機底部導航 */
  /* 5 項的內容用函式產生:切換語言時只換 bottom 的子節點(REQ-0046) */
  const bottomItems = () => [
    UI.navItem({ key: 'menu', label: UI.t('nav.menu', '選單'), icon: 'menu', variant: 'stack', onClick: Features.openMenu }),
    UI.navItem({ key: 'games', label: UI.t('nav.casino', '娛樂城'), icon: 'grid', href: '#/games', variant: 'stack' }),
    UI.navItem({ key: 'cat-sports', label: UI.t('nav.sports', '體育'), icon: 'sports', href: '#/games?group=sports', variant: 'stack' }),
    UI.navItem({ key: 'promos', label: UI.t('nav.promos', '活動'), icon: 'gift', href: '#/promos', variant: 'stack' }),
    UI.navItem({ key: 'me', label: UI.t('nav.profile', '個人中心'), icon: 'user', href: '#/me', variant: 'stack',
      /* 訪客不換頁,直接開登入視窗(R-13);登入成功才進個人中心 */
      onClick: (e) => { if (!UI.state.loggedIn) { e.preventDefault(); Features.requireLogin(() => { location.hash = '#/me'; }); } } })];
  const bottom = h('nav', { class: 'bottomnav', 'aria-label': UI.t('nav.mobile.aria', '手機導覽') }, ...bottomItems());

  const view = h('main', { class: 'view', id: 'view', tabindex: '-1' });
  let footer = UI.footer(); /* 頁尾:所有頁面共用一個(REQ-0007);切換語言時重建並換掉舊的(REQ-0047),全站永遠只有一個 */
  const scroller = h('div', { class: 'scroller', id: 'scroller' }, view, footer);
  /* 浮動按鈕群組:全站只有客服一顆;放在 .main 內、捲動區之後(手機才會落在底部導航上方),只建立一次、不跟登入狀態重畫 */
  const floating = UI.fabGroup([{ label: () => UI.t('fab.support', '客服'), icon: 'headset', onClick: () => Features.openSupport({ entry: 'fab' }) }]); /* 包箭頭函式:否則點擊事件物件會被當成選項 */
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
  /* 路由標題 → 譯文(REQ-0047 FP-05):route() 內的 title 賦值維持字面量,只在設定 document.title 時換;值是函式,切換語言後才取當下語言 */
  const TITLES = {
    '首頁': () => UI.t('route.home', '首頁'),
    '搜尋遊戲': () => UI.t('search.label', '搜尋遊戲'),
    '遊戲介紹': () => UI.t('route.game', '遊戲介紹'),
    '活動中心': () => UI.t('nav.promocenter', '活動中心'),
    '活動詳情': () => UI.t('route.promodetail', '活動詳情'),
    '供應商': () => UI.t('nav.providers', '供應商'),
    '最新消息': () => UI.t('nav.news', '最新消息'),
    '我的錢包': () => UI.t('route.wallet', '我的錢包'),
    '代理計畫': () => UI.t('nav.agent', '代理計畫'),
    'VIP 俱樂部': () => UI.t('nav.vip', 'VIP 俱樂部'),
    '個人中心': () => UI.t('nav.profile', '個人中心'),
    '身分驗證': () => UI.t('route.kyc', '身分驗證'),
    '個人資料': () => UI.t('route.kyc.basic', '個人資料'),
    '身分證明': () => UI.t('kyc.l2.title', '身分證明'),
    '設定': () => UI.t('route.settings', '設定'),
    '帳號資料': () => UI.t('route.profile', '帳號資料'),
    '存款單': () => UI.t('route.deposit', '存款單'),
    '提款單': () => UI.t('route.withdraw', '提款單'),
    '提款地址簿': () => UI.t('route.withdraw.addresses', '提款地址簿'),
    '交易紀錄': () => UI.t('me.tx', '交易紀錄'),
    '投注紀錄': () => UI.t('me.bets', '投注紀錄'),
    '品牌簡介': () => UI.t('route.about', '品牌簡介'),
    '示意遊戲': () => UI.t('route.play', '示意遊戲'),
    '挑戰': () => UI.t('lobby.quest', '挑戰'),
  };
  function route() {
    track();
    const [path, qs] = (location.hash.slice(1) || '/home').split('?');
    const params = new URLSearchParams(qs || '');
    /* 邀請連結(REQ-0079 79-R-10):?ref= 去空白後是英數字 4~20 碼才存進記憶體 UI.state.invite_code(覆蓋舊值),空或不符就忽略、不清舊值;不寫瀏覽器儲存 */
    const ref = (params.get('ref') || '').trim();
    if (ref && Features.isInviteCode && Features.isInviteCode(ref)) {
      UI.state.invite_code = ref;
      /* 存進記憶體後把 ref 從網址拿掉(只改網址、不觸發換頁),否則註冊成功清空邀請碼後,下一次換頁又會從網址讀回來 */
      params.delete('ref'); const rest = params.toString();
      history.replaceState(null, '', '#' + path + (rest ? '?' + rest : ''));
    }
    /* 埋點(REQ-0073):建頁之前登記路徑與新進入;路徑和上一次不同才記頁面瀏覽,所以它排在該頁自己的事件之前 */
    if (UI.track && UI.track.route(path, location.hash)) UI.track('page_view');
    let page, title = '首頁';
    if (Features.kyc && (path !== '/kyc/identity' || !UI.state.loggedIn)) Features.kyc.clearDraft(); /* 身分證明的照片草稿:離開該頁或登出就清空並釋放(REQ-0061 FP-10);換語言重畫時還在該頁,不清 */
    if (path === '/games') { page = Pages.games(params); title = UI.lobby.title(UI.lobby.normalize(params)); }
    else if (path === '/search') { page = Pages.search(params); title = '搜尋遊戲'; }
    else if (path.startsWith('/game/')) { page = Pages.game(path.split('/')[2]); title = '遊戲介紹'; }
    else if (path.startsWith('/play/')) { page = Pages.play(path.split('/')[2], params); title = '示意遊戲'; }
    else if (path === '/quests') { page = Pages.quests(); title = '挑戰'; }
    else if (path === '/promos') { page = Pages.promos(); title = '活動中心'; }
    else if (path.startsWith('/promos/')) { page = Pages.promoDetail(path.split('/')[2]); title = '活動詳情'; }
    else if (path === '/providers') { page = Pages.providers(params); title = '供應商'; }
    else if (path === '/news') { page = Pages.news(); title = '最新消息'; }
    else if (path === '/wallet') { page = Pages.wallet(params); title = '我的錢包'; }
    else if (path.startsWith('/deposit/')) { let code = path.split('/')[2] || ''; try { code = decodeURIComponent(code); } catch (e) { /* 無效編碼:當作找不到 */ } page = Pages.deposit(code); title = '存款單'; }
    else if (path.startsWith('/withdraw/')) { let code = path.split('/')[2] || ''; try { code = decodeURIComponent(code); } catch (e) { /* 無效編碼:當作找不到 */ } page = Pages.withdraw(code); title = '提款單'; }
    else if (path === '/withdraw-addresses') { page = Pages.withdrawAddresses(); title = '提款地址簿'; }
    else if (path === '/agent' || path === '/invite') { page = Pages.agent(); title = '代理計畫'; }
    else if (path === '/vip') { page = Pages.vip(); title = 'VIP 俱樂部'; }
    else if (path === '/me') { page = Pages.me(); title = '個人中心'; }
    else if (path === '/kyc') { page = Pages.kyc(); title = '身分驗證'; }
    else if (path === '/kyc/basic') { page = Pages.kycBasic(); title = '個人資料'; }
    else if (path === '/kyc/identity') { page = Pages.kycIdentity(); title = '身分證明'; }
    else if (path === '/settings') { page = Pages.settings(); title = '設定'; }
    else if (path === '/profile') { page = Pages.profile(); title = '帳號資料'; }
    else if (path === '/transactions') { page = Pages.transactions(); title = '交易紀錄'; }
    else if (path === '/bets') { page = Pages.bets(); title = '投注紀錄'; }
    else if (path === '/about') { page = Pages.about(); title = '品牌簡介'; }
    else if (path.startsWith('/doc/')) { let code = path.split('/')[2] || ''; try { code = decodeURIComponent(code); } catch (e) { /* 無效編碼:當作找不到 */ } const d = (MOCK.docs || []).find((x) => x.doc_id === code); page = Pages.doc(code); title = d ? UI.td(d.title) : UI.t('route.doc', '文件'); }
    else if (path === '/events') { page = Pages.events(); title = 'Events (dev)'; }
    else if (path === '/tokens') { page = Pages.tokens(); title = 'Token 與元件'; }
    else { page = Pages.home(); }
    view.replaceChildren(page);
    document.title = `${(Object.prototype.hasOwnProperty.call(TITLES, title) ? TITLES[title]() : title)}｜${MOCK.tenant.brand_name}`; /* 對照表沒有的(遊戲名稱、文件標題、Token 與元件)原樣輸出 */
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
  /* 語言變更(REQ-0046):就地重畫,不重新整理頁面。保留 sidebar、bottom 兩個外層節點(事件已綁在上面),只換子節點;重建側導航、底部導航、頂部列、目前頁面,route() 會重算 document.title 與目前頁標示。
     登入狀態、路由、深淺色、.app 的 data-collapsed / data-peek、主內容與側導航清單的捲動位置都保留。
     REQ-0047 再補:頁尾重建並換掉舊的(只留一個);搜尋框不重建,只改隱藏標籤與提示文字(輸入中的文字與焦點保留);會員鈕、Logo、兩個導航外層的無障礙名稱 setAttribute;浮動按鈕由 components/fab.js 自己訂閱重畫 */
  /* 主內容捲動位置:html lang 改變會先讓版面重排(例如泰語行高),瀏覽器的捲動錨定可能在通知之前就改了 scrollTop,所以用 scroll 事件記下重排前的值 */
  let lastTop = 0;
  scroller.addEventListener('scroll', () => { lastTop = scroller.scrollTop; });
  UI.i18n.onChange(() => {
    const sideScroll = sidebar.querySelector('.side-scroll'), sideTop = sideScroll ? sideScroll.scrollTop : 0, top = lastTop;
    const keep = { collapsed: app.dataset.collapsed, peek: app.dataset.peek };
    const ae = document.activeElement;
    const focusIn = (root) => ae && root.contains(ae) ? [...root.querySelectorAll('a, button')].indexOf(ae) : -1;
    const fSide = focusIn(sidebar), fBottom = focusIn(bottom);
    sidebar.replaceChildren(...UI.sideNav().childNodes);
    bottom.replaceChildren(...bottomItems());
    sidebar.setAttribute('aria-label', UI.t('side.aria', '主要導覽')); bottom.setAttribute('aria-label', UI.t('nav.mobile.aria', '手機導覽'));
    meBtn.setAttribute('aria-label', UI.t('nav.profile', '個人中心')); logo.setAttribute('aria-label', UI.t('logo.aria', '返回首頁'));
    const srLabel = searchBox.querySelector('.sr-only'); if (srLabel) srLabel.textContent = UI.t('search.label', '搜尋遊戲');
    searchBox.querySelector('.ui-input__field').setAttribute('placeholder', UI.t('search.placeholder', '搜尋遊戲名稱'));
    const oldFooter = footer; footer = UI.footer(); scroller.replaceChild(footer, oldFooter);
    paintTop(); route();
    const newScroll = sidebar.querySelector('.side-scroll'); if (newScroll) newScroll.scrollTop = sideTop;
    scroller.scrollTop = top;
    app.dataset.collapsed = keep.collapsed; app.dataset.peek = keep.peek;
    /* 焦點:原本在側導航或底部導航裡的,回到新節點的同一個位置(側導航的語言鈕還在原處) */
    const refocus = (root, i) => { const el = i >= 0 ? root.querySelectorAll('a, button')[i] : null; if (el) el.focus(); };
    refocus(sidebar, fSide); refocus(bottom, fBottom);
  });
  /* 鎖定縮放:iOS Safari 會忽略 user-scalable=no,另外擋掉雙指與雙擊縮放手勢 */
  ['gesturestart', 'gesturechange'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault()));
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', queueFit);
  if (document.fonts) { if (document.fonts.ready) document.fonts.ready.then(queueFit); if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', queueFit); }
  Features.onAuthChange(() => { paintTop(); route(); });
  Features.onWalletChange(() => { paintTop(); });
  paintTop(); route();
})();
