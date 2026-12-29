/* 功能:身分驗證(REQ-0061)— 等級 1 個人資料、等級 2 證件照片的檢查、驗證申請的狀態變化、照片草稿與暫時網址。等級、個人資料、驗證申請的任何改動只在這個檔,頁面只呼叫。
   對外 Features.kyc:
     checkProfile(values, today?) → { ok, errors: { full_name?, birth_date?, country_code?, id_number? }(值是錯誤代碼), values(整理過的值) }(R-03;today 是 'YYYY-MM-DD',預設裝置的本地日期)
     submitProfile(values, today?) → { ok: true } 或 { ok: false, error_code, errors? };檢查通過才寫入會員資料並把等級由 0 變 1(等級不是 0 一律不接受)
     maskId(id)(R-10 只留頭尾各 2 碼)、slotsFor(code)(R-04)、checkFile(file)(R-05,只讀 type、size、name)
     draft()(草稿快照:step、document_type_code、files)、setDocumentType(code)、selectFile(slot, file)、removeFile(slot)、next()、back()、clearDraft()
     submit()(R-06 送出審核;未提交或已退回 → 審核中)、approve()(審核中 → 已通過且等級變 2,同一個動作)、reject(reason_code)(審核中 → 已退回,必須帶原因)、reset()(R-09 示範控制,不是正式的狀態變化)
     isVerified()(目前等級 ≥ 需要等級)
   照片(R-08):不進示範資料、不存、不讀內容;草稿只放在這個檔的變數裡,以瀏覽器的暫時網址預覽,換檔、移除、清空草稿時一定釋放。
   檔案限制(R-05)與年齡下限是常數與市場設定,之後由後台設定。資料只在記憶體 */
window.Features = window.Features || {};
(function () {
  const ERR = { name: 'KYC_FULL_NAME_INVALID', birth: 'KYC_BIRTH_DATE_INVALID', age: 'KYC_AGE_BELOW_MIN', country: 'KYC_COUNTRY_REQUIRED', idno: 'KYC_ID_NUMBER_INVALID',
    docType: 'KYC_DOCUMENT_TYPE_REQUIRED', fileType: 'KYC_FILE_TYPE_INVALID', fileEmpty: 'KYC_FILE_EMPTY', fileBig: 'KYC_FILE_TOO_LARGE', photo: 'KYC_PHOTO_MISSING',
    status: 'KYC_STATUS_INVALID', profile: 'KYC_PROFILE_REQUIRED' };
  /* R-05 檔案限制:前台常數(之後改成後台設定,配置項 kyc.upload_limits) */
  const LIMITS = { types: ['image/jpeg', 'image/png'], max_bytes: 10 * 1024 * 1024 };
  /* R-11 退回原因代碼;示範控制固定用第一種 */
  const REASONS = ['photo_unclear', 'document_expired', 'data_mismatch'];
  const DEMO_REASON = REASONS[0];
  const VERIFIED_LEVEL = 2;
  const SLOTS_ALL = ['front', 'back', 'selfie'];
  const pad = (n) => String(n).padStart(2, '0');
  const app = () => MOCK.member.kyc_application;
  const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

  /* 市場設定的年齡下限;缺值或不是有限的非負數當 0(不擋) */
  function minAge() {
    let v;
    try { v = MOCK.tenant.market_profile.min_age; } catch (e) { v = 0; }
    return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;
  }
  const typeOk = (code) => typeof code === 'string' && (MOCK.kyc_document_types || []).some((t) => t.document_type_code === code);
  const countryOk = (code) => typeof code === 'string' && code !== '' && (MOCK.kyc_countries || []).some((c) => c.country_code === code);

  /* 「YYYY-MM-DD」且是真實存在的日期(把年月日組回去要和輸入相同,所以 2026-02-30 不算);回傳 { y, m, d } 或 null */
  function parseDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === 'string' ? s : '');
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3], t = new Date(0);
    t.setUTCFullYear(y, mo - 1, d);
    return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? { y, m: mo, d } : null;
  }

  const MAX_AGE = 120;
  /* R-03 個人資料檢查:姓名 2~50 碼點、出生日期(真實日期、不在未來、年滿下限)、國家或地區必選且在選項內、證件號碼 5~20 個英數字或 - */
  function checkProfile(values, today) {
    const v = values || {};
    const errors = {};
    const full_name = typeof v.full_name === 'string' ? v.full_name.trim() : '';
    const nameLen = [...full_name].length;
    if (nameLen < 2 || nameLen > 50) errors.full_name = ERR.name;
    const birth_date = typeof v.birth_date === 'string' ? v.birth_date.trim() : '';
    const b = parseDate(birth_date), t = parseDate(today || localToday());
    if (!b) errors.birth_date = ERR.birth;
    else if (t) {
      if (birth_date > (today || localToday())) errors.birth_date = ERR.birth;
      else {
        const age = t.y - b.y - ((t.m < b.m || (t.m === b.m && t.d < b.d)) ? 1 : 0); /* 今天的月日已到或已過出生的月日才算滿(2/29 出生的人平年要到 3/1) */
        if (age < minAge()) errors.birth_date = ERR.age;
        else if (age > MAX_AGE) errors.birth_date = ERR.birth; /* REQ-0079 80-R-04:年齡上限 120 歲(固定值,算法同上;120 歲整可過、121 歲不可過) */
      }
    }
    const country_code = typeof v.country_code === 'string' ? v.country_code : '';
    if (!countryOk(country_code)) errors.country_code = ERR.country;
    const id_number = typeof v.id_number === 'string' ? v.id_number.replace(/\s+/g, '') : '';
    if (!/^[A-Za-z0-9-]{5,20}$/.test(id_number)) errors.id_number = ERR.idno;
    return { ok: Object.keys(errors).length === 0, errors, values: { full_name, birth_date, country_code, id_number } };
  }

  /* 送出個人資料:等級必須是 0;通過才寫入,等級 0 → 1(不需審核) */
  function submitProfile(values, today) {
    const m = MOCK.member;
    if (m.kyc_level !== 0) return { ok: false, error_code: ERR.status };
    const res = checkProfile(values, today);
    if (!res.ok) return { ok: false, error_code: Object.values(res.errors)[0], errors: res.errors };
    Object.assign(m, res.values);
    m.kyc_level = 1;
    if (UI.track) UI.track('kyc_basic_submit', { kyc_level: m.kyc_level });
    return { ok: true };
  }

  /* R-10 證件號碼只留頭 2 碼與尾 2 碼,中間以 * 取代(只在顯示時套用;資料裡存原值) */
  function maskId(id) {
    const a = [...String(id == null ? '' : id)];
    return a.length <= 4 ? '*'.repeat(a.length) : a.slice(0, 2).join('') + '*'.repeat(a.length - 4) + a.slice(-2).join('');
  }

  /* R-04 各證件類型要上傳的項目;護照沒有反面(資料頁用 front);沒選或不認得的類型沒有項目 */
  function slotsFor(code) {
    if (!typeOk(code)) return [];
    return code === 'passport' ? ['front', 'selfie'] : SLOTS_ALL.slice();
  }

  /* R-05 檔案檢查:只讀 type、size 兩個屬性(檔名由呼叫端另取),不判斷物件型別。類型只收 JPG、PNG;大小 > 0 且 ≤ 10 MB(剛好等於算通過) */
  function checkFile(file) {
    const f = file && typeof file === 'object' ? file : {};
    if (!LIMITS.types.includes(f.type)) return { ok: false, error_code: ERR.fileType };
    if (!(typeof f.size === 'number' && f.size > 0)) return { ok: false, error_code: ERR.fileEmpty };
    if (f.size > LIMITS.max_bytes) return { ok: false, error_code: ERR.fileBig };
    return { ok: true };
  }

  /* ---- 草稿(R-08、FP-10):步驟、證件類型、已選的照片(檔名與暫時網址);只在這裡,頁面重畫(切換語言)不會丟 ---- */
  let dr = { step: 1, document_type_code: '', files: {} };
  const makeUrl = (file) => (typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : '');
  const freeUrl = (url) => { if (url && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(url); };
  function releaseSlot(slot) { const f = dr.files[slot]; if (f) { freeUrl(f.url); delete dr.files[slot]; } }
  function clearDraft() { Object.keys(dr.files).forEach(releaseSlot); dr = { step: 1, document_type_code: '', files: {} }; }
  const draft = () => ({ step: dr.step, document_type_code: dr.document_type_code, files: Object.fromEntries(Object.entries(dr.files).map(([k, f]) => [k, { name: f.name, url: f.url }])) });
  const missing = () => slotsFor(dr.document_type_code).filter((s) => !dr.files[s]);

  /* 選證件類型:換類型時,新類型用不到的格(護照沒有反面)的照片一併釋放 */
  function setDocumentType(code) {
    dr.document_type_code = typeOk(code) ? code : '';
    const keep = slotsFor(dr.document_type_code);
    Object.keys(dr.files).forEach((s) => { if (!keep.includes(s)) releaseSlot(s); });
    return { ok: dr.document_type_code !== '' };
  }

  /* 某一格選檔:通過檢查才採用(釋放舊的暫時網址);不合格保留原本已選的檔;取消(沒有檔案)不改變狀態 */
  function selectFile(slot, file) {
    if (!file) return { ok: false, cancelled: true };
    if (!slotsFor(dr.document_type_code).includes(slot)) return { ok: false, error_code: ERR.docType };
    const res = checkFile(file);
    if (!res.ok) { if (UI.track) UI.track('kyc_file_rejected', { error_code: res.error_code, file_slot: slot }); return res; }
    const url = makeUrl(file);
    releaseSlot(slot);
    dr.files[slot] = { name: typeof file.name === 'string' ? file.name : '', url };
    if (UI.track) UI.track('kyc_file_select', { document_type_code: dr.document_type_code, file_slot: slot });
    return { ok: true };
  }
  function removeFile(slot) { releaseSlot(slot); return { ok: true }; }

  /* 步驟(同一頁內切換):第 1 步要選了類型才能下一步,第 2 步要必要項目都有才能下一步 */
  function next() {
    if (dr.step === 1) { if (!dr.document_type_code) return { ok: false, error_code: ERR.docType }; dr.step = 2; }
    else if (dr.step === 2) { if (missing().length) return { ok: false, error_code: ERR.photo }; dr.step = 3; }
    return { ok: true, step: dr.step };
  }
  function back() { if (dr.step > 1) dr.step -= 1; return { ok: true, step: dr.step }; }

  /* R-06 送出審核:等級是 1;申請是未提交或已退回;證件類型已選;必要項目都有。不符一律不建立申請 */
  function submit() {
    const m = MOCK.member, a = app();
    if (m.kyc_level === 0) return { ok: false, error_code: ERR.profile };
    if (m.kyc_level !== 1 || !(a.kyc_status === 'none' || a.kyc_status === 'rejected')) return { ok: false, error_code: ERR.status };
    if (!dr.document_type_code) return { ok: false, error_code: ERR.docType };
    if (missing().length) return { ok: false, error_code: ERR.photo };
    const code = dr.document_type_code;
    Object.assign(a, { kyc_status: 'pending', document_type_code: code, submitted_at: new Date().toISOString(), reject_reason_code: null }); /* 重新提交時舊的退回原因一併清掉(R-07) */
    clearDraft(); /* 送出後釋放記憶體裡的照片 */
    if (UI.track) UI.track('kyc_identity_submit', { document_type_code: code });
    return { ok: true, application: a };
  }

  /* R-07 審核中 → 已通過;「已通過」和「等級變 2」在同一個動作內一起完成(示範控制代替後台人員) */
  function approve() {
    const a = app();
    if (a.kyc_status !== 'pending') return { ok: false, error_code: ERR.status };
    a.kyc_status = 'approved'; MOCK.member.kyc_level = VERIFIED_LEVEL;
    if (UI.track) UI.track('kyc_approved', { document_type_code: a.document_type_code });
    return { ok: true, application: a };
  }
  /* R-07 審核中 → 已退回,必須帶退回原因(R-11 的代碼之一) */
  function reject(reason_code) {
    const a = app();
    if (a.kyc_status !== 'pending' || !REASONS.includes(reason_code)) return { ok: false, error_code: ERR.status };
    a.kyc_status = 'rejected'; a.reject_reason_code = reason_code;
    if (UI.track) UI.track('kyc_rejected', { document_type_code: a.document_type_code, reject_reason_code: reason_code });
    return { ok: true, application: a };
  }

  /* R-09 重設為未驗證(只有示範控制,不是正式的狀態變化):等級 0、個人資料四欄清空、申請回未提交並清掉內容、草稿清空;電子信箱、手機號碼與其他會員資料不動 */
  function reset() {
    const m = MOCK.member;
    m.kyc_level = 0;
    Object.assign(m, { full_name: '', birth_date: '', country_code: '', id_number: '' });
    Object.assign(app(), { kyc_status: 'none', document_type_code: null, submitted_at: null, reject_reason_code: null });
    clearDraft();
    return { ok: true };
  }

  const isVerified = () => MOCK.member.kyc_level >= MOCK.member.kyc_required;

  Features.kyc = { LIMITS, REASONS, DEMO_REASON, checkProfile, submitProfile, maskId, slotsFor, checkFile, draft, setDocumentType, selectFile, removeFile, next, back, clearDraft, submit, approve, reject, reset, isVerified };
})();
