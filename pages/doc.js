/* 頁面:文件頁 #/doc/<代碼>(REQ-0007 FP-09、FP-10)— 返回列、標題、固定的示意提醒、內文(每段小標加文字);代碼無效 → 返回列加一行說明。只做組裝 */
Pages.doc = function (code) {
  const { h } = UI;
  const d = (MOCK.docs || []).find((x) => x.doc_id === code);
  if (!d) return h('div', { class: 'page' }, UI.backBar({ fallback: '#/home' }), h('div', { class: 'lobby-empty' }, UI.t('doc.notfound', '找不到這份文件。')));
  return h('div', { class: 'page page--narrow' },
    UI.backBar({ fallback: '#/home' }),
    h('header', { class: 'doc-head' },
      h('h1', { class: 'page-title' }, UI.td(d.title)),
      h('p', { class: 'doc-note' }, UI.t('doc.note', '本頁內容為示意文字,不是可直接使用的法律文件。'))),
    h('div', { class: 'doc-body' }, d.body.map((s) => h('section', { class: 'doc-sec' }, h('h2', { class: 'doc-sec__title' }, UI.td(s.heading)), h('p', null, UI.td(s.text))))));
};
