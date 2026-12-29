/* 工具:Lobby — 遊戲大廳與側導航的規則(純函式,只算不畫,不依賴瀏覽器,可被 Node 測試直接載入)。
   資料讀自 MOCK(每次呼叫才讀、不快取)。規則見 specs/REQ-0005.md 第 9 章 R-01~R-15、R-12 對照表;REQ-0010 改側導航清單、大類入口 8 格與目前頁標示(R-01、R-03、R-06)。
   條件物件 cond = { mode: null | 'category' | 'tag' | 'theme' | 'play' | 'sport' | 'group', value, provider: null | 代碼, q: 字串 }
   mode/value 一次只生效一個(R-03);provider、q 可與任一個並用,結果是交集。
   REQ-0019:group 模式(casino / sports)、二級頁(level 2,區塊式)與三級頁(level 3,完整列表)的判定、sections / row、providerOptions、backTo、search。 */
/* 依賴:assets/dom.js(翻譯函式 UI.t,只在函式執行時呼叫,載入時不呼叫)。 */
(function () {
  window.UI = window.UI || {};
  const TAGS = ['hot', 'new'];
  const tagTitle = () => ({ hot: UI.t('lobby.hot', '熱門遊戲'), new: UI.t('lobby.new', '新上架') }); /* 呼叫時才翻譯(REQ-0047 FP-04):載入時語言還沒定 */
  /* 檢查與取捨的順序(R-14;REQ-0007 R-03 加 sport;REQ-0019 R-01 加 group):category → tag → theme → play → sport → group,只取第一個有效的 */
  const MODES = ['category', 'tag', 'theme', 'play', 'sport', 'group'];
  const MAX = 7; /* 每列最多顯示的款數,超過時第 8 張是「更多」(REQ-0006 R-02) */

  const cats = () => MOCK.categories || [];
  const games = () => MOCK.games || [];
  /* 供應商資料每家一筆 { provider_code, provider_name, image_url }(REQ-0020);providers() 只取代碼,讀代碼的地方行為不變 */
  const providerList = () => MOCK.providers || [];
  const providers = () => providerList().map((p) => p.provider_code);
  const groupOf = (code) => { const c = cats().find((x) => x.category === code); return c ? c.group : null; };

  /* 讀參數:接受 URLSearchParams(有 get)、查詢字串(可帶 ? 或 #/games?)、或一般物件;不依賴 URLSearchParams 全域 */
  function reader(input) {
    if (input && typeof input.get === 'function') return (k) => { const v = input.get(k); return v == null ? '' : String(v); };
    if (input && typeof input === 'object') return (k) => (input[k] == null ? '' : String(input[k]));
    const str = String(input || ''); const qs = str.includes('?') ? str.slice(str.indexOf('?') + 1) : str.replace(/^#/, '');
    const map = {};
    qs.split('&').forEach((pair) => {
      if (!pair) return;
      const i = pair.indexOf('='); const raw = (i < 0 ? pair : pair.slice(0, i)), val = i < 0 ? '' : pair.slice(i + 1);
      const dec = (s) => { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { return s; } };
      const k = dec(raw); if (!(k in map)) map[k] = dec(val);
    });
    return (k) => (k in map ? map[k] : '');
  }

  const valid = {
    category: (v) => cats().some((c) => c.category === v),
    tag: (v) => TAGS.includes(v),
    theme: (v) => v === 'all' || (MOCK.themes || []).some((t) => t.theme === v),
    play: (v) => (MOCK.playTypes || []).some((p) => p.play_type === v),
    sport: (v) => (MOCK.sportTypes || []).some((s) => s.sport_type === v),
    group: (v) => v === 'casino' || v === 'sports',
  };

  /* R-14:無效值視為沒帶;多個時依 MODES 順序只取第一個;provider 不在清單內視為沒帶 */
  function normalize(input) {
    const get = reader(input);
    const cond = { mode: null, value: null, provider: null, q: '' };
    for (const m of MODES) { const v = get(m); if (v && valid[m](v)) { cond.mode = m; cond.value = v; break; } }
    const p = get('provider'); if (p && providers().includes(p)) cond.provider = p;
    cond.q = get('q').trim();
    return cond;
  }

  /* 輸出只含生效參數的查詢字串(不含 ?);順序:mode、provider、q */
  function toQuery(cond) {
    const c = cond || {}, out = [];
    const add = (k, v) => out.push(`${k}=${encodeURIComponent(v)}`);
    if (c.mode && c.value) add(c.mode, c.value);
    if (c.provider) add('provider', c.provider);
    const q = (c.q || '').trim(); if (q) add('q', q);
    return out.join('&');
  }

  /* REQ-0049 FP-07:名稱比對(已轉小寫的關鍵字):原名或目前語言的譯名任一包含就符合;zh-Hant 下譯名就是原名 */
  const nameHit = (g, k) => g.name.toLowerCase().includes(k) || UI.td(g.name).toLowerCase().includes(k);

  /* R-02、R-04:沒有 mode →「全部」只列娛樂城組;熱門、新上架跨所有大類;主題 all = 所有有主題的;順序同 MOCK.games(R-06) */
  function filter(cond, list) {
    const c = cond || {}, q = (c.q || '').trim().toLowerCase();
    return (list || games()).filter((g) => {
      let ok;
      if (c.mode === 'category') ok = g.category === c.value;
      else if (c.mode === 'tag') ok = g.tag === c.value;
      else if (c.mode === 'theme') ok = c.value === 'all' ? g.theme != null : g.theme === c.value;
      else if (c.mode === 'play') ok = g.play_type === c.value;
      else if (c.mode === 'sport') ok = g.sport_type === c.value;
      else if (c.mode === 'group') ok = groupOf(g.category) === c.value;
      else ok = groupOf(g.category) === 'casino';
      return ok && (!c.provider || g.provider_code === c.provider) && (!q || nameHit(g, q));
    });
  }

  /* R-05 */
  function title(cond) {
    const c = cond || {};
    if (c.mode === 'tag') return tagTitle()[c.value] || UI.t('lobby.hall', '遊戲大廳');
    if (c.mode === 'category') { const k = cats().find((x) => x.category === c.value); return k ? UI.td(k.label) : UI.t('lobby.hall', '遊戲大廳'); }
    if (c.mode === 'group') return c.value === 'sports' ? UI.t('nav.sports', '體育') : UI.t('lobby.hall', '遊戲大廳');
    if (c.mode === 'theme') { if (c.value === 'all') return UI.t('lobby.theme', '主題'); const t = (MOCK.themes || []).find((x) => x.theme === c.value); return t ? UI.td(t.label) : UI.t('lobby.theme', '主題'); }
    if (c.mode === 'play') { const p = (MOCK.playTypes || []).find((x) => x.play_type === c.value); return p ? UI.td(p.label) : UI.t('lobby.hall', '遊戲大廳'); }
    if (c.mode === 'sport') { const s = (MOCK.sportTypes || []).find((x) => x.sport_type === c.value); return s ? UI.td(s.label) : UI.t('lobby.hall', '遊戲大廳'); }
    return UI.t('lobby.hall', '遊戲大廳');
  }

  /* REQ-0019 R-03:2 = 二級頁(區塊式):沒有 provider、q 是空的,而且(沒有模式、group、theme=all);其餘 = 3 = 三級頁(完整列表) */
  function level(cond) {
    const c = cond || {};
    if (c.provider || (c.q || '').trim()) return 3;
    return !c.mode || c.mode === 'group' || (c.mode === 'theme' && c.value === 'all') ? 2 : 3;
  }

  /* REQ-0019 R-06:一列遊戲(首頁與二級頁共用,只有這一份):games = 前 MAX 款;more = 超過 MAX 款時為「更多」的去向,否則 null;href、linkLabel 為標題右側連結。標題由呼叫端傳入 */
  function row(key, title, cond, icon) {
    const all = filter(cond), href = `#/games?${toQuery(cond)}`;
    return { kind: 'games', key, title, icon, games: all.slice(0, MAX), more: all.length > MAX ? href : null, href, linkLabel: UI.t('lobby.morelink', '查看更多'), hideTag: (cond || {}).mode === 'tag' };
  }
  const menuIcon = (key) => { const it = mainItems().find((x) => x.key === key); return it ? it.icon : undefined; };

  /* REQ-0019 R-05:二級頁要畫的列(每次呼叫才讀資料);沒有遊戲的列不回傳;只認二級頁的條件(其餘回傳空陣列) */
  function sections(cond) {
    const c = cond || {};
    let list = [];
    if (c.mode === 'theme' && c.value === 'all') list = (MOCK.themes || []).map((t) => row(t.theme, UI.td(t.label), { mode: 'theme', value: t.theme }));
    else if (!c.mode || c.mode === 'group') {
      const g = c.mode === 'group' ? c.value : 'casino';
      if (g === 'casino') list.push(row('hot', tagTitle().hot, { mode: 'tag', value: 'hot' }, menuIcon('hot')), row('new', tagTitle().new, { mode: 'tag', value: 'new' }, menuIcon('new')));
      cats().filter((k) => k.group === g).forEach((k) => list.push(row(k.category, UI.td(k.label), { mode: 'category', value: k.category }, k.icon)));
    }
    return list.filter((r) => r.games.length);
  }

  /* REQ-0019 R-11:三級頁遊戲商下拉的選項 [{ value, label }]。供應商 = 在目前的模式與 q(不看 provider)下有遊戲的,順序同資料;網址帶的 provider 有效但沒有遊戲時仍包含。
     第一項「全部遊戲商」(value 'all')只在拿掉 provider 之後仍是三級頁時才有(否則選回全部,重新整理會變二級頁) */
  function providerOptions(cond) {
    const c = cond || {}, base = { mode: c.mode || null, value: c.value || null, provider: null, q: c.q || '' };
    const have = filter(base).map((g) => g.provider_code);
    const opts = providers().filter((p) => have.includes(p) || p === c.provider).map((p) => ({ value: p, label: providerName(p) }));
    return level(base) === 3 ? [{ value: 'all', label: UI.t('lobby.allproviders', '全部遊戲商') }, ...opts] : opts;
  }

  /* REQ-0020 R-17:供應商名稱的唯一查找;找不到對應的供應商時回傳代碼本身 */
  function providerName(code) { const p = providerList().find((x) => x.provider_code === code); return p ? UI.td(p.provider_name) : code; }

  /* REQ-0020 R-07:供應商頁的卡片清單;只列在這個大類有遊戲的供應商(順序同資料);count = 該供應商在這個大類的遊戲數(與三級頁款數同一來源);href 進三級頁;無效或空的大類回傳空陣列 */
  function providerCards(category) {
    if (!valid.category(category)) return [];
    return providerList().map((p) => ({ provider_code: p.provider_code, provider_name: UI.td(p.provider_name), image_url: p.image_url,
      count: filter({ mode: 'category', value: category, provider: p.provider_code }).length,
      href: `#/games?category=${encodeURIComponent(category)}&provider=${encodeURIComponent(p.provider_code)}` })).filter((c) => c.count > 0);
  }

  /* REQ-0019 R-10:沒有瀏覽紀錄時,三級頁返回列的去向 */
  function backTo(cond) {
    const c = cond || {};
    if (c.mode === 'sport' || (c.mode === 'group' && c.value === 'sports') || (c.mode === 'category' && groupOf(c.value) === 'sports')) return '#/games?group=sports';
    if (c.mode === 'theme') return '#/games?theme=all';
    return '#/games';
  }

  /* REQ-0019 R-15:搜尋頁;跨所有大類(含體育、電競);q 去頭尾空白後是空的 → 空陣列 */
  function search(q) {
    const k = String(q == null ? '' : q).trim().toLowerCase();
    return k ? games().filter((g) => nameHit(g, k)) : [];
  }

  /* R-15:每家供應商的款數 = 無條件加該 provider 的款數 */
  const providerCount = (code) => filter({ provider: code }).length;
  const providerCounts = () => providers().map((p) => ({ provider: p, count: providerCount(p) }));

  /* 大類入口(REQ-0010 FP-01、R-01):只有一份定義;依 MOCK.categories 的順序 8 項,沒有「全部遊戲」;key 為標示鍵 grid-<代碼> */
  const gridItems = () => cats().map((c) => ({ key: 'grid-' + c.category, label: UI.td(c.label), icon: c.icon, img: `assets/cats/${c.category}.png`, href: `#/games?category=${c.category}` }));

  /* 玩法導覽(REQ-0079 80-R-07):側導航與頁尾的玩法項目由 MOCK.playTypes 依序產生,後台增一個玩法就多一項;圖示用「玩法代碼 → 圖示」對照表,查不到用通用圖示(cards);標籤是後台資料,經 UI.td 翻譯 */
  const PLAY_ICON = { baccarat: 'baccarat', blackjack: 'blackjack' };
  const playItems = () => (MOCK.playTypes || []).map((p) => ({ key: p.play_type, label: UI.td(p.label), icon: PLAY_ICON[p.play_type] || 'cards', href: '#/games?play=' + p.play_type }));

  /* 側導航清單(REQ-0010 R-03,PC 與 H5 共用,只有這一份;REQ-0047 起改成函式,每次呼叫依當下語言取文字):href = 換頁;action = 'soon'(提示即將開放);pcOnly = 只有 PC 才有 */
  const mainItems = () => [
    { key: 'hot', label: UI.t('lobby.hot', '熱門遊戲'), icon: 'flame', href: '#/games?tag=hot' },
    { key: 'new', label: UI.t('lobby.new', '新上架'), icon: 'fresh', href: '#/games?tag=new' },
    { key: 'theme', label: UI.t('lobby.theme', '主題'), icon: 'palette', href: '#/games?theme=all' },
    ...playItems(),
    { key: 'promos', label: UI.t('nav.promocenter', '活動中心'), icon: 'gift', href: '#/promos', pcOnly: true },
    { key: 'quest', label: UI.t('lobby.quest', '挑戰'), icon: 'trophy', href: '#/quests' },
    { key: 'providers', label: UI.t('nav.providers', '供應商'), icon: 'provider', href: '#/providers' },
    { key: 'news', label: UI.t('nav.news', '最新消息'), icon: 'megaphone', href: '#/news' },
    { key: 'vip', label: UI.t('nav.vip', 'VIP 俱樂部'), icon: 'crown', href: '#/vip' },
    { key: 'agent', label: UI.t('nav.agent', '代理計畫'), icon: 'users', href: '#/agent' },
  ];
  /* 「其他」一組(原本只有語言)已拿掉(REQ-0018):語言移到側導航底部按鈕;保留 other 鍵、值為空陣列,讀它的地方不必改 */
  const OTHER = [];
  /* menuItems() = PC 清單(主清單 11 項、其他 0 項);menuItems({ h5: true }) = 去掉 pcOnly 項目(主清單 10 項) */
  const menuItems = ({ h5 = false } = {}) => ({ main: mainItems().filter((x) => !(h5 && x.pcOnly)).map((x) => ({ ...x })), other: OTHER.map((x) => ({ ...x })) });
  /* 底部兩顆按鈕(深淺色、語言)用到的圖示(測試檢查圖示存在用) */
  const FOOT_ICONS = ['sun', 'moon', 'globe'];

  /* R-06:由網址(含 # 或不含)判定各導覽區標示哪一項;null = 都不標。三個函式共用同一段網址解析(resolve)。
     pc:PC 側導航(大類鍵 grid-*、清單鍵);h5:H5 側導航(只有清單鍵,沒有活動中心);bottom:H5 底部導航(games / cat-sports / promos / me);
     top:PC 頂部列(只有 top-me) */
  function resolve(hash) {
    const raw = String(hash || '').replace(/^#/, '');
    const qi = raw.indexOf('?'), path = (qi < 0 ? raw : raw.slice(0, qi)) || '/home', search = qi < 0 ? '' : raw.slice(qi + 1);
    const r = (pc, bottom, top = null) => ({ pc, bottom, top });
    if (path === '/games') {
      const c = normalize(search);
      if (c.mode === 'category') return r('grid-' + c.value, groupOf(c.value) === 'sports' ? 'cat-sports' : 'games');
      if (c.mode === 'tag') return r(c.value, 'games');
      if (c.mode === 'theme') return r('theme', 'games');
      if (c.mode === 'play') return r(c.value, 'games');
      if (c.mode === 'sport') { const s = (MOCK.sportTypes || []).find((x) => x.sport_type === c.value); return r('grid-' + s.category, 'cat-sports'); }
      if (c.mode === 'group') return r(null, c.value === 'sports' ? 'cat-sports' : 'games');
      return r(null, 'games');
    }
    if (path.startsWith('/game/') || path.startsWith('/play/')) return r(null, 'games'); /* REQ-0065:示意遊戲頁(#/play/代碼)與遊戲詳情頁同標示 */
    if (path === '/quests') return r('quest', null); /* REQ-0067:任務清單頁,側導航「挑戰」亮起(H5 側導航也有這一項,底部導航沒有) */
    if (path === '/promos' || path.startsWith('/promos/')) return r('promos', 'promos');
    if (path === '/providers') return r('providers', null);
    if (path === '/news') return r('news', null);
    if (path === '/agent' || path === '/invite') return r('agent', null);
    if (path === '/vip') return r('vip', null);
    if (path === '/me' || path === '/wallet' || path.startsWith('/deposit/') || path.startsWith('/withdraw/') || path === '/withdraw-addresses' || path === '/kyc' || path === '/kyc/basic' || path === '/kyc/identity' || path === '/settings' || path === '/profile' || path === '/transactions' || path === '/bets') return r(null, 'me', 'top-me');
    return r(null, null);
  }
  /* h5:大類格與只有 PC 才有的項目(活動中心)在 H5 側導航沒有對應項,不標 */
  function active(hash) {
    const x = resolve(hash), noH5 = x.pc && (x.pc.startsWith('grid-') || mainItems().some((m) => m.key === x.pc && m.pcOnly));
    return { pc: x.pc, h5: noH5 ? null : x.pc, bottom: x.bottom };
  }
  const activeTop = (hash) => resolve(hash).top;

  /* REQ-0025 R-02:PC 側導航預設收合與否,判定只有這一份。已知的非首頁路由 = true(收合);首頁、空網址、不存在的網址(路由會顯示首頁內容)= false(展開)。
     app.js 新增路由時要同步這份清單(tests/req0025.test.js TC-A-07 會拿 app.js 的路由逐一比對) */
  const SIDE_COLLAPSED_EXACT = ['/games', '/search', '/promos', '/providers', '/news', '/wallet', '/agent', '/invite', '/vip', '/me', '/kyc', '/kyc/basic', '/kyc/identity', '/settings', '/profile', '/transactions', '/bets', '/withdraw-addresses', '/about', '/tokens', '/events', '/quests'];
  const SIDE_COLLAPSED_PREFIX = ['/game/', '/play/', '/promos/', '/doc/', '/deposit/', '/withdraw/'];
  function sideCollapsed(hash) {
    const raw = String(hash || '').replace(/^#/, '');
    const qi = raw.indexOf('?'), path = qi < 0 ? raw : raw.slice(0, qi);
    return SIDE_COLLAPSED_EXACT.includes(path) || SIDE_COLLAPSED_PREFIX.some((p) => path.startsWith(p));
  }

  /* REQ-0007 R-01:頁尾連結區的唯一定義(頁尾元件照這份畫,不另寫);每次呼叫才讀資料。
     項目:{ key, label, href } 換頁;{ key, label, action: 'rewards' } 開獎勵面板;{ key, label, action: 'support', topic? } 開客服對話視窗(REQ-0066,業務諮詢帶 topic: 'business');{ key, label, action: 'soon', soon: 名稱 } 提示後續階段。
     遊戲連結只帶一個篩選參數,而且就是大廳改寫後的樣子(R-02) */
  function footerGroups() {
    const g = (key, label, q) => ({ key, label, href: '#/games?' + q });
    return [
      { key: 'casino', title: UI.t('nav.casino', '娛樂城'), items: [
        g('hot', UI.t('footer.hot', '熱門'), 'tag=hot'), g('new', UI.t('footer.newgame', '新遊戲'), 'tag=new'), ...(MOCK.playTypes || []).map((p) => g(p.play_type, UI.td(p.label), 'play=' + p.play_type)),
        g('slots', UI.t('footer.slots', '老虎機'), 'category=slots'), g('theme', UI.t('lobby.theme', '主題'), 'theme=all'), g('fish', UI.t('footer.fish', '捕魚'), 'category=fish'), g('live', UI.t('footer.live', '真人'), 'category=live'),
        g('cards', UI.t('footer.cards', '棋牌'), 'category=cards'), g('lottery', UI.t('footer.lottery', '彩票'), 'category=lottery'), g('mini', UI.t('footer.mini', '小遊戲'), 'category=mini')] },
      { key: 'sports', title: UI.t('nav.sports', '體育'), items: (MOCK.sportTypes || []).map((s) => g(s.sport_type, UI.td(s.label), 'sport=' + s.sport_type)) },
      { key: 'features', title: UI.t('footer.features', '功能'), items: [
        { key: 'promos', label: UI.t('nav.promos', '活動'), href: '#/promos' }, { key: 'vip', label: 'VIP', href: '#/vip' }, { key: 'agent', label: UI.t('footer.agent', '代理'), href: '#/agent' },
        { key: 'rewards', label: UI.t('reward.label', '獎勵'), action: 'rewards' }] },
      { key: 'about', title: UI.t('footer.about', '關於'), items: [
        { key: 'about', label: UI.t('route.about', '品牌簡介'), href: '#/about' }, { key: 'partners', label: UI.t('footer.partners', '合作夥伴'), href: '#/doc/partners' },
        { key: 'privacy', label: UI.t('footer.privacy', '隱私權政策'), href: '#/doc/privacy' }, { key: 'terms', label: UI.t('footer.terms', '服務條款'), href: '#/doc/terms' },
        { key: 'aml', label: UI.t('footer.aml', '防洗錢政策'), href: '#/doc/aml' }, { key: 'responsible', label: UI.t('footer.responsible', '負責任博彩'), href: '#/doc/responsible' },
        { key: 'consult', label: UI.t('footer.consult', '業務諮詢'), action: 'support', topic: 'business' }, { key: 'service', label: UI.t('footer.service', '在線客服'), action: 'support' }] },
    ];
  }

  UI.lobby = { footerGroups, TAGS, MAX, normalize, toQuery, filter, level, row, sections, providerOptions, providerName, providerCards, backTo, search, title, providerCount, providerCounts, gridItems, menuItems, footIcons: FOOT_ICONS, active, activeTop, sideCollapsed };
})();
