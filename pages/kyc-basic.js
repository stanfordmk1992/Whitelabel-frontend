/* 頁面:個人資料(REQ-0061)— 等級 1 的表單:姓名、出生日期(Input 日期型別)、國家或地區(Select,第一個選項是空白的「請選擇」)、證件號碼,另用 ListItem detail 顯示不可改的電子信箱與手機號碼。
   送出後由 Features.kyc.submitProfile 檢查並寫入(R-03),每個欄位各自顯示錯誤;通過後等級變 1,回總覽。等級已是 1 以上時不顯示表單,改列出已填的資料(證件號碼遮住中間,R-10)與回總覽的按鈕。
   需登入;頁面只呼叫功能檔,不自己寫入資料 */
Pages.kycBasic = function () {
  const { h } = UI, K = Features.kyc, m = MOCK.member;
  const back = UI.backBar({ fallback: '#/kyc', label: UI.t('back.label', '返回') });
  const title = h('h1', { class: 'page-title' }, UI.t('route.kyc.basic', '個人資料'));
  const shell = (...kids) => h('div', { class: 'page page--narrow' }, back, title, ...kids);
  if (!UI.state.loggedIn) {
    return shell(UI.callout({ icon: 'user', title: UI.t('kyc.basic.login', '登入以填寫個人資料'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const toOverview = () => { location.hash = '#/kyc'; };
  const line = (label, value) => UI.listItem({ detail: true, title: label, meta: value || '—' });
  const countryLabel = (code) => { const c = (MOCK.kyc_countries || []).find((x) => x.country_code === code); return c ? UI.td(c.label) : ''; };
  const contact = [line(UI.t('kyc.f.email', '電子信箱'), m.email), line(UI.t('kyc.f.phone', '手機號碼'), m.phone)];

  /* 等級 1 以上:唯讀(資料已填,目前不能修改) */
  if (m.kyc_level >= 1) {
    return shell(h('div', { class: 'verify-page' },
      h('div', { class: 'li-group' }, line(UI.t('kyc.f.full_name', '姓名'), m.full_name), line(UI.t('kyc.f.birth_date', '出生日期'), m.birth_date),
        line(UI.t('kyc.f.country', '國家或地區'), countryLabel(m.country_code)), line(UI.t('kyc.f.id_number', '證件號碼'), m.id_number ? K.maskId(m.id_number) : ''), ...contact),
      h('p', { class: 'verify-note' }, UI.t('kyc.basic.locked', '個人資料已經完成,目前不能修改。')),
      UI.button({ label: UI.t('kyc.back', '回總覽'), size: 'lg', full: true, onClick: toOverview })));
  }

  /* 等級 0:表單 */
  const fullName = UI.input({ label: UI.t('kyc.f.full_name', '姓名'), name: 'full_name', autocomplete: 'name' });
  const birth = UI.input({ label: UI.t('kyc.f.birth_date', '出生日期'), name: 'birth_date', type: 'date' });
  const country = UI.select({ label: UI.t('kyc.f.country', '國家或地區'), name: 'country_code',
    options: [{ value: '', label: UI.t('kyc.select.placeholder', '請選擇') }].concat((MOCK.kyc_countries || []).map((c) => ({ value: c.country_code, label: UI.td(c.label) }))) });
  const idNo = UI.input({ label: UI.t('kyc.f.id_number', '證件號碼'), name: 'id_number', autocomplete: 'off' });
  const fields = { full_name: fullName, birth_date: birth, country_code: country, id_number: idNo };
  const MSG = { KYC_FULL_NAME_INVALID: UI.t('kyc.err.name', '姓名需為 2~50 個字'), KYC_BIRTH_DATE_INVALID: UI.t('kyc.err.birth', '請輸入有效的出生日期'),
    KYC_AGE_BELOW_MIN: UI.t('kyc.err.age', '未滿法定年齡,無法完成驗證'), KYC_COUNTRY_REQUIRED: UI.t('kyc.err.country', '請選擇國家或地區'),
    KYC_ID_NUMBER_INVALID: UI.t('kyc.err.idno', '證件號碼需為 5~20 個英數字(可含 -)') };

  const form = h('form', { class: 'verify-form', novalidate: '', onSubmit: (e) => {
    e.preventDefault();
    const res = K.submitProfile({ full_name: fullName.field.value, birth_date: birth.field.value, country_code: country.field.value, id_number: idNo.field.value });
    Object.keys(fields).forEach((k) => fields[k].setError(res.errors && res.errors[k] ? MSG[res.errors[k]] : ''));
    if (res.ok) { UI.toast(UI.t('kyc.basic.done', '個人資料已送出,等級升到 1')); toOverview(); return; }
    if (res.errors) { if (UI.track) UI.track('kyc_basic_rejected', { error_code: res.error_code }); return; } /* 第一個錯誤 */
    UI.toast(UI.t('kyc.err.status', '目前的狀態不能這樣操作'));
  } },
    fullName, birth, country, idNo, h('div', { class: 'li-group' }, ...contact),
    UI.button({ label: UI.t('kyc.basic.submit', '送出個人資料'), type: 'submit', size: 'lg', full: true }));
  return shell(h('div', { class: 'verify-page' }, h('p', { class: 'verify-note' }, UI.t('kyc.basic.intro', '填寫個人資料即可完成等級 1,不需要審核。')), form));
};
