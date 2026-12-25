/* 元件:Icon — 全站唯一圖示來源。UI.icon(name, size = 20, variant = 'line'):兩層 SVG(先底板、後主體),路徑資料在 components/icon-paths.js
   variant 'line'(預設)或 'solid';該名稱沒有指定變體 → 用它有的那一種;名稱不存在 → 用 grid */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  UI.icon = function (name, size = 20, variant = 'line') {
    const T = UI.iconPaths;
    const e = own(T, name) ? T[name] : T.grid;
    let v = variant === 'solid' ? 'solid' : 'line';
    if (!e[v]) v = v === 'solid' ? 'line' : 'solid';
    const [body, plate] = e[v];
    const s = document.createElementNS(NS, 'svg');
    const set = (k, val) => s.setAttribute(k, val);
    set('viewBox', '0 0 24 24'); set('width', size); set('height', size); set('fill', 'currentColor');
    set('aria-hidden', 'true'); set('focusable', 'false'); set('class', `ui-icon ui-icon--${v}`);
    const p1 = document.createElementNS(NS, 'path');
    p1.setAttribute('d', plate); p1.setAttribute('fill-rule', 'evenodd'); p1.setAttribute('opacity', '0.3'); p1.setAttribute('class', 'ui-icon__plate');
    const p2 = document.createElementNS(NS, 'path');
    p2.setAttribute('d', body); p2.setAttribute('fill-rule', 'evenodd');
    s.append(p1);
    s.append(p2);
    return s;
  };
  UI.iconNames = ['home', 'grid', 'gift', 'wallet', 'user', 'search', 'copy', 'plus', 'link', 'chevL', 'chevD', 'chevR', 'flame', 'slots', 'live', 'fish', 'cards', 'sports', 'esports', 'close', 'sun', 'moon', 'menu', 'check', 'calendar', 'play', 'bell', 'shield', 'headset', 'globe', 'receipt', 'users', 'idcard', 'lock', 'logout', 'megaphone', 'target', 'trophy', 'clock', 'lottery', 'mini', 'fresh', 'palette', 'baccarat', 'blackjack', 'provider', 'crown', 'medal'];
})();
