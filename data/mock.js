/* 示範資料(字段名稱對齊資料模型:content_id / slot_code / content_type / locale / publish_status / start_at / end_at
   / game_code / provider_code / category)。遊戲供應商含 PG Soft、Evolution 兩家真實廠商名稱(人工 2026-12-23 指示),其餘為虛構;不含任何帳號或金鑰。 */
window.MOCK = {
  tenant: { tenant_id: 'T-DEMO', brand_name: 'Time Out', operator_name: '示範營運有限公司(示意)', market_profile: { min_age: 18, limit_policy: { withdraw_turnover_multiple: 1 }, notice: '未滿 18 歲禁止參與。請理性遊戲,量力而為。' } },

  /* 大類:排列順序即全站顯示順序(大類入口、大廳頁籤);group 分兩組,casino 娛樂城 / sports 體育(大廳「全部」只列 casino)。label 為短名 */
  categories: [
    { category: 'live', label: '真人', icon: 'live', group: 'casino' },
    { category: 'sports', label: '體育', icon: 'sports', group: 'sports' },
    { category: 'slots', label: '電子', icon: 'slots', group: 'casino' },
    { category: 'fish', label: '捕魚', icon: 'fish', group: 'casino' },
    { category: 'cards', label: '棋牌', icon: 'cards', group: 'casino' },
    { category: 'esports', label: '電競', icon: 'esports', group: 'sports' },
    { category: 'lottery', label: '彩票', icon: 'lottery', group: 'casino' },
    { category: 'mini', label: '小遊戲', icon: 'mini', group: 'casino' },
  ],
  /* 主題與玩法清單:大廳的主題頁籤讀 themes;側導航與頁尾的玩法項目依序讀 playTypes(增一筆即多一項,REQ-0079 80-R-07);games[].theme / play_type 對應其代碼 */
  themes: [
    { theme: 'space', label: '星空' }, { theme: 'ocean', label: '海洋' }, { theme: 'classic', label: '經典' },
    { theme: 'adventure', label: '冒險' }, { theme: 'mech', label: '機械' }, { theme: 'oriental', label: '東方' },
  ],
  playTypes: [{ play_type: 'baccarat', label: '百家樂' }, { play_type: 'blackjack', label: '21點' }],
  /* 遊戲供應商:games[].provider_code 指向 provider_code;標誌圖 2:1 向量圖,自帶底色與代碼字母(自製文字款,不使用官方商標圖形)。
   PG Soft、Evolution 為真實廠商名稱(娛樂城遊戲都屬這兩家);其餘 5 家為虛構名稱,只供體育、電競使用 */
  providers: [
    { provider_code: 'ARC', provider_name: '弧光娛樂', image_url: 'assets/providers/arc.svg' },
    { provider_code: 'NOVA', provider_name: '新星遊戲', image_url: 'assets/providers/nova.svg' },
    { provider_code: 'TIDE', provider_name: '潮汐互動', image_url: 'assets/providers/tide.svg' },
    { provider_code: 'KITE', provider_name: '風箏工作室', image_url: 'assets/providers/kite.svg' },
    { provider_code: 'ORBIT', provider_name: '軌道遊戲', image_url: 'assets/providers/orbit.svg' },
    { provider_code: 'PG', provider_name: 'PG Soft', image_url: 'assets/providers/pg.svg' },
    { provider_code: 'EVO', provider_name: 'Evolution', image_url: 'assets/providers/evo.svg' },
  ],

  promoTypes: [
    { value: 'deposit', label: '存款' }, { value: 'bet', label: '投注' }, { value: 'referral', label: '推薦' },
  ],

  banners: [], /* 由進行中活動自動產生(見檔案下方),一個活動一張主視覺 */

  promos: [
    { content_id: 'P-WELCOME', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'deposit', art_category: 'slots', audience_rule: { first_deposit_only: true },
      title: '新會員禮遇', summary: '完成註冊與身分驗證後,可參加新會員活動。', start_at: '2026-11-01', end_at: '2026-12-31', claim_end_at: '2027-01-07',
      conditions: ['年滿 18 歲並完成註冊', '完成身分驗證(KYC)', '每位會員限參加一次'],
      steps: ['註冊並登入帳號', '完成身分驗證', '於活動頁點選「立即參加」', '依活動規則完成指定條件'],
      rules: ['同一裝置、同一 IP 或同一身分資料視為同一會員。', '平台保留修改或終止活動的權利。', '各市場依當地監管要求調整活動內容與限額。'] },
    { content_id: 'P-WEEKLY', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', promo_period: 'weekly', art_category: 'live',
      title: '每週回饋', summary: '依當週有效投注累積,每週一自動結算。', start_at: '2026-11-01', end_at: '2026-12-31', claim_end_at: '2027-01-07',
      conditions: ['當週完成有效投注', '帳號狀態正常', '已完成身分驗證'],
      steps: ['登入帳號並正常遊玩', '週日 23:59 截止統計', '週一系統自動結算並通知'],
      rules: ['有效投注的定義依遊戲類別設定。', '取消、退款之注單不計入。'] },
    { content_id: 'P-DEPOSIT', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'deposit', art_category: 'cards',
      title: '存款加碼', summary: '指定時段內完成存款,依規則加碼。', start_at: '2026-11-10', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['指定時段內完成存款', '使用活動指定之支付渠道', '未同時參加互斥活動'],
      steps: ['進入錢包選擇支付渠道', '完成存款', '系統依規則自動加碼'],
      rules: ['支付渠道可用性依市場與站台而定。', '加碼之流水要求於活動頁公告。'] },
    { content_id: 'P-VIP', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', art_category: 'esports',
      title: 'VIP 等級計畫', summary: '累積達標即可升級,享有對應權益。', start_at: '2026-11-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['帳號狀態正常', '達成各等級之累積條件'],
      steps: ['累積有效投注', '達成等級門檻後自動升級', '於「我的」查看專屬權益'],
      rules: ['等級保級與降級規則於 VIP 頁公告。'] },
    { content_id: 'P-REFER', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'referral', art_category: 'sports',
      title: '推薦好友', summary: '好友完成註冊與驗證,雙方皆可獲得回饋。', start_at: '2026-11-01', end_at: '2026-12-31', claim_end_at: '2027-01-07',
      conditions: ['取得專屬推薦連結', '好友透過連結註冊並完成驗證'],
      steps: ['於「我的」取得推薦連結', '分享給好友', '好友完成註冊與驗證', '系統自動發放'],
      rules: ['禁止自我推薦或利用多帳號套取回饋。'] },
    { content_id: 'P-FISH', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', art_category: 'fish',
      title: '捕魚新手任務', summary: '完成指定任務,解鎖捕魚專屬獎勵。', start_at: '2026-11-15', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['進入捕魚分類遊玩', '完成任務列表中的指定項目'],
      steps: ['進入捕魚分類', '開啟任務列表', '依序完成任務'],
      rules: ['任務內容每週更新。'] },
    { content_id: 'P-MONTHLY-DEPOSIT', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'deposit', promo_period: 'monthly', art_category: 'cards',
      title: '每月存款回饋', summary: '當月累積存款達標,次月初依階梯發放回饋。', start_at: '2026-12-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['當月累積存款達到指定金額', '帳號狀態正常', '已完成身分驗證'],
      steps: ['於當月內完成存款', '月底 23:59 截止統計', '次月 1 日系統自動發放並通知'],
      rules: ['存款金額以實際入帳為準,退回與沖正不計入。', '回饋之流水要求於活動頁公告。', '平台保留修改或終止活動的權利。'] },
    { content_id: 'P-VIP-DEPOSIT', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'deposit', vip_level_min: 3, art_category: 'cards',
      title: 'VIP 存款加碼', summary: 'VIP 會員專屬,指定時段存款享更高比例加碼。', start_at: '2026-12-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['會員 VIP 等級達到活動要求', '指定時段內完成存款'],
      steps: ['確認目前 VIP 等級', '進入錢包選擇支付渠道並完成存款', '系統依 VIP 等級自動加碼'],
      rules: ['加碼比例依活動頁公告為準。', '不得與其他存款活動重複領取。'] },
    { content_id: 'P-VIP-BET', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', promo_period: 'monthly', vip_level_min: 5, art_category: 'live',
      title: 'VIP 高額投注回饋', summary: '高等級會員專屬,當月有效投注達標可獲回饋。', start_at: '2026-12-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['會員 VIP 等級達到活動要求', '當月有效投注達到指定金額'],
      steps: ['於當月內正常遊玩', '月底 23:59 截止統計', '次月 1 日系統自動發放並通知'],
      rules: ['有效投注的定義依遊戲類別設定。', '取消、退款之注單不計入。'] },
    { content_id: 'P-BACCARAT', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', art_category: 'live',
      title: '真人百家樂加碼', summary: '真人百家樂指定牌桌投注,依有效投注獲得加碼。', start_at: '2026-12-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['進入真人娛樂的百家樂牌桌', '完成指定金額的有效投注', '帳號狀態正常'],
      steps: ['進入娛樂城的真人分類', '選擇百家樂牌桌並下注', '活動結束後系統自動結算'],
      rules: ['對押、取消之注單不計入有效投注。', '加碼之流水要求於活動頁公告。'] },
    { content_id: 'P-SLOT-NEW', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', art_category: 'slots',
      title: '電子新遊戲體驗', summary: '遊玩指定的電子新遊戲,完成任務即可領取獎勵。', start_at: '2026-12-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['遊玩活動指定的電子新遊戲', '完成任務列表中的指定轉數'],
      steps: ['進入娛樂城的電子分類', '選擇活動指定的新遊戲', '累計達標轉數後系統自動發放'],
      rules: ['指定遊戲名單於活動頁公告。', '免費轉數與獎勵之投注不計入任務。'] },
    { content_id: 'P-FOOTBALL', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', art_category: 'sports',
      title: '足球賽事回饋', summary: '足球賽事累積有效投注,依階梯領取回饋。', start_at: '2026-12-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['投注足球賽事', '活動期間累積有效投注達標'],
      steps: ['進入體育並選擇足球賽事', '完成投注', '活動結束後系統依階梯結算'],
      rules: ['未完賽或取消之賽事不計入。', '賠率過低之注單不計入有效投注。'] },
    { content_id: 'P-BASKETBALL', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', art_category: 'sports',
      title: '籃球賽事回饋', summary: '籃球賽事累積有效投注,依階梯領取回饋。', start_at: '2026-12-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['投注籃球賽事', '活動期間累積有效投注達標'],
      steps: ['進入體育並選擇籃球賽事', '完成投注', '活動結束後系統依階梯結算'],
      rules: ['未完賽或取消之賽事不計入。', '賠率過低之注單不計入有效投注。'] },
    { content_id: 'P-ESPORTS', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'bet', art_category: 'esports',
      title: '電競首投回饋', summary: '首次投注電競賽事,依投注金額獲得回饋。', start_at: '2026-12-01', end_at: '2027-01-31', claim_end_at: '2027-02-07',
      conditions: ['首次投注電競賽事', '帳號狀態正常', '已完成身分驗證'],
      steps: ['進入體育並選擇電競賽事', '完成首筆投注', '賽事結算後系統自動發放'],
      rules: ['每位會員限領一次。', '同一裝置、同一 IP 或同一身分資料視為同一會員。'] },
    /* REQ-0079:尚未開始的示範活動(前台顯示「即將開始」);圖沿用存款加碼的圖。claim_end_at = 領取期限(活動結束後獎勵還能領到這一天,過了就下架,階段由 UI.promos.phase 依日期推得) */
    { content_id: 'P-SPRING', slot_code: 'promo.list', content_type: 'promo', locale: 'zh-Hant', publish_status: 'published', promo_type: 'deposit', art_category: 'cards',
      title: '春節活動', summary: '春節期間完成指定存款,可獲得節慶加碼獎勵。', start_at: '2027-02-01', end_at: '2027-02-28', claim_end_at: '2027-03-07',
      conditions: ['活動期間內完成指定存款', '帳號狀態正常', '已完成身分驗證'],
      steps: ['活動開始後登入帳號', '完成指定存款', '依活動規則完成指定條件'],
      rules: ['同一裝置、同一 IP 或同一身分資料視為同一會員。', '平台保留修改或終止活動的權利。'] },
  ],
};

/* 遊戲清單(REQ-0035):娛樂城 37 款用廠商入口圖與英文名稱(真人 8 款屬 Evolution,其餘 29 款屬 PG Soft);體育、電競 7 款維持原樣。
   defs 的鍵順序即 MOCK.games 的排列順序(電子、真人、捕魚、棋牌、體育、電競、彩票、小遊戲),大類內依代碼。
   provider_code:娛樂城依大類(真人=EVO、其餘=PG);體育、電競 7 款寫死為改版前的值,不隨清單或供應商數量改變 */
(function () {
  const defs = {
    slots: ['Fortune Tiger', 'Bet Fun Hawaii', 'Pharaoh Royals', 'Azteca Legacy', 'Mayan Destiny', 'Majestic Empire', 'Prosperity Lanterns', 'Royal Lion Delights', 'Eureka Legends', 'Forbidden Alchemy', 'Funky Fortunez', 'Farmstead Fortune'],
    live: ['Crazy Time', 'Fireball Roulette', 'First Person Bac Bo', 'Bet Stacker Blackjack', 'War', 'Super Color Game', 'Marble Race', 'Race Track'],
    fish: ['Zombie Blasters', 'Tornado Rampage', 'Inferno Mayhem', 'Thunder Reckoning'],
    cards: ['Poker Kingdom Win', 'Reel Royale Showdown', 'Lucky Mischief', 'Slime Kingdom', 'Bet Fun Hawaii'], /* CD-005 與 SL-002 同名同圖(人工 2026-12-23:娛樂城遊戲圖可以重複),是兩款獨立的遊戲 */
    sports: ['足球賽事', '籃球賽事', '網球賽事', '虛擬賽馬'],
    esports: ['戰略競技', '射擊競技', '對戰競技'],
    lottery: ['Fortune Horse', 'Mythical Guardians', 'Pyramid Rising', "Grimms' Bounty: Princess & the Frog"],
    mini: ['Perfect Strike', 'Touchdown Wins', 'Mighty Mania', 'Monkeys Wild Party'],
  };
  const hot = new Set(['SL-001', 'SL-003', 'SL-007', 'LV-001', 'LV-003', 'FS-001', 'CD-001', 'ES-001']);
  const fresh = new Set(['SL-010', 'SL-011', 'SL-012', 'FS-003', 'FS-004', 'LV-006', 'CD-005']);
  const pre = { slots: 'SL', live: 'LV', fish: 'FS', cards: 'CD', sports: 'SP', esports: 'ES', lottery: 'LT', mini: 'MG' };
  const provider = { live: 'EVO' }; /* 其餘娛樂城大類 = PG */
  const SPORT_PROVIDER = { 'SP-001': 'TIDE', 'SP-002': 'KITE', 'SP-003': 'ORBIT', 'SP-004': 'ARC', 'ES-001': 'NOVA', 'ES-002': 'TIDE', 'ES-003': 'KITE' };
  MOCK.games = [];
  Object.entries(defs).forEach(([category, names]) => names.forEach((name, i) => {
    const game_code = `${pre[category]}-${String(i + 1).padStart(3, '0')}`;
    MOCK.games.push({ game_code, name, category, provider_code: SPORT_PROVIDER[game_code] || provider[category] || 'PG', tag: hot.has(game_code) ? 'hot' : fresh.has(game_code) ? 'new' : null });
  }));
})();

/* 會員、通知、任務(示範資料)。audience 規則:訪客只看 announcement,登入後多看 inbox */
Object.assign(MOCK, {
  member: { name: '示範會員', uid: 'U8K3M2Q7', phone: '+886900000000', email: 'demo@example.com', first_deposit_done: false, vip: { level: 3, exp: 12400, exp_sources: { carry: 2400, turnover: 8560, promo: 780, checkin: 60, invite: 600 }, period_start_at: '2026-12-03T10:30:00' }, kyc_level: 1, kyc_required: 2,
    /* 個人資料(REQ-0061,等級 1 填寫;full_name 是真實姓名,和顯示名 name 不同)與驗證申請(只記證件類型、提交時間、狀態、退回原因,不記任何檔案資訊) */
    full_name: 'Alex Demo', birth_date: '1992-05-17', country_code: 'TH', id_number: 'AB1234567',
    kyc_application: { kyc_status: 'none', document_type_code: null, submitted_at: null, reject_reason_code: null } },
  /* 驗證用的選項集合(REQ-0061):證件類型與個人資料的國家或地區;正式版由後台設定 */
  kyc_document_types: [{ document_type_code: 'id_card', label: '身分證' }, { document_type_code: 'passport', label: '護照' }, { document_type_code: 'driver_license', label: '駕照' }],
  kyc_countries: [{ country_code: 'TH', label: '泰國' }, { country_code: 'VN', label: '越南' }, { country_code: 'ID', label: '印尼' }, { country_code: 'MY', label: '馬來西亞' }, { country_code: 'PH', label: '菲律賓' }, { country_code: 'SG', label: '新加坡' }, { country_code: 'JP', label: '日本' }, { country_code: 'TW', label: '台灣' }],
  /* 錢包頁(示範):支付方式與快捷金額、邀請資料。正式版由金流渠道與推薦模組提供,此處僅示意 */
  /* 支付方式(法幣用,金額單位 THB):最低與單筆上限;銀行轉帳另有收款銀行、戶名、帳號(示範值,REQ-0059)。原本的 usdt 一列改由存款網路取代 */
  payment_methods: [{ value: 'bank', label: '銀行轉帳', min_deposit_amount: 100, max_deposit_amount: 200000, bank_name: 'Demo Bank', account_name: 'Demo Account Holder', wallet_address: '0123456789', withdraw_fee_amount: 20, min_withdraw_amount: 500, max_withdraw_amount: 50000 },
    { value: 'qr', label: 'QR 支付', min_deposit_amount: 100, max_deposit_amount: 50000 }],
  /* 存款網路(加密貨幣用,一列一個「幣種+網路」;REQ-0059):示意收款地址、最低存款額(該列幣種)、入帳需要的區塊確認數。提款設定(REQ-0060)也放在這份:withdraw_fee_amount 手續費、min_withdraw_amount 最低提款額、max_withdraw_amount 單筆上限(沒有這一欄表示不限),單位都是該列幣種;銀行轉帳的提款設定在 payment_methods 的 bank 列 */
  deposit_networks: [
    { currency_code: 'USDT', network_code: 'TRC20', wallet_address: 'DEMO-USDT-TRC20-ADDRESS-0001', min_deposit_amount: 10, confirmations_required: 20, withdraw_fee_amount: 1, min_withdraw_amount: 10, max_withdraw_amount: 50000 },
    { currency_code: 'USDT', network_code: 'ERC20', wallet_address: 'DEMO-USDT-ERC20-ADDRESS-0001', min_deposit_amount: 20, confirmations_required: 12, withdraw_fee_amount: 5, min_withdraw_amount: 20, max_withdraw_amount: 50000 },
    { currency_code: 'USDT', network_code: 'BEP20', wallet_address: 'DEMO-USDT-BEP20-ADDRESS-0001', min_deposit_amount: 10, confirmations_required: 15, withdraw_fee_amount: 0.5, min_withdraw_amount: 10 },
    { currency_code: 'BTC', network_code: 'BTC', wallet_address: 'DEMO-BTC-BTC-ADDRESS-0001', min_deposit_amount: 0.0001, confirmations_required: 3, withdraw_fee_amount: 0.0001, min_withdraw_amount: 0.001 },
    { currency_code: 'ETH', network_code: 'ERC20', wallet_address: 'DEMO-ETH-ERC20-ADDRESS-0001', min_deposit_amount: 0.005, confirmations_required: 12, withdraw_fee_amount: 0.002, min_withdraw_amount: 0.01 },
    { currency_code: 'XRP', network_code: 'XRP', wallet_address: 'DEMO-XRP-XRP-ADDRESS-0001', min_deposit_amount: 10, confirmations_required: 1, withdraw_fee_amount: 0.5, min_withdraw_amount: 20 },
    { currency_code: 'DOGE', network_code: 'DOGE', wallet_address: 'DEMO-DOGE-DOGE-ADDRESS-0001', min_deposit_amount: 50, confirmations_required: 6, withdraw_fee_amount: 5, min_withdraw_amount: 100 },
    { currency_code: 'SOL', network_code: 'SOL', wallet_address: 'DEMO-SOL-SOL-ADDRESS-0001', min_deposit_amount: 0.1, confirmations_required: 32, withdraw_fee_amount: 0.01, min_withdraw_amount: 0.2 },
    { currency_code: 'UNI', network_code: 'ERC20', wallet_address: 'DEMO-UNI-ERC20-ADDRESS-0001', min_deposit_amount: 1, confirmations_required: 12, withdraw_fee_amount: 0.2, min_withdraw_amount: 2 },
    { currency_code: 'BNB', network_code: 'BEP20', wallet_address: 'DEMO-BNB-BEP20-ADDRESS-0001', min_deposit_amount: 0.01, confirmations_required: 15, withdraw_fee_amount: 0.005, min_withdraw_amount: 0.02 },
    { currency_code: 'TRX', network_code: 'TRC20', wallet_address: 'DEMO-TRX-TRC20-ADDRESS-0001', min_deposit_amount: 50, confirmations_required: 20, withdraw_fee_amount: 1, min_withdraw_amount: 100 }],
  /* 提款地址簿(REQ-0060):會員自己儲存的收款地址,一列一個。加密貨幣:network_code + wallet_address;法幣:bank_name + account_name + wallet_address(帳號)。
     bank_name、account_name 在這裡是會員自己的收款帳戶(payment_methods 同名欄位是平台的收款帳戶);label 是自訂名稱(可空白)。示意值用英文,資料只在記憶體 */
  withdraw_addresses: [
    { address_id: 'ADDR-001', currency_code: 'USDT', network_code: 'TRC20', wallet_address: 'TLa8Z6pQmWc3Rj5Hn2VxK9dSy4Ub7Ef1Gt', label: 'My USDT wallet' },
    { address_id: 'ADDR-002', currency_code: 'THB', wallet_address: '9876543210', bank_name: 'Sample Bank TH', account_name: 'Alex Demo', label: 'My THB account' }],
  quick_amounts: [100, 500, 1000, 5000],
  /* 全員代理(示範):每位會員自動擁有邀請碼與下線;層數與比例由商戶後台配置(不超過市場上限),佣金每週結算後直接入帳真金錢包 */
  agent: { code: 'DEMO8888', cap_notice: '層數與比例由站台設定,依當地法規可能不同', pending_week: 38.6, paid_total: 412.3, wallet: '真金錢包',
    levels: [{ level: 1, rate: 0.10, members: 12, turnover: 3860 }, { level: 2, rate: 0.05, members: 7, turnover: 2140 }, { level: 3, rate: 0.02, members: 4, turnover: 980 }],
    downlines: [{ name: 'a***n', level: 1, turnover: 1260, joined: '2026-10-02' }, { name: 'k***8', level: 1, turnover: 940, joined: '2026-10-11' }, { name: 'p***u', level: 2, turnover: 720, joined: '2026-10-19' }, { name: 'm***z', level: 3, turnover: 310, joined: '2026-10-28' }] },
  recent_game_codes: ['SL-003', 'LV-001', 'FS-001', 'CD-001', 'SL-007', 'ES-001'],
  /* 公告:time 為 YYYY-MM-DD(畫面只顯示月-日);陣列依 time 新到舊排列(最新消息頁與通知中心共用);unread 只有 N-1 為 true */
  announcements: [
    { id: 'N-5', scope: 'announcement', title: '導覽改版', desc: '側導航新增遊戲大類入口、供應商與最新消息。', time: '2026-12-19', unread: false },
    { id: 'N-4', scope: 'announcement', title: '彩票與小遊戲上線', desc: '新增彩票、小遊戲兩個大類,共 8 款遊戲。', time: '2026-12-18', unread: false },
    { id: 'N-3', scope: 'announcement', title: 'VIP 俱樂部開放', desc: 'VIP0~VIP9 等級與獎勵上線,前往 VIP 俱樂部查看。', time: '2026-12-10', unread: false },
    { id: 'N-1', scope: 'announcement', title: '系統維護公告', desc: '11/12 02:00–04:00 例行維護,期間部分遊戲暫停。', time: '2026-11-07', unread: true },
    { id: 'N-2', scope: 'announcement', title: '新遊戲上架', desc: '本週新增 7 款遊戲,歡迎體驗。', time: '2026-11-05', unread: false },
  ],
  inbox: [
    { id: 'M-1', scope: 'promo', title: '每週回饋已結算', desc: '請至活動中心查看結果。', time: '2026-11-03', unread: true },
    { id: 'M-2', scope: 'account', title: '存款已到帳', desc: '你的存款已入帳。', time: '2026-11-02', unread: true },
    { id: 'M-3', scope: 'system', title: '新裝置登入提醒', desc: '偵測到新裝置登入,若非本人請修改密碼。', time: '2026-11-01', unread: false },
  ],
});
UI = window.UI || {}; window.UI = UI;
UI.state = UI.state || {};
/* 多幣種多錢包(示意):每個幣種一個錢包,內含 cash(真實)與 bonus(彩金,不可提領)。匯率為固定值,正式版由外部 API 取得。
   amount_scale:金額小數位數(輸入、顯示、換匯捨去共用;之後由後台設定;0~8 的整數且不大於 minor_unit_scale,無效時前台用 2;USDT、法幣 2 位,其餘加密貨幣 6 位) */
MOCK.currencies = [
  { currency_code: 'USDT', currency_type: 'crypto', minor_unit_scale: 6, amount_scale: 2, usdt_rate: 1 },
  { currency_code: 'BTC', currency_type: 'crypto', minor_unit_scale: 8, amount_scale: 6, usdt_rate: 65000 },
  { currency_code: 'ETH', currency_type: 'crypto', minor_unit_scale: 18, amount_scale: 6, usdt_rate: 3200 },
  { currency_code: 'XRP', currency_type: 'crypto', minor_unit_scale: 6, amount_scale: 6, usdt_rate: 0.55 },
  { currency_code: 'DOGE', currency_type: 'crypto', minor_unit_scale: 8, amount_scale: 6, usdt_rate: 0.15 },
  { currency_code: 'SOL', currency_type: 'crypto', minor_unit_scale: 9, amount_scale: 6, usdt_rate: 150 },
  { currency_code: 'UNI', currency_type: 'crypto', minor_unit_scale: 18, amount_scale: 6, usdt_rate: 8 },
  { currency_code: 'BNB', currency_type: 'crypto', minor_unit_scale: 18, amount_scale: 6, usdt_rate: 600 },
  { currency_code: 'TRX', currency_type: 'crypto', minor_unit_scale: 6, amount_scale: 6, usdt_rate: 0.14 },
  { currency_code: 'THB', currency_type: 'fiat', minor_unit_scale: 2, amount_scale: 2, usdt_rate: 0.029 },
];
MOCK.fx = { fx_source: 'fixed', notice: '匯率來源:固定(暫時),正式版由外部 API 取得' };
/* 會員自設的責任博彩限額(REQ-0062):每個幣種、每種類型(deposit 存款、bet 投注)最多一組;限額週期 daily、weekly、monthly。存款限額會擋存款(features/deposit.js),投注限額只記錄。初始放一筆示範的投注限額 */
MOCK.responsible_limits = [
  { limit_id: 'RL-0001', limit_type: 'bet', currency_code: 'USDT', limit_period: 'daily', limit_amount: 1000, created_at: '2026-12-20T10:00:00+08:00', updated_at: '2026-12-20T10:00:00+08:00' },
];
Object.assign(UI.state, { loggedIn: false, two_factor_enabled: false, currency: 'USDT', streak: 3, checkedToday: false, checkin_day_offset: 0, invite_code: '', /* REQ-0079:邀請連結帶入的邀請碼(記憶體);註冊成功後清空 */ /* REQ-0078:streak 是本月簽到天數;checkin_day_offset 是示範用「往後推幾天」(只影響簽到日期) */
  /* turnover_required:該錢包剩餘的出金流水要求(示意:假設各錢包餘額都來自入金、尚未下注) */
  wallets: { USDT: { cash: 842.5, bonus: 120, turnover_required: 842.5 }, BTC: { cash: 0, bonus: 0, turnover_required: 0 }, ETH: { cash: 0, bonus: 0, turnover_required: 0 },
    XRP: { cash: 0, bonus: 0, turnover_required: 0 }, DOGE: { cash: 0, bonus: 0, turnover_required: 0 }, SOL: { cash: 0, bonus: 0, turnover_required: 0 },
    UNI: { cash: 0, bonus: 0, turnover_required: 0 }, BNB: { cash: 0.8, bonus: 0, turnover_required: 0.8 },
    TRX: { cash: 1500, bonus: 0, turnover_required: 1500 }, THB: { cash: 12000, bonus: 0, turnover_required: 12000 } },
  /* REQ-0086:彩金派發紀錄(只在記憶體,依領取先後;讀寫只經 UI.bonus,assets/bonus.js)。turnover_required 是這一筆還沒打完的流水,grant_status:locked 鎖定中、unlocked 已解鎖。
     示範放一筆已解鎖的舊紀錄(對應 VIP-UP2 已領取的升級禮金,8 USDT、1 倍已打滿),不影響任何餘額與行為 */
  bonus_grants: [{ grant_id: 'BG-000001', content_id: 'VIP-UP2', currency_code: 'USDT', amount: 8, turnover_multiple: 1, turnover_required: 0, grant_status: 'unlocked', granted_at: '2026-12-10T08:00:00.000Z' }] });
/* 冷靜期與自我排除的狀態(REQ-0062):只在瀏覽器記憶體,重新整理就消失,登出不清除;restriction_type 是 cool_off、self_exclusion 或 null(沒有狀態),永久自我排除的結束時間是 null。不是 MOCK 示範資料集合 */
UI.state.restriction = { restriction_type: null, restriction_started_at: null, restriction_ends_at: null };

/* 遊戲二級頁資料(示意):description / rtp / demo_available / recent_payouts。
   正式版的 rtp 與派彩必須來自遊戲商與帳本的真實數據,不可手動填寫。體育、電競、彩票無 RTP(null)。 */
(function () {
  const desc = {
    slots: (n) => `${n}是一款電子遊戲,以轉輪連線為核心玩法,支援自動旋轉與多種下注額度,特色符號可觸發額外回合。`,
    live: (n) => `${n}為真人荷官視訊遊戲,高清即時串流,可在多個牌桌之間切換,並顯示牌桌限額。`,
    fish: (n) => `${n}是一款多人捕魚遊戲,可切換砲台與倍率,場內隨機出現特殊魚種。`,
    cards: (n) => `${n}為經典棋牌玩法,支援快速配桌與多種房間限額。`,
    sports: (n) => `${n}提供賽前與滾球盤口,賠率即時更新,可多場組合投注。`,
    esports: (n) => `${n}涵蓋主流電競賽事,提供賽前與滾球盤口。`,
    lottery: (n) => `${n}為虛構的開獎型彩票,每期開獎時間固定,可選號投注並即時查看開獎號碼與歷史走勢。`,
    mini: (n) => `玩「${n}」只要一鍵開局,節奏明快、單局很短,適合隨時打開玩幾回合。`,
  };
  const range = { slots: [94.5, 97.5], fish: [94, 97], cards: [97, 99], live: [97, 99], mini: [95, 99] };
  function rng(str) { let a = 2166136261; for (let i = 0; i < str.length; i++) { a ^= str.charCodeAt(i); a = Math.imul(a, 16777619); }
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const ch = (r) => String.fromCharCode(97 + Math.floor(r() * 26));
  const BETS = [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100];
  const KINDS = ['int', 'dec2', 'dec1', 'int', 'dec1', 'dec2', 'int', 'dec1', 'big', 'int', 'dec2', 'dec1'];
  const RANK = MOCK.games.map((g) => g.game_code).sort();
  /* 體育、電競 7 款的名次寫死為改版前的值(REQ-0035),使它們的最近大獎不因款數變動而改變;其餘款依 RANK 的實際名次 */
  const PINNED_RANK = { 'ES-001': 5, 'ES-002': 6, 'ES-003': 7, 'SP-001': 38, 'SP-002': 39, 'SP-003': 40, 'SP-004': 41 };
  MOCK.games.forEach((g) => {
    const r = rng(g.game_code), rg = range[g.category];
    g.description = desc[g.category](g.name);
    g.rtp = rg ? Math.round((rg[0] + r() * (rg[1] - rg[0])) * 100) / 100 : null;
    g.demo_available = g.category === 'slots' || g.category === 'fish' || g.category === 'mini'; /* 彩票與體育、電競、真人、棋牌一樣不提供試玩 */
    /* 最近大獎(REQ-0006 R-11):每筆先定投注金額 bet_amount 與倍數,派彩 amount = 投注金額 × 倍數(以「分」的整數運算,剛好到分)。
       倍數種類依 KINDS 循環(整數倍、一位小數倍、兩位小數倍、1000 倍以上);兩位小數倍與 1000 倍以上只配 1 以上的投注,派彩不超過 100,000。
       循環的起點取自遊戲代碼的排序名次:依代碼排序的前 10 款,第 1 筆正好湊齊四種(首頁「全部」分頁一開始的 10 筆都看得到)。不用 Math.random、不呼叫 UI.money */
    const k = g.game_code in PINNED_RANK ? PINNED_RANK[g.game_code] : RANK.indexOf(g.game_code);
    g.recent_payouts = Array.from({ length: 6 }, (_, i) => {
      const kind = KINDS[(k + i * 5) % KINDS.length], pick = (list) => list[Math.floor(r() * list.length)];
      let bet, hund; /* hund = 倍數的百分位整數(例:12.5 倍 = 1250) */
      if (kind === 'int') { bet = pick(BETS); hund = (2 + Math.floor(r() * r() * Math.min(300, 100000 / bet - 2))) * 100; }
      else if (kind === 'dec1') { bet = pick(BETS); hund = ((1 + Math.floor(r() * r() * 60)) * 10 + 1 + Math.floor(r() * 9)) * 10; }
      else if (kind === 'dec2') { bet = pick(BETS.filter((b) => b >= 1)); hund = (1 + Math.floor(r() * r() * 40)) * 100 + 1 + Math.floor(r() * 99); if (hund % 10 === 0) hund += 1; }
      else { bet = pick([1, 2, 5, 10, 20]); hund = (1000 + Math.floor(r() * 3900)) * 100 + Math.floor(r() * 100); }
      const betCents = Math.round(bet * 100);
      return {
        member_alias: `${ch(r)}${ch(r)}***${Math.floor(r() * 10)}`,
        bet_amount: bet,
        amount: betCents * hund / 10000, /* 派彩(分)= 投注(分)× 倍數(百分位)÷ 100,條件見上,必為整數分 */
        occurred_at: `${(i + 1) * 3 + Math.floor(r() * 3)} 分鐘前`,
      };
    });
  });
})();

/* VIP 俱樂部(示範):等級制度、等級設定與 VIP 獎勵領取。獎勵屬活動引擎後置派彩——status:in_progress→claimable→claimed,領取直接入真實餘額(cash)、不再套流水。
   等級改為「經驗值」制(REQ-0003):vipLevels 每筆是一個等級,exp_need = 升到本級所需經驗(最低級為 0)、各倍率與百分比逐級設定;
   vipConfig 是全站共用的升降級設定。新增欄位(name、badge_url、exp_need、turnover_rate、promo_turnover_rate、promo_join_pct、checkin_pct、invite_pct、vipConfig 全部欄位、
   member.vip 的 exp、exp_sources、period_start_at)尚未對照資料模型做字段唯一性檢查;所有門檻、倍率與金額皆為示意,日後由後台設定。
   badge_url:徽章圖路徑 assets/vip/vip-<n>.svg。perk_codes:本級新增的權益代碼、perk_upgrade_codes:本級提升的權益代碼(REQ-0054;圖標 assets/vip/perk-<代碼>.svg,名稱與說明在字典 vip.perk.*)。等級數量與內容全由本資料決定,程式不得寫死。 */
Object.assign(MOCK, {
  vipConfig: {
    keep_ratio: 0.75, /* 保級線 = 本級 exp_need × 此比例 */
    settle_decay: 0, /* 保級成功時保留的經驗比例(0 = 歸零) */
    period_days: 30, /* 每期天數(會員自己的週期,升級時重新起算) */
    base_currency: 'USDT', /* 經驗換算的基準幣種 */
    checkin_streak_bonus: [{ days: 7, pct: 0.2 }, { days: 14, pct: 0.5 }, { days: 30, pct: 1 }], /* 連續簽到加成(基數的百分比) */
    demote_keep_ratios: [0.5, 0.25, 0], /* 連續第 1、2、3 次(含以後)降級時保留的經驗比例 */
    invite_valid_turnover: 1000, /* 邀請成功:被邀請人累積流水(USDT) */
    invite_valid_deposit: 100, /* 邀請成功:被邀請人累積充值(USDT) */
  },
  vipLevels: [
    { vip_level: 0, name: 'VIP0', badge_url: 'assets/vip/vip-0.svg', exp_need: 0, turnover_rate: 1, promo_turnover_rate: 1.05, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['basic_support'], perk_upgrade_codes: [], perks: ['基礎客服'] },
    { vip_level: 1, name: 'VIP1', badge_url: 'assets/vip/vip-1.svg', exp_need: 1000, turnover_rate: 1.1, promo_turnover_rate: 1.15, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['birthday_sms'], perk_upgrade_codes: [], perks: ['生日簡訊祝福'] },
    { vip_level: 2, name: 'VIP2', badge_url: 'assets/vip/vip-2.svg', exp_need: 3000, turnover_rate: 1.2, promo_turnover_rate: 1.25, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['weekly_rebate'], perk_upgrade_codes: [], perks: ['每週回饋'] },
    { vip_level: 3, name: 'VIP3', badge_url: 'assets/vip/vip-3.svg', exp_need: 8000, turnover_rate: 1.3, promo_turnover_rate: 1.35, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['priority_queue'], perk_upgrade_codes: [], perks: ['優先客服佇列'] },
    { vip_level: 4, name: 'VIP4', badge_url: 'assets/vip/vip-4.svg', exp_need: 20000, turnover_rate: 1.4, promo_turnover_rate: 1.45, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['birthday_gift'], perk_upgrade_codes: ['weekly_rebate'], perks: ['每週回饋提升', '生日禮遇'] },
    { vip_level: 5, name: 'VIP5', badge_url: 'assets/vip/vip-5.svg', exp_need: 50000, turnover_rate: 1.5, promo_turnover_rate: 1.55, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['exclusive_channel'], perk_upgrade_codes: [], perks: ['專屬客服通道'] },
    { vip_level: 6, name: 'VIP6', badge_url: 'assets/vip/vip-6.svg', exp_need: 120000, turnover_rate: 1.6, promo_turnover_rate: 1.65, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['monthly_red_packet', 'priority_withdraw'], perk_upgrade_codes: [], perks: ['每月紅包', '提款優先審核'] },
    { vip_level: 7, name: 'VIP7', badge_url: 'assets/vip/vip-7.svg', exp_need: 400000, turnover_rate: 1.8, promo_turnover_rate: 1.85, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['exclusive_event'], perk_upgrade_codes: [], perks: ['專屬活動邀請'] },
    { vip_level: 8, name: 'VIP8', badge_url: 'assets/vip/vip-8.svg', exp_need: 1000000, turnover_rate: 2, promo_turnover_rate: 2.05, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['account_manager', 'custom_rebate'], perk_upgrade_codes: [], perks: ['專屬經理', '客製化回饋'] },
    { vip_level: 9, name: 'VIP9', badge_url: 'assets/vip/vip-9.svg', exp_need: 2500000, turnover_rate: 2.5, promo_turnover_rate: 2.55, promo_join_pct: 0.1, checkin_pct: 0.05, invite_pct: 3, perk_codes: ['offline_event'], perk_upgrade_codes: [], perks: ['線下活動邀請'] },
  ],
  vipRewards: [
    { content_id: 'VIP-UP2', title: '升級禮金 VIP 2', summary: '升至 VIP 2 的一次性獎勵', amount: 8, currency_code: 'USDT', status: 'claimed', end_at: '2026-12-31', turnover_multiple: 1 },
    { content_id: 'VIP-WEEK', title: '每週回饋', summary: '上週有效投注的固定比例回饋', amount: 12.5, currency_code: 'USDT', status: 'claimable', end_at: '2026-12-20', turnover_multiple: 0 },
    { content_id: 'VIP-MONTH', title: '每月紅包', summary: '月累積有效投注達標後領取', amount: 30, currency_code: 'USDT', status: 'claimable', end_at: '2026-12-31', turnover_multiple: 3 },
    { content_id: 'VIP-UP3', title: '升級禮金 VIP 3', summary: '升至 VIP 3 的一次性獎勵', amount: 20, currency_code: 'USDT', status: 'claimable', end_at: '2027-01-31', turnover_multiple: 5 },
    { content_id: 'VIP-UP4', title: '升級禮金 VIP 4', summary: '升至 VIP 4 後可領取', amount: 50, currency_code: 'USDT', status: 'in_progress', end_at: '2027-02-28', turnover_multiple: 0 },
    /* REQ-0078:本月簽到滿 days 天的額外獎勵(示意值,之後由後台設定);沒有 end_at,簽到達門檻時改為 claimable 並設為簽到日期當月最後一天;exp_amount 是領取時另加的 VIP 經驗點數 */
    { content_id: 'CHECKIN-7', title: '本月簽到 7 天獎勵', summary: '本月簽到滿 7 天可領取', amount: 5, currency_code: 'USDT', status: 'in_progress', days: 7, exp_amount: 10, turnover_multiple: 0 },
    { content_id: 'CHECKIN-14', title: '本月簽到 14 天獎勵', summary: '本月簽到滿 14 天可領取', amount: 10, currency_code: 'USDT', status: 'in_progress', days: 14, exp_amount: 30, turnover_multiple: 0 },
    { content_id: 'CHECKIN-30', title: '本月簽到 30 天獎勵', summary: '本月簽到滿 30 天可領取', amount: 30, currency_code: 'USDT', status: 'in_progress', days: 30, exp_amount: 100, turnover_multiple: 0 },
  ],
  /* 會員參加中的活動進度(REQ-0011):能不能領只看 status,畫面不自行用 current、target 推算;in_progress 的 current < target,claimable、claimed 的 current >= target */
  promo_progress: [
    { content_id: 'P-WEEKLY', metric_label: '本週有效投注', current: 620, target: 1000, unit: 'USDT', reward_amount: 20, currency_code: 'USDT', status: 'in_progress', turnover_multiple: 0 },
    { content_id: 'P-DEPOSIT', metric_label: '本月累積存款', current: 150, target: 200, unit: 'USDT', reward_amount: 10, currency_code: 'USDT', status: 'in_progress', turnover_multiple: 0 },
    { content_id: 'P-FISH', metric_label: '捕魚遊戲局數', current: 3, target: 10, unit: '局', reward_amount: 5, currency_code: 'USDT', status: 'in_progress', turnover_multiple: 0 },
  ],
  /* REQ-0065 REQ-0066:客服常見問題(示意內容,後台可管理;6 題,topic_code 見代碼對照表 support_topic_code)。點快捷鈕後客服回 answer */
  support_faqs: [
    { faq_id: 'FAQ-001', topic_code: 'deposit', question: '如何存款?', answer: '到「錢包」選擇幣種與網路或通道,建立存款單後,依單上的資訊完成付款。' },
    { faq_id: 'FAQ-002', topic_code: 'withdraw', question: '如何提款?', answer: '到「錢包」的提款分頁,需先通過身分驗證並選擇提款地址。' },
    { faq_id: 'FAQ-003', topic_code: 'kyc', question: '為何需要身分驗證?', answer: '這是合規要求,提款前需先完成身分驗證。' },
    { faq_id: 'FAQ-004', topic_code: 'promo', question: '如何參加活動?', answer: '進入活動詳情頁,按「立即參加」即可。' },
    { faq_id: 'FAQ-005', topic_code: 'account', question: '忘記密碼怎麼辦?', answer: '在登入視窗點「忘記密碼?」,依步驟重設密碼。' },
    { faq_id: 'FAQ-006', topic_code: 'vip', question: 'VIP 怎麼升級?', answer: '經驗值累積到門檻即可升級,詳見 VIP 頁。' },
  ],
  /* REQ-0067:挑戰任務定義(示意值,後台可配置)。quest_period:daily 每日、weekly 每週;turnover_multiple 0 = 領取直接進真實餘額、大於 0 進彩金並要求流水(REQ-0086);demo_step 是示範鈕「模擬進度」每按一次加的量。
     獎勵一律 USDT。任務沒有真實行為連動,進度全靠示範鈕(RK-01、RK-03) */
  quests: [
    { quest_id: 'Q-D-CHECKIN', quest_period: 'daily', title: '今日簽到', metric_label: '簽到次數', target: 1, unit: '次', reward_amount: 0.5, currency_code: 'USDT', turnover_multiple: 0, demo_step: 1 },
    { quest_id: 'Q-D-BET', quest_period: 'daily', title: '每日投注挑戰', metric_label: '今日有效投注', target: 50, unit: 'USDT', reward_amount: 1, currency_code: 'USDT', turnover_multiple: 0, demo_step: 10 },
    { quest_id: 'Q-D-DEPOSIT', quest_period: 'daily', title: '每日存款', metric_label: '存款次數', target: 1, unit: '次', reward_amount: 1, currency_code: 'USDT', turnover_multiple: 0, demo_step: 1 },
    { quest_id: 'Q-D-GAMES', quest_period: 'daily', title: '玩不同遊戲', metric_label: '玩過的遊戲', target: 3, unit: '款', reward_amount: 0.5, currency_code: 'USDT', turnover_multiple: 0, demo_step: 1 },
    { quest_id: 'Q-W-BET', quest_period: 'weekly', title: '每週投注挑戰', metric_label: '本週有效投注', target: 500, unit: 'USDT', reward_amount: 5, currency_code: 'USDT', turnover_multiple: 0, demo_step: 100 },
    { quest_id: 'Q-W-DAYS', quest_period: 'weekly', title: '每週登入', metric_label: '登入天數', target: 5, unit: '天', reward_amount: 2, currency_code: 'USDT', turnover_multiple: 0, demo_step: 1 },
    { quest_id: 'Q-W-EXCHANGE', quest_period: 'weekly', title: '完成換匯', metric_label: '換匯次數', target: 1, unit: '次', reward_amount: 1, currency_code: 'USDT', turnover_multiple: 0, demo_step: 1 },
  ],
  /* REQ-0067:會員本期任務進度(period_key:每日 = 當天日期、每週 = 該週週一日期;讀取時期別不符就重建為 0、in_progress,舊期別沒領的作廢,規則只在 assets/quests.js)。
     清單工具走訪不到空集合,比照 REQ-0086 放一筆示範紀錄:舊期別(2026-01-05)的已領取紀錄,第一次讀取即重建,不影響任何畫面、餘額與行為 */
  quest_progress: [
    { quest_id: 'Q-D-CHECKIN', current: 1, status: 'claimed', period_key: '2026-01-05' },
  ],
});

/* 活動圖片:image_url = 活動圖(3:1,一個活動只有一張,輪播、活動卡、詳情頂圖共用)。Demo 指向本機圖檔(1404x512 .jpg);正式版為後台上傳後的 CDN 位址。 */
/* text_tone:疊字色,light=白字、dark=深字,由後台上傳圖時選定;none=圖已含文字、輪播不疊字(只影響輪播的疊字)。示範資料 14 個活動的圖都已含文字(REQ-0041),所以都是 none */
/* REQ-0079:P-SPRING 沿用 P-DEPOSIT 的圖(不另出圖) */
const PROMO_IMAGE = { 'P-SPRING': 'P-DEPOSIT' };
MOCK.promos.forEach((p) => { p.text_tone = 'none'; p.image_url = `assets/banners/${PROMO_IMAGE[p.content_id] || p.content_id}.jpg`; });

/* Banner 版位(REQ-0028):home.banner = 每個已發布的活動一張;遊戲大廳、體育各取指定的 3 個活動(依序)。content_id 前綴:首頁 B-、大廳 B-LC-、體育 B-LS- */
const BANNER_SLOTS = { 'lobby.casino': { prefix: 'B-LC-', promos: ['P-BACCARAT', 'P-SLOT-NEW', 'P-FISH'] }, 'lobby.sports': { prefix: 'B-LS-', promos: ['P-FOOTBALL', 'P-BASKETBALL', 'P-ESPORTS'] } };

/* 主視覺輪播:標題、類型標籤、摘要與連結皆取自活動本身,不另維護第二份文案。正式版為後台上傳橫幅並綁定活動。 */
const bannerOf = (p, slot, prefix) => ({
  content_id: prefix + p.content_id.slice(2), slot_code: slot, content_type: 'banner', locale: p.locale, publish_status: 'published',
  kicker: (MOCK.promoTypes.find((t) => t.value === p.promo_type) || {}).label || '活動', title: p.title, subtitle: p.summary,
  cta_label: '查看活動', href: `#/promos/${p.content_id}`, promo_type: p.promo_type, image_url: p.image_url, text_tone: p.text_tone });
MOCK.banners = [
  ...MOCK.promos.filter((p) => p.publish_status === 'published').map((p) => bannerOf(p, 'home.banner', 'B-')),
  ...Object.entries(BANNER_SLOTS).flatMap(([slot, c]) => c.promos.map((id) => bannerOf(MOCK.promos.find((p) => p.content_id === id), slot, c.prefix))),
];


/* 遊戲入口圖:image_url。娛樂城 37 款是廠商入口圖(JPEG,寬 600、比例 845:1184;SL-002 與同圖的 CD-005 為 3:4),體育、電競 7 款是原有的 3:4 點陣圖(.webp)。theme_color:娛樂城取該圖的主色,體育、電競維持原值。正式版由遊戲商素材或後台上傳。 */
const GAME_THEME = {"CD-001":"#DD9B28","CD-002":"#A76245","CD-003":"#A33247","CD-004":"#A73D1B","CD-005":"#D3AE2A","ES-001":"#2E1FE3","ES-002":"#E31F1F","ES-003":"#7B20E4","FS-001":"#DDB45E","FS-002":"#4AA621","FS-003":"#BD6D4E","FS-004":"#A57936","LT-001":"#BC5C3B","LT-002":"#DEBA6B","LT-003":"#B76735","LT-004":"#B38C3F","LV-001":"#E4AB48","LV-002":"#AC532E","LV-003":"#CA9F4E","LV-004":"#133783","LV-005":"#AF482F","LV-006":"#CE7646","LV-007":"#C27152","LV-008":"#C29750","MG-001":"#C56B3F","MG-002":"#3F92B3","MG-003":"#7F8EDF","MG-004":"#AE5932","SL-001":"#C95C35","SL-002":"#D3AE2A","SL-003":"#BE6245","SL-004":"#B28434","SL-005":"#BF9338","SL-006":"#98562D","SL-007":"#C06647","SL-008":"#274EA7","SL-009":"#C4A05A","SL-010":"#8E7029","SL-011":"#96CF34","SL-012":"#BA902E","SP-001":"#18BF63","SP-002":"#E0661C","SP-003":"#9CC418","SP-004":"#BF6A18"};
/* 遊戲主題與玩法(百家樂、21點):只有電子遊戲有主題、只有真人的兩款有玩法,其餘為 null */
const GAME_GROUP = { theme: { space: ['SL-008'], ocean: ['SL-002'], classic: ['SL-011', 'SL-012'], adventure: ['SL-003', 'SL-004', 'SL-005', 'SL-010'], mech: ['SL-009'], oriental: ['SL-001', 'SL-006', 'SL-007'] },
  play: { baccarat: ['LV-003'], blackjack: ['LV-004'] } };
const groupOf = (kind, code) => Object.keys(GAME_GROUP[kind]).find((k) => GAME_GROUP[kind][k].includes(code)) || null;
/* 娛樂城(大類的 group 為 casino)的圖是 .jpg,體育、電競是 .webp */
const CASINO = new Set(MOCK.categories.filter((c) => c.group === 'casino').map((c) => c.category));
MOCK.games.forEach((g) => { g.image_url = `assets/games/${g.game_code}.${CASINO.has(g.category) ? 'jpg' : 'webp'}`; g.theme_color = GAME_THEME[g.game_code];
  g.theme = groupOf('theme', g.game_code); g.play_type = groupOf('play', g.game_code); });

/* 體育項目(REQ-0007 FD-01、FD-02):頁尾的體育入口與大廳 sport 篩選用。每項對應體育或電競的 1 款遊戲;其他大類的 sport_type 為 null */
MOCK.sportTypes = [
  { sport_type: 'football', label: '足球', category: 'sports' }, { sport_type: 'basketball', label: '籃球', category: 'sports' },
  { sport_type: 'tennis', label: '網球', category: 'sports' }, { sport_type: 'racing', label: '賽馬', category: 'sports' },
  { sport_type: 'moba', label: '刀塔', category: 'esports' }, { sport_type: 'fps', label: '反恐', category: 'esports' },
  { sport_type: 'fighting', label: '格鬥', category: 'esports' },
];
const SPORT_OF = { 'SP-001': 'football', 'SP-002': 'basketball', 'SP-003': 'tennis', 'SP-004': 'racing', 'ES-001': 'moba', 'ES-002': 'fps', 'ES-003': 'fighting' };
MOCK.games.forEach((g) => { g.sport_type = SPORT_OF[g.game_code] || null; });

/* 牌照展示與文件頁(REQ-0007 FD-04、FD-05):全部是示意佔位與示意文字,不含任何真實機構、牌照號碼或公司名稱 */
MOCK.licenses = [{ label: '示意牌照 A' }, { label: '示意牌照 B' }, { label: '示意牌照 C' }];
MOCK.docs = [
  { doc_id: 'partners', title: '合作夥伴', body: [
    { heading: '遊戲內容夥伴', text: '站台的遊戲由多家供應商提供,各供應商的名稱以站台公布為準。此段為示意文字。' },
    { heading: '支付與服務夥伴', text: '支付通道與客戶服務由合作的服務商提供,正式版由商戶後台配置。此段為示意文字。' }] },
  { doc_id: 'privacy', title: '隱私權政策', body: [
    { heading: '我們蒐集的資料', text: '為提供帳號、錢包與客服服務,站台會處理必要的帳號資料與操作紀錄。此段為示意文字。' },
    { heading: '資料的使用與保存', text: '資料只用於提供服務、風險控管與法遵需求,並依商戶設定的期限保存。此段為示意文字。' },
    { heading: '您的選擇', text: '會員可以透過客服申請查詢或更正個人資料。此段為示意文字。' }] },
  { doc_id: 'terms', title: '服務條款', body: [
    { heading: '使用資格', text: '使用者須年滿法定年齡,並遵守所在地的法令。此段為示意文字。' },
    { heading: '帳號與安全', text: '會員應妥善保管登入資訊,帳號下的操作視為本人操作。此段為示意文字。' },
    { heading: '條款的修改', text: '條款內容可能調整,調整後會在站台公告。此段為示意文字。' }] },
  { doc_id: 'aml', title: '防洗錢政策', body: [
    { heading: '身分驗證', text: '依風險程度,站台可能要求會員完成身分驗證。此段為示意文字。' },
    { heading: '交易監控', text: '站台會對異常的存提款行為進行檢查,必要時暫停相關交易。此段為示意文字。' }] },
  { doc_id: 'responsible', title: '負責任博彩', body: [
    { heading: '理性遊戲', text: '遊戲只是娛樂,請量力而為,不要投入超出能力範圍的金額。此段為示意文字。' },
    { heading: '自我控管', text: '會員可以設定存款、投注或遊玩時間的上限,也可以申請暫停帳號。此段為示意文字。' },
    { heading: '尋求協助', text: '覺得遊戲已影響生活時,請聯絡客服或當地的協助機構。此段為示意文字。' }] },
];

/* 交易紀錄與投注紀錄(REQ-0058 示範資料;獨立的示意資料,和錢包餘額對不上)。時間在載入當下往前推固定的分鐘數(AGE,區域常數,不是資料欄位),
   所以任何一天開啟都有近 7 天的紀錄、重新整理後重新計算。單號依時間由舊到新流水編號;陣列由新到舊排列。
   交易列:[AGE, 類型, 狀態, 幣種, 金額, 其餘欄位];換匯的幣種與金額是來源。投注列:[AGE, 遊戲代碼, 幣種, 投注金額, 派彩金額(未結算為 null), 結果] */
(function () {
  const stamp = Date.now();
  const iso = (age) => new Date(stamp - age * 60000).toISOString();
  const build = (rows, idPrefix, first, make) => rows.slice().sort((a, b) => b[0] - a[0])
    .map((r, i) => Object.assign({ [idPrefix]: `${idPrefix === 'bet_id' ? 'BET' : 'TX'}-${String(first + i).padStart(6, '0')}`, created_at: iso(r[0]) }, make(r)))
    .reverse();
  const tx = (r) => Object.assign({ transaction_type: r[1], transaction_status: r[2], currency_code: r[3], transaction_amount: r[4] }, r[5]);
  MOCK.transactions = build([
    [150, 'deposit', 'completed', 'USDT', 1000, { network_code: 'TRC20', wallet_address: 'TQn9Y2khDGZfEzJ4tVkM7yQ3aRb5xLw8Pc', tx_hash: '4b1c9e07a3d85f62e1b09c47d3a8f5126ce0b7943a15d8f2e67c0b9a4d1e3f58' }],
    [40, 'deposit', 'pending', 'THB', 3000, { payment_method_code: 'bank', wallet_address: '0123456789' }],
    [1500, 'deposit', 'processing', 'BTC', 0.015, { network_code: 'BTC', wallet_address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', tx_hash: '9f3a6d12c8e74b05a1d9368fe2c7b40d5a68e13f97c2b04d8e5a1f6730c9b2d4' }],
    [4000, 'deposit', 'completed', 'BNB', 2.5, { network_code: 'BEP20', wallet_address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', tx_hash: '0xe3d2a81f5c4b69071a8d3e5f2c6b9047d1a85e3c2f7b60948d1c5a3e7f2b9064' }],
    [9000, 'deposit', 'failed', 'USDT', 200, { network_code: 'ERC20', wallet_address: '0x52908400098527886E0F7030069857D2E4169EE7' }],
    [20000, 'deposit', 'cancelled', 'THB', 1500, { payment_method_code: 'qr' }],
    [35000, 'deposit', 'completed', 'THB', 5000, { payment_method_code: 'qr' }],
    [70000, 'deposit', 'completed', 'USDT', 2000, { network_code: 'TRC20', wallet_address: 'TQn9Y2khDGZfEzJ4tVkM7yQ3aRb5xLw8Pc', tx_hash: '7a05c3e9b14d82f6a03e5d97c1b48f2e6d0a39b57c4e1f82a6d30b9c5e7f1a24' }],
    [130000, 'deposit', 'completed', 'BTC', 0.05, { network_code: 'BTC', wallet_address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', tx_hash: 'c18e5f7a2b94d03a6e1f85c7d2b0943e8a6f1d57c3b92e0a4d8f6b15e7c3a902' }],
    [300, 'withdraw', 'processing', 'USDT', 300, { fee_amount: 1, network_code: 'TRC20', wallet_address: 'TLa8Z6pQmWc3Rj5Hn2VxK9dSy4Ub7Ef1Gt' }],
    [2800, 'withdraw', 'processing', 'THB', 8000, { fee_amount: 15, payment_method_code: 'bank', wallet_address: '9876543210', bank_name: 'Sample Bank TH', account_name: 'Alex Demo' }],
    [7000, 'withdraw', 'completed', 'USDT', 150, { fee_amount: 1, network_code: 'TRC20', wallet_address: 'TLa8Z6pQmWc3Rj5Hn2VxK9dSy4Ub7Ef1Gt', tx_hash: '2d9b4f60e1a785c3d02e96b4f8a1c75d3e0b92a6f4c18d5e7a03b9c2e6f1d847' }],
    [15000, 'withdraw', 'failed', 'BNB', 1.2, { fee_amount: 0.005, network_code: 'BEP20', wallet_address: '0x8ba1f109551bD432803012645Ac136ddd64DBA72' }],
    [30000, 'withdraw', 'cancelled', 'USDT', 80, { network_code: 'TRC20', wallet_address: 'TLa8Z6pQmWc3Rj5Hn2VxK9dSy4Ub7Ef1Gt' }],
    [60000, 'withdraw', 'completed', 'THB', 2000, { fee_amount: 15, payment_method_code: 'bank', wallet_address: '9876543210', bank_name: 'Sample Bank TH', account_name: 'Alex Demo' }],
    [600, 'exchange', 'completed', 'USDT', 100, { to_currency_code: 'BTC', to_amount: 0.001538 }],
    [5000, 'exchange', 'completed', 'BTC', 0.01, { to_currency_code: 'USDT', to_amount: 650 }],
    [12000, 'exchange', 'completed', 'THB', 1000, { to_currency_code: 'USDT', to_amount: 29 }],
    [40000, 'exchange', 'completed', 'BNB', 1, { to_currency_code: 'USDT', to_amount: 600 }],
    [100000, 'exchange', 'completed', 'USDT', 500, { to_currency_code: 'BNB', to_amount: 0.833333 }],
    [800, 'reward', 'completed', 'USDT', 12.5, { description: '每週回饋' }],
    [3000, 'reward', 'completed', 'USDT', 5, { description: '簽到獎勵' }],
    [6000, 'reward', 'completed', 'USDT', 50, { description: '升級禮金' }],
    [25000, 'reward', 'completed', 'USDT', 20, { description: '活動獎勵' }],
    [50000, 'reward', 'completed', 'USDT', 88, { description: '每月紅包' }],
    [200000, 'reward', 'completed', 'THB', 200, { description: '每週回饋' }],
  ], 'transaction_id', 101, tx);
  const bet = (r) => Object.assign({ game_code: r[1], currency_code: r[2], bet_amount: r[3], bet_result: r[5] }, r[4] == null ? {} : { payout_amount: r[4] });
  MOCK.bets = build([
    [20, 'SL-001', 'USDT', 10, 0, 'lose'], [55, 'LV-001', 'USDT', 50, 100, 'win'], [130, 'SP-001', 'USDT', 100, null, 'pending'],
    [400, 'SL-003', 'USDT', 5, 0, 'lose'], [900, 'LV-003', 'BNB', 0.5, 0.95, 'win'], [1500, 'FS-001', 'USDT', 20, 12, 'lose'],
    [2600, 'ES-001', 'THB', 500, null, 'pending'], [3500, 'CD-001', 'USDT', 30, 30, 'push'], [5200, 'LV-004', 'USDT', 10, 12.3, 'win'],
    [7000, 'SP-002', 'BNB', 1, null, 'pending'], [9000, 'SL-007', 'THB', 200, 0, 'lose'], [12000, 'LV-002', 'USDT', 100, 0, 'lose'],
    [15000, 'SL-005', 'USDT', 8, 40, 'win'], [18000, 'SP-003', 'USDT', 200, 200, 'push'], [22000, 'ES-002', 'USDT', 50, null, 'pending'],
    [26000, 'SL-010', 'THB', 300, 0, 'lose'], [31000, 'LV-001', 'USDT', 20, 0, 'lose'], [46000, 'FS-002', 'BNB', 0.2, 0, 'lose'],
    [52000, 'CD-002', 'USDT', 15, 45, 'win'], [60000, 'SL-004', 'USDT', 25, 25, 'push'], [70000, 'SP-004', 'USDT', 40, null, 'pending'],
    [78000, 'LV-005', 'THB', 1000, 2000, 'win'], [86000, 'LT-001', 'USDT', 5, 0, 'lose'], [95000, 'MG-001', 'USDT', 12, 0, 'lose'],
    [140000, 'SL-006', 'USDT', 10, 0, 'lose'], [150000, 'LV-006', 'BNB', 0.3, 0.9, 'win'], [170000, 'SP-001', 'USDT', 60, 150, 'win'],
    [180000, 'SL-009', 'USDT', 20, 0, 'lose'], [200000, 'ES-003', 'USDT', 30, 0, 'lose'], [220000, 'CD-003', 'USDT', 10, 10, 'push'],
    [240000, 'SL-012', 'THB', 400, 0, 'lose'], [260000, 'FS-004', 'USDT', 25, 50, 'win'],
  ], 'bet_id', 301, bet);
})();
