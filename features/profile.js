/* 功能:帳號資料(REQ-0064)— 暱稱與更換電話、郵箱。頭像這次不做(維持名字第一個字)。
   資料與檢查(Features.profile,不碰畫面;寫入 MOCK.member):
     saveNickname(value) → { ok: true, changed } 或 { ok: false, error_code }:去頭尾空白、2~20 個字(以字元碼點計,配置項 profile.nickname_length),不符 NICKNAME_INVALID;與目前相同不寫入、changed 為 false;成功寫 member.name。未登入回 UNAUTHENTICATED
     checkNewContact(kind, value) → { ok: true, parsed } 或 { ok: false, error_code }:用 Features.parseLoginName,種類要和要換的相同(kind 是 phone 或 email),否則 ACCOUNT_INVALID_FORMAT;與目前相同 CONTACT_UNCHANGED(是否已被他人註冊由後端判定,前台示範只有一位會員)
     sendContactCode({ kind, value, security_code }) → { ok: true, parsed } 或 { ok: false, errors: { contact?, code? } }:步驟 A,驗證現有聯絡方式的安全驗證碼(Features.checkSecurityCode)並檢查新聯絡方式;錯誤代碼 ACCOUNT_INVALID_FORMAT、CONTACT_UNCHANGED、VERIFY_CODE_INVALID
     changeContact({ kind, value, verify_code }) → { ok: true } 或 { ok: false, error_code }:步驟 B,寄到新聯絡方式的 6 位驗證碼(示範值同 Features.checkSecurityCode);成功寫 member.phone 或 member.email(parse 整理後的值)。不做解除與補綁
   畫面:Features.openContactChange(kind, { onDone }) 兩步視窗;關視窗、返回、完成都清掉重發計時器 */
window.Features = window.Features || {};
(function () {
  const { h } = UI;
  const NICKNAME_MIN = 2, NICKNAME_MAX = 20, RESEND_SECONDS = 60;
  const guard = () => (UI.state.loggedIn ? null : { ok: false, error_code: 'UNAUTHENTICATED' });
  const KINDS = ['phone', 'email'];

  function saveNickname(value) {
    const g = guard(); if (g) return g;
    const v = typeof value === 'string' ? value.trim() : '', n = Array.from(v).length;
    if (n < NICKNAME_MIN || n > NICKNAME_MAX) return { ok: false, error_code: 'NICKNAME_INVALID' };
    if (v === MOCK.member.name) return { ok: true, changed: false };
    MOCK.member.name = v;
    if (UI.track) UI.track('nickname_save');
    return { ok: true, changed: true };
  }

  function checkNewContact(kind, value) {
    const parsed = Features.parseLoginName(value);
    if (!KINDS.includes(kind) || !parsed.kind || parsed.kind !== kind) return { ok: false, error_code: 'ACCOUNT_INVALID_FORMAT' };
    if (Features.isRegistered(parsed) === kind) return { ok: false, error_code: 'CONTACT_UNCHANGED' };
    return { ok: true, parsed };
  }

  function sendContactCode({ kind, value, security_code } = {}) {
    const g = guard(); if (g) return g;
    const errors = {}, c = checkNewContact(kind, value);
    if (!c.ok) errors.contact = c.error_code;
    if (!Features.checkSecurityCode(security_code)) errors.code = 'VERIFY_CODE_INVALID';
    return Object.keys(errors).length ? { ok: false, errors } : { ok: true, parsed: c.parsed };
  }

  function changeContact({ kind, value, verify_code } = {}) {
    const g = guard(); if (g) return g;
    const c = checkNewContact(kind, value);
    if (!c.ok) return c;
    if (!Features.checkSecurityCode(verify_code)) return { ok: false, error_code: 'VERIFY_CODE_INVALID' };
    MOCK.member[kind] = c.parsed.value;
    if (UI.track) UI.track('contact_change_success', { contact_type: kind });
    return { ok: true };
  }

  Features.profile = { saveNickname, checkNewContact, sendContactCode, changeContact, nicknameLength: { min: NICKNAME_MIN, max: NICKNAME_MAX } };

  /* ---------- 畫面:更換電話或郵箱(兩步,同一個視窗換內容) ---------- */
  Features.openContactChange = function (kind, { onDone } = {}) {
    Features.requireLogin(() => {
      if (!KINDS.includes(kind)) return;
      const isPhone = kind === 'phone';
      const body = h('div', { class: 'auth-body' });
      let m, timer = null;
      const stopTimer = () => { if (timer !== null) { clearInterval(timer); timer = null; } };
      const MSG = { ACCOUNT_INVALID_FORMAT: () => UI.t('auth.err.account.bad', '請輸入正確的電話號碼或電子郵箱'), CONTACT_UNCHANGED: () => UI.t('profile.err.unchanged', '與目前的相同'), VERIFY_CODE_INVALID: () => UI.t('auth.code.wrong', '驗證碼錯誤') };
      const closeOnLogout = () => { m.close(); UI.toast(UI.t('profile.login', '登入以查看帳號資料')); };

      /* 步驟 A:新聯絡方式與安全驗證碼(驗證現有的聯絡方式) */
      function stepA(draft) {
        const field = UI.input({ label: isPhone ? UI.t('profile.new.phone', '新的電話號碼') : UI.t('profile.new.email', '新的電子郵箱'), name: isPhone ? 'new_phone' : 'new_email', value: draft && draft.value, autocomplete: 'off' });
        const code = UI.codeInput({ label: UI.t('sec.code.label', '安全驗證碼'), onInput: () => code.setError('') });
        const onSubmit = (e) => {
          e.preventDefault();
          const res = sendContactCode({ kind, value: field.field.value, security_code: code.getValue() });
          if (res.ok) { stepB(res.parsed); return; }
          if (res.error_code === 'UNAUTHENTICATED') return closeOnLogout();
          field.setError(res.errors.contact ? MSG[res.errors.contact]() : ''); code.setError(res.errors.code ? MSG[res.errors.code]() : '');
          if (res.errors.code) code.clear();
        };
        body.replaceChildren(h('form', { class: 'auth-form', novalidate: true, onSubmit },
          h('p', { class: 'auth-note' }, UI.state.two_factor_enabled ? UI.t('wd.code.note.2fa', '請輸入驗證器的 6 位驗證碼') : UI.t('wd.code.note', '請輸入簡訊或電子信箱收到的 6 位驗證碼')), /* 與改密碼、提款同一份說明(64-R-04) */
          code, field, UI.button({ label: UI.t('kyc.id.next', '下一步'), type: 'submit', size: 'lg', full: true })));
      }

      /* 步驟 B:寄到新聯絡方式的 6 位驗證碼,60 秒重發倒數;返回回步驟 A(保留已填的新聯絡方式) */
      function stepB(parsed) {
        stopTimer();
        let left = 0;
        const finish = UI.button({ label: UI.t('profile.done', '完成'), type: 'submit', size: 'lg', full: true, disabled: true });
        const code = UI.codeInput({ onInput: (v) => { code.setError(''); finish.disabled = v.length < 6; } });
        const resend = UI.button({ label: UI.t('auth.resend.wait', '重新發送({n} 秒)', { n: RESEND_SECONDS }), variant: 'ghost', size: 'sm', disabled: true,
          onClick: () => { if (left > 0) return; UI.toast(UI.t('auth.resent', '驗證碼已重新發送')); count(); } });
        const paint = () => { resend.querySelector('span').textContent = left > 0 ? UI.t('auth.resend.wait', '重新發送({n} 秒)', { n: left }) : UI.t('auth.resend', '重新發送'); resend.disabled = left > 0; };
        function count() {
          stopTimer(); left = RESEND_SECONDS; paint();
          timer = setInterval(() => { left -= 1; if (left <= 0) { left = 0; stopTimer(); } paint(); }, 1000);
        }
        const verify = (e) => {
          e.preventDefault();
          const v = code.getValue();
          if (v.length < 6) return;
          const res = changeContact({ kind, value: parsed.value, verify_code: v });
          if (res.ok) { stopTimer(); m.close(); UI.toast(isPhone ? UI.t('profile.phone.changed', '電話已更換') : UI.t('profile.email.changed', '郵箱已更換')); if (onDone) onDone(); return; }
          if (res.error_code === 'UNAUTHENTICATED') return closeOnLogout();
          code.setError(MSG[res.error_code] ? MSG[res.error_code]() : UI.t('auth.code.wrong', '驗證碼錯誤')); code.clear(); finish.disabled = true;
        };
        const back = UI.button({ label: UI.t('back.label', '返回'), variant: 'ghost', size: 'sm', onClick: () => { stopTimer(); stepA({ value: parsed.value }); } });
        body.replaceChildren(h('form', { class: 'auth-form', novalidate: true, onSubmit: verify },
          h('h3', { class: 'auth-code__title' }, UI.t('auth.code.title', '輸入驗證碼')),
          h('p', { class: 'auth-note' }, UI.t('auth.code.sent', '驗證碼已發送到 {contact}', { contact: Features.maskContact(parsed) })),
          code, finish, h('div', { class: 'auth-code__acts' }, resend, back)));
        count();
        code.focus();
      }

      m = UI.modal({ title: isPhone ? UI.t('profile.change.phone', '更換電話號碼') : UI.t('profile.change.email', '更換電子郵箱'), body, onClose: stopTimer });
      stepA(null);
    });
  };
})();
