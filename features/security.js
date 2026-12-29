/* 功能:設定頁的帳號安全與責任博彩(REQ-0062)— 登入密碼、存款限額與投注限額、冷靜期與自我排除。
   資料與檢查(Features.security,不碰畫面):
     changePassword({ current, next, confirm, code }) → { ok: true } 或 { ok: false, error_code } 或 { ok: false, errors: { current?, next?, confirm?, code? } }(欄位 → 錯誤代碼)
       R-02 逐欄檢查:目前密碼空白 PASSWORD_REQUIRED(不比對目前密碼,站台不存密碼);新密碼不足 8 碼 PASSWORD_TOO_SHORT;新密碼與目前密碼相同 PASSWORD_SAME_AS_CURRENT;確認不一致 PASSWORD_MISMATCH;
       安全驗證碼不過 VERIFY_CODE_INVALID。不儲存任何密碼,也不把密碼放進埋點。未登入回 UNAUTHENTICATED
     limits(type)、limitCount(type)、limitCurrencies(type, keepCode?)、saveLimit({ limit_type, currency_code, limit_period, amount, limit_id? })(沒有 limit_id 是新增、有是編輯,編輯不能改幣種)、removeLimit(id)
       R-04~R-06:每個幣種每類型最多一組(LIMIT_DUPLICATE);金額用 UI.money.parse,不通過或不大於 0 → LIMIT_AMOUNT_INVALID;一律即時生效並更新 updated_at;資料寫在 MOCK.responsible_limits
     restriction(now?)、setRestriction(code, now?)、clearRestriction():冷靜期與自我排除(R-15~R-17)。狀態只在記憶體(UI.state.restriction),只顯示、不鎖任何流程;已有狀態不能再設定(RESTRICTION_ACTIVE);結束時間已到或已過,讀取時視為沒有並清除
   畫面(Features.openPasswordChange、openLimits(type, { onChange })、openRestriction({ onChange })):各開一個 Modal,onChange 在資料變動後由設定頁重畫列尾標籤 */
window.Features = window.Features || {};
(function () {
  const { h } = UI;
  const PASSWORD_MIN = 8; /* 密碼最短長度(配置項 auth.password_min_length,示範值 8;和 features/auth.js 註冊視窗同值) */
  const TYPES = ['deposit', 'bet'], PERIODS = ['daily', 'weekly', 'monthly'];
  /* 冷靜期與自我排除的時長(配置項 rg.restriction_durations,示範值寫死在這裡):代碼 → 類型與時長 */
  const DURATIONS = {
    cool_off_1d: { type: 'cool_off', days: 1 }, cool_off_7d: { type: 'cool_off', days: 7 }, cool_off_30d: { type: 'cool_off', days: 30 },
    exclude_6m: { type: 'self_exclusion', months: 6 }, exclude_1y: { type: 'self_exclusion', months: 12 }, exclude_perm: { type: 'self_exclusion', perm: true },
  };
  const guard = () => (UI.state.loggedIn ? null : { ok: false, error_code: 'UNAUTHENTICATED' });
  const clock = () => (UI.vip && typeof UI.vip.clock === 'function' ? UI.vip.clock() : new Date());

  /* ---------- 改密碼 ---------- */
  function changePassword({ current, next, confirm, code } = {}) {
    const g = guard(); if (g) return g;
    if (UI.track) UI.track('password_change_submit');
    const cur = typeof current === 'string' ? current : '', nw = typeof next === 'string' ? next : '', cf = typeof confirm === 'string' ? confirm : '';
    const errors = {};
    if (!cur.trim()) errors.current = 'PASSWORD_REQUIRED';
    if (nw.length < PASSWORD_MIN) errors.next = 'PASSWORD_TOO_SHORT';
    else if (cur.trim() && nw === cur) errors.next = 'PASSWORD_SAME_AS_CURRENT';
    if (cf !== nw) errors.confirm = 'PASSWORD_MISMATCH';
    if (!Features.checkSecurityCode(code)) errors.code = 'VERIFY_CODE_INVALID';
    if (Object.keys(errors).length) return { ok: false, errors };
    if (UI.track) UI.track('password_change_success');
    return { ok: true };
  }

  /* ---------- 限額 ---------- */
  const rows = () => { if (!Array.isArray(MOCK.responsible_limits)) MOCK.responsible_limits = []; return MOCK.responsible_limits; };
  const limits = (type) => rows().filter((r) => r.limit_type === type);
  const depositable = (c) => (c.currency_type === 'crypto' ? (MOCK.deposit_networks || []).some((n) => n.currency_code === c.currency_code) : (MOCK.payment_methods || []).length > 0);
  /* 可新增限額的幣種:可存款而且該類型還沒設定;編輯時 keepCode 是那一組自己的幣種(固定列出) */
  const limitCurrencies = (type, keepCode) => {
    const used = new Set(limits(type).map((r) => r.currency_code));
    return MOCK.currencies.filter((c) => depositable(c) && (!used.has(c.currency_code) || c.currency_code === keepCode)).map((c) => c.currency_code);
  };
  const nextLimitId = () => `RL-${String(rows().reduce((m, r) => Math.max(m, Number(String(r.limit_id).replace(/\D/g, '')) || 0), 0) + 1).padStart(4, '0')}`;
  function saveLimit({ limit_type, currency_code, limit_period, amount, limit_id } = {}) {
    const g = guard(); if (g) return g;
    const editing = limit_id != null && limit_id !== '';
    const row = editing ? rows().find((r) => r.limit_id === limit_id) : null;
    if (editing && !row) return { ok: false, error_code: 'LIMIT_NOT_FOUND' };
    const type = editing ? row.limit_type : limit_type, code = editing ? row.currency_code : currency_code;
    if (!TYPES.includes(type) || !PERIODS.includes(limit_period) || !limitCurrencies(type, code).includes(code)) return { ok: false, error_code: 'LIMIT_PARAM_INVALID' };
    if (!editing && limits(type).some((r) => r.currency_code === code)) return { ok: false, error_code: 'LIMIT_DUPLICATE' };
    const p = UI.money.parse(amount, code);
    if (!(p.ok && p.n > 0)) return { ok: false, error_code: 'LIMIT_AMOUNT_INVALID' };
    const at = clock().toISOString();
    let out = row;
    if (editing) { row.limit_period = limit_period; row.limit_amount = p.n; row.updated_at = at; }
    else { out = { limit_id: nextLimitId(), limit_type: type, currency_code: code, limit_period, limit_amount: p.n, created_at: at, updated_at: at }; rows().push(out); }
    if (UI.track) UI.track('limit_save', { limit_type: type, currency_code: code, limit_period });
    return { ok: true, limit: out };
  }
  function removeLimit(limit_id) {
    const g = guard(); if (g) return g;
    const i = rows().findIndex((r) => r.limit_id === limit_id);
    if (i < 0) return { ok: false, error_code: 'LIMIT_NOT_FOUND' };
    const [gone] = rows().splice(i, 1);
    if (UI.track) UI.track('limit_remove', { limit_type: gone.limit_type, currency_code: gone.currency_code });
    return { ok: true, limit: gone };
  }

  /* ---------- 冷靜期與自我排除 ---------- */
  const nowOf = (now) => (now && typeof now.getTime === 'function' && !Number.isNaN(now.getTime()) ? now : clock());
  /* 加月份:日數超過目標月份的天數時取該月最後一天(8/31 + 6 個月 = 2/28),用當地時間 */
  function addMonths(d, n) {
    const r = new Date(d.getTime()), day = r.getDate();
    r.setDate(1); r.setMonth(r.getMonth() + n);
    r.setDate(Math.min(day, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate()));
    return r;
  }
  function restriction(now) {
    const r = UI.state.restriction;
    if (!r || !r.restriction_type) return null;
    if (r.restriction_ends_at && Date.parse(r.restriction_ends_at) <= nowOf(now).getTime()) { clearRestriction(); return null; }
    return r;
  }
  function clearRestriction() {
    UI.state.restriction = { restriction_type: null, restriction_started_at: null, restriction_ends_at: null };
    return { ok: true };
  }
  function setRestriction(duration_code, now) {
    const g = guard(); if (g) return g;
    const d = Object.prototype.hasOwnProperty.call(DURATIONS, duration_code) ? DURATIONS[duration_code] : null;
    if (!d) return { ok: false, error_code: 'RESTRICTION_DURATION_INVALID' };
    if (restriction(now)) return { ok: false, error_code: 'RESTRICTION_ACTIVE' };
    const start = nowOf(now); let end = null;
    if (d.days) { end = new Date(start.getTime()); end.setDate(end.getDate() + d.days); } else if (d.months) end = addMonths(start, d.months);
    UI.state.restriction = { restriction_type: d.type, restriction_started_at: start.toISOString(), restriction_ends_at: end ? end.toISOString() : null };
    if (UI.track) UI.track('restriction_set', { restriction_type: d.type, restriction_duration_code: duration_code });
    return { ok: true, restriction: UI.state.restriction };
  }
  const pad2 = (n) => String(n).padStart(2, '0');
  const localDate = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  /* 狀態文字:冷靜期至 YYYY-MM-DD、自我排除至 YYYY-MM-DD、永久自我排除(當地日期) */
  const restrictionText = (r) => (!r.restriction_ends_at ? UI.t('rs.perm', '永久自我排除')
    : r.restriction_type === 'cool_off' ? UI.t('rs.until.cool_off', '冷靜期至 {date}', { date: localDate(r.restriction_ends_at) }) : UI.t('rs.until.self_exclusion', '自我排除至 {date}', { date: localDate(r.restriction_ends_at) }));

  Features.security = { changePassword, limits, limitCount: (type) => limits(type).length, limitCurrencies, saveLimit, removeLimit, restriction, setRestriction, clearRestriction, restrictionText, durations: () => Object.keys(DURATIONS), DURATIONS };

  /* ---------- 畫面 ---------- */
  const PERIOD_LABEL = { daily: () => UI.t('limit.period.daily', '每日'), weekly: () => UI.t('promos.period.weekly', '每週'), monthly: () => UI.t('promos.period.monthly', '每月') };
  const DURATION_LABEL = { cool_off_1d: () => UI.t('rs.dur.cool_off_1d', '1 天'), cool_off_7d: () => UI.t('rs.dur.cool_off_7d', '7 天'), cool_off_30d: () => UI.t('rs.dur.cool_off_30d', '30 天'),
    exclude_6m: () => UI.t('rs.dur.exclude_6m', '6 個月'), exclude_1y: () => UI.t('rs.dur.exclude_1y', '1 年'), exclude_perm: () => UI.t('rs.dur.exclude_perm', '永久') };
  const typeTitle = (type) => (type === 'deposit' ? UI.t('settings.depositlimit', '存款限額') : UI.t('settings.betlimit', '投注限額'));
  const codeNote = () => h('p', { class: 'auth-note' }, UI.state.two_factor_enabled ? UI.t('wd.code.note.2fa', '請輸入驗證器的 6 位驗證碼') : UI.t('wd.code.note', '請輸入簡訊或電子信箱收到的 6 位驗證碼'));

  /* 改密碼視窗 */
  Features.openPasswordChange = function () {
    Features.requireLogin(() => {
      let m;
      const cur = UI.input({ label: UI.t('pw.current', '目前密碼'), name: 'current_password', type: 'password', autocomplete: 'current-password' });
      const nw = UI.input({ label: UI.t('pw.new', '新密碼'), name: 'new_password', type: 'password', placeholder: UI.t('auth.field.password.ph', '至少 8 碼'), autocomplete: 'new-password' });
      const cf = UI.input({ label: UI.t('pw.confirm', '確認新密碼'), name: 'new_password_confirm', type: 'password', placeholder: UI.t('auth.field.confirm.ph', '再輸入一次'), autocomplete: 'new-password' });
      const code = UI.codeInput({ label: UI.t('sec.code.label', '安全驗證碼'), onInput: () => code.setError('') });
      const MSG = { PASSWORD_REQUIRED: () => UI.t('auth.err.pass.empty', '請輸入密碼'), PASSWORD_TOO_SHORT: () => UI.t('auth.err.pass.short', '密碼至少 8 碼'),
        PASSWORD_SAME_AS_CURRENT: () => UI.t('pw.err.same', '新密碼不可與目前密碼相同'), PASSWORD_MISMATCH: () => UI.t('auth.err.pass.mismatch', '兩次密碼不一致'), VERIFY_CODE_INVALID: () => UI.t('auth.code.wrong', '驗證碼錯誤') };
      const submit = (e) => {
        e.preventDefault();
        const res = changePassword({ current: cur.field.value, next: nw.field.value, confirm: cf.field.value, code: code.getValue() });
        if (res.ok) { m.close(); UI.toast(UI.t('pw.ok', '登入密碼已修改')); return; }
        if (res.error_code === 'UNAUTHENTICATED') { m.close(); UI.toast(UI.t('settings.login.title', '登入以使用設定')); return; }
        const er = res.errors || {};
        cur.setError(er.current ? MSG[er.current]() : ''); nw.setError(er.next ? MSG[er.next]() : ''); cf.setError(er.confirm ? MSG[er.confirm]() : ''); code.setError(er.code ? MSG[er.code]() : '');
        if (er.code) code.clear();
      };
      const form = h('form', { class: 'auth-form', novalidate: true, onSubmit: submit }, cur, nw, cf, codeNote(), code, UI.button({ label: UI.t('pw.submit', '確認修改'), type: 'submit', size: 'lg', full: true }));
      m = UI.modal({ title: UI.t('settings.password', '登入密碼'), body: form });
    });
  };

  /* 限額視窗:同一個視窗裡清單與表單換內容 */
  Features.openLimits = function (type, { onChange } = {}) {
    Features.requireLogin(() => {
      const body = h('div', { class: 'auth-form' });
      const changed = () => { if (onChange) onChange(); };
      let m;
      function confirmDelete(row) {
        const cm = UI.modal({ title: UI.t('limit.delete.title', '刪除限額'), body: h('p', null, UI.t('limit.delete.body', '確定刪除這組限額嗎?刪除後立即生效。')),
          actions: [UI.button({ label: UI.t('back.label', '返回'), variant: 'secondary', onClick: () => cm.close() }),
            UI.button({ label: UI.t('wd.addr.delete.ok', '確認刪除'), onClick: () => { const res = removeLimit(row.limit_id); cm.close(); UI.toast(res.ok ? UI.t('limit.deleted', '已刪除') : UI.t('kyc.err.status', '目前的狀態不能這樣操作')); paintList(); changed(); } })] });
      }
      function paintList() {
        const list = limits(type);
        const add = UI.button({ label: UI.t('limit.add', '新增限額'), size: 'lg', full: true, disabled: !limitCurrencies(type).length, onClick: () => paintForm(null) });
        const note = type === 'bet' ? h('p', { class: 'auth-note' }, UI.t('limit.bet.note', '目前僅記錄,尚未套用')) : h('p', { class: 'auth-note' }, UI.t('limit.deposit.note', '超過限額的存款會被擋下,並提示還可存多少'));
        const items = list.length ? h('div', { class: 'li-group' }, list.map((r) => UI.listItem({ title: UI.money.format(r.limit_amount, r.currency_code), desc: `${PERIOD_LABEL[r.limit_period]()}`,
          trailing: [UI.button({ label: UI.t('limit.edit', '編輯'), variant: 'secondary', size: 'sm', onClick: () => paintForm(r) }),
            UI.button({ label: UI.t('wd.addr.delete', '刪除'), variant: 'secondary', size: 'sm', onClick: () => confirmDelete(r) })] })))
          : UI.emptyState({ icon: 'shield', title: UI.t('limit.empty', '尚未設定') });
        body.replaceChildren(items, note, add);
      }
      function paintForm(row) {
        const codes = row ? [row.currency_code] : limitCurrencies(type);
        const cur = UI.select({ label: UI.t('rec.filter.currency', '幣種'), name: 'currency_code', value: row ? row.currency_code : codes[0], options: codes.map((c) => ({ value: c, label: c })), onChange: (v) => amt.setScale(UI.money.scale(v)) });
        if (row) cur.field.disabled = true;
        const per = UI.select({ label: UI.t('limit.f.period', '週期'), name: 'limit_period', value: row ? row.limit_period : 'daily', options: PERIODS.map((p) => ({ value: p, label: PERIOD_LABEL[p]() })) });
        const amt = UI.input({ label: UI.t('rec.d.amount', '金額'), name: 'limit_amount', autocomplete: 'off', amount: true, scale: UI.money.scale(cur.field.value || codes[0]), value: row ? String(row.limit_amount) : '' });
        const onSubmit = (e) => {
          e.preventDefault();
          cur.setError(''); amt.setError('');
          const res = saveLimit({ limit_type: type, currency_code: cur.field.value, limit_period: per.field.value, amount: amt.field.value, limit_id: row ? row.limit_id : undefined });
          if (res.ok) { UI.toast(UI.t('limit.saved', '已儲存')); paintList(); changed(); return; }
          if (res.error_code === 'LIMIT_AMOUNT_INVALID') amt.setError(UI.t('wallet.page.err.min', '請輸入大於 0 的金額'));
          else if (res.error_code === 'LIMIT_DUPLICATE') cur.setError(UI.t('limit.err.dup', '這個幣種已經設定過了'));
          else if (res.error_code === 'UNAUTHENTICATED') { m.close(); UI.toast(UI.t('settings.login.title', '登入以使用設定')); } else { UI.toast(UI.t('kyc.err.status', '目前的狀態不能這樣操作')); paintList(); }
        };
        body.replaceChildren(h('form', { class: 'auth-form', novalidate: true, onSubmit }, cur, per, amt,
          UI.button({ label: UI.t('common.save', '儲存'), type: 'submit', size: 'lg', full: true }),
          h('div', { class: 'auth-code__acts' }, UI.button({ label: UI.t('back.label', '返回'), variant: 'ghost', size: 'sm', onClick: paintList }))));
      }
      m = UI.modal({ title: typeTitle(type), body });
      paintList();
    });
  };

  /* 冷靜期與自我排除視窗:無狀態 → 選類型與時長、看警示、確認;有狀態 → 顯示狀態(選項停用)與示範的「模擬到期」 */
  Features.openRestriction = function ({ onChange } = {}) {
    Features.requireLogin(() => {
      const body = h('div', { class: 'auth-form' });
      const changed = () => { if (onChange) onChange(); };
      let m;
      const line = (label, value) => UI.listItem({ detail: true, title: label, meta: value });
      const TYPE_LABEL = { cool_off: () => UI.t('rs.type.cool_off', '冷靜期'), self_exclusion: () => UI.t('rs.type.self_exclusion', '自我排除') };
      const typeOptions = () => [{ value: '', label: UI.t('kyc.select.placeholder', '請選擇') }, { value: 'cool_off', label: TYPE_LABEL.cool_off() }, { value: 'self_exclusion', label: TYPE_LABEL.self_exclusion() }];
      function paint() {
        const r = restriction();
        if (r) {
          const type = UI.select({ label: UI.t('rec.d.type', '類型'), name: 'restriction_type', value: r.restriction_type, options: typeOptions() });
          type.field.disabled = true;
          const expire = UI.button({ label: UI.t('rs.demo.expire', '模擬到期'), variant: 'secondary', size: 'sm', onClick: () => { clearRestriction(); UI.toast(UI.t('rs.released', '已解除')); paint(); changed(); } });
          body.replaceChildren(
            h('div', { class: 'li-group' }, line(UI.t('rs.f.status', '目前狀態'), restrictionText(r))),
            type, h('p', { class: 'auth-note' }, UI.t('rs.active', '目前狀態期間無法更改')),
            h('section', { class: 'wallet-card deposit-demo' }, h('p', { class: 'deposit-demo__title' }, UI.t('dep.demo.title', '示範控制(正式環境沒有這一塊)')), h('div', { class: 'deposit-acts' }, expire)));
          return;
        }
        const dur = UI.select({ label: UI.t('rs.f.duration', '時長'), name: 'restriction_duration_code', options: [{ value: '', label: UI.t('kyc.select.placeholder', '請選擇') }], onChange: () => paintWarn() });
        const warn = h('div', null);
        const confirm = UI.button({ label: UI.t('rs.confirm', '確認設定'), size: 'lg', full: true, disabled: true, onClick: () => {
          const res = setRestriction(dur.field.value);
          if (res.ok) { UI.toast(UI.t('rs.set.ok', '已設定')); paint(); changed(); return; }
          if (res.error_code === 'RESTRICTION_ACTIVE') { UI.toast(UI.t('rs.active', '目前狀態期間無法更改')); paint(); }
          else if (res.error_code === 'UNAUTHENTICATED') { m.close(); UI.toast(UI.t('settings.login.title', '登入以使用設定')); }
          else { UI.toast(UI.t('kyc.err.status', '目前的狀態不能這樣操作')); paint(); }
        } });
        const paintDur = (type) => {
          dur.field.replaceChildren(...[{ value: '', label: UI.t('kyc.select.placeholder', '請選擇') }].concat(Object.keys(DURATIONS).filter((c) => DURATIONS[c].type === type).map((c) => ({ value: c, label: DURATION_LABEL[c]() })))
            .map((o) => h('option', { value: o.value }, o.label)));
          dur.field.value = ''; paintWarn();
        };
        const paintWarn = () => {
          const picked = dur.field.value, d = picked ? DURATIONS[picked] : null;
          confirm.disabled = !d;
          warn.replaceChildren(...(d ? [UI.callout({ icon: 'clock', title: UI.t('rs.warn.title', '設定後無法提前解除'), desc: d.type === 'cool_off' ? UI.t('rs.warn.cool_off', '冷靜期期間無法更改或縮短,到期後自動解除。') : UI.t('rs.warn.self_exclusion', '自我排除期間無法更改或縮短;期間只顯示狀態,不影響其他功能。') })] : []));
        };
        const type = UI.select({ label: UI.t('rec.d.type', '類型'), name: 'restriction_type', options: typeOptions(), onChange: (v) => paintDur(v) });
        body.replaceChildren(type, dur, warn, confirm);
      }
      m = UI.modal({ title: UI.t('settings.cooloff', '冷靜期與自我排除'), body });
      paint();
    });
  };
})();
