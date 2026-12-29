/* 頁面:身分驗證總覽(REQ-0061 改版)— 目前等級、需要等級、驗證狀態(已驗證、審核中、已退回、待驗證;先看等級、再看申請狀態,R-01)、兩張等級卡與唯一的下一步按鈕(R-02)、審核中與已退回的說明、示範控制。
   建畫面時只讀示範資料(MOCK.member 與驗證申請),唯一呼叫功能檔的是「已驗證」判定 Features.kyc.isVerified(REQ-0079);其餘 Features.kyc 與 UI.modal 只在按下按鈕時才用,所有改動都在 features/kyc.js。訪客顯示登入提示 */
Pages.kyc = function () {
  const { h } = UI;
  const back = UI.backBar({ fallback: '#/me', label: UI.t('back.label', '返回') });
  if (!UI.state.loggedIn) {
    return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, UI.t('route.kyc', '身分驗證')),
      UI.callout({ icon: 'idcard', title: UI.t('kyc.login.title', '登入以使用身分驗證'), cta: { label: UI.t('auth.login', '登入'), onClick: () => Features.openAuth('login') } }));
  }
  const m = MOCK.member;
  const pad = (n) => String(n).padStart(2, '0');
  const fmtTime = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const docLabel = (code) => { const t = (MOCK.kyc_document_types || []).find((x) => x.document_type_code === code); return t ? UI.td(t.label) : '—'; };
  const reasonText = (code) => ({ photo_unclear: UI.t('kyc.reason.photo_unclear', '照片不清楚'), document_expired: UI.t('kyc.reason.document_expired', '證件已過期'), data_mismatch: UI.t('kyc.reason.data_mismatch', '資料不符') }[code] || '—');
  if (UI.track && UI.track.fresh()) UI.track('kyc_view', { kyc_level: m.kyc_level, kyc_status: (m.kyc_application || {}).kyc_status }); /* 網址改變才算,就地重畫與換語言不重複記 */
  const body = h('div', { class: 'verify-page' });

  function paint() {
    const a = m.kyc_application || {}, level = m.kyc_level, st = a.kyc_status;
    const done = Features.kyc.isVerified(); /* REQ-0079 80-R-08:已驗證判定只有 Features.kyc.isVerified 一處 */
    /* R-01:先看等級(已驗證),再看申請狀態 */
    const state = done ? 'verified' : st === 'pending' ? 'pending' : st === 'rejected' ? 'rejected' : 'todo';
    const BADGE = { verified: [UI.t('member.verified', '已驗證'), 'new'], pending: [UI.t('rec.status.withdraw.processing', '審核中'), 'warning'], rejected: [UI.t('kyc.rejected', '已退回'), 'danger'], todo: [UI.t('member.unverified', '待驗證'), 'neutral'] };
    const l2 = { verified: [UI.t('kyc.done', '已完成'), 'new'], pending: BADGE.pending, rejected: BADGE.rejected, todo: [UI.t('kyc.todo', '待完成'), 'neutral'] }[state];
    const l1 = level >= 1 ? [UI.t('kyc.done', '已完成'), 'new'] : [UI.t('kyc.todo', '待完成'), 'neutral'];
    const tag = (x) => UI.badge({ label: x[0], tone: x[1] });
    /* 各等級的說明:頁面內的示意內容,不進示範資料 */
    const LEVELS = [
      { level: 1, icon: 'user', title: UI.t('kyc.l1.title', '基本資料'), desc: UI.t('kyc.l1.desc', '姓名、出生日期、國家或地區、證件號碼'), badge: l1 },
      { level: 2, icon: 'idcard', title: UI.t('kyc.l2.title', '身分證明'), desc: UI.t('kyc.l2.desc', '證件正反面照片、手持證件自拍'), badge: l2 }];
    const parts = [
      h('div', { class: 'li-group' },
        UI.listItem({ title: UI.t('vip.card.current', '目前等級'), meta: UI.t('kyc.level', '等級 {n}', { n: level }) }),
        UI.listItem({ title: UI.t('kyc.required', '需要等級'), meta: UI.t('kyc.level', '等級 {n}', { n: m.kyc_required }) }),
        UI.listItem({ title: UI.t('kyc.status', '驗證狀態'), trailing: tag(BADGE[state]) })),
      h('section', null, UI.sectionHeader({ title: UI.t('kyc.levels', '驗證等級') }),
        h('div', { class: 'li-group' }, LEVELS.map((x) => UI.listItem({
          icon: x.icon, title: UI.t('kyc.level.title', '等級 {level} {title}', { level: x.level, title: x.title }), desc: x.desc, trailing: tag(x.badge) })))),
      state === 'pending' ? UI.callout({ icon: 'clock', title: UI.t('rec.status.withdraw.processing', '審核中'),
        items: [UI.t('kyc.pending.time', '提交時間:{time}', { time: a.submitted_at ? fmtTime(a.submitted_at) : '—' }), UI.t('kyc.pending.doc', '證件類型:{type}', { type: docLabel(a.document_type_code) })] }) : null,
      state === 'rejected' ? UI.callout({ icon: 'shield', title: UI.t('kyc.rejected', '已退回'),
        items: [UI.t('kyc.rejected.reason', '退回原因:{reason}', { reason: reasonText(a.reject_reason_code) })] }) : null];
    /* R-02:下一步按鈕只出現一顆 */
    const next = done || state === 'pending' ? null
      : level === 0 ? [UI.t('kyc.next.basic', '填寫個人資料'), '#/kyc/basic']
        : state === 'rejected' ? [UI.t('kyc.next.resubmit', '重新提交'), '#/kyc/identity']
          : level === 1 ? [UI.t('kyc.next.identity', '開始身分證明'), '#/kyc/identity'] : null;
    if (next) parts.push(UI.button({ label: next[0], size: 'lg', full: true, onClick: () => { location.hash = next[1]; } }));

    /* 示範控制(正式環境沒有這一塊):呼叫的就是 Features.kyc 的正式函式 */
    const toastErr = () => UI.toast(UI.t('kyc.err.status', '目前的狀態不能這樣操作'));
    const act = (label, fn, disabled) => UI.button({ label, variant: 'secondary', size: 'sm', disabled: !!disabled, onClick: () => { const res = fn(); if (!res.ok) toastErr(); paint(); } });
    const atStart = level === 0 && st === 'none';
    parts.push(h('section', { class: 'wallet-card deposit-demo' }, h('p', { class: 'deposit-demo__title' }, UI.t('dep.demo.title', '示範控制(正式環境沒有這一塊)')),
      h('div', { class: 'deposit-acts' },
        state === 'pending' ? act(UI.t('kyc.demo.approve', '模擬審核通過'), () => Features.kyc.approve()) : null,
        state === 'pending' ? act(UI.t('kyc.demo.reject', '模擬退回'), () => Features.kyc.reject(Features.kyc.DEMO_REASON)) : null,
        UI.button({ label: UI.t('kyc.demo.reset', '重設為未驗證'), variant: 'secondary', size: 'sm', disabled: atStart, onClick: confirmReset }))));
    body.replaceChildren(...parts.filter(Boolean));
  }

  /* 重設前二次確認(同登出確認的寫法) */
  function confirmReset() {
    const md = UI.modal({ title: UI.t('kyc.demo.reset', '重設為未驗證'), body: h('p', null, UI.t('kyc.reset.body', '重設後等級回到 0,個人資料與驗證申請都會清空,確定要重設嗎?')),
      actions: [UI.button({ label: UI.t('auth.cancel', '取消'), variant: 'secondary', onClick: () => md.close() }),
        UI.button({ label: UI.t('kyc.reset.ok', '確認重設'), onClick: () => { Features.kyc.reset(); md.close(); UI.toast(UI.t('kyc.reset.done', '已重設為未驗證')); paint(); } })] });
  }

  paint();
  return h('div', { class: 'page page--narrow' }, back, h('h1', { class: 'page-title' }, UI.t('route.kyc', '身分驗證')), body);
};
