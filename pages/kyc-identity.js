/* 頁面:身分證明(REQ-0061)— 等級 2 的三步,都在同一頁內切換(不改網址):1 選證件類型、2 依類型上傳照片(R-04)、3 確認並送出審核。
   步驟、證件類型、已選的照片(草稿)與暫時網址都在功能檔 Features.kyc 裡,切換語言頁面重畫也不會丟;離開本頁、登出、送出、重設、重新整理時清空並釋放照片(R-08、FP-10)。
   選檔一律走 UI.fileUpload,檔案物件原樣交給功能檔檢查,頁面不讀檔案內容。需登入;等級不到 1 引導先填個人資料;審核中或已通過顯示目前狀態與回總覽,不能再送 */
Pages.kycIdentity = function () {
  const { h } = UI, K = Features.kyc, m = MOCK.member;
  const back = UI.backBar({ fallback: '#/kyc', label: UI.t('back.label', '返回') });
  const title = h('h1', { class: 'page-title' }, UI.t('kyc.l2.title', '身分證明'));
  const shell = (...kids) => h('div', { class: 'page page--narrow' }, back, title, ...kids);
  if (!UI.state.loggedIn) {
    return shell(UI.callout({ icon: 'idcard', title: UI.t('kyc.identity.login', '登入以進行身分證明'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const toOverview = () => { location.hash = '#/kyc'; };
  const app = m.kyc_application || {};
  if (m.kyc_level === 0) {
    return shell(UI.callout({ icon: 'user', title: UI.t('kyc.id.needprofile', '請先完成個人資料'), cta: { label: UI.t('kyc.next.basic', '填寫個人資料'), onClick: () => { location.hash = '#/kyc/basic'; } } }));
  }
  if (K.isVerified() || app.kyc_status === 'pending' || app.kyc_status === 'approved') {
    const done = K.isVerified() || app.kyc_status === 'approved';
    return shell(UI.callout({ icon: done ? 'check' : 'clock', title: done ? UI.t('kyc.id.approved', '身分證明已通過,不需要再送出') : UI.t('kyc.id.pending', '身分證明審核中,不能再送出'),
      cta: { label: UI.t('kyc.back', '回總覽'), onClick: toOverview } }));
  }
  if (UI.track && UI.track.fresh()) UI.track('kyc_identity_start', { kyc_status: app.kyc_status }); /* 網址改變才算,換語言與步驟切換不重複記 */

  const docs = MOCK.kyc_document_types || [];
  const docLabel = (code) => { const t = docs.find((x) => x.document_type_code === code); return t ? UI.td(t.label) : '—'; };
  const errs = {}; /* 每一格最近一次選檔的錯誤代碼(只留在畫面,不進草稿) */
  const FILE_MSG = { KYC_FILE_TYPE_INVALID: () => UI.t('kyc.err.file.type', '只接受 JPG 或 PNG 圖片'), KYC_FILE_EMPTY: () => UI.t('kyc.err.file.empty', '檔案是空的,請重新選擇'),
    KYC_FILE_TOO_LARGE: () => UI.t('kyc.err.file.big', '檔案太大,每張不可超過 10 MB') };
  const slotLabel = (slot, type) => (slot === 'front' ? (type === 'passport' ? UI.t('kyc.slot.passport', '護照資料頁') : UI.t('kyc.slot.front', '證件正面'))
    : slot === 'back' ? UI.t('kyc.slot.back', '證件反面') : UI.t('kyc.slot.selfie', '手持證件自拍'));
  /* 缺的格名稱的分隔:全形(中文)用「、」不加空白,其餘語言是半形逗號、後面補一個空白(字典的值不能頭尾有空白) */
  const listSep = () => { const sep = UI.t('kyc.id.hint.sep', '、'); return /[^\x00-\x7f]/.test(sep) ? sep : `${sep} `; };
  const body = h('div', { class: 'verify-page' });
  const stepTitle = (n, name) => UI.sectionHeader({ title: UI.t('kyc.id.step', '步驟 {n}/3 · {name}', { n, name }) });

  function paint(focusSelect) {
    const d = K.draft(), type = d.document_type_code, slots = K.slotsFor(type);
    const parts = [];
    if (d.step === 1) {
      parts.push(stepTitle(1, UI.t('kyc.id.step1', '選擇證件類型')));
      const sel = UI.select({ label: UI.t('kyc.id.doctype', '證件類型'), name: 'document_type_code', value: type,
        options: [{ value: '', label: UI.t('kyc.select.placeholder', '請選擇') }].concat(docs.map((t) => ({ value: t.document_type_code, label: UI.td(t.label) }))),
        onChange: (v) => { K.setDocumentType(v); paint(true); } });
      /* REQ-0079 80-R-05:「下一步」停用時,按鈕列上方一行說明 */
      parts.push(sel, type ? null : h('p', { class: 'verify-note' }, UI.t('kyc.id.hint.type', '請先選擇證件類型')), h('div', { class: 'verify-acts' }, UI.button({ label: UI.t('kyc.id.next', '下一步'), size: 'lg', disabled: !type, onClick: () => { K.next(); paint(); } })));
    } else if (d.step === 2) {
      parts.push(stepTitle(2, UI.t('kyc.id.step2', '上傳照片')),
        UI.callout({ icon: 'shield', title: UI.t('kyc.id.privacy', '照片只在這台裝置的瀏覽器裡預覽,不會上傳或儲存。'), desc: UI.t('kyc.id.draft', '切換語言不會清掉已選的照片;離開這一頁、登出或重新整理就會清空。') }));
      slots.forEach((slot) => parts.push(UI.fileUpload({ label: slotLabel(slot, type), hint: UI.t('kyc.file.hint', '支援 JPG、PNG,每張 10 MB 以內'), accept: K.LIMITS.types.join(','), name: `file_${slot}`,
        value: d.files[slot] || null, error: errs[slot] && FILE_MSG[errs[slot]] ? FILE_MSG[errs[slot]]() : '',
        onSelect: (file) => { const res = K.selectFile(slot, file); errs[slot] = res.ok ? null : res.error_code; paint(); },
        onRemove: () => { errs[slot] = null; K.removeFile(slot); paint(); } })));
      const ready = slots.every((s) => d.files[s]);
      if (!ready) parts.push(h('p', { class: 'verify-note' }, UI.t('kyc.id.hint.files', '還需要上傳:{slots}', { slots: slots.filter((s) => !d.files[s]).map((s) => slotLabel(s, type)).join(listSep()) })));
      parts.push(h('div', { class: 'verify-acts' }, UI.button({ label: UI.t('kyc.id.prev', '回上一步'), variant: 'secondary', size: 'lg', onClick: () => { K.back(); paint(); } }),
        UI.button({ label: UI.t('kyc.id.next', '下一步'), size: 'lg', disabled: !ready, onClick: () => { K.next(); paint(); } })));
    } else {
      parts.push(stepTitle(3, UI.t('kyc.id.step3', '確認並送出')),
        h('div', { class: 'li-group' }, UI.listItem({ detail: true, title: UI.t('kyc.id.doctype', '證件類型'), meta: docLabel(type) })));
      slots.forEach((slot) => parts.push(UI.fileUpload({ label: slotLabel(slot, type), variant: 'preview', value: d.files[slot] || null })));
      parts.push(h('div', { class: 'verify-acts' }, UI.button({ label: UI.t('kyc.id.prev', '回上一步'), variant: 'secondary', size: 'lg', onClick: () => { K.back(); paint(); } }),
        UI.button({ label: UI.t('kyc.id.submit', '送出審核'), size: 'lg', onClick: () => {
          const res = K.submit();
          if (res.ok) { UI.toast(UI.t('kyc.id.done', '已送出審核')); toOverview(); return; }
          UI.toast(UI.t('kyc.err.status', '目前的狀態不能這樣操作')); paint(); } })));
    }
    body.replaceChildren(...parts.filter(Boolean));
    if (focusSelect) { const s = body.querySelector('select'); if (s && s.focus) s.focus(); }
  }
  paint();
  return shell(body);
};
