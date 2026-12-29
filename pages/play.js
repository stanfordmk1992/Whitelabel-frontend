/* 頁面:遊戲載入與示意遊戲畫面 #/play/代碼?mode=real|demo(REQ-0065)。遊戲詳情頁按 Play、Demo 通過檢查後進來。
   檢查(直接開網址也重做):遊戲不存在 → 找不到;mode 不是 real 或 demo 當 real。real:未登入 → 登入提示(不導回);已登入而 cash+bonus ≤ 0 → 導回詳情頁並開充值引導。
   demo:不需登入、不查餘額;遊戲不提供試玩 → 導回並提示。導回在下一個計時點才做(不在建立頁面的當下改網址)。
   載入畫面:遊戲圖、名稱、供應商、進度條 0 → 100(固定 LOAD_SECONDS 秒,配置項 game.load_seconds)、取消;下方示範鈕「模擬載入失敗」→ 失敗狀態(EmptyState,重試、返回)。完成 → 示意遊戲畫面:遊戲圖滿版、返回與餘額(real)或「試玩」標籤(demo)、一行說明;不扣不加餘額。
   計時:載入起點存模組變數(以代碼加 mode 為鍵),換語言、登入狀態改變而重畫時依已過時間接續、不重跑;新進入(UI.track.fresh())才重新開始。計時器在取消、換頁、重畫、重試時清除(節點不在文件中也停)。
   埋點:game_launch_success 只在這裡、載入完成時記一次(play_mode;real 帶 currency_code),game_load_fail、game_load_retry。只做組裝。 */
(function () {
  const LOAD_SECONDS = 2.5, TICK_MS = 100;
  let state = null; /* { key, t0, phase: 'loading' | 'failed' | 'done' } 目前這一次載入 */
  let gen = 0;      /* 每建一次頁面加 1:舊頁面的計時器看到 gen 變了就停(不清 state,由新頁面接續) */
  const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

  Pages.play = function (code, params) {
    const { h } = UI;
    const g = MOCK.games.find((x) => x.game_code === code);
    if (!g) return h('div', { class: 'page' }, UI.backBar({ fallback: '#/games' }), h('div', { class: 'lobby-empty' }, UI.t('game.notfound', '找不到這款遊戲。')));
    const mode = params && params.get && params.get('mode') === 'demo' ? 'demo' : 'real';
    const detail = `#/game/${g.game_code}`;
    const goDetail = () => { if (typeof location.replace === 'function') location.replace(detail); else location.hash = detail; };
    /* 取消、返回:有站內上一頁(來自詳情頁)就回上一頁,否則換到詳情頁 */
    const back = () => { if ((UI.navDepth || 0) > 1) history.back(); else location.hash = detail; };
    const cur = UI.state.currency, w = UI.state.wallets && UI.state.wallets[cur];

    if (mode === 'real') {
      if (!UI.state.loggedIn) {
        return h('div', { class: 'page' }, UI.backBar({ fallback: detail }),
          UI.callout({ icon: 'lock', title: UI.t('play.login.title', '請先登入才能進入遊戲'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.requireLogin() } }));
      }
      if (!w || w.cash + w.bonus <= 0) {
        setTimeout(() => { goDetail(); Features.guideFunds({ game: g }); }, 0);
        return h('div', { class: 'page' });
      }
    } else if (!g.demo_available) {
      setTimeout(() => { goDetail(); UI.toast(UI.t('game.nodemo', '此遊戲不提供試玩')); }, 0);
      return h('div', { class: 'page' });
    }

    const key = `${g.game_code}|${mode}`;
    const fresh = UI.track && UI.track.fresh ? UI.track.fresh() : true;
    if (fresh || !state || state.key !== key) state = { key, t0: now(), phase: 'loading' };
    const mine = ++gen;
    let timer = null;
    const stop = () => { if (timer !== null) { clearTimeout(timer); timer = null; } };
    const root = h('div', { class: 'page play' });
    const slot = h('div', { class: 'play-bar' });
    const pct = () => Math.max(0, Math.min(100, Math.floor((now() - state.t0) / (LOAD_SECONDS * 1000) * 100)));

    const paintBar = () => slot.replaceChildren(UI.progress({ value: pct(), max: 100, label: UI.t('play.loading', '載入中'), valueText: `${pct()}%` }));
    function tick() {
      timer = null;
      if (mine !== gen) return;                          /* 已被新的頁面取代:停,不動 state */
      if (!root.isConnected) { state = null; return; }   /* 已離開這一頁:停並清掉 */
      if (state.phase !== 'loading') return;
      if (pct() >= 100) return finish();
      paintBar(); timer = setTimeout(tick, TICK_MS);
    }
    function finish() {
      state.phase = 'done';
      if (UI.track) UI.track('game_launch_success', { game_code: g.game_code, play_mode: mode, currency_code: mode === 'real' ? cur : undefined });
      paint();
    }
    function fail() {
      stop(); state.phase = 'failed';
      if (UI.track) UI.track('game_load_fail', { game_code: g.game_code, play_mode: mode });
      paint();
    }
    function retry() {
      stop(); state = { key, t0: now(), phase: 'loading' };
      if (UI.track) UI.track('game_load_retry', { game_code: g.game_code, play_mode: mode });
      paint();
    }
    const art = () => h('div', { class: 'play-art' }, h('img', { src: g.image_url, alt: UI.td(g.name), decoding: 'async', draggable: 'false' }));

    function paint() {
      stop();
      if (state.phase === 'done') {
        const bar = h('div', { class: 'play-top' }, UI.backBar({ fallback: detail }),
          mode === 'real' ? h('span', { class: 'play-balance num', 'aria-label': UI.t('play.balance', '餘額') }, UI.money.format(Features.walletBalance(cur), cur)) : UI.badge({ label: UI.t('play.demo', '試玩'), tone: 'brand' }));
        return root.replaceChildren(bar, h('div', { class: 'play-stage' }, art()), h('p', { class: 'play-note' }, UI.t('play.note', '示意畫面,尚未接入遊戲商')));
      }
      if (state.phase === 'failed') {
        return root.replaceChildren(UI.emptyState({ icon: 'close', title: UI.t('play.failed', '載入失敗'),
          actions: [{ label: UI.t('play.retry', '重試'), onClick: retry }, { label: UI.t('back.label', '返回'), variant: 'secondary', onClick: back }] }));
      }
      paintBar();
      root.replaceChildren(
        h('section', { class: 'play-load' }, art(),
          h('div', { class: 'play-info' }, h('h1', { class: 'page-title' }, UI.td(g.name)), h('p', { class: 'page-lead' }, UI.lobby.providerName(g.provider_code))),
          slot, UI.button({ label: UI.t('auth.cancel', '取消'), variant: 'secondary', onClick: back })),
        h('section', { class: 'wallet-card deposit-demo' }, h('p', { class: 'deposit-demo__title' }, UI.t('dep.demo.title', '示範控制(正式環境沒有這一塊)')),
          h('div', { class: 'deposit-acts' }, UI.button({ label: UI.t('play.demo.fail', '模擬載入失敗'), variant: 'secondary', size: 'sm', onClick: fail }))));
      timer = setTimeout(tick, TICK_MS);
    }
    if (state.phase === 'loading' && pct() >= 100) finish(); else paint();
    return root;
  };
})();
