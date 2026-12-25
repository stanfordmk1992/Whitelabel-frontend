/* 元件:VipLevelCard — 單一 VIP 等級卡。level:等級物件;state:'unlocked' | 'current' | 'locked' | null(訪客沒有狀態)。
   內容:徽章與名稱、升到本級所需經驗、保級線、五項經驗倍率、本級新增權益、與上一級的差異。數值全由 UI.vip 依資料算出 */
(function () {
  UI.vipLevelCard = function ({ level, state = null, loading = 'lazy' } = {}) {
    const { h } = UI, v = UI.vip, no = level.vip_level;
    const pts = v.points(no), line = v.keepLine(no), diff = v.diff(no), fmt = v.formatExp;
    const stateBadge = state === 'current' ? UI.badge({ label: '目前等級', tone: 'brand' })
      : state === 'unlocked' ? UI.badge({ label: '已解鎖', tone: 'new' })
        : state === 'locked' ? h('span', { class: 'ui-badge ui-vipcard__lock' }, UI.icon('lock', 12), '待解鎖') : null;
    const row = (k, val) => h('div', { class: 'ui-vipcard__row' }, h('dt', null, k), h('dd', { class: 'num' }, val));
    const gain = (p) => `每次 +${fmt(p.shown)} 點(${v.formatPct(p.pct)})`;
    return h('article', { class: `ui-vipcard${state ? ` is-${state}` : ''}`, 'data-vip-level': no },
      h('header', { class: 'ui-vipcard__head' }, UI.vipBadge({ level, loading }), h('strong', { class: 'ui-vipcard__name' }, v.name(level)), stateBadge),
      h('dl', { class: 'ui-vipcard__rows' },
        row('升到本級所需經驗', fmt(level.exp_need)),
        row('保級線', line == null ? '不降級' : fmt(line))),
      h('div', { class: 'ui-vipcard__sec' }, h('h3', null, '經驗倍率'),
        h('dl', { class: 'ui-vipcard__rows' },
          row('流水', v.formatRate(level.turnover_rate)),
          row('活動流水', v.formatRate(level.promo_turnover_rate)),
          row('參加活動', gain(pts.join)),
          row('簽到', gain(pts.checkin)),
          ...pts.streak.map((s) => row(`連續簽到 ${s.days} 天`, `另得 +${fmt(s.shown)} 點`)),
          row('邀請好友', `每位 +${fmt(pts.invite.shown)} 點(${v.formatPct(pts.invite.pct)})`))),
      h('div', { class: 'ui-vipcard__sec' }, h('h3', null, '本級新增權益'),
        h('ul', { class: 'ui-vipcard__perks' }, (level.perks || []).map((p) => h('li', null, UI.icon('check', 14), p)))),
      h('div', { class: 'ui-vipcard__sec' }, h('h3', null, '與上一級的差異'),
        diff.start ? h('p', { class: 'ui-vipcard__start' }, '起始等級')
          : h('ul', { class: 'ui-vipcard__diff' }, diff.items.map((d) => h('li', null, `${d.label} `, h('span', { class: 'num' }, `${d.from} → ${d.to}`))))));
  };
})();
