/* 功能:客服對話視窗(REQ-0066)。Features.openSupport(opts):opts.entry(fab、footer_service、footer_business,埋點用)、opts.topic('business' 預選主題「業務合作」)。
   入口三個都開同一個視窗:右下浮動鈕(app.js)、頁尾「在線客服」「業務諮詢」(components/footer.js);訪客可用;視窗已開著時再呼叫不開第二個。
   視窗用 UI.modal(手機底部抽屜、桌面 pc:'right'),由上而下:主題 Badge(有主題時)、訊息區(role="log",只在這個節點追加氣泡、新訊息捲到底)、常見問題快捷鈕列(MOCK.support_faqs,6 題)、輸入列(UI.input + 送出鈕)。
   訊息存放 UI.state.support_messages({ sender: member / agent, text, sent_at },只在記憶體):關閉再開保留;登出時清空(登入不清,訪客時的對話登入後保留)。
   回覆(示意,固定內容):點常見問題 → 先出現「我」的題目,約 1 秒(REPLY_MS)後出現該題答案;自由輸入(去頭尾空白後 1~200 字,否則送出鈕停用)→ 約 1 秒後回固定一句。等待期間顯示「輸入中」氣泡;連續送出依序各回一則。
   視窗關閉時計時器不清:回覆照寫進訊息存放(只寫資料、不動畫面),重開可見;開啟時焦點進輸入框(UI.modal 預設會落在第一顆快捷鈕,所以由這裡自己設定)。
   文字:介面字串走 UI.t,常見問題的題目與答案走 UI.td(資料,旁表 data/mock-i18n.js);只有這裡會改 support_messages。載入順序:features/auth.js 之後。 */
window.Features = window.Features || {};
(function () {
  const { h } = UI;
  const REPLY_MS = 1000, MAX_LEN = 200;
  let current = null; /* 開著的視窗 { modal, log, typing } (同時只有一個) */
  let epoch = 0;      /* 每登出一次加 1:登出前送出、還沒送達的回覆到期時看到換代就丟棄 */
  let pending = 0;    /* 還沒回覆的訊息數(輸入中氣泡依它顯示;視窗關閉時照常計數,重開後接續) */

  const messages = () => (UI.state.support_messages = Array.isArray(UI.state.support_messages) ? UI.state.support_messages : []);
  const stamp = () => (UI.vip && UI.vip.clock ? UI.vip.clock() : new Date()).toISOString();
  const bubble = (m) => UI.chatBubble({ sender: m.sender, text: m.text });
  const toEnd = (log) => { log.scrollTop = log.scrollHeight; };

  /* 輸入中氣泡:永遠在訊息區最後一個;pending 大於 0 且視窗開著才存在 */
  function syncTyping() {
    if (!current) return;
    const { log } = current;
    if (current.typing) { current.typing.remove(); current.typing = null; }
    if (pending > 0) { current.typing = UI.chatBubble({ sender: 'agent', typing: true }); log.append(current.typing); }
    toEnd(log);
  }
  /* 寫一則訊息;視窗開著才追加氣泡(只在訊息區節點追加,不重畫整個視窗,輸入框焦點才不會掉) */
  function push(sender, text) {
    const m = { sender, text, sent_at: stamp() };
    messages().push(m);
    if (current && current.log.isConnected !== false) {
      if (current.typing) { current.typing.remove(); current.typing = null; }
      current.log.append(bubble(m));
      syncTyping();
    }
    return m;
  }
  /* 約 1 秒後客服回 text;期間顯示「輸入中」 */
  function reply(text) {
    pending += 1; syncTyping();
    const at = epoch; /* 登出後換代:還沒送達的回覆作廢(66-R-07) */
    setTimeout(() => { if (at !== epoch) return; pending = Math.max(0, pending - 1); push('agent', text); }, REPLY_MS);
  }

  /* 登出清空訊息(回呼登入時也會觸發,所以要判斷已登出才清);登入不清 */
  Features.onAuthChange(() => {
    if (UI.state.loggedIn) return;
    UI.state.support_messages = []; pending = 0; epoch += 1;
    if (current) { current.log.replaceChildren(); syncTyping(); }
  });

  Features.openSupport = function (opts) {
    if (current) return current.modal; /* 已經開著:不開第二個 */
    const o = opts && typeof opts === 'object' && !(opts.nodeType || opts.target) ? opts : {}; /* 防呆:點擊事件物件不當選項 */
    const business = o.topic === 'business';
    if (UI.track) UI.track('support_open', { entry: o.entry });
    /* 沒有訊息 → 先說歡迎語;業務諮詢再追問(最後一則已是追問就不重複) */
    if (!messages().length) push('agent', UI.t('support.welcome', '您好,我是在線客服,請問需要什麼協助?可點選下方常見問題,或直接輸入訊息。'));
    const ask = UI.t('support.business.ask', '請問貴公司名稱與合作需求?');
    const last = messages()[messages().length - 1];
    if (business && !(last && last.sender === 'agent' && last.text === ask)) push('agent', ask);

    const log = h('div', { class: 'support-log', role: 'log', 'aria-label': UI.t('support.log.aria', '對話內容') }, messages().map(bubble));
    const faqs = h('div', { class: 'support-faqs', role: 'group', 'aria-label': UI.t('support.faq.aria', '常見問題') },
      (MOCK.support_faqs || []).map((f) => UI.button({ label: UI.td(f.question), variant: 'secondary', size: 'sm', onClick: () => {
        if (UI.track) UI.track('support_faq_click', { faq_id: f.faq_id });
        push('member', UI.td(f.question)); reply(UI.td(f.answer));
      } })));
    const input = UI.input({ label: UI.t('support.input.label', '輸入訊息'), hideLabel: true, name: 'support_message', placeholder: UI.t('support.input.placeholder', '輸入訊息(最多 200 字)'), autocomplete: 'off', onInput: () => sync() });
    const send = UI.button({ label: UI.t('support.send', '送出'), type: 'submit', disabled: true });
    const valid = () => { const n = input.field.value.trim().length; return n >= 1 && n <= MAX_LEN; };
    function sync() {
      send.disabled = !valid();
      input.setError(input.field.value.trim().length > MAX_LEN ? UI.t('support.toolong', '最多 200 字') : '');
    }
    const form = h('form', { class: 'support-form', onSubmit: (e) => {
      if (e && e.preventDefault) e.preventDefault();
      if (!valid()) return;
      const text = input.field.value.trim();
      if (UI.track) UI.track('support_message_send');
      input.field.value = ''; sync();
      push('member', text); reply(UI.t('support.autoreply', '已收到,客服將盡快回覆您。'));
    } }, input, send);
    const body = h('div', { class: 'support-chat' }, business ? h('div', { class: 'support-topic' }, UI.badge({ label: UI.t('support.topic.business', '業務合作'), tone: 'brand' })) : null, log, faqs, form);

    const modal = UI.modal({ title: UI.t('footer.service', '在線客服'), pc: 'right', body, onClose: () => { current = null; } });
    current = { modal, log, typing: null };
    syncTyping();
    input.field.focus();
    return modal;
  };
})();
