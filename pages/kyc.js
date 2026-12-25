/* 頁面:身分驗證(KYC) — 只顯示目前等級、需要等級與各等級要準備的資料,不收集資料、不寫入狀態。訪客顯示登入提示 */
Pages.kyc = function () {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: '返回' });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, '身分驗證'),
      UI.callout({ icon: 'idcard', title: '登入以使用身分驗證', cta: { label: '登入', onClick: () => Features.openAuth('login') } }));
  }
  const m = MOCK.member;
  const done = m.kyc_level >= m.kyc_required;
  /* 各等級要準備的資料:頁面內的示意內容,不進示範資料 */
  const LEVELS = [
    { level: 1, icon: 'user', title: '基本資料', desc: '電子信箱、手機號碼' },
    { level: 2, icon: 'idcard', title: '身分證明', desc: '證件正反面照片、手持證件自拍' }];
  return h('div', { class: 'page page--narrow' }, back,
    h('h1', { class: 'page-title' }, '身分驗證'),
    h('div', { class: 'li-group' },
      UI.listItem({ title: '目前等級', meta: `等級 ${m.kyc_level}` }),
      UI.listItem({ title: '需要等級', meta: `等級 ${m.kyc_required}` }),
      UI.listItem({ title: '驗證狀態', trailing: UI.badge({ label: done ? '已驗證' : '待驗證', tone: done ? 'new' : 'neutral' }) })),
    h('section', null, UI.sectionHeader({ title: '驗證等級' }),
      h('div', { class: 'li-group' }, LEVELS.map((x) => UI.listItem({
        icon: x.icon, title: `等級 ${x.level} ${x.title}`, desc: x.desc,
        trailing: UI.badge({ label: x.level <= m.kyc_level ? '已完成' : '待完成', tone: x.level <= m.kyc_level ? 'new' : 'neutral' }) })))),
    done ? null : UI.button({ label: '開始驗證', size: 'lg', full: true, onClick: UI.soon('開始驗證') }));
};
