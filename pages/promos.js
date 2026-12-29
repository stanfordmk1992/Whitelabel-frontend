/* 頁面:活動列表 + 活動詳情。詳情頁的「立即參加」需先登入;參加記錄與判斷在 features/promo-join.js(REQ-0068) */
Pages.promos = function () {
  const { h } = UI;
  const grid = h('div', { class: 'grid-promos' });
  const paint = (type) => { const list = UI.promos.list(type); grid.replaceChildren(...(list.length ? list.map((p) => UI.promoCard(p)) : [h('div', { class: 'lobby-empty' }, UI.t('promos.empty', '目前沒有活動'))])); };
  paint('all');
  if (UI.track && UI.track.fresh()) UI.track('promo_list_view');
  return h('div', { class: 'page' },
    h('header', null, h('h1', { class: 'page-title' }, UI.t('nav.promocenter', '活動中心'))),
    UI.tabs({ label: UI.t('promos.tabs.aria', '活動分類'), variant: 'pill', items: [{ value: 'all', label: UI.t('win.all', '全部') }, ...MOCK.promoTypes.map((t) => ({ ...t, label: UI.td(t.label) }))], onChange: paint }), grid);
};

/* 活動詳情頁。REQ-0068:「立即參加」寫入參加記錄(Features.promoJoin)後就地重畫(同一個根節點),已參加顯示停用的「已參加」、參加時間與進度;不派發、不入帳 */
let paintLatest = null; /* 目前這一頁的重畫函式(登入成功後接續參加時,頁面已因登入狀態改變重建,要重畫的是新的那一份) */
Pages.promoDetail = function (id) {
  const { h } = UI;
  const p = MOCK.promos.find((x) => x.content_id === id);
  if (!p || !UI.promos.visible(p)) return h('div', { class: 'page' }, UI.backBar({ fallback: '#/promos' }), h('div', { class: 'lobby-empty' }, UI.t('promos.notfound', '找不到這個活動。')));
  const typeLabel = UI.td((MOCK.promoTypes.find((t) => t.value === p.promo_type) || {}).label) || UI.t('nav.promos', '活動');
  if (UI.track && UI.track.fresh()) UI.track('promo_view', { content_id: p.content_id, promo_type: p.promo_type });
  const root = h('div', { class: 'page' });
  const J = () => Features.promoJoin || { joined: () => false, joinedAt: () => null, join: () => ({ ok: false, error_code: 'PROMO_NOT_ELIGIBLE' }) }; /* 沒載入 features/promo-join.js 的最小環境:一律未參加 */
  const joinErr = { PROMO_NOT_FOUND: () => UI.t('promos.notfound', '找不到這個活動。'), PROMO_NOT_ELIGIBLE: () => UI.t('promos.err.noteligible', '目前無法參加這個活動'), PROMO_ALREADY_JOINED: () => UI.t('promos.joined', '已參加') };
  const doJoin = () => {
    const res = J().join(p.content_id);
    if (res.ok && UI.track) UI.track('promo_join_success', { content_id: p.content_id });
    UI.toast(res.ok ? UI.t('promos.joined', '已參加') : (joinErr[res.error_code] || joinErr.PROMO_NOT_ELIGIBLE)());
    if (paintLatest && paintLatest.id === p.content_id) paintLatest();
  };
  const join = () => {
    if (UI.track) UI.track('promo_join_click', { content_id: p.content_id });
    Features.requireLogin(doJoin);
  };
  /* 參加時間:當地時間 YYYY-MM-DD HH:mm */
  const two = (n) => String(n).padStart(2, '0');
  const stampText = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`; };
  const paint = () => {
    /* REQ-0079 R-05、R-06 與 REQ-0068 68-R-03,依序判斷:①限首存且已登入、已首存的會員不畫按鈕 ②活動階段優先:已結束停用「活動已結束」、即將開始停用「{日期} 開始」(已參加也一樣) ③進行中且已參加停用「已參加」 ④進行中未參加「立即參加」 */
    const phase = UI.promos.phase(p), joined = J().joined(p.content_id), at = J().joinedAt(p.content_id);
    const joinButton = () => {
      if (p.audience_rule && p.audience_rule.first_deposit_only && UI.state.loggedIn && MOCK.member.first_deposit_done) return null;
      if (phase === 'ended') return UI.button({ label: UI.t('promos.join.ended', '活動已結束'), size: 'lg', full: true, disabled: true });
      if (phase === 'upcoming') return UI.button({ label: UI.t('promos.join.upcoming', '{date} 開始', { date: p.start_at }), size: 'lg', full: true, disabled: true });
      if (joined) return UI.button({ label: UI.t('promos.joined', '已參加'), size: 'lg', full: true, disabled: true });
      return UI.button({ label: UI.t('promos.join', '立即參加'), size: 'lg', full: true, onClick: join });
    };
    /* 68-R-04:已參加且有進度資料才顯示;進行中的進度在活動已結束後不顯示進度條(與獎勵面板一致),達標、已領取照常顯示 */
    const pr = joined ? (MOCK.promo_progress || []).find((r) => r.content_id === p.content_id) : null;
    const progress = !pr ? null : h('section', { class: 'promo-progress' },
      pr.status === 'in_progress' && phase === 'ended' ? null : UI.progress({ value: UI.rewards.percent(pr.current, pr.target), max: 100, label: UI.td(pr.metric_label), valueText: UI.rewards.progressText(pr.current, pr.target, pr.unit) }),
      h('p', { class: 'promo-progress__reward' }, UI.t('promos.progress.reward', '預估獎勵'), ' ', h('strong', { class: 'num' }, UI.money.format(pr.reward_amount, pr.currency_code))),
      pr.status === 'claimable' ? UI.callout({ icon: 'gift', title: UI.t('promos.progress.reached', '獎勵已達標'), cta: { label: UI.t('promos.progress.claim', '前往領取'), onClick: () => Features.openRewards() } })
        : pr.status === 'claimed' ? h('p', { class: 'promo-progress__done' }, UI.t('promos.progress.claimed', '獎勵已領取')) : null);
    root.replaceChildren(
      UI.backBar({ fallback: '#/promos' }),
      h('div', { class: 'detail' },
        h('article', null,
          h('div', { class: 'detail__hero' }, UI.promoArt({ kind: 'plain', src: p.image_url })),
          h('header', { class: 'detail__head' }, h('div', { class: 'detail__tags' }, UI.badge({ label: typeLabel, tone: 'brand' }), ...UI.promos.tags(p).map((t) => UI.badge(t))), h('h1', { class: 'page-title' }, UI.td(p.title)), h('p', { class: 'page-lead' }, UI.td(p.summary))),
          h('section', { class: 'detail__block' }, h('h3', null, UI.t('promos.cond', '參與條件')),
            h('ul', { class: 'detail__list' }, p.conditions.map((c) => h('li', null, UI.icon('check', 16), UI.td(c))))),
          h('section', { class: 'detail__block' }, h('h3', null, UI.t('promos.steps', '參加步驟')), UI.steps({ items: p.steps.map((s) => UI.td(s)) })),
          h('section', { class: 'detail__block' }, h('h3', null, UI.t('promos.rules', '活動規則')),
            h('ul', { class: 'detail__list' }, p.rules.map((r) => h('li', null, UI.td(r)))))),
        h('aside', { class: 'side-panel', 'aria-label': UI.t('promos.info', '活動資訊') },
          h('dl', null, h('dt', null, UI.t('promos.period', '活動期間')), h('dd', { class: 'num' }, `${p.start_at} ~ ${p.end_at}`),
            h('dt', null, UI.t('promos.type', '活動類型')), h('dd', null, typeLabel), h('dt', null, UI.t('promos.audience', '適用對象')), h('dd', null, UI.t('promos.audience.val', '符合條件之會員')),
            ...(at ? [h('dt', null, UI.t('promos.joinedat', '參加時間')), h('dd', { class: 'num' }, stampText(at))] : [])),
          progress,
          joinButton())));
  };
  paint(); paint.id = p.content_id; paintLatest = paint;
  return root;
};
