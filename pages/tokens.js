/* 頁面:Token 與組件庫 — 驗收「組件唯一性」與視覺一致性用(REQ-0070)。色票從 CSS 變數即時讀取,不另存一份。
   組件庫:registry/components.md「組件」表的每個組件各有一節(sec 的第一、二個參數 = 清單的「組件」「對外名稱」),示範一律呼叫同一份組件程式 UI.xxx(...),不另寫一份樣子。
   新增組件或變體時,必須在同一個 commit 加進這裡(tests/req0070.test.js 擋組件;變體由審 diff 把關)。
   示範規則:不改登入狀態、不寫瀏覽器儲存、不換頁(示範區內的連結點了只擋下預設行為);會操作的示範只影響自己 */
Pages.tokens = function () {
  const { h } = UI;
  const css = getComputedStyle(document.documentElement);
  const scale = (name, keys) => h('div', { class: 'swatches' }, keys.map((k) => {
    const v = css.getPropertyValue(`--${name}-${k}`).trim();
    return h('div', { class: 'swatch' }, h('div', { class: 'swatch__chip', style: `background:var(--${name}-${k})` }),
      h('div', { class: 'swatch__info' }, h('strong', null, `${name}-${k}`), h('code', { class: 'num' }, v)));
  }));

  /* ── 示範工具 ── */
  const toast = (msg) => () => UI.toast(msg);
  const here = '#/tokens';
  /* demo:一個示範(說明文字 + 舞台);opts.inert 為真時舞台內的點擊全部擋下(例如 BackBar 點了會返回上一頁) */
  const demo = (caption, nodes, opts = {}) => h('figure', { class: `cl-demo${opts.col ? ' cl-demo--full' : ''}` },
    h('div', { class: `cl-demo__stage${opts.col ? ' cl-demo__stage--col' : ''}`, 'data-inert': opts.inert ? 'true' : null }, nodes),
    h('figcaption', { class: 'cl-demo__cap' }, caption));
  const box = (w, node) => h('div', { class: 'cl-box', style: `width:${w}px` }, node);
  const frame = (cls, node) => h('div', { class: `cl-frame ${cls || ''}`.trim() }, node);
  /* sec:一節。states = 清單「狀態」欄原文;滑過、聚焦、按下由操作觸發,不另做靜態示範 */
  const sec = (name, api, file, variants, states, ...demos) => {
    const ops = states.split('、').filter((s) => ['滑過', '聚焦', '按下'].includes(s));
    return h('section', { class: 'cl-sec', id: `cl-${api}`, 'data-component': name },
      h('div', { class: 'cl-sec__head' }, UI.sectionHeader({ title: name }), h('code', { class: 'cl-sec__api' }, `UI.${api}`), h('code', { class: 'cl-sec__file' }, `components/${file}`)),
      h('p', { class: 'cl-sec__meta' }, `變體:${variants}`),
      h('p', { class: 'cl-sec__meta' }, `狀態(清單):${states}${ops.length ? `。${ops.join('、')}由操作觸發,不另做靜態示範` : ''}`),
      h('div', { class: 'cl-sec__body' }, demos));
  };
  /* 要觸發才出現的組件:放一顆按鈕,點了才開 */
  const trigger = (label, open) => UI.button({ label, variant: 'secondary', size: 'sm', onClick: open });

  /* ── 示範資料(MOCK,不依登入狀態) ── */
  const games = MOCK.games, catGroup = (g) => ((MOCK.categories || []).find((c) => c.category === g.category) || {}).group;
  const gHot = games.find((g) => g.tag === 'hot' && catGroup(g) === 'casino') || games[0];
  const gNew = games.find((g) => g.tag === 'new' && catGroup(g) === 'casino') || games[1];
  const gPlain = games.find((g) => !g.tag && catGroup(g) === 'casino') || games[2];
  const gSport = games.find((g) => catGroup(g) === 'sports') || games[3];
  const promo = (id) => MOCK.promos.find((p) => p.content_id === id) || MOCK.promos[0];
  const banners = UI.promos.banners('home.banner').slice(0, 6); /* 經 UI.promos 取(判定只有一份);訪客看得到的版位內容 */
  const p = UI.lobby.providerCards('slots')[0]; /* 供應商卡的示範資料:經 UI.lobby.providerCards 取 */
  const levels = MOCK.vipLevels;
  const coins = ['USDT', 'BTC', 'ETH', 'XRP', 'DOGE', 'SOL', 'UNI', 'BNB', 'TRX', 'THB']; /* CoinIcon 示範:10 個幣種代碼(圖檔 assets/coins/) */
  const lv = (n) => levels.find((x) => x.vip_level === n) || levels[0];
  const modalBody = (text) => h('p', null, text);
  /* openModal:開一個示範彈窗,底部放「關閉」(依 opts 決定要不要底部區) */
  const openModal = (title, opts = {}) => () => {
    let m;
    const actions = opts.noFoot ? [] : [UI.button({ label: '關閉', variant: 'secondary', onClick: () => m.close() })];
    m = UI.modal({ title, body: modalBody(opts.text || '這是示範內容。按 Esc、點遮罩或右上角關閉。'), actions, side: opts.side, head: opts.head, pc: opts.pc, headActions: opts.headActions });
    return m;
  };
  const guardOf = (el) => { const t = setInterval(() => { if (!el.isConnected) { clearInterval(t); if (el.destroy) el.destroy(); } }, 2000); return el; };

  /* ── 各組件的示範(依 registry/components.md「組件」表順序) ── */
  const sections = [
    sec('Art', 'art', 'art.js', 'SIZE:tile、promo、entry;第三參數為大類構圖', '—',
      demo('tile(2:3)', box(120, h('div', { class: 'cl-ratio cl-ratio--tile' }, UI.art('demo', 'tile', 'slots')))),
      demo('promo(16:9)', box(220, h('div', { class: 'cl-ratio cl-ratio--promo' }, UI.art('demo', 'promo', 'live')))),
      demo('entry(2:1)', box(200, h('div', { class: 'cl-ratio cl-ratio--entry' }, UI.art('demo', 'entry', 'fish')))),
      demo('tile 的各種構圖:slots、live、fish、cards、sports、esports、lottery、mini', ['slots', 'live', 'fish', 'cards', 'sports', 'esports', 'lottery', 'mini'].map((c) => box(72, h('div', { class: 'cl-ratio cl-ratio--tile' }, UI.art('demo', 'tile', c)))))),

    sec('BackBar', 'backBar', 'back-bar.js', '—(參數 fallback、label)', '—',
      demo('預設文字(示範中點擊被擋下,不會返回)', UI.backBar({ fallback: here }), { inert: true }),
      demo('自訂 label', UI.backBar({ fallback: here, label: '回上一頁' }), { inert: true })),

    sec('Badge', 'badge', 'badge.js', 'tone:neutral、brand、hot、new;success、warning、danger(狀態);num', '—',
      demo('neutral、brand、hot、new', ['neutral', 'brand', 'hot', 'new'].map((tone) => UI.badge({ label: tone, tone }))),
      demo('狀態色調:success、warning、danger(交易與投注紀錄的狀態標籤;new 的意思是「新」,狀態不用它)', ['success', 'warning', 'danger'].map((tone) => UI.badge({ label: tone, tone }))),
      demo('num:數字用等寬字', [UI.badge({ label: '12.5x', tone: 'brand', num: true }), UI.badge({ label: '99', num: true })]),
      demo('活動階段標籤(REQ-0079):已結束用 neutral、即將開始用 hot;進行中不加標籤', [UI.badge({ label: '已結束', tone: 'neutral' }), UI.badge({ label: '即將開始', tone: 'hot' })])),

    sec('BannerCarousel', 'bannerCarousel', 'banner-carousel.js', '單張(perView 1);多張(perView 大於 1,桌面一次 2.3 張,有底圖與 viewport)', '聚焦、目前',
      demo('單張,輪播點的目前項為 is-active(示範把自動播放間隔拉長)', h('div', { class: 'cl-wide cl-contain' }, UI.bannerCarousel(banners.slice(0, 3), { interval: 3600000 })), { col: true }),
      demo('多張 perView 2.3(寬度 960 以上才一次顯示多張,手機同單張)', h('div', { class: 'cl-wide cl-contain' }, UI.bannerCarousel(banners, { interval: 3600000, perView: 2.3 })), { col: true })),

    sec('Button', 'button', 'button.js', 'variant:primary、secondary、ghost;size:sm、md、lg;純圖示;full;dot;count', '一般、滑過、聚焦、按下、停用',
      demo('variant:primary、secondary、ghost', [UI.button({ label: '主要按鈕' }), UI.button({ label: '次要按鈕', variant: 'secondary' }), UI.button({ label: '幽靈按鈕', variant: 'ghost' })]),
      demo('size:sm、md、lg', ['sm', 'md', 'lg'].map((size) => UI.button({ label: size, size }))),
      demo('帶圖示', [UI.button({ label: '存款', icon: 'plus' }), UI.button({ label: '搜尋', icon: 'search', variant: 'secondary' }), UI.button({ label: '複製', icon: 'copy', variant: 'ghost', size: 'sm' })]),
      demo('純圖示(沒有 label):primary、secondary、ghost;sm、lg', [UI.button({ icon: 'plus', ariaLabel: '新增' }), UI.button({ icon: 'search', variant: 'secondary', ariaLabel: '搜尋' }), UI.button({ icon: 'bell', variant: 'ghost', ariaLabel: '通知' }), UI.button({ icon: 'close', variant: 'ghost', size: 'sm', ariaLabel: '關閉' }), UI.button({ icon: 'menu', variant: 'secondary', size: 'lg', ariaLabel: '選單' })]),
      demo('full:撐滿容器寬度', box(280, UI.button({ label: '滿版按鈕', full: true }))),
      demo('dot:紅點(通知中心未讀)', [UI.button({ icon: 'bell', variant: 'ghost', ariaLabel: '通知', dot: true }), UI.button({ label: '通知', icon: 'bell', variant: 'secondary', dot: true })]),
      demo('count:右上角數量(空字串不顯示);UI.button.setCount 就地更新', (() => {
        const b = UI.button({ label: '獎勵', icon: 'gift', variant: 'secondary', count: '3' });
        let n = 3;
        return [b, UI.button({ label: '數量 +1', variant: 'ghost', size: 'sm', onClick: () => { n += 1; UI.button.setCount(b, String(n)); } }), UI.button({ label: '清除', variant: 'ghost', size: 'sm', onClick: () => { n = 0; UI.button.setCount(b, ''); } })];
      })()),
      demo('停用:primary、secondary、ghost', [UI.button({ label: '主要', disabled: true }), UI.button({ label: '次要', variant: 'secondary', disabled: true }), UI.button({ label: '幽靈', variant: 'ghost', disabled: true })]),
      demo('href:渲染成連結(示範網址為本頁)', UI.button({ label: '連結按鈕', href: here, variant: 'secondary' }))),

    sec('Callout', 'callout', 'callout.js', '—(有無說明、有無按鈕;條列 items)', '—',
      demo('標題、說明與按鈕(onClick)', h('div', { class: 'cl-wide' }, UI.callout({ title: '邀請好友', desc: '好友完成註冊與驗證後,雙方都有回饋。', cta: { label: '前往', onClick: toast('示範提示') } }))),
      demo('自訂圖示;按鈕為連結', h('div', { class: 'cl-wide' }, UI.callout({ icon: 'shield', title: '完成身分驗證', desc: '驗證後可使用全部功能。', cta: { label: '去驗證', href: here } }))),
      demo('只有標題、沒有按鈕', h('div', { class: 'cl-wide' }, UI.callout({ title: '只有標題的提示' }))),
      demo('條列變體(items):說明一條一行,沒有按鈕', h('div', { class: 'cl-wide' }, UI.callout({ icon: 'shield', title: '注意事項', items: ['只接受 TRC20 網路的 USDT,轉到其他網路將無法找回。', '最低存款額為 10 USDT,低於此額度不會入帳。', '需 20 次區塊確認後入帳。'] })))),

    sec('CatGrid', 'catGrid', 'cat-grid.js', 'items 每項 key、label、icon、img、href', '一般、滑過、聚焦、目前',
      demo('八格大類入口;UI.setNavActive 標示目前格(is-active,只換外框)', (() => {
        const g = UI.catGrid({ items: UI.lobby.gridItems() });
        UI.setNavActive(g, 'grid-slots');
        return h('div', { class: 'cl-box', style: 'width:280px' }, g);
      })())),

    sec('ChatBubble', 'chatBubble', 'chat-bubble.js', 'sender:member(靠右)、agent(靠左);輸入中(typing)', '一般、載入中',
      demo('member 與 agent(一般)', h('div', { class: 'cl-wide support-chat' }, [UI.chatBubble({ sender: 'agent', text: '您好,我是在線客服,請問需要什麼協助?' }), UI.chatBubble({ sender: 'member', text: '如何存款?' })]), { col: true }),
      demo('輸入中(三個點)', h('div', { class: 'cl-wide support-chat' }, UI.chatBubble({ sender: 'agent', typing: true })), { col: true }),
      demo('長文字自動換行(最大寬度 82%)', h('div', { class: 'cl-wide support-chat' }, UI.chatBubble({ sender: 'agent', text: '到「錢包」選擇幣種與網路或通道,建立存款單後,依單上的資訊完成付款,到帳後可在交易紀錄查看。' })), { col: true })),

    sec('Challenge', 'challenge', 'challenge.js', 'level:light(滑塊拼圖,可改文字題)、strong(限時文字題)', '一般、聚焦、按下、目前',
      demo('light:滑塊拼圖;拖動滑塊把拼圖塊移到缺口(相差 6px 內放開才通過);聚焦滑塊後 ←、→ 移動(Shift 加大),Enter 或空白鍵放開判定', box(320, guardOf(UI.challenge({ level: 'light', onResult: (r) => { if (r.result === 'passed') UI.toast('示範:驗證通過'); } })))),
      demo('沒對準:放開時沒對準,滑塊與拼圖塊回起點、顯示提示並換題(示範直接呼叫放開判定)', box(320, guardOf((() => { const c = UI.challenge({ level: 'light', random: () => 0.5 }); c.puzzle.release(); return c; })()))),
      demo('is-passed:通過後的外觀,拼圖塊貼齊缺口(示範直接對準放開;實際由組件在通過時加上)', box(320, guardOf((() => { const c = UI.challenge({ level: 'light', random: () => 0.5 }); c.puzzle.align(); return c; })()))),
      demo('strong:限時文字題(答錯顯示錯誤並換題)', box(320, guardOf(UI.challenge({ level: 'strong' }))))),

    sec('Checkbox', 'checkbox', 'checkbox.js', '—', '一般、聚焦、目前',
      demo('未勾選、已勾選(目前)', [UI.checkbox({ label: '未勾選', name: 'demo_a' }), UI.checkbox({ label: '已勾選', name: 'demo_b', checked: true })])),

    sec('CodeInput', 'codeInput', 'code-input.js', '長度 length(預設 6)', '一般、聚焦、錯誤',
      demo('預設 6 格', UI.codeInput({ label: '驗證碼', name: 'demo_code6' })),
      demo('length: 4', UI.codeInput({ label: '4 位數驗證碼', name: 'demo_code4', length: 4 })),
      demo('錯誤:setError(訊息),加 is-error', (() => { const c = UI.codeInput({ label: '驗證碼', name: 'demo_code_err' }); c.setValue('123'); c.setError('驗證碼不正確'); return c; })())),

    sec('CoinIcon', 'coinIcon', 'coin-icon.js', 'size:14、16、20、24(預設 16);代碼不在已知清單用替代圖', '—',
      demo('10 個幣種(size 24)', h('div', { class: 'cl-coins' }, coins.map((c) => UI.coinIcon({ code: c, size: 24 })))),
      demo('size 20', h('div', { class: 'cl-coins' }, coins.map((c) => UI.coinIcon({ code: c, size: 20 })))),
      demo('size 16(預設)與 14(頂部列第 2 級用)', h('div', { class: 'cl-coins' }, [...coins.map((c) => UI.coinIcon({ code: c })), ...coins.map((c) => UI.coinIcon({ code: c, size: 14 }))])),
      demo('代碼不在已知清單(或沒有代碼)用替代圖;size 不在 14、16、20、24 時當 16', h('div', { class: 'cl-coins' }, [UI.coinIcon({ code: 'XYZ', size: 24 }), UI.coinIcon({ size: 24 }), UI.coinIcon({ code: 'USDT', size: 18 })]))),

    sec('CurrencyCard', 'currencyCard', 'currency-card.js', '有無「當前」標記(只有圖標與金額,沒有說明、沒有按鈕、不能點);沒有代碼標題,「當前」標記貼右上角邊框,金額列是幣種圖標加數字,字級依字元數(14 字元以上縮小,不折行)', '一般、目前',
      demo('一般(只有圖標與金額)', box(260, UI.currencyCard({ code: 'BTC', amount: 0.0123 }))),
      demo('目前(current:顯示「當前」標記、is-current)', box(260, UI.currencyCard({ code: 'USDT', amount: 842.5, current: true }))),
      demo('長金額 999,999,999.99(14 字元,字級 --fs-18,一行)', [box(220, UI.currencyCard({ code: 'USDT', amount: 999999999.99 })), box(220, UI.currencyCard({ code: 'USDT', amount: 999999999.99, current: true }))]),
      demo('長金額 999,999,999.999999(18 字元,字級 --fs-14,一行)', [box(220, UI.currencyCard({ code: 'TRX', amount: 999999999.999999 })), box(220, UI.currencyCard({ code: 'TRX', amount: 999999999.999999, current: true }))])),

    sec('EmptyState', 'emptyState', 'empty-state.js', '有無按鈕(action: { label, onClick });多按鈕(actions)', '—',
      demo('圖示、說明與按鈕(篩選後沒有結果)', box(320, UI.emptyState({ icon: 'search', title: '沒有符合條件的紀錄', action: { label: '清除篩選', onClick: toast('示範:清除篩選') } }))),
      demo('沒有按鈕(沒傳 action)', box(320, UI.emptyState({ icon: 'receipt', title: '目前沒有內容' }))),
      demo('多按鈕變體(actions):第一顆主要、其餘次要(存款到帳後的結果)', box(320, UI.emptyState({ icon: 'check', title: '存款已到帳,餘額已更新', actions: [{ label: '查看交易紀錄', onClick: toast('示範:查看交易紀錄') }, { label: '返回錢包', onClick: toast('示範:返回錢包') }] }))),
      demo('多按鈕變體,只有一顆(存款失敗或已取消)', box(320, UI.emptyState({ icon: 'close', title: '存款失敗,餘額沒有變動', actions: [{ label: '重新存款', onClick: toast('示範:重新存款') }] })))),

    sec('FabGroup', 'fabGroup', 'fab.js', '—(有無紅點 has-dot;label 可為字串或函式)', '一般、滑過、聚焦、按下',
      demo('一顆按鈕(沒有紅點)', frame('cl-frame--fab', UI.fabGroup([{ label: '客服', icon: 'headset', onClick: toast('示範:客服') }]))),
      demo('has-dot 紅點;label 為函式', frame('cl-frame--fab', UI.fabGroup([{ label: () => '客服', icon: 'headset', dot: true, onClick: toast('示範:客服') }])))),

    sec('FileUpload', 'fileUpload', 'file-upload.js', '預設(標籤、說明、選擇或重選與移除按鈕、已選時縮圖與檔名、錯誤訊息);唯讀預覽(variant: \'preview\',只有縮圖與檔名,沒有按鈕與檔案輸入,給確認頁用)', '一般、聚焦、目前、停用、錯誤',
      demo('一般(還沒選):標籤、說明、選擇檔案按鈕', box(320, UI.fileUpload({ label: '證件正面', hint: '支援 JPG、PNG,每張 10 MB 以內', accept: 'image/jpeg,image/png', name: 'demo_file1' }))),
      demo('目前(已選,is-active):縮圖、檔名、重選與移除;預覽網址由呼叫端給,組件不建立也不釋放', box(320, UI.fileUpload({ label: '證件正面', hint: '支援 JPG、PNG,每張 10 MB 以內', name: 'demo_file2', value: { name: 'front.png', url: 'assets/two-factor-demo.svg' } }))),
      demo('錯誤(is-error):訊息在下方', box(320, UI.fileUpload({ label: '證件反面', hint: '支援 JPG、PNG,每張 10 MB 以內', name: 'demo_file3', error: '只接受 JPG 或 PNG 圖片' }))),
      demo('停用:按鈕停用、整塊變淡(aria-disabled)', box(320, UI.fileUpload({ label: '手持證件自拍', hint: '支援 JPG、PNG,每張 10 MB 以內', name: 'demo_file4', disabled: true }))),
      demo('唯讀預覽變體(preview):只有縮圖與檔名,沒有按鈕(確認頁用)', box(320, UI.fileUpload({ label: '證件正面', variant: 'preview', value: { name: 'front.png', url: 'assets/two-factor-demo.svg' } })))),

    sec('Footer', 'footer', 'footer.js', '—', '一般、滑過、聚焦',
      demo('頁尾(連結點了被擋下;獎勵、提示類按鈕照常運作)', h('div', { class: 'cl-wide' }, UI.footer()), { col: true })),

    sec('GameTile', 'gameTile', 'game-tile.js', '娛樂城(只有圖)、體育或電競(圖加底部名稱與供應商);tag:hot、new;opts.hideTag', '滑過、聚焦、按下',
      demo('娛樂城 + 熱門角標', box(140, UI.gameTile(gHot))),
      demo('娛樂城 + 新遊戲角標', box(140, UI.gameTile(gNew))),
      demo('娛樂城、沒有角標', box(140, UI.gameTile(gPlain))),
      demo('hideTag:有 tag 但不畫角標', box(140, UI.gameTile(gHot, { hideTag: true }))),
      demo('體育(疊名稱與供應商)', box(140, UI.gameTile(gSport)))),

    sec('Icon', 'icon', 'icon.js', 'variant:line、solid;size;名稱不存在退回 grid', '—',
      demo('UI.iconNames 全部名稱:線條(line)', UI.iconNames.map((n) => h('span', { class: 'cl-icon', title: n }, UI.icon(n, 24, 'line'), h('small', null, n))), { col: false }),
      demo('同一批名稱:實心(solid;沒有實心的名稱退回 line)', UI.iconNames.map((n) => h('span', { class: 'cl-icon', title: n }, UI.icon(n, 24, 'solid'), h('small', null, n)))),
      demo('size:16、20(預設)、32、48', [16, 20, 32, 48].map((s) => UI.icon('trophy', s))),
      demo('不存在的名稱退回 grid', UI.icon('not-exist', 24))),

    sec('IconPaths', 'iconPaths', 'icon-paths.js', '—(資料檔:名稱→線條與實心各兩條路徑)', '—',
      demo(`UI.iconPaths 共 ${Object.keys(UI.iconPaths).length} 個名稱;下列為只有單一變體的名稱`, h('code', { class: 'num' }, Object.keys(UI.iconPaths).filter((k) => !(UI.iconPaths[k].line && UI.iconPaths[k].solid)).join('、') || '(每個名稱都有線條與實心)'))),

    sec('Input', 'input', 'input.js', '前置圖示、提示、隱藏標籤、型別、金額欄(amount、scale、setScale)、更新說明文字(setHint)', '一般、聚焦、錯誤',
      demo('label + placeholder', box(260, UI.input({ label: '輸入框', placeholder: '範例文字', name: 'demo_in1' }))),
      demo('hint 提示文字', box(260, UI.input({ label: '電子郵件', placeholder: 'name@example.com', hint: '我們不會公開你的信箱', name: 'demo_in2' }))),
      demo('icon 前置圖示', box(260, UI.input({ label: '搜尋', icon: 'search', placeholder: '搜尋遊戲', name: 'demo_in3' }))),
      demo('有預設值;type: password', [box(200, UI.input({ label: '有預設值', value: '已填入的文字', name: 'demo_in4' })), box(200, UI.input({ label: '密碼', type: 'password', value: 'secret', name: 'demo_in5' }))]),
      demo('錯誤:setError(訊息),加 is-error', box(260, (() => { const i = UI.input({ label: '帳號', value: 'ab', name: 'demo_in6' }); i.setError('至少 4 個字元'); return i; })())),
      demo('hideLabel:標籤只給輔助技術', box(260, UI.input({ label: '隱藏標籤', hideLabel: true, placeholder: '看不到標籤,仍有輔助名稱', name: 'demo_in7' }))),
      demo('amount + scale 2(金額欄形態,如 USDT):只能打數字與一個小數點、小數最多 2 位、整數最多 9 位;貼上超過的部分截掉不進位,不顯示錯誤', box(260, UI.input({ label: '金額(2 位小數)', amount: true, scale: 2, placeholder: '0.00', autocomplete: 'off', name: 'demo_in8' }))),
      demo('setHint(文字):就地換說明文字,沒有說明時建立在輸入框之後、錯誤訊息之前,空字串移除;輸入值與錯誤不受影響', (() => {
        const i = UI.input({ label: '金額(說明可更新)', amount: true, scale: 2, placeholder: '0.00', autocomplete: 'off', name: 'demo_in10' });
        let k = 0;
        return [box(260, i), UI.button({ label: 'setHint(換文字)', size: 'sm', variant: 'secondary', onClick: () => { k += 1; i.setHint('可出款金額 ' + (k * 100) + '.00 USDT'); } }), UI.button({ label: 'setHint(空字串)', size: 'sm', variant: 'secondary', onClick: () => i.setHint('') })];
      })()),
      demo('amount + scale 6(如 BTC);setScale(n) 改位數並截掉多餘小數', (() => {
        const i = UI.input({ label: '金額(位數可切換)', amount: true, scale: 6, placeholder: '0.000000', autocomplete: 'off', value: '1.234567', name: 'demo_in9' });
        return [box(260, i), UI.button({ label: 'setScale(2)', size: 'sm', variant: 'secondary', onClick: () => i.setScale(2) }), UI.button({ label: 'setScale(6)', size: 'sm', variant: 'secondary', onClick: () => i.setScale(6) })];
      })())),

    sec('Link', 'link', 'link.js', 'newTab(另開分頁,加 target 與 rel)', '一般、滑過、聚焦',
      demo('一般;newTab(示範網址為本頁,點擊被擋下)', h('p', null, '文字中的', UI.link({ label: '行內連結', href: here }), '與', UI.link({ label: '另開分頁連結', href: here, newTab: true }), '。'))),

    sec('ListItem', 'listItem', 'list-item.js', '標籤 a、button、div;未讀;aside(右側兩行靠右);detail(名稱—值的詳情列);lead(前置節點,例:幣種圖標)與 ariaLabel(輔助名稱)', '一般、滑過、聚焦、目前',
      demo('a(href):圖示、標題、說明、右側 meta', box(360, UI.listItem({ icon: 'user', title: '個人資料', desc: '姓名、聯絡方式', meta: '3/5', href: here }))),
      demo('button(onClick)', box(360, UI.listItem({ icon: 'bell', title: '通知中心', onClick: toast('示範:通知') }))),
      demo('div(沒有連結、沒有 onClick,沒有右側箭頭)', box(360, UI.listItem({ icon: 'shield', title: '安全等級', desc: '只讀資訊列', meta: '高' }))),
      demo('未讀(is-unread)', box(360, UI.listItem({ icon: 'megaphone', title: '新活動上線', desc: '點開查看', unread: true, onClick: toast('示範:通知') }))),
      demo('trailing 節點、chevron: false', box(360, UI.listItem({ icon: 'wallet', title: '當前幣種', trailing: UI.badge({ label: '當前', tone: 'brand' }), chevron: false, onClick: toast('示範:幣種') }))),
      demo('lead(前置節點:幣種圖標)加 ariaLabel(輔助名稱與滑鼠停留提示);標題只有數字', box(360, UI.listItem({ lead: UI.coinIcon({ code: 'TRX', size: 20 }), title: '1,500.000000', ariaLabel: '1,500.000000 TRX', chevron: false, onClick: toast('示範:幣種') }))),
      demo('aside:右側兩行(上行金額、下行狀態標籤);button', box(360, UI.listItem({ icon: 'plus', title: '存款', desc: '2026-12-27 10:30', onClick: toast('示範:詳情'), aside: { top: ['+1,000.00 USDT'], bottom: UI.badge({ label: '已到帳', tone: 'success' }) } }))),
      demo('aside:上行放不下時分段折行(換匯)、topTone muted(失敗或已取消)', [box(300, UI.listItem({ icon: 'link', title: '換匯', desc: '2026-12-27 10:30', onClick: toast('示範:詳情'), aside: { top: ['1,000.00 USDT', '→ 0.015385 BTC'], bottom: UI.badge({ label: '已完成', tone: 'success' }) } })), box(360, UI.listItem({ icon: 'wallet', title: '提款', desc: '2026-12-26 09:00', onClick: toast('示範:詳情'), aside: { top: ['\u2212300.00 USDT'], topTone: 'muted', bottom: UI.badge({ label: '已拒絕', tone: 'danger' }) } }))]),
      demo('aside:topTone success(投注贏)', box(360, UI.listItem({ icon: 'slots', title: 'Fortune Tiger', desc: 'PG Soft · 2026-12-27 10:30', onClick: toast('示範:詳情'), aside: { top: '+50.00 USDT', topTone: 'success', bottom: UI.badge({ label: '贏', tone: 'success' }) } }))),
      demo('detail:名稱—值(div);長字串可斷行;trailing 放複製鈕', box(360, h('div', { class: 'li-group' }, UI.listItem({ detail: true, title: '狀態', meta: '已到帳' }), UI.listItem({ detail: true, title: '鏈上交易編號', meta: '4b1c9e07a3d85f62e1b09c47d3a8f5126ce0b7943a15d8f2e67c0b9a4d1e3f58', trailing: UI.button({ icon: 'copy', variant: 'ghost', size: 'sm', ariaLabel: '複製鏈上交易編號', onClick: toast('示範:複製') }) })))),
      demo('detail:連結(a),值用連結色', box(360, UI.listItem({ detail: true, title: '遊戲名稱', meta: 'Fortune Tiger', href: here }))),
      demo('iconVariant: solid', box(360, UI.listItem({ icon: 'gift', iconVariant: 'solid', title: '實心圖示', href: here }))),
      demo('目前(is-active,由呼叫端加類別)', box(360, (() => { const el = UI.listItem({ icon: 'globe', title: '繁體中文', chevron: false, onClick: toast('示範:語言') }); el.classList.add('is-active'); return el; })()))),

    sec('Logo', 'logo', 'logo.js', 'variant:top(只有一種)', '—',
      demo('top(點擊被擋下,平常回首頁)', UI.logo({ variant: 'top' }), { inert: true })),

    sec('MemberCard', 'memberCard', 'member-card.js', '—(沒有變體;用示範會員資料,不依登入狀態)', '滑過、聚焦',
      demo('會員資訊卡(整張錢包區塊為連結,點擊被擋下;複製 UID 會提示)', box(360, UI.memberCard()))),

    sec('Modal', 'modal', 'modal.js', '預設、side:left、side:top、head:false、pc:right、pc:center + side:top、headActions、side:center', '一般',
      demo('預設(手機底部抽屜、桌面置中)', trigger('開啟預設', openModal('預設彈窗'))),
      demo('side: left(左側抽屜,選單用)', trigger('開啟 left', openModal('左側抽屜', { side: 'left', noFoot: true }))),
      demo('side: top(從最上緣展開)', trigger('開啟 top', openModal('頂部展開', { side: 'top' }))),
      demo('side: center(所有寬度置中)', trigger('開啟 center', openModal('置中彈窗', { side: 'center' }))),
      demo('head: false(沒有標題列與關閉鈕,用 Esc、遮罩或底部按鈕關閉)', trigger('開啟 無標題列', openModal('無標題列', { head: false }))),
      demo('pc: right(桌面右側抽屜,手機同預設)', trigger('開啟 pc right', openModal('右側抽屜', { pc: 'right', noFoot: true }))),
      demo('pc: center + side: top(獎勵彈窗:桌面置中、手機頂部下展,沒有底部區)', trigger('開啟 pc center', openModal('獎勵彈窗形態', { pc: 'center', side: 'top', noFoot: true }))),
      demo('headActions:標題列右側動作(關閉鈕之前)', trigger('開啟 headActions', () => {
        let m; m = UI.modal({ title: '標題列動作', body: modalBody('標題列右側有一個額外按鈕。'), actions: [UI.button({ label: '關閉', variant: 'secondary', onClick: () => m.close() })], headActions: [UI.button({ icon: 'check', variant: 'ghost', size: 'sm', ariaLabel: '示範動作', onClick: toast('示範:標題列動作') })] });
      })),
      demo('回傳物件:setBody、setActions', trigger('開啟並換內容', () => {
        let m; m = UI.modal({ title: '換內容', body: modalBody('原本的內容'), actions: [UI.button({ label: '換掉內容與按鈕', onClick: () => { m.setBody(modalBody('已換成新的內容')); m.setActions([UI.button({ label: '關閉', variant: 'secondary', onClick: () => m.close() })]); } })] });
      }))),

    sec('NavGroup', 'navGroup', 'nav-group.js', '—(目前沒有使用處)', '一般、滑過、聚焦、目前、展開',
      demo('收合(open: false)與展開(open: true);點標題列切換', h('div', { class: 'cl-box cl-nav', style: 'width:240px' },
        UI.navGroup({ key: 'g1', label: '收合的群組', icon: 'grid', items: [{ key: 'g1a', label: '子項一', icon: 'play', href: here }, { key: 'g1b', label: '子項二', icon: 'play', href: here }] }),
        UI.navGroup({ key: 'g2', label: '展開的群組', icon: 'gift', open: true, items: [{ key: 'g2a', label: '子項一', icon: 'play', href: here }, { key: 'g2b', label: '子項二', icon: 'play', href: here }] }))),
      demo('目前:子項為目前頁時 UI.setNavActive 自動展開並標示標題列(has-active);UI.navGroupToggle 可程式切換', (() => {
        const root = h('div', { class: 'cl-box cl-nav', style: 'width:240px' },
          UI.navGroup({ key: 'g3', label: '含目前項的群組', icon: 'trophy', items: [{ key: 'g3a', label: '子項一', icon: 'play', href: here }, { key: 'g3b', label: '子項二', icon: 'play', href: here }] }));
        UI.setNavActive(root, 'g3b');
        return root;
      })())),

    sec('NavItem', 'navItem', 'nav-item.js', 'variant:row、stack、sub', '一般、滑過、聚焦、目前',
      demo('row(側欄);第二個為目前(is-active)', (() => {
        const root = h('div', { class: 'cl-box cl-nav', style: 'width:240px' }, [UI.navItem({ key: 'r1', label: '首頁', icon: 'home', href: here }), UI.navItem({ key: 'r2', label: '活動(目前)', icon: 'gift', href: here }), UI.navItem({ key: 'r3', label: '按鈕型(onClick)', icon: 'bell', onClick: toast('示範:導覽') })]);
        UI.setNavActive(root, 'r2');
        return root;
      })()),
      demo('stack(手機底部導覽);第一個為目前', (() => {
        const root = h('div', { class: 'cl-stack' }, [UI.navItem({ key: 's1', label: '首頁', icon: 'home', href: here, variant: 'stack' }), UI.navItem({ key: 's2', label: '活動', icon: 'gift', href: here, variant: 'stack' }), UI.navItem({ key: 's3', label: '選單', icon: 'menu', variant: 'stack', onClick: toast('示範:選單') })]);
        UI.setNavActive(root, 's1');
        return root;
      })()),
      demo('sub(群組子項);第一個為目前', (() => {
        const root = h('div', { class: 'cl-box cl-nav', style: 'width:240px' }, [UI.navItem({ key: 'b1', label: '子項一', icon: 'play', href: here, variant: 'sub' }), UI.navItem({ key: 'b2', label: '子項二', icon: 'play', href: here, variant: 'sub' })]);
        UI.setNavActive(root, 'b1');
        return root;
      })()),
      demo('UI.navMenu(UI.lobby.menuItems().main):依選單定義建出整份清單(PC 與 H5 側導航共用)', h('div', { class: 'cl-box cl-nav', style: 'width:240px' }, UI.navMenu(UI.lobby.menuItems().main)))),

    sec('Progress', 'progress', 'progress.js', '有無標記線(mark、markLabel)', '—',
      demo('label + valueText,45%', box(320, UI.progress({ value: 45, label: '距離 VIP3', valueText: '45%' }))),
      demo('只有條(沒有 label 與數字)', box(320, UI.progress({ value: 70 }))),
      demo('0% 與 100%', [box(150, UI.progress({ value: 0, label: '起點' })), box(150, UI.progress({ value: 100, label: '完成' }))]),
      demo('mark:標記線(例如保級線),markLabel 為說明', box(320, UI.progress({ value: 60, label: '保級進度', valueText: '60%', mark: 40, markLabel: '保級線' })))),

    sec('PromoArt', 'promoArt', 'promo-art.js', 'kind:banner、plain;tone:light、dark、none', '—',
      demo('banner + tone: light(白字、疊文字區塊)', box(300, h('div', { class: 'cl-ratio cl-ratio--banner' }, UI.promoArt({ kind: 'banner', src: promo('P-WELCOME').image_url, tone: 'light', kicker: '存款', title: '新會員禮遇', sub: '完成註冊後參加', cta: '查看活動' })))),
      demo('banner + tone: dark(深字)', box(300, h('div', { class: 'cl-ratio cl-ratio--banner' }, UI.promoArt({ kind: 'banner', src: promo('P-WEEKLY').image_url, tone: 'dark', kicker: '每週', title: '週週回饋', sub: '有效投注加碼', cta: '查看活動' })))),
      demo('banner + tone: none(圖已含文字,不畫文字區塊)', box(300, h('div', { class: 'cl-ratio cl-ratio--banner' }, UI.promoArt({ kind: 'banner', src: promo('P-VIP').image_url, tone: 'none', title: '無障礙名稱用' })))),
      demo('plain(只有圖,活動卡與詳情頂圖用)', box(300, h('div', { class: 'cl-ratio cl-ratio--banner' }, UI.promoArt({ kind: 'plain', src: promo('P-REFER').image_url }))))),

    sec('PromoCard', 'promoCard', 'promo-card.js', '—(圖區右上角有無標籤)', '滑過、聚焦',
      demo('沒有標籤', box(300, UI.promoCard(promo('P-WELCOME')))),
      demo('標籤:每週', box(300, UI.promoCard(promo('P-WEEKLY')))),
      demo('標籤:VIP 專屬', box(300, UI.promoCard(promo('P-VIP-DEPOSIT')))),
      demo('標籤:每月 + VIP 專屬', box(300, UI.promoCard(promo('P-VIP-BET'))))),

    sec('ProviderCard', 'providerCard', 'provider-card.js', '—(有圖、圖載入失敗或沒有圖)', '一般、滑過、聚焦、按下',
      demo('有標誌圖', box(180, UI.providerCard({ name: p.provider_name, image: p.image_url, count: p.count, href: here }))),
      demo('沒有圖:is-fallback 顯示名稱文字', box(180, UI.providerCard({ name: '無標誌供應商', count: 3, href: here }))),
      demo('圖載入失敗:改為 is-fallback', box(180, UI.providerCard({ name: '失敗示範', image: 'data:,', count: 5, href: here })))),

    sec('Rail', 'rail', 'rail.js', 'variant:tile、promo、vip;icon;more', '一般、滑過、聚焦',
      demo('tile + icon + 查看全部 + 「更多」卡', h('div', { class: 'cl-wide' }, UI.rail({ title: '熱門遊戲', icon: 'flame', linkLabel: '全部', href: here, variant: 'tile', items: games.slice(0, 8).map((g) => UI.gameTile(g)), more: { href: here, label: '更多' } })), { col: true }),
      demo('promo', h('div', { class: 'cl-wide' }, UI.rail({ title: '進行中活動', linkLabel: '全部活動', href: here, variant: 'promo', items: MOCK.promos.slice(0, 5).map((p) => UI.promoCard(p)) })), { col: true }),
      demo('vip', h('div', { class: 'cl-wide' }, UI.rail({ title: 'VIP 等級', variant: 'vip', items: [UI.vipLevelCard({ level: lv(0), state: 'unlocked' }), UI.vipLevelCard({ level: lv(1), state: 'current' }), UI.vipLevelCard({ level: lv(2), state: 'locked' }), UI.vipLevelCard({ level: lv(3), state: 'locked' })] })), { col: true })),

    sec('SectionHeader', 'sectionHeader', 'section-header.js', '—(有無圖示、查看全部連結、tools)', '一般、滑過、聚焦',
      demo('只有標題', h('div', { class: 'cl-wide' }, UI.sectionHeader({ title: '區塊標題' })), { col: true }),
      demo('icon(只有手機寬度顯示)+ 查看全部連結', h('div', { class: 'cl-wide' }, UI.sectionHeader({ title: '帶圖示與連結', icon: 'flame', linkLabel: '查看全部', href: here })), { col: true }),
      demo('tools:連結前的額外節點', h('div', { class: 'cl-wide' }, UI.sectionHeader({ title: '帶 tools', linkLabel: '查看全部', href: here, tools: UI.button({ icon: 'chevR', variant: 'ghost', size: 'sm', ariaLabel: '示範工具' }) })), { col: true })),

    sec('Select', 'select', 'select.js', '—(預設值、隱藏標籤)', '一般、聚焦、錯誤',
      demo('label + 選項', box(240, UI.select({ label: '遊戲商', name: 'demo_sel1', options: [{ value: '', label: '全部' }, { value: 'PG', label: 'PG Soft' }, { value: 'EVO', label: 'Evolution' }] }))),
      demo('value:預設選中第二項', box(240, UI.select({ label: '預設選中', name: 'demo_sel2', value: 'PG', options: [{ value: '', label: '全部' }, { value: 'PG', label: 'PG Soft' }, { value: 'EVO', label: 'Evolution' }] }))),
      demo('錯誤:setError(訊息),加 is-error', box(240, (() => { const x = UI.select({ label: '國家或地區', name: 'demo_sel4', options: [{ value: '', label: '請選擇' }, { value: 'TH', label: '泰國' }] }); x.setError('請選擇國家或地區'); return x; })())),
      demo('hideLabel', box(240, UI.select({ label: '隱藏標籤', hideLabel: true, name: 'demo_sel3', options: [{ value: 'a', label: '選項 A' }, { value: 'b', label: '選項 B' }] })))),

    sec('SideNav', 'sideNav', 'side-nav.js', '—(不接受參數;展開或收合由 app 的 data-collapsed 決定,見下方兩個示範)', '展開',
      demo('展開形態:同一個 UI.sideNav(),只把外層的 sidebar 類別換成示範用 cl-side(因為 .app[data-collapsed] 的收合規則掛在 .sidebar 上)', frame('cl-frame--side', (() => { const n = UI.sideNav(); n.classList.remove('sidebar'); n.classList.add('cl-side'); return n; })())),
      demo('原樣(帶 .sidebar):本頁的 .app 為收合,所以呈現收合形態(只留圖示)', frame('cl-frame--side cl-frame--side-collapsed', UI.sideNav())),
      demo('UI.sideTools():底部深淺色、語言兩顆按鈕(深淺色會切換整站主題)', box(240, UI.sideTools()))),

    sec('StatTile', 'statTile', 'stat-tile.js', '—(有無 hint)', '—',
      demo('label + value', box(180, UI.statTile({ label: 'RTP', value: '96.5%' }))),
      demo('含 hint', box(180, UI.statTile({ label: '遊戲商', value: 'PG Soft', hint: '示意備註' })))),

    sec('Steps', 'steps', 'steps.js', 'variant:list、row', '—',
      demo('list(直式);項目為字串', box(320, UI.steps({ items: ['註冊並登入', '完成身分驗證', '參加活動'] }))),
      demo('list;項目為 { title, desc }', box(320, UI.steps({ items: [{ title: '註冊並登入', desc: '使用手機或信箱' }, { title: '完成身分驗證', desc: '上傳證件' }] }))),
      demo('row(橫式)', h('div', { class: 'cl-wide' }, UI.steps({ variant: 'row', items: [{ title: '註冊', desc: '建立帳號' }, { title: '驗證', desc: '完成 KYC' }, { title: '存款', desc: '開始遊玩' }] })), { col: true })),

    sec('Tabs', 'tabs', 'tabs.js', 'variant:line、pill;fill(等寬填滿,可與 line、pill 並用);項目 dot、icon', '一般、滑過、聚焦、目前',
      demo('line;目前項為 is-active(可點、可用左右鍵)', UI.tabs({ label: 'line 示範', items: [{ value: 'all', label: '全部' }, { value: 'casino', label: '娛樂城' }, { value: 'sports', label: '體育' }] })),
      demo('pill', UI.tabs({ label: 'pill 示範', variant: 'pill', items: [{ value: 'all', label: '全部' }, { value: 'casino', label: '娛樂城' }, { value: 'sports', label: '體育' }] })),
      demo('line + fill', h('div', { class: 'cl-wide' }, UI.tabs({ label: 'line fill 示範', fill: true, items: [{ value: 'login', label: '登入' }, { value: 'register', label: '註冊' }] })), { col: true }),
      demo('pill + fill', h('div', { class: 'cl-wide' }, UI.tabs({ label: 'pill fill 示範', variant: 'pill', fill: true, items: [{ value: 'login', label: '登入' }, { value: 'register', label: '註冊' }] })), { col: true }),
      demo('項目 dot:紅點(has-dot,輔助名稱加「,有未讀」)', UI.tabs({ label: 'dot 示範', items: [{ value: 'a', label: '通知', dot: true }, { value: 'b', label: '公告' }] })),
      demo('項目 icon', UI.tabs({ label: 'icon 示範', variant: 'pill', items: [{ value: 'a', label: '首頁', icon: 'home' }, { value: 'b', label: '活動', icon: 'gift' }] }))),

    sec('TaskRow', 'taskRow', 'task-row.js', '標籤 a、div;有無進度條;有無按鈕', '一般、滑過、聚焦',
      demo('div + meta(金額)+ 按鈕', h('div', { class: 'cl-wide' }, UI.taskRow({ icon: 'gift', title: '每日簽到', desc: '連續簽到可得更多', meta: '+5 USDT', action: { label: '領取', onClick: toast('示範:領取') } })), { col: true }),
      demo('按鈕停用(action.disabled)', h('div', { class: 'cl-wide' }, UI.taskRow({ icon: 'gift', title: '已領取', desc: '明天再來', meta: '+5 USDT', action: { label: '已領取', disabled: true } })), { col: true }),
      demo('說明最多 2 行(REQ-0079):長說明在第 2 行省略,列高不變(窄寬也看得到領取期限)', h('div', { class: 'cl-wide' }, UI.taskRow({ icon: 'gift', title: '每月紅包', desc: '月累積有效投注達標後領取,領取期限 2026-12-31;逾期未領取的獎勵不再保留,請於期限前完成領取', meta: '+30 USDT', action: { label: '領取', onClick: toast('示範:領取') } })), { col: true }),
      demo('進度條(progress)', h('div', { class: 'cl-wide' }, UI.taskRow({ icon: 'target', title: '本週投注任務', progress: { percent: 40, label: '進度', text: '40%' } })), { col: true }),
      demo('a(href):整列可點', h('div', { class: 'cl-wide' }, UI.taskRow({ icon: 'trophy', title: '前往活動頁', desc: '整列是連結', href: here })), { col: true }),
      demo('UI.taskRow.list:清單容器,可視 3.2 條,自己捲動', h('div', { class: 'cl-wide' }, UI.taskRow.list([1, 2, 3, 4, 5].map((n) => UI.taskRow({ icon: 'gift', title: `任務 ${n}`, desc: '說明文字', meta: `+${n}`, action: { label: '前往', onClick: toast('示範:前往') } })))), { col: true })),

    sec('Toast', 'toast', 'toast.js', '可點(opts 為 { ms, onClick },整則是按鈕)', '一般、滑過、聚焦',
      demo('一般提示(預設 2.6 秒)', trigger('顯示提示', toast('這是一則輕提示'))),
      demo('ms:停留毫秒(5 秒)', trigger('顯示 5 秒', () => UI.toast('停留 5 秒', 5000))),
      demo('可點(onClick):整則是按鈕,點了先移除再執行', trigger('顯示可點提示', () => UI.toast('點我', { ms: 5000, onClick: () => UI.toast('已點擊提示') }))),
      demo('UI.soon():「即將開放」', trigger('即將開放', UI.soon('demo'))),
      demo('UI.copy(text, label):複製並提示', trigger('複製示範文字', () => UI.copy('示範文字', '示範文字')))),

    sec('VipBadge', 'vipBadge', 'vip-badge.js', '—(level 為等級物件或數字;loading:eager、lazy)', '—',
      demo('各等級徽章(36×36)', [0, 1, 2, 3, 5, 8].map((n) => UI.vipBadge({ level: lv(n) }))),
      demo('level 傳數字;loading: eager', UI.vipBadge({ level: 2, loading: 'eager' })),
      demo('圖載入失敗或沒有圖:is-fallback 改顯示等級數字', [UI.vipBadge({ level: { ...lv(4), badge_url: 'data:,' } }), UI.vipBadge({ level: { ...lv(6), badge_url: '' } })])),

    sec('VipLevelCard', 'vipLevelCard', 'vip-level-card.js', 'state:current、locked、unlocked、無;onSelect(可點選)', '一般、滑過、聚焦、目前',
      demo('state: unlocked(已解鎖)', box(280, UI.vipLevelCard({ level: lv(1), state: 'unlocked' }))),
      demo('state: current(目前等級,is-current)', box(280, UI.vipLevelCard({ level: lv(2), state: 'current' }))),
      demo('state: locked(待解鎖)', box(280, UI.vipLevelCard({ level: lv(3), state: 'locked' }))),
      demo('沒有 state(訪客)', box(280, UI.vipLevelCard({ level: lv(4) }))),
      demo('onSelect:可點選;選取中為 is-active(UI.vipLevelCard.select 切換)', (() => {
        const cards = [lv(5), lv(6)].map((l, i) => UI.vipLevelCard({ level: l, state: 'locked', selected: i === 0, onSelect: () => cards.forEach((c, k) => UI.vipLevelCard.select(c, k === i)) }));
        return cards.map((c) => box(280, c));
      })())),

    sec('VipPerkPanel', 'vipPerkPanel', 'vip-perk-panel.js', '—(依等級:保有、升級、新增)', '—',
      demo('level: 3(物件)', h('div', { class: 'cl-wide' }, UI.vipPerkPanel({ level: lv(3) })), { col: true }),
      demo('level: 6(傳數字)', h('div', { class: 'cl-wide' }, UI.vipPerkPanel({ level: 6 })), { col: true }),
      demo('level: 0(最低等級,沒有保有)', h('div', { class: 'cl-wide' }, UI.vipPerkPanel({ level: 0 })), { col: true })),

    sec('WalletChip', 'walletChip', 'wallet-chip.js', '有下拉(menu);menuClosed;level:0 完整數字、1 去小數、2 去小數並緊湊(級別由參數傳入,由 app.js 量測決定)', '一般、滑過、聚焦、展開',
      demo('沒有下拉(level 0:幣種圖標加完整數字,沒有代碼)', UI.walletChip({ amount: 842.5, code: 'USDT', onClick: toast('示範:錢包'), onDeposit: toast('示範:存款') })),
      demo('level 0:完整數字', UI.walletChip({ amount: 1500, code: 'TRX', level: 0, onClick: toast('示範:錢包'), onDeposit: toast('示範:存款') })),
      demo('level 1:去小數(無條件捨去,1,999.99 → 1,999)', UI.walletChip({ amount: 1999.99, code: 'USDT', level: 1, onClick: toast('示範:錢包'), onDeposit: toast('示範:存款') })),
      demo('level 2:去小數並緊湊(字級 12、圖標 14、間距與內距縮小);9 位整數', UI.walletChip({ amount: 999999999, code: 'TRX', level: 2, onClick: toast('示範:錢包'), onDeposit: toast('示範:存款') })),
      demo('有下拉(menu):寬 960 以上滑鼠移入或鍵盤聚焦才展開(is-open)', h('div', { class: 'cl-chip' }, UI.walletChip({ amount: 842.5, code: 'USDT', onClick: toast('示範:錢包'), onDeposit: toast('示範:存款'), menu: [UI.listItem({ lead: UI.coinIcon({ code: 'USDT', size: 20 }), title: '842.50', ariaLabel: '842.50 USDT,當前', chevron: false, trailing: UI.badge({ label: '當前', tone: 'brand' }) }), UI.listItem({ lead: UI.coinIcon({ code: 'BTC', size: 20 }), title: '0.012300', ariaLabel: '0.012300 BTC', chevron: false })] }))),
      demo('展開(is-open):示範直接加上展開類別(實際由滑鼠移入或鍵盤聚焦觸發)', h('div', { class: 'cl-chip' }, (() => { const g = UI.walletChip({ amount: 842.5, code: 'USDT', menu: [UI.listItem({ lead: UI.coinIcon({ code: 'USDT', size: 20 }), title: '842.50', ariaLabel: '842.50 USDT,當前', chevron: false, trailing: UI.badge({ label: '當前', tone: 'brand' }) }), UI.listItem({ lead: UI.coinIcon({ code: 'BTC', size: 20 }), title: '0.012300', ariaLabel: '0.012300 BTC', chevron: false })] }); g.classList.add('is-open'); const w = g.querySelector('.ui-wallet'); if (w) w.setAttribute('aria-expanded', 'true'); return g; })())),
      demo('menuClosed: true(一開始就是收起、等重新移入)', h('div', { class: 'cl-chip' }, UI.walletChip({ amount: 12, code: 'BTC', menuClosed: true, onClick: toast('示範:錢包'), onDeposit: toast('示範:存款'), menu: [UI.listItem({ lead: UI.coinIcon({ code: 'BTC', size: 20 }), title: '12.000000', ariaLabel: '12.000000 BTC', chevron: false })] })))),

    sec('WinTable', 'winTable', 'win-table.js', '—(內含 tabs pill:全部、娛樂城、體育)', '滑過、聚焦',
      demo('最近大獎(每 4 秒位移一筆;分頁籤切換只影響自己)', h('div', { class: 'cl-wide' }, UI.winTable()), { col: true })),
  ];

  /* 索引:依清單順序,按下去捲到該節(不改網址) */
  const jump = (el) => () => el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const index = h('nav', { class: 'cl-index', 'aria-label': '組件索引' }, sections.map((s) => UI.button({ label: s.dataset.component, variant: 'ghost', size: 'sm', onClick: jump(s) })));

  const root = h('div', { class: 'page' }, UI.backBar({ fallback: '#/me' }),
    h('header', null, h('h1', { class: 'page-title' }, 'Token 與組件庫'), h('p', { class: 'page-lead' }, '色票由 CSS 變數即時讀取。切換深淺色可確認兩套語意對映。組件庫列出 registry/components.md 全部組件的變體與狀態,示範都是呼叫同一份組件程式。'),
      h('p', { class: 'page-lead' }, UI.link({ label: '事件檢視頁(埋點事件與漏斗進度,開發用)', href: '#/events' }))),
    h('section', null, UI.sectionHeader({ title: '品牌色階 brand' }), scale('brand', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900])),
    h('section', null, UI.sectionHeader({ title: '灰階 gray' }), scale('gray', [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950])),
    h('section', null, UI.sectionHeader({ title: `組件庫(${sections.length} 個組件)` }), h('p', { class: 'page-lead' }, '點下方組件名稱捲到該節。示範區內的連結點了不會換頁。'), index),
    h('div', { class: 'cl-list' }, sections));
  /* 示範區內:連結點了只擋下預設行為(不換頁);data-inert 的舞台整個擋下(例如 BackBar 的返回) */
  root.addEventListener('click', (e) => {
    const stage = e.target.closest && e.target.closest('.cl-demo__stage');
    if (!stage) return;
    if (stage.dataset.inert === 'true') { e.preventDefault(); e.stopPropagation(); return; }
    if (e.target.closest('a[href]')) e.preventDefault();
  }, true);
  return root;
};
