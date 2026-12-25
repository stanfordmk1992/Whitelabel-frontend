/* 頁面:品牌簡介 #/about(REQ-0007 FP-08)— 返回列、品牌名、示意簡介、四個數字(由示範資料算出)、主要按鈕(訪客「立即註冊」、會員「進入遊戲大廳」)、相關文件。只做組裝 */
Pages.about = function () {
  const { h } = UI;
  const stats = [
    { label: '遊戲大類', value: MOCK.categories.length }, { label: '遊戲款數', value: MOCK.games.length },
    { label: '遊戲供應商', value: MOCK.providers.length }, { label: '支援幣種', value: MOCK.currencies.length }];
  const cta = UI.state.loggedIn
    ? UI.button({ label: '進入遊戲大廳', size: 'lg', href: '#/games' })
    : UI.button({ label: '立即註冊', size: 'lg', onClick: () => Features.openAuth('register') });
  return h('div', { class: 'page page--narrow' },
    UI.backBar({ fallback: '#/home' }),
    h('header', { class: 'about-head' },
      h('h1', { class: 'page-title' }, MOCK.tenant.brand_name),
      h('p', { class: 'about-intro' }, `${MOCK.tenant.brand_name}是展示用的示意品牌:整合多類遊戲、活動與會員服務的前台原型。以下介紹與數字都是示範資料,不代表任何真實營運資訊。`)),
    h('div', { class: 'about-stats' }, stats.map((s) => UI.statTile({ label: s.label, value: String(s.value) }))),
    h('div', { class: 'cta-row' }, cta),
    h('section', null, UI.sectionHeader({ title: '相關文件' }),
      h('div', { class: 'li-group' }, MOCK.docs.map((d) => UI.listItem({ icon: 'receipt', title: d.title, href: `#/doc/${d.doc_id}` })))));
};
