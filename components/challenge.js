/* 元件:Challenge — 全站唯一挑戰驗證區塊。
   level: light = 滑動驗證(可改文字題);strong = 限時文字題。
   結果以 onResult({ result: 'passed'|'failed', level }) 回報,result 對應字段 challenge_result。
   只在記憶體中保留互動節奏摘要,不上傳、不儲存。 */
(function () {
  UI.challenge = function ({ level = 'light', onResult } = {}) {
    const { h } = UI;
    const root = h('div', { class: 'ui-chal' });
    let mode = level === 'strong' ? 'text' : 'slide';
    let timer = null;
    const finish = (result) => { clearInterval(timer); root.classList.toggle('is-passed', result === 'passed'); if (onResult) onResult({ result, level }); };

    function slide() {
      const label = h('div', { class: 'ui-chal__label' }, UI.t('chal.slide.hint', '向右滑動完成驗證'));
      const fill = h('div', { class: 'ui-chal__fill' });
      const knob = h('button', { class: 'ui-chal__knob', type: 'button', 'aria-label': UI.t('chal.knob.aria', '滑塊,向右拖曳完成驗證') }, UI.icon('check', 18));
      const track = h('div', { class: 'ui-chal__track' }, fill, label, knob);
      let startX = 0, startT = 0, pos = 0, active = false, done = false;
      const max = () => track.clientWidth - knob.offsetWidth;
      const set = (x) => { pos = Math.max(0, Math.min(max(), x)); knob.style.transform = `translateX(${pos}px)`; fill.style.width = `${pos + knob.offsetWidth}px`; };
      knob.addEventListener('pointerdown', (e) => { if (done) return; active = true; startX = e.clientX - pos; startT = performance.now(); knob.setPointerCapture(e.pointerId); });
      knob.addEventListener('pointermove', (e) => { if (active) set(e.clientX - startX); });
      const end = () => {
        if (!active) return; active = false;
        const fast = performance.now() - startT < 250; // 過快視為非人為操作
        if (pos >= max() * 0.95 && !fast) { done = true; label.textContent = UI.t('chal.passed', '驗證通過'); finish('passed'); }
        else { set(0); if (pos === 0 && done === false) { label.textContent = fast ? UI.t('chal.slower', '請放慢再試一次') : UI.t('chal.retry', '未滑到底,請再試一次'); if (onResult) onResult({ result: 'failed', level, retry: true }); } }
      };
      knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end);
      knob.addEventListener('keydown', (e) => { if (!done && e.key === 'Enter') { set(max()); done = true; label.textContent = UI.t('chal.passed', '驗證通過'); finish('passed'); } });
      return h('div', { class: 'ui-chal' }, track,
        UI.button({ label: UI.t('chal.usetext', '無法滑動?改用文字驗證'), variant: 'ghost', size: 'sm', onClick: () => { mode = 'text'; paint(); } }));
    }

    function text() {
      const a = 2 + Math.floor(Math.random() * 8), b = 2 + Math.floor(Math.random() * 8);
      const ans = UI.input({ label: UI.t('chal.q', '請輸入 {a} + {b} 的結果', { a, b }), name: 'challenge_answer', placeholder: UI.t('chal.placeholder', '輸入數字'), autocomplete: 'off' });
      const left = h('div', { class: 'ui-chal__timer' });
      let t = level === 'strong' ? 30 : 60;
      const tick = () => { left.textContent = UI.t('chal.left', '剩餘 {t} 秒', { t }); if (t-- <= 0) { clearInterval(timer); left.textContent = UI.t('chal.timeout', '已逾時,已更新題目'); paint(); } };
      clearInterval(timer); timer = setInterval(tick, 1000); tick();
      const submit = () => {
        if (Number(ans.field.value) === a + b) finish('passed');
        else { ans.setError(UI.t('chal.wrong', '答案不正確,已更新題目')); if (onResult) onResult({ result: 'failed', level, retry: true }); setTimeout(paint, 700); }
      };
      ans.field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      return h('div', { class: 'ui-chal' }, h('p', { class: 'ui-chal__hint' }, UI.t('chal.hint', '請輸入下列題目的答案。')),
        ans, left, UI.button({ label: UI.t('chal.submit', '送出驗證'), onClick: submit }));
    }

    function paint() { clearInterval(timer); root.replaceChildren(mode === 'slide' ? slide() : text()); }
    paint();
    root.destroy = () => clearInterval(timer);
    return root;
  };
})();
