/* 功能:活動參加記錄(REQ-0068)。Features.promoJoin:joined(id)、joinedAt(id)、join(id, now)。
   參加記錄放 UI.state.promo_joins([{ content_id, joined_at }],只在瀏覽器記憶體,初始空,登出時清空;不進 data/mock.js)。
   已參加 = 已登入,而且(promo_joins 有該活動,或 MOCK.promo_progress 有該活動);訪客一律未參加。
   join 自己判斷,不只靠按鈕不畫:未登入 UNAUTHENTICATED;活動不存在或看不到(UI.promos.visible)PROMO_NOT_FOUND;已參加 PROMO_ALREADY_JOINED;活動階段不是進行中、或限首存而會員已首存 PROMO_NOT_ELIGIBLE;
   失敗都不寫入。成功只寫 promo_joins:不派發、不入帳、不寫 promo_progress、不退出、不審核(68-R-06)。載入順序:features/auth.js 之後。 */
window.Features = window.Features || {};
(function () {
  const joins = () => (UI.state.promo_joins = Array.isArray(UI.state.promo_joins) ? UI.state.promo_joins : []);
  const promoOf = (id) => (MOCK.promos || []).find((p) => p.content_id === id) || null;
  const rowOf = (id) => joins().find((j) => j.content_id === id) || null;
  const joined = (id) => !!UI.state.loggedIn && (!!rowOf(id) || (MOCK.promo_progress || []).some((r) => r.content_id === id));
  const joinedAt = (id) => { const r = UI.state.loggedIn ? rowOf(id) : null; return r ? r.joined_at : null; };
  const eligible = (p, now) => {
    if (UI.promos.phase(p, now) !== 'open') return false;
    return !(p.audience_rule && p.audience_rule.first_deposit_only && MOCK.member.first_deposit_done);
  };
  /* 回傳 { ok: true, joined_at } 或 { ok: false, error_code } */
  const join = (id, now) => {
    if (!UI.state.loggedIn) return { ok: false, error_code: 'UNAUTHENTICATED' };
    const p = promoOf(id);
    if (!p || !UI.promos.visible(p)) return { ok: false, error_code: 'PROMO_NOT_FOUND' };
    if (joined(id)) return { ok: false, error_code: 'PROMO_ALREADY_JOINED' };
    if (!eligible(p, now)) return { ok: false, error_code: 'PROMO_NOT_ELIGIBLE' };
    const at = (now && typeof now.getTime === 'function' ? now : (UI.vip && UI.vip.clock ? UI.vip.clock() : new Date())).toISOString();
    joins().push({ content_id: id, joined_at: at });
    return { ok: true, joined_at: at };
  };
  Features.promoJoin = { joined, joinedAt, join };
  Features.onAuthChange(() => { if (!UI.state.loggedIn) UI.state.promo_joins = []; });
})();
