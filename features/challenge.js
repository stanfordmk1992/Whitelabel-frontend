/* 功能:挑戰驗證入口(對應後台 challenge_provider 適配器)。
   現階段預設實作 builtin = 自建簡單挑戰;第三方供應商日後以同介面註冊到 Features.challengeProviders。
   用法:Features.challenge({ level, onPass }) → 以抽屜顯示,通過後關閉並呼叫 onPass。
   level 由風險分數決定:none 不顯示(直接通過)、light、strong。 */
window.Features = window.Features || {};
(function () {
  Features.challengeProviders = {
    builtin: ({ level, onResult }) => UI.challenge({ level, onResult }),
  };
  Features.challengeProviderName = 'builtin';
  Features.challenge = function ({ level = 'light', onPass, onCancel } = {}) {
    if (level === 'none') return onPass && onPass();
    let passed = false, fails = 0, widget;
    const m = UI.modal({
      title: UI.t('challenge.title', '安全驗證'), side: 'center',
      body: UI.h('div'),
      onClose: () => { if (widget && widget.destroy) widget.destroy(); if (!passed && onCancel) onCancel(); },
    });
    if (UI.track) UI.track('challenge_show', { challenge_level: level });
    widget = Features.challengeProviders[Features.challengeProviderName]({
      level,
      onResult: ({ result, retry, reason }) => {
        if (UI.track) UI.track('challenge_result', { challenge_level: level, challenge_result: result, error_code: reason }); /* reason 是失敗原因(錯誤代碼),通過時沒有 */
        if (result === 'passed') { passed = true; m.close(); if (onPass) onPass(); }
        else if (retry && ++fails >= 3) { m.close(); UI.toast(UI.t('challenge.toomany', '驗證失敗次數過多,請稍後再試')); }
      },
    });
    m.setBody(widget);
  };
})();
