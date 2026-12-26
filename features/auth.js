/* 功能:登入/註冊/登出示範。僅更新記憶體中的狀態,不驗證、不儲存任何帳號資料。
   識別欄是「電話號碼/電子郵箱」(Features.parseLoginName 判定);註冊:欄位檢查 → 重複檢查(示範會員的電話與郵箱視為已註冊)→ 滑動驗證 → 6 位數驗證碼(固定 123456)→ 完成並登入、顯示可點的提示(進設定頁)。
   二次驗證(REQ-0033,驗證器 App;狀態 UI.state.two_factor_enabled 只在記憶體):設定頁開啟或關閉(驗證碼固定 123456);開啟後登入多一步驗證碼。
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
  const squash = (s) => String(s).replace(/[\s-]/g, '');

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

  Features.logout = function () { UI.state.loggedIn = false; UI.state.checkedToday = false; emit(); UI.toast(UI.t('auth.loggedout', '已登出')); };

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
        m.close(); UI.state.two_factor_enabled = !on; emit(); UI.toast(on ? UI.t('twofa.closed', '二次驗證已關閉') : UI.t('twofa.opened', '二次驗證已開啟'));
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
    Features.openAuth('login', cb);
  };

  Features.openAuth = function (tab = 'login', afterLogin) {
    const body = h('div', { class: 'auth-body' });
    let modal, timer = null, draft = {};
    const tabs = UI.tabs({ label: UI.t('auth.tabs.aria', '登入或註冊'), value: tab, items: [{ value: 'login', label: UI.t('auth.login', '登入') }, { value: 'register', label: UI.t('auth.register', '註冊') }], onChange: (t) => { draft = {}; render(t); } });
    function stopTimer() { if (timer !== null) { clearInterval(timer); timer = null; } }
    function enter(announce) { modal.close(); UI.state.loggedIn = true; emit(); announce(); if (afterLogin) afterLogin(); }
    const loginDone = () => (UI.state.two_factor_enabled ? renderTwoFactor() : enter(() => UI.toast(UI.t('auth.login.ok', '登入成功'))));
    const registerDone = () => { UI.state.two_factor_enabled = false; enter(() => UI.toast(UI.t('auth.register.ok', '註冊成功,為保護你的帳號安全,請設定二次驗證'), { ms: 6000, onClick: () => { location.hash = '#/settings'; } })); };

    function render(t) {
      const user = UI.input({ label: UI.t('auth.field.account', '電話號碼/電子郵箱'), name: 'login_name', placeholder: UI.t('auth.field.account.ph', '電話號碼或電子郵箱'), autocomplete: 'off', value: draft.user });
      const pass = UI.input({ label: UI.t('auth.field.password', '密碼'), name: 'password', type: 'password', placeholder: UI.t('auth.field.password.ph', '至少 8 碼'), value: draft.pass });
      const pass2 = UI.input({ label: UI.t('auth.field.confirm', '確認密碼'), name: 'password_confirm', type: 'password', placeholder: UI.t('auth.field.confirm.ph', '再輸入一次'), value: draft.pass2 });
      /* 說明句整句翻譯,句中的兩個記號位置放連結(語序隨語言);切開後要 filter(Boolean),否則句尾會多一個空文字節點 */
      const noteParts = UI.t('auth.register.note', '註冊即表示您已年滿 {age} 歲,並同意{terms}及{privacy}', { age: MOCK.tenant.market_profile.min_age })
        .split(/(\{terms\}|\{privacy\})/).filter(Boolean)
        .map((s) => (s === '{terms}' ? UI.link({ label: UI.t('footer.terms', '服務條款'), href: '#/doc/terms', newTab: true })
          : s === '{privacy}' ? UI.link({ label: UI.t('footer.privacy', '隱私權政策'), href: '#/doc/privacy', newTab: true }) : s));
      const note = h('p', { class: 'auth-note' }, ...noteParts);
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
        }
        if (!ok) return;
        // 登入依風險分數,示範中視為低風險不挑戰;註冊先做重複檢查,再輕挑戰,通過後輸入驗證碼
        if (t === 'login') { draft = { user: user.field.value, pass: pass.field.value }; return Features.challenge({ level: 'none', onPass: loginDone }); }
        const dup = Features.isRegistered(parsed);
        if (dup) { user.setError(dup === 'phone' ? UI.t('auth.err.phone.dup', '此電話號碼已被註冊') : UI.t('auth.err.email.dup', '此電子郵箱已被註冊')); return; }
        draft = { user: user.field.value, pass: pass.field.value, pass2: pass2.field.value };
        Features.challenge({ level: 'light', onPass: () => renderCode(parsed) });
      };
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: submit },
        user, pass, t === 'register' ? [pass2, note] : null,
        UI.button({ label: t === 'login' ? UI.t('auth.login', '登入') : UI.t('auth.register', '註冊'), type: 'submit', size: 'lg', full: true }));
      body.replaceChildren(tabs, form);
      if (modal) (form.querySelector('input') || form).focus();
    }

    /* 驗證碼步驟:同一個視窗換內容(標題維持「歡迎」);進入時開始 60 秒重發倒數,離開、完成、關閉視窗時清掉計時器 */
    function renderCode(parsed) {
      stopTimer();
      let left = 0;
      const finish = UI.button({ label: UI.t('auth.finish', '完成註冊'), type: 'submit', size: 'lg', full: true, disabled: true });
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
        if (v !== CODE) { code.setError(UI.t('auth.code.wrong', '驗證碼錯誤')); code.clear(); finish.disabled = true; return; }
        registerDone();
      };
      const back = UI.button({ label: UI.t('auth.back', '返回修改'), variant: 'ghost', size: 'sm', onClick: () => { stopTimer(); render('register'); } });
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: verify },
        h('h3', { class: 'auth-code__title' }, UI.t('auth.code.title', '輸入驗證碼')),
        h('p', { class: 'auth-note' }, UI.t('auth.code.sent', '驗證碼已發送到 {contact}', { contact: Features.maskContact(parsed) })),
        code, finish, h('div', { class: 'auth-code__acts' }, resend, back));
      body.replaceChildren(form);
      count();
      code.focus();
    }
    /* 登入的二次驗證步驟:已開啟二次驗證時,欄位檢查通過後才進來,此時還沒有登入;「返回」回登入表單(內容還在) */
    function renderTwoFactor() {
      const verifyBtn = UI.button({ label: UI.t('auth.verify', '驗證'), type: 'submit', size: 'lg', full: true, disabled: true });
      const code = UI.codeInput({ onInput: (v) => { code.setError(''); verifyBtn.disabled = v.length < 6; } });
      const verify = (e) => {
        e.preventDefault();
        const v = code.getValue();
        if (v.length < 6) return;
        if (v !== CODE) { code.setError(UI.t('auth.code.wrong', '驗證碼錯誤')); code.clear(); verifyBtn.disabled = true; return; }
        enter(() => UI.toast(UI.t('auth.login.ok', '登入成功')));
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
  };
})();
