/* 頁面:帳號資料(REQ-0064,#/profile)— 暱稱(輸入框與「儲存」)、電話與郵箱(遮蔽顯示,各有「更換」)、真實姓名(唯讀,點了去身分驗證)。不做頭像。
   頁面只呼叫 Features.profile 與 Features.openContactChange,不自己寫入資料。需登入,訪客顯示登入提示。頁名叫「帳號資料」,不叫「個人資料」(那是身分驗證的 #/kyc/basic) */
Pages.profile = function () {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  const title = h('h1', { class: 'page-title' }, UI.t('route.profile', '帳號資料'));
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, title,
      UI.callout({ icon: 'user', title: UI.t('profile.login', '登入以查看帳號資料'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const m = MOCK.member, P = Features.profile;
  const root = h('div', { class: 'page page--narrow' });
  function paint() {
    const save = UI.button({ label: UI.t('common.save', '儲存'), type: 'submit', size: 'lg', full: true, disabled: true });
    const nick = UI.input({ label: UI.t('profile.nickname', '暱稱'), name: 'nickname', value: m.name, autocomplete: 'nickname',
      onInput: () => { nick.setError(''); save.disabled = nick.field.value.trim() === m.name; } });
    const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: (e) => {
      e.preventDefault();
      const res = P.saveNickname(nick.field.value);
      if (res.ok) { if (res.changed) UI.toast(UI.t('profile.nickname.ok', '暱稱已更新')); paint(); return; }
      if (res.error_code === 'UNAUTHENTICATED') { UI.toast(UI.t('profile.login', '登入以查看帳號資料')); return; }
      nick.setError(UI.t('profile.err.nickname', '暱稱需 2~20 個字'));
    } }, nick, save);
    const change = (kind) => UI.button({ label: UI.t('profile.change', '更換'), variant: 'secondary', size: 'sm', onClick: () => Features.openContactChange(kind, { onDone: paint }) });
    const contact = (label, kind) => UI.listItem({ detail: true, title: label, meta: Features.maskContact({ kind, value: m[kind] }), trailing: change(kind) });
    root.replaceChildren(back, title, form,
      h('div', { class: 'li-group' }, contact(UI.t('profile.f.phone', '電話號碼'), 'phone'), contact(UI.t('profile.f.email', '電子郵箱'), 'email'),
        UI.listItem({ detail: true, title: UI.t('profile.f.fullname', '真實姓名'), meta: m.full_name || '—', href: '#/kyc' })));
  }
  paint();
  return root;
};
