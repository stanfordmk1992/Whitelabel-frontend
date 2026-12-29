/* 頁面:最新消息 #/news — 公告清單,依 time 新到舊(不依賴陣列順序);每筆顯示標題、內文、日期,不能點。進出這一頁不改變任何一筆的 unread(通知中心的未讀狀態不變)。只做組裝 */
Pages.news = function () {
  const { h } = UI;
  const list = [...MOCK.announcements].sort((a, b) => (a.time < b.time ? 1 : a.time > b.time ? -1 : 0));
  return h('div', { class: 'page page--narrow' },
    h('header', null, h('h1', { class: 'page-title' }, UI.t('nav.news', '最新消息'))),
    list.length ? h('div', { class: 'li-group' }, list.map((n) => UI.listItem({ icon: 'megaphone', title: UI.td(n.title), desc: UI.td(n.desc), meta: n.time.slice(5), chevron: false })))
      : h('div', { class: 'lobby-empty' }, UI.t('news.empty', '目前沒有消息')));
};
