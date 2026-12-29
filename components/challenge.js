/* 元件:Challenge — 全站唯一挑戰驗證區塊。
   level: light = 滑塊拼圖(可改文字題);strong = 限時文字題。
   結果以 onResult({ result: 'passed'|'failed', level, retry?, reason? }) 回報,result 對應字段 challenge_result;失敗時 reason 是錯誤代碼(CHALLENGE_PUZZLE_MISMATCH 拼圖沒對準、CHALLENGE_ANSWER_WRONG 答案不正確,給埋點用)。
   拼圖(REQ-0081):5 張底圖(assets/challenge/)隨機取一張(不與上一題相同),程式隨機切一個缺口;拖滑塊讓拼圖塊水平移動,放開時與缺口相差 6px 內算通過;不再檢查操作時間。
   底圖載入失敗時自動改為文字題(不算失敗、不回呼)。隨機來源可由參數 random 注入(預設 Math.random,測試用)。
   只在記憶體中保留互動節奏摘要,不上傳、不儲存。 */
(function () {
  const IMAGES = ['slots', 'cards', 'dice', 'roulette', 'football'].map((n) => `assets/challenge/puzzle-${n}.jpg`);
  const TOLERANCE = 6; /* 放開時拼圖塊與缺口的水平容差(px) */
  const FALLBACK_W = 320; /* 還沒掛上畫面、量不到寬度時的預設寬 */
  let lastImage = -1; /* 上一題的底圖,下一題不重複 */

  UI.challenge = function ({ level = 'light', onResult, random } = {}) {
    const { h } = UI;
    const root = h('div', { class: 'ui-chal' });
    let mode = level === 'strong' ? 'text' : 'slide';
    let timer = null, ro = null, gen = 0;
    const rnd = () => { const v = typeof random === 'function' ? Number(random()) : Math.random(); return v >= 0 && v < 1 ? v : 0; };
    const finish = (result) => { clearInterval(timer); root.classList.toggle('is-passed', result === 'passed'); if (onResult) onResult({ result, level }); };

    function slide() {
      const mine = gen;
      const label = h('div', { class: 'ui-chal__label' }, UI.t('chal.puzzle.hint', '拖動滑塊,把拼圖移到缺口'));
      const fill = h('div', { class: 'ui-chal__fill' });
      const knob = h('button', { class: 'ui-chal__knob', type: 'button', 'aria-label': UI.t('chal.puzzle.knob', '滑塊,向右拖曳把拼圖移到缺口;也可用方向鍵移動、Enter 確認') }, UI.icon('check', 18));
      const track = h('div', { class: 'ui-chal__track' }, fill, label, knob);
      const img = h('img', { class: 'ui-chal__img', alt: '', draggable: 'false', onError: () => { if (mine === gen && mode === 'slide') { mode = 'text'; paint(); } } });
      const gap = h('div', { class: 'ui-chal__gap' });
      const piece = h('div', { class: 'ui-chal__piece' });
      const stage = h('div', { class: 'ui-chal__stage', role: 'img', 'aria-label': UI.t('chal.puzzle.region', '拼圖驗證:拖動滑塊,把拼圖塊移到缺口') }, img, gap, piece);
      let q = null, lay = null, ratio = 0, startX = 0, active = false, done = false; /* ratio:滑塊在軌道上的位置 0~1,拼圖塊與滑塊都由它算出 */

      const maxPos = () => Math.max(0, track.clientWidth - knob.offsetWidth);
      const geom = () => {
        const w = stage.clientWidth || FALLBACK_W, hh = w / 2, s = Math.max(40, Math.round(w * 0.15));
        return { w, hh, s, gx: (0.4 + 0.55 * q.rx) * (w - s), gy: 8 + q.ry * (hh - s - 16) }; /* 缺口左緣在 (w−s) 的 40%~95%,上緣在 8px ~ (hh−s−8px) */
      };
      const px = () => ratio * (lay.w - lay.s);
      const apply = () => {
        const pos = ratio * maxPos();
        knob.style.transform = `translateX(${pos}px)`; fill.style.width = `${pos + knob.offsetWidth}px`;
        piece.style.transform = `translateX(${px()}px)`;
      };
      const layout = () => {
        lay = geom();
        for (const el of [gap, piece]) { el.style.top = `${lay.gy}px`; el.style.width = `${lay.s}px`; el.style.height = `${lay.s}px`; }
        gap.style.left = `${lay.gx}px`; piece.style.left = '0px';
        piece.style.backgroundImage = `url(${q.src})`; piece.style.backgroundSize = `${lay.w}px ${lay.hh}px`; piece.style.backgroundPosition = `${-lay.gx}px ${-lay.gy}px`;
        apply();
      };
      const newRound = () => { /* 換一題:圖(不同於上一題)、缺口位置都換,滑塊與拼圖塊回起點 */
        const pool = IMAGES.map((_, i) => i).filter((i) => i !== lastImage);
        lastImage = pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
        q = { src: IMAGES[lastImage], rx: rnd(), ry: rnd() };
        ratio = 0; active = false;
        img.setAttribute('src', q.src);
        layout();
      };
      const move = (x) => { const m = maxPos(); ratio = m > 0 ? Math.max(0, Math.min(1, x / m)) : 0; apply(); };
      const release = () => {
        if (done) return; layout();
        if (Math.abs(px() - lay.gx) <= TOLERANCE) {
          done = true; active = false;
          if (lay.w > lay.s) { ratio = lay.gx / (lay.w - lay.s); apply(); } /* 拼圖塊貼齊缺口 */
          label.textContent = UI.t('chal.passed', '驗證通過'); finish('passed');
        } else {
          newRound(); label.textContent = UI.t('chal.puzzle.retry', '沒有對準,請再試一次');
          if (onResult) onResult({ result: 'failed', level, retry: true, reason: 'CHALLENGE_PUZZLE_MISMATCH' });
        }
      };

      knob.addEventListener('pointerdown', (e) => { if (done) return; layout(); active = true; startX = e.clientX - ratio * maxPos(); knob.setPointerCapture(e.pointerId); });
      knob.addEventListener('pointermove', (e) => { if (active) move(e.clientX - startX); });
      const end = () => { if (!active) return; active = false; release(); };
      knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end);
      knob.addEventListener('keydown', (e) => {
        if (done) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); layout(); move(ratio * maxPos() + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 12 : 4)); }
        else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); release(); }
      });
      if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(() => layout()); ro.observe(stage); }

      /* 示範與測試用的操作把手(不改變對外參數與回呼):gap() 目前缺口與拼圖塊尺寸、moveTo(px) 把拼圖塊移到水平位置 px、release() 放開判定、align() 對準並放開 */
      root.puzzle = {
        gap: () => { layout(); return { x: lay.gx, y: lay.gy, size: lay.s, width: lay.w, height: lay.hh, image: q.src }; },
        moveTo: (x) => { layout(); ratio = lay.w > lay.s ? Math.max(0, Math.min(1, x / (lay.w - lay.s))) : 0; apply(); },
        release,
        align() { layout(); this.moveTo(lay.gx); release(); },
      };
      newRound();
      return h('div', { class: 'ui-chal' }, stage, track,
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
        else { ans.setError(UI.t('chal.wrong', '答案不正確,已更新題目')); if (onResult) onResult({ result: 'failed', level, retry: true, reason: 'CHALLENGE_ANSWER_WRONG' }); setTimeout(paint, 700); }
      };
      ans.field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      return h('div', { class: 'ui-chal' }, h('p', { class: 'ui-chal__hint' }, UI.t('chal.hint', '請輸入下列題目的答案。')),
        ans, left, UI.button({ label: UI.t('chal.submit', '送出驗證'), onClick: submit }));
    }

    function paint() {
      clearInterval(timer); gen += 1; if (ro) { ro.disconnect(); ro = null; } root.puzzle = null;
      root.replaceChildren(mode === 'slide' ? slide() : text());
    }
    paint();
    root.destroy = () => { clearInterval(timer); if (ro) ro.disconnect(); };
    return root;
  };
})();
