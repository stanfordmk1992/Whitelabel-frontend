/* 功能:登入/註冊/登出示範。僅更新記憶體中的狀態,不驗證、不儲存任何帳號資料。
   識別欄是「電話號碼/電子郵箱」(Features.parseLoginName 判定);註冊:欄位檢查 → 重複檢查(示範會員的電話與郵箱視為已註冊)→ 滑動驗證 → 6 位數驗證碼(固定 123456)→ 完成並登入、顯示可點的提示(進設定頁)。
   二次驗證(REQ-0033,驗證器 App;狀態 UI.state.two_factor_enabled 只在記憶體):設定頁開啟或關閉(驗證碼固定 123456);開啟後登入多一步驗證碼。
   REQ-0079:註冊邀請碼(連結帶入的存 UI.state.invite_code、有值就不畫欄位,沒有值畫選填欄,格式英數字 4~20 碼,是否真有此碼由後端判定);註冊成功後清掉。
   REQ-0063:登入分頁「忘記密碼?」→ 找回密碼(帳號 → 輕挑戰 → 驗證碼 → 新密碼)→ 回登入、帳號預填、不自動登入;前台不保存任何密碼。
   登出入口只在個人中心,點擊後先二次確認 */
window.Features = window.Features || {};
(function () {
  const { h } = UI;
  const listeners = [];
  Features.onAuthChange = (fn) => listeners.push(fn);
  const emit = () => listeners.forEach((fn) => fn());
  const CODE = '123456', RESEND_SECONDS = 60;
  /* 二次驗證金鑰示意(固定字串,刻意不是合法的金鑰格式;不進 MOCK) */
  const TWO_FACTOR_SECRET = 'DEMO-0000-1111-8888';
  /* 邀請碼格式(79-R-10、R-11):去空白後英數字 4~20 碼;app.js 讀網址 ref 也用這一個 */
  Features.isInviteCode = (v) => /^[A-Za-z0-9]{4,20}$/.test(String(v == null ? '' : v).trim());
  const squash = (s) => String(s).replace(/[\s-]/g, '');
  /* 安全驗證碼檢查(REQ-0060 R-04):提款與新增提款地址呼叫它,只回對或錯,不對外給出示範值。固定 6 位數字,示範值和登入二次驗證相同;其餘三處比對(設定頁、註冊、登入二次驗證)維持原本寫法 */
  Features.checkSecurityCode = (v) => typeof v === 'string' && /^\d{6}$/.test(v) && v === CODE;

  /* 識別欄判定:含 @ 當電子郵箱(正規化成小寫),否則當電話號碼(去空白與連字號);不符合 kind 為 null */
  Features.parseLoginName = function (value) {
    const v = String(value == null ? '' : value).trim();
    if (v.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? { kind: 'email', value: v.toLowerCase() } : { kind: null, value: v };
    const p = squash(v);
    return /^\+?\d{8,15}$/.test(p) ? { kind: 'phone', value: p } : { kind: null, value: v };
  };

  /* 重複檢查:等於示範會員的電話或郵箱 → 回 'phone' 或 'email',否則 null */
  Features.isRegistered = function (parsed) {
    if (!parsed) return null;
    if (parsed.kind === 'phone' && squash(parsed.value) === squash(MOCK.member.phone)) return 'phone';
    if (parsed.kind === 'email' && parsed.value.toLowerCase() === MOCK.member.email.toLowerCase()) return 'email';
    return null;
  };

  /* 遮蔽:電話留開頭 3 字元與最後 2 位;郵箱名稱留前 2 字元(名稱 1~2 字元時留 1)加 ••• */
  Features.maskContact = function (parsed) {
    const v = parsed.value;
    if (parsed.kind === 'email') {
      const at = v.lastIndexOf('@'), name = v.slice(0, at);
      return `${name.slice(0, name.length <= 2 ? 1 : 2)}•••${v.slice(at)}`;
    }
    return `${v.slice(0, 3)}${'•'.repeat(Math.max(v.length - 5, 0))}${v.slice(-2)}`;
  };

  Features.logout = function () {
    if (UI.track) UI.track('logout_submit'); /* 在登入狀態改變之前記,事件才帶得到 uid */
    UI.state.loggedIn = false; emit(); UI.toast(UI.t('auth.loggedout', '已登出'));
  };

  Features.confirmLogout = function () {
    const m = UI.modal({
      title: UI.t('auth.logout', '登出'),
      body: h('p', null, UI.t('auth.logout.confirm', '確定要登出嗎?')),
      actions: [UI.button({ label: UI.t('auth.cancel', '取消'), variant: 'secondary', onClick: () => m.close() }),
        UI.button({ label: UI.t('auth.logout', '登出'), onClick: () => { m.close(); Features.logout(); location.hash = '#/home'; } })],
    });
  };

  /* 設定頁的「二次驗證」視窗:未開啟 → QR 碼示意與金鑰、輸入 6 位數後開啟;已開啟 → 輸入 6 位數後關閉。成功後通知(設定頁重畫)再提示 */
  Features.openTwoFactor = function () {
    Features.requireLogin(() => {
      const on = !!UI.state.two_factor_enabled;
      let m;
      const submitBtn = UI.button({ label: on ? UI.t('twofa.close', '關閉二次驗證') : UI.t('twofa.open', '開啟'), variant: on ? 'secondary' : 'primary', type: 'submit', size: 'lg', full: true, disabled: true });
      const code = UI.codeInput({ onInput: (v) => { code.setError(''); submitBtn.disabled = v.length < 6; } });
      const submit = (e) => {
        e.preventDefault();
        const v = code.getValue();
        if (v.length < 6) return;
        if (v !== CODE) { code.setError(UI.t('auth.code.wrong', '驗證碼錯誤')); code.clear(); submitBtn.disabled = true; return; }
        m.close(); UI.state.two_factor_enabled = !on;
        if (UI.track) UI.track('two_factor_switch', { two_factor_enabled: !on });
        emit(); UI.toast(on ? UI.t('twofa.closed', '二次驗證已關閉') : UI.t('twofa.opened', '二次驗證已開啟'));
      };
      const intro = h('p', { class: 'auth-note' }, on ? UI.t('twofa.intro.disable', '輸入驗證器 App 上的 6 位數驗證碼,關閉二次驗證') : UI.t('twofa.intro.enable', '用驗證器 App 掃描 QR 碼,或手動輸入金鑰'));
      const setup = on ? null : [
        h('figure', { class: 'auth-2fa__qr' }, h('img', { src: 'assets/two-factor-demo.svg', alt: UI.t('twofa.qr.alt', '二次驗證 QR 碼示意圖'), width: '168', height: '168' }), h('figcaption', { class: 'auth-note' }, UI.t('twofa.qr.caption', '示意圖'))),
        h('div', { class: 'auth-2fa__key' }, h('code', { class: 'auth-2fa__secret' }, TWO_FACTOR_SECRET),
          UI.button({ icon: 'copy', variant: 'ghost', size: 'sm', ariaLabel: UI.t('twofa.key.copy', '複製金鑰'), onClick: () => UI.copy(TWO_FACTOR_SECRET, UI.t('twofa.key.label', '金鑰')) }))];
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: submit }, intro, setup, code, submitBtn);
      m = UI.modal({ title: UI.t('twofa.title', '二次驗證'), body: form });
      code.focus();
    });
  };

  Features.requireLogin = function (cb) {
    if (UI.state.loggedIn) return cb && cb();
    if (UI.track) UI.track('login_prompt_show');
    Features.openAuth('login', cb);
  };

  Features.openAuth = function (tab = 'login', afterLogin) {
    const body = h('div', { class: 'auth-body' });
    let modal, timer = null, draft = {}, shown = tab, resetUser = '';
    /* 埋點:視窗開啟,或切到另一個頁籤時記開啟註冊或開啟登入;點已經選中的頁籤不記,「返回修改」「返回」重畫也不記 */
    function trackOpen(t) { if (t === 'register') { if (UI.track) UI.track('register_open'); } else if (UI.track) UI.track('login_open'); }
    const tabs = UI.tabs({ label: UI.t('auth.tabs.aria', '登入或註冊'), value: tab, items: [{ value: 'login', label: UI.t('auth.login', '登入') }, { value: 'register', label: UI.t('auth.register', '註冊') }], onChange: (t) => { if (t !== shown) { shown = t; trackOpen(t); } draft = {}; render(t); } });
    function stopTimer() { if (timer !== null) { clearInterval(timer); timer = null; } }
    function enter(announce) { modal.close(); UI.state.loggedIn = true; emit(); announce(); if (afterLogin) afterLogin(); }
    /* 登入成功(含二次驗證通過)才記 login_success;註冊成功後的自動登入不記,只記 register_success */
    const trackLogin = () => { if (UI.track) UI.track('login_success', { uid: MOCK.member.uid, two_factor_enabled: !!UI.state.two_factor_enabled }); };
    const loginDone = () => (UI.state.two_factor_enabled ? renderTwoFactor() : enter(() => { trackLogin(); UI.toast(UI.t('auth.login.ok', '登入成功')); }));
    const registerDone = () => {
      UI.state.two_factor_enabled = false;
      UI.state.invite_code = ''; /* 79-R-12:註冊成功後清掉暫存的邀請碼 */
      enter(() => {
        if (UI.track) UI.track('register_success', { uid: MOCK.member.uid });
        UI.toast(UI.t('auth.register.ok', '註冊成功,為保護你的帳號安全,請設定二次驗證'), { ms: 6000, onClick: () => { location.hash = '#/settings'; } });
      });
    };

    function render(t) {
      const user = UI.input({ label: UI.t('auth.field.account', '電話號碼/電子郵箱'), name: 'login_name', placeholder: UI.t('auth.field.account.ph', '電話號碼或電子郵箱'), autocomplete: 'off', value: draft.user });
      const pass = UI.input({ label: UI.t('auth.field.password', '密碼'), name: 'password', type: 'password', placeholder: UI.t('auth.field.password.ph', '至少 8 碼'), value: draft.pass });
      const pass2 = UI.input({ label: UI.t('auth.field.confirm', '確認密碼'), name: 'password_confirm', type: 'password', placeholder: UI.t('auth.field.confirm.ph', '再輸入一次'), value: draft.pass2 });
      /* 說明句整句翻譯,句中的兩個記號位置放連結(語序隨語言);切開後要 filter(Boolean),否則句尾會多一個空文字節點 */
      const noteParts = UI.t('auth.register.note', '註冊即表示您已年滿 {age} 歲,並同意{terms}及{privacy}', { age: MOCK.tenant.market_profile.min_age })
        .split(/(\{terms\}|\{privacy\})/).filter(Boolean)
        .map((s) => (s === '{terms}' ? UI.link({ label: UI.t('footer.terms', '服務條款'), href: '#/doc/terms', newTab: true })
          : s === '{privacy}' ? UI.link({ label: UI.t('footer.privacy', '隱私權政策'), href: '#/doc/privacy', newTab: true }) : s));
      /* 79-R-11:連結帶入邀請碼時不畫欄位;沒有時才畫選填欄 */
      const linked = !!UI.state.invite_code;
      const invite = t === 'register' && !linked ? UI.input({ label: UI.t('auth.field.invite', '邀請碼(選填)'), name: 'invite_code', placeholder: UI.t('auth.field.invite.ph', '輸入邀請碼'), autocomplete: 'off', value: draft.invite }) : null;
      const note = h('p', { class: 'auth-note' }, ...noteParts);
      const forgot = t === 'login' ? UI.button({ label: UI.t('auth.forgot.link', '忘記密碼?'), variant: 'ghost', size: 'sm', onClick: () => openForgot(user.field.value) }) : null;
      const submit = (e) => {
        e.preventDefault();
        let ok = true;
        const parsed = Features.parseLoginName(user.field.value);
        if (!user.field.value.trim()) { user.setError(UI.t('auth.err.account.empty', '請輸入電話號碼或電子郵箱')); ok = false; }
        else if (!parsed.kind) { user.setError(UI.t('auth.err.account.bad', '請輸入正確的電話號碼或電子郵箱')); ok = false; }
        else user.setError('');
        pass.setError(pass.field.value.trim() ? '' : UI.t('auth.err.pass.empty', '請輸入密碼')); if (!pass.field.value.trim()) ok = false;
        if (t === 'register') {
          if (pass.field.value && pass.field.value.length < 8) { pass.setError(UI.t('auth.err.pass.short', '密碼至少 8 碼')); ok = false; }
          if (pass2.field.value !== pass.field.value) { pass2.setError(UI.t('auth.err.pass.mismatch', '兩次密碼不一致')); ok = false; } else pass2.setError('');
          if (invite) { const iv = invite.field.value.trim(); if (iv && !Features.isInviteCode(iv)) { invite.setError(UI.t('auth.err.invite', '邀請碼格式不正確')); ok = false; } else invite.setError(''); }
        }
        if (!ok) return;
        // 登入依風險分數,示範中視為低風險不挑戰;註冊先做重複檢查,再輕挑戰,通過後輸入驗證碼
        if (t === 'login') {
          draft = { user: user.field.value, pass: pass.field.value };
          if (UI.track) UI.track('login_submit', { challenge_level: 'none' });
          return Features.challenge({ level: 'none', onPass: loginDone });
        }
        const dup = Features.isRegistered(parsed);
        if (dup) { user.setError(dup === 'phone' ? UI.t('auth.err.phone.dup', '此電話號碼已被註冊') : UI.t('auth.err.email.dup', '此電子郵箱已被註冊')); return; }
        draft = { user: user.field.value, pass: pass.field.value, pass2: pass2.field.value, invite: invite ? invite.field.value : '' };
        /* 79-R-12:來源只記 link / manual / none,不記邀請碼原文 */
        if (UI.track) UI.track('register_submit', { challenge_level: 'light', invite_source: linked ? 'link' : draft.invite.trim() ? 'manual' : 'none' });
        Features.challenge({ level: 'light', onPass: () => renderCode(parsed) });
      };
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: submit },
        user, pass, forgot, t === 'register' ? [pass2, invite, note] : null,
        UI.button({ label: t === 'login' ? UI.t('auth.login', '登入') : UI.t('auth.register', '註冊'), type: 'submit', size: 'lg', full: true }));
      body.replaceChildren(tabs, form);
      if (modal) (form.querySelector('input') || form).focus();
    }

    /* 驗證碼步驟:同一個視窗換內容(標題維持「歡迎」);進入時開始 60 秒重發倒數,離開、完成、關閉視窗時清掉計時器 */
    function renderCode(parsed) {
      codeStep(parsed, { onSent: () => { if (UI.track) UI.track('register_code_sent'); }, onResend: () => { if (UI.track) UI.track('register_code_resend'); }, note: UI.t('auth.code.sent', '驗證碼已發送到 {contact}', { contact: Features.maskContact(parsed) }),
        finishLabel: UI.t('auth.finish', '完成註冊'), onBack: () => render('register'), onDone: registerDone });
    }
    /* 驗證碼步驟的共用版型(註冊與忘記密碼,REQ-0063 R-03):6 位碼、固定碼、60 秒重發倒數、返回修改;o.onSent、o.onResend 是埋點回呼(沒有就不記;事件代碼要在呼叫處寫成字串常值,埋點檢查才查得到) */
    function codeStep(parsed, o) {
      if (o.onSent) o.onSent();
      stopTimer();
      let left = 0;
      const finish = UI.button({ label: o.finishLabel, type: 'submit', size: 'lg', full: true, disabled: true });
      const code = UI.codeInput({ onInput: (v) => { code.setError(''); finish.disabled = v.length < 6; } });
      const resend = UI.button({ label: UI.t('auth.resend.wait', '重新發送({n} 秒)', { n: RESEND_SECONDS }), variant: 'ghost', size: 'sm', disabled: true,
        onClick: () => { if (left > 0) return; if (o.onResend) o.onResend(); UI.toast(UI.t('auth.resent', '驗證碼已重新發送')); count(); } });
      const paint = () => { resend.querySelector('span').textContent = left > 0 ? UI.t('auth.resend.wait', '重新發送({n} 秒)', { n: left }) : UI.t('auth.resend', '重新發送'); resend.disabled = left > 0; };
      function count() {
        stopTimer(); left = RESEND_SECONDS; paint();
        timer = setInterval(() => { left -= 1; if (left <= 0) { left = 0; stopTimer(); } paint(); }, 1000);
      }
      const verify = (e) => {
        e.preventDefault();
        const v = code.getValue();
        if (v.length < 6) return;
        if (v !== CODE) { code.setError(UI.t('auth.code.wrong', '驗證碼錯誤')); code.clear(); finish.disabled = true; return; }
        o.onDone();
      };
      const back = UI.button({ label: UI.t('auth.back', '返回修改'), variant: 'ghost', size: 'sm', onClick: () => { stopTimer(); o.onBack(); } });
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: verify },
        h('h3', { class: 'auth-code__title' }, UI.t('auth.code.title', '輸入驗證碼')),
        h('p', { class: 'auth-note' }, o.note),
        code, finish, h('div', { class: 'auth-code__acts' }, resend, back));
      body.replaceChildren(form);
      count();
      code.focus();
    }
    /* REQ-0063 忘記密碼:同一個視窗換內容(標題維持「歡迎」)。找回(帳號、不查是否註冊過)→ 輕挑戰 → 驗證碼 → 新密碼 → 回登入。重設流程的資料只存在這個視窗的變數:離開、關閉就沒有;前台不保存任何密碼 */
    function openForgot(prefill) {
      if (UI.track) UI.track('password_forgot_open');
      renderForgot(prefill);
    }
    function backToLogin(keepUser) { stopTimer(); draft = keepUser === true ? { user: resetUser } : {}; resetUser = ''; shown = 'login'; render('login'); }
    function renderForgot(prefill) {
      stopTimer();
      const user = UI.input({ label: UI.t('auth.field.account', '電話號碼/電子郵箱'), name: 'login_name', placeholder: UI.t('auth.field.account.ph', '電話號碼或電子郵箱'), autocomplete: 'off', value: prefill });
      const next = (e) => {
        e.preventDefault();
        const parsed = Features.parseLoginName(user.field.value);
        if (!user.field.value.trim()) { user.setError(UI.t('auth.err.account.empty', '請輸入電話號碼或電子郵箱')); return; }
        if (!parsed.kind) { user.setError(UI.t('auth.err.account.bad', '請輸入正確的電話號碼或電子郵箱')); return; }
        user.setError('');
        resetUser = user.field.value;
        Features.challenge({ level: 'light', onPass: () => renderResetCode(parsed) });
      };
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: next },
        h('h3', { class: 'auth-code__title' }, UI.t('auth.forgot.title', '找回密碼')),
        h('p', { class: 'auth-note' }, UI.t('auth.forgot.intro', '輸入註冊時使用的電話號碼或電子郵箱,我們會發送驗證碼')),
        user, UI.button({ label: UI.t('kyc.id.next', '下一步'), type: 'submit', size: 'lg', full: true }),
        h('div', { class: 'auth-code__acts' }, UI.button({ label: UI.t('auth.forgot.back', '返回登入'), variant: 'ghost', size: 'sm', onClick: () => backToLogin() })));
      body.replaceChildren(form);
      (form.querySelector('input') || form).focus();
    }
    function renderResetCode(parsed) {
      codeStep(parsed, { onSent: () => { if (UI.track) UI.track('password_forgot_code_sent'); }, note: UI.t('auth.forgot.sent', '若此帳號存在,驗證碼已發送到 {contact}', { contact: Features.maskContact(parsed) }),
        finishLabel: UI.t('kyc.id.next', '下一步'), onBack: () => renderForgot(resetUser), onDone: renderNewPassword });
    }
    function renderNewPassword() {
      stopTimer();
      const pass = UI.input({ label: UI.t('pw.new', '新密碼'), name: 'new_password', type: 'password', placeholder: UI.t('auth.field.password.ph', '至少 8 碼') });
      const pass2 = UI.input({ label: UI.t('pw.confirm', '確認新密碼'), name: 'new_password_confirm', type: 'password', placeholder: UI.t('auth.field.confirm.ph', '再輸入一次') });
      const submit = (e) => {
        e.preventDefault();
        let ok = true;
        const v = pass.field.value;
        if (!v.trim()) { pass.setError(UI.t('auth.err.pass.empty', '請輸入密碼')); ok = false; }
        else if (v.length < 8) { pass.setError(UI.t('auth.err.pass.short', '密碼至少 8 碼')); ok = false; }
        else pass.setError('');
        if (pass2.field.value !== v) { pass2.setError(UI.t('auth.err.pass.mismatch', '兩次密碼不一致')); ok = false; } else pass2.setError('');
        if (!ok) return;
        if (UI.track) UI.track('password_reset_success');
        UI.toast(UI.t('auth.reset.ok', '密碼已重設'));
        backToLogin(true); /* 回登入表單、帳號預填;不自動登入、不保存密碼 */
      };
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: submit },
        h('h3', { class: 'auth-code__title' }, UI.t('auth.reset.title', '設定新密碼')),
        pass, pass2, UI.button({ label: UI.t('auth.reset.submit', '重設密碼'), type: 'submit', size: 'lg', full: true }),
        h('div', { class: 'auth-code__acts' }, UI.button({ label: UI.t('auth.forgot.back', '返回登入'), variant: 'ghost', size: 'sm', onClick: () => backToLogin() })));
      body.replaceChildren(form);
      (form.querySelector('input') || form).focus();
    }
    /* 登入的二次驗證步驟:已開啟二次驗證時,欄位檢查通過後才進來,此時還沒有登入;「返回」回登入表單(內容還在) */
    function renderTwoFactor() {
      if (UI.track) UI.track('login_two_factor_prompt');
      const verifyBtn = UI.button({ label: UI.t('auth.verify', '驗證'), type: 'submit', size: 'lg', full: true, disabled: true });
      const code = UI.codeInput({ onInput: (v) => { code.setError(''); verifyBtn.disabled = v.length < 6; } });
      const verify = (e) => {
        e.preventDefault();
        const v = code.getValue();
        if (v.length < 6) return;
        if (v !== CODE) { code.setError(UI.t('auth.code.wrong', '驗證碼錯誤')); code.clear(); verifyBtn.disabled = true; return; }
        enter(() => { trackLogin(); UI.toast(UI.t('auth.login.ok', '登入成功')); });
      };
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: verify },
        h('h3', { class: 'auth-code__title' }, UI.t('twofa.title', '二次驗證')),
        h('p', { class: 'auth-note' }, UI.t('twofa.enter', '請輸入驗證器 App 上的 6 位數驗證碼')),
        code, verifyBtn, h('div', { class: 'auth-code__acts' }, UI.button({ label: UI.t('back.label', '返回'), variant: 'ghost', size: 'sm', onClick: () => render('login') })));
      body.replaceChildren(form);
      code.focus();
    }
    modal = UI.modal({ title: UI.t('auth.welcome', '歡迎'), body, onClose: stopTimer });
    render(tab);
    trackOpen(tab);
  };
})();
