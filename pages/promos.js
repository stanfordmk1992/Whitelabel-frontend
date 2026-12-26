/* 頁面:活動列表 + 活動詳情。詳情頁的「立即參加」需先登入(示範) */
Pages.promos = function () {
  const { h } = UI;
  const grid = h('div', { class: 'grid-promos' });
  const paint = (type) => { const list = UI.promos.list(type); grid.replaceChildren(...(list.length ? list.map((p) => UI.promoCard(p)) : [h('div', { class: 'lobby-empty' }, UI.t('promos.empty', '目前沒有活動'))])); };
  paint('all');
  return h('div', { class: 'page' },
    h('header', null, h('h1', { class: 'page-title' }, UI.t('nav.promocenter', '活動中心'))),
    UI.tabs({ label: UI.t('promos.tabs.aria', '活動分類'), variant: 'pill', items: [{ value: 'all', label: UI.t('win.all', '全部') }, ...MOCK.promoTypes.map((t) => ({ ...t, label: UI.td(t.label) }))], onChange: paint }), grid);
};

Pages.promoDetail = function (id) {
  const { h } = UI;
  const p = MOCK.promos.find((x) => x.content_id === id);
  if (!p || !UI.promos.visible(p)) return h('div', { class: 'page' }, UI.backBar({ fallback: '#/promos' }), h('div', { class: 'lobby-empty' }, UI.t('promos.notfound', '找不到這個活動。')));
  const typeLabel = UI.td((MOCK.promoTypes.find((t) => t.value === p.promo_type) || {}).label) || UI.t('nav.promos', '活動');
  const join = () => Features.requireLogin(() => UI.toast(UI.t('promos.joined', '已送出參加申請')));
  return h('div', { class: 'page' },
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
          h('dt', null, UI.t('promos.type', '活動類型')), h('dd', null, typeLabel), h('dt', null, UI.t('promos.audience', '適用對象')), h('dd', null, UI.t('promos.audience.val', '符合條件之會員'))),
        UI.button({ label: UI.t('promos.join', '立即參加'), size: 'lg', full: true, onClick: join }))));
};
