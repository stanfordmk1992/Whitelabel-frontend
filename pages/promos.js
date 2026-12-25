/* 頁面:活動列表 + 活動詳情。詳情頁的「立即參加」需先登入(示範) */
Pages.promos = function () {
  const { h } = UI;
  const grid = h('div', { class: 'grid-promos' });
  const paint = (type) => { const list = UI.promos.list(type); grid.replaceChildren(...(list.length ? list.map((p) => UI.promoCard(p)) : [h('div', { class: 'lobby-empty' }, '目前沒有活動')])); };
  paint('all');
  return h('div', { class: 'page' },
    h('header', null, h('h1', { class: 'page-title' }, '活動中心')),
    UI.tabs({ label: '活動分類', variant: 'pill', items: [{ value: 'all', label: '全部' }, ...MOCK.promoTypes], onChange: paint }), grid);
};

Pages.promoDetail = function (id) {
  const { h } = UI;
  const p = MOCK.promos.find((x) => x.content_id === id);
  if (!p || !UI.promos.visible(p)) return h('div', { class: 'page' }, UI.backBar({ fallback: '#/promos' }), h('div', { class: 'lobby-empty' }, '找不到這個活動。'));
  const typeLabel = (MOCK.promoTypes.find((t) => t.value === p.promo_type) || {}).label || '活動';
  const join = () => Features.requireLogin(() => UI.toast('已送出參加申請'));
  return h('div', { class: 'page' },
    UI.backBar({ fallback: '#/promos' }),
    h('div', { class: 'detail' },
      h('article', null,
        h('div', { class: 'detail__hero' }, UI.promoArt({ kind: 'plain', src: p.image_url })),
        h('header', { class: 'detail__head' }, h('div', { class: 'detail__tags' }, UI.badge({ label: typeLabel, tone: 'brand' }), ...UI.promos.tags(p).map((t) => UI.badge(t))), h('h1', { class: 'page-title' }, p.title), h('p', { class: 'page-lead' }, p.summary)),
        h('section', { class: 'detail__block' }, h('h3', null, '參與條件'),
          h('ul', { class: 'detail__list' }, p.conditions.map((c) => h('li', null, UI.icon('check', 16), c)))),
        h('section', { class: 'detail__block' }, h('h3', null, '參加步驟'), UI.steps({ items: p.steps })),
        h('section', { class: 'detail__block' }, h('h3', null, '活動規則'),
          h('ul', { class: 'detail__list' }, p.rules.map((r) => h('li', null, r))))),
      h('aside', { class: 'side-panel', 'aria-label': '活動資訊' },
        h('dl', null, h('dt', null, '活動期間'), h('dd', { class: 'num' }, `${p.start_at} ~ ${p.end_at}`),
          h('dt', null, '活動類型'), h('dd', null, typeLabel), h('dt', null, '適用對象'), h('dd', null, '符合條件之會員')),
        UI.button({ label: '立即參加', size: 'lg', full: true, onClick: join }))));
};
