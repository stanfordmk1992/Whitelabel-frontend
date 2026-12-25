/* 頁面:Token 與元件盤點 — 驗收「元件唯一性」與視覺一致性用。色票從 CSS 變數即時讀取,不另存一份 */
Pages.tokens = function () {
  const { h } = UI;
  const css = getComputedStyle(document.documentElement);
  const scale = (name, keys) => h('div', { class: 'swatches' }, keys.map((k) => {
    const v = css.getPropertyValue(`--${name}-${k}`).trim();
    return h('div', { class: 'swatch' }, h('div', { class: 'swatch__chip', style: `background:var(--${name}-${k})` }),
      h('div', { class: 'swatch__info' }, h('strong', null, `${name}-${k}`), h('code', { class: 'num' }, v)));
  }));
  const rows = [
    ['Button', 'primary / secondary / ghost;sm / md / lg;可純圖示', '全站'],
    ['Input', '文字輸入,可帶圖示、提示、錯誤', '搜尋、登入、註冊'],
    ['Select', '下拉選單', '遊戲商篩選'],
    ['Checkbox', '勾選框', '註冊年齡確認'],
    ['Modal', '唯一形式:抽屜(手機自底部、桌面自右側)', '登入註冊、登出確認、通知中心、選單'],
    ['BackBar', '二級頁返回前一頁;無上一頁時用 fallback', '遊戲二級頁、活動詳情、Token 頁'],
    ['Toast', '輕提示', '操作回饋'],
    ['Tabs', '頁籤/篩選', '遊戲分類、活動分類、登入註冊切換'],
    ['NavItem', 'row / stack 兩種變體', '側欄、手機底部導覽'],
    ['ListItem', '列表列(可帶圖示、紅點、右側標籤)', '通知、個人中心、選單、任務'],
    ['Progress', '進度條;可選標記線(例如保級線),不傳標記時外觀不變', 'VIP 頁摘要、個人中心資訊卡'],
    ['VipBadge', 'VIP 等級徽章,固定 36×36,圖檔失敗時改顯示等級數字', '等級卡、VIP 頁摘要'],
    ['VipLevelCard', 'VIP 等級卡(已解鎖 / 目前等級 / 待解鎖 / 無狀態)', 'VIP 俱樂部頁'],
    ['MemberCard', '個人中心資訊卡(沒有變體):姓名、VIP 等級與進度、下一級權益、驗證狀態、錢包合併估值', '個人中心'],
    ['Steps', 'list / row(僅有順序的內容)', '活動步驟、三步上手'],
    ['Callout', '提示橫幅', '邀請好友、完成驗證'],
    ['InfoTile', '資訊小塊', '安心保障'],
    ['TaskRow', '任務列(固定高度;可帶金額與按鈕、或進度條;有連結時整列可點)', '獎勵抽屜'],
    ['WalletChip', '錢包餘額標籤', '頂部列'],
    ['Logo', 'top 變體,點擊回首頁', '頂部列'],
    ['Badge', 'neutral / brand / hot / new', '遊戲圖塊、活動卡、彈窗'],
    ['GameTile', '單一遊戲入口(名稱與遊戲商在圖內),進遊戲二級頁', '首頁、遊戲大廳、二級頁同類遊戲'],
    ['StatTile', '數值小塊', '遊戲二級頁(RTP、遊戲商)'],
    ['EntryCard', '分類入口(進分類,與 GameTile 功能不同)', '首頁'],
    ['PromoCard', '活動卡', '首頁、活動中心'],
    ['BannerCarousel', '主視覺輪播', '首頁'],
    ['SectionHeader', '區塊標題', '首頁'],
  ];
  return h('div', { class: 'page' }, UI.backBar({ fallback: '#/me' }),
    h('header', null, h('h1', { class: 'page-title' }, 'Token 與元件盤點'), h('p', { class: 'page-lead' }, '色票由 CSS 變數即時讀取。切換深淺色可確認兩套語意對映。')),
    h('section', null, UI.sectionHeader({ title: '品牌色階 brand' }), scale('brand', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900])),
    h('section', null, UI.sectionHeader({ title: '灰階 gray' }), scale('gray', [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950])),
    h('section', null, UI.sectionHeader({ title: '元件實例' }),
      h('div', { class: 'inv-demo' },
        UI.button({ label: '主要按鈕' }), UI.button({ label: '次要按鈕', variant: 'secondary' }), UI.button({ label: '幽靈按鈕', variant: 'ghost' }),
        UI.button({ label: '停用', disabled: true }), UI.badge({ label: '標籤' }), UI.badge({ label: '品牌', tone: 'brand' }), UI.badge({ label: '熱門', tone: 'hot' }), UI.badge({ label: '新遊戲', tone: 'new' }),
        UI.input({ label: '輸入框', placeholder: '範例文字' }), UI.checkbox({ label: '勾選框' }))),
    h('section', null, UI.sectionHeader({ title: '元件清單(每個功能只有一份定義)' }),
      h('table', { class: 'inv' }, h('thead', null, h('tr', null, ['元件', '說明', '使用位置'].map((t) => h('th', null, t)))),
        h('tbody', null, rows.map((r) => h('tr', null, r.map((c) => h('td', null, c))))))));
};
