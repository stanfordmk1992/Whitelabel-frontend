/* 元件:ChatBubble — 對話氣泡(REQ-0066,客服對話視窗用)。UI.chatBubble({ sender, text, typing })。
   變體:sender 'member'(我,靠右、主色)、'agent'(客服,靠左、凸起底色);其餘值當 agent。
   狀態:一般(顯示 text)、輸入中(typing: true,顯示三個跳動的點,輔助名稱「輸入中」,忽略 text)。
   只用 assets/tokens.css 的變數,深淺色都成立;三個點的動畫在使用者設定「減少動態」時停用。 */
(function () {
  UI.chatBubble = function ({ sender = 'agent', text, typing = false } = {}) {
    const who = sender === 'member' ? 'member' : 'agent';
    const body = typing
      ? UI.h('span', { class: 'ui-chat__dots', role: 'status', 'aria-label': UI.t('support.typing', '輸入中') }, UI.h('i'), UI.h('i'), UI.h('i'))
      : UI.h('span', { class: 'ui-chat__text' }, text);
    return UI.h('div', { class: `ui-chat ui-chat--${who}${typing ? ' ui-chat--typing' : ''}` }, UI.h('div', { class: 'ui-chat__bubble' }, body));
  };
})();
