/* Hình học 2D và 3D – vẽ chuẩn kiểu sách giáo khoa (cạnh sắc, khối có mặt sáng/tối và nét khuất đứt đoạn) */
const G_PAL = [['#ffadc6', '#c2255c'], ['#ffd166', '#b07d00'], ['#8ce0c8', '#0b7a5a'], ['#b9a2ff', '#5f3dc4'], ['#8ecbff', '#1864ab'], ['#ffb38a', '#c94b00'], ['#b5e48c', '#4f7a0a']];
const SH2 = { tron: 'hình tròn', vuong: 'hình vuông', chunhat: 'hình chữ nhật', tamgiac: 'hình tam giác', oval: 'hình bầu dục' };
const SH3 = { lapphuong: 'khối lập phương', hopcn: 'khối hộp chữ nhật', cau: 'khối cầu', tru: 'khối trụ', non: 'khối nón' };
const MAIN2 = ['tron', 'vuong', 'chunhat', 'tamgiac'];
const cap = s => s[0].toUpperCase() + s.slice(1);
let gUid = 0;

/* --- Hình phẳng: phần tử SVG đặt tâm (cx, cy), cỡ s --- */
function el2D(t, cx, cy, s, pal = pick(G_PAL), rot = 0, vr = rnd(0, 3)) {
  const [f, st] = pal, sw = Math.max(2.5, s / 30);
  const tr = rot === 'flip' ? ` transform="translate(${2 * cx},0) scale(-1,1)"` : rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : '';
  const a = `fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="miter"${tr}`;
  if (t === 'tron') return `<circle cx="${cx}" cy="${cy}" r="${s / 2}" ${a}/>`;
  if (t === 'oval') return `<ellipse cx="${cx}" cy="${cy}" rx="${s / 2}" ry="${s * (.28 + vr * .04)}" ${a}/>`;
  if (t === 'vuong') return `<rect x="${cx - s * .42}" y="${cy - s * .42}" width="${s * .84}" height="${s * .84}" ${a}/>`;
  if (t === 'chunhat') {
    const r = [1.7, 2, 2.4, 1.5][vr], w = s, h = s / r, vert = vr === 3;
    return vert ? `<rect x="${cx - h / 2}" y="${cy - w / 2}" width="${h}" height="${w}" ${a}/>` : `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" ${a}/>`;
  }
  // tam giác: đều, vuông, cân cao, thường
  const h = s * .9, P = [
    [[0, -h / 2], [s / 2, h / 2], [-s / 2, h / 2]],
    [[-s / 2, -h / 2], [s / 2, h / 2], [-s / 2, h / 2]],
    [[0, -s * .55], [s * .32, s * .45], [-s * .32, s * .45]],
    [[s * .15, -h / 2], [s / 2, h / 2], [-s / 2, h / 2]]][vr];
  return `<polygon points="${P.map(([x, y]) => `${(cx + x).toFixed(1)},${(cy + y).toFixed(1)}`).join(' ')}" ${a}/>`;
}
function svg2D(t, size = 120, pal, rot, vr) {
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}">${el2D(t, 60, 60, 96, pal, rot, vr)}</svg>`;
}

/* --- Khối: chiếu xiên, mặt trước/trên/bên khác sắc độ, cạnh khuất nét đứt --- */
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); }
function svg3D(t, size = 150, pal = pick(G_PAL), opt = {}) {
  const [f, st] = pal, id = 'g' + (++gUid), sw = 3;
  const hl = opt.face ? '#ff4d8d' : null, grey = '#e9ecef', gst = '#495057';
  const F = opt.face ? grey : f, S = opt.face ? gst : st;
  let body = '', vb = '0 0 200 200';
  const dash = `stroke="${S}" stroke-width="2" stroke-dasharray="7 6" fill="none"`;
  if (t === 'lapphuong' || t === 'hopcn') {
    let w, h, d;
    if (t === 'lapphuong') { w = h = 104; d = 70; } else { const v = opt.vr ?? rnd(0, 2); [w, h, d] = [[140, 70, 60], [80, 120, 55], [130, 85, 80]][v]; }
    const dx = d * .62, dy = d * .5, x0 = (200 - w - dx) / 2, y0 = (200 - h - dy) / 2 + dy;
    const A = [x0, y0], B = [x0 + w, y0], C = [x0 + w, y0 + h], D = [x0, y0 + h];
    const off = p => [p[0] + dx, p[1] - dy], E = off(A), Fp = off(B), Gp = off(C), H = off(D);
    const pts = (...p) => p.map(q => q.join(',')).join(' ');
    const fc = opt.face === 'front' ? hl : F, tc = opt.face === 'top' ? hl : shade(F, .45), sc = opt.face === 'side' ? hl : shade(F, -.18);
    body = `<line x1="${H[0]}" y1="${H[1]}" x2="${D[0]}" y2="${D[1]}" ${dash}/><line x1="${H[0]}" y1="${H[1]}" x2="${E[0]}" y2="${E[1]}" ${dash}/><line x1="${H[0]}" y1="${H[1]}" x2="${Gp[0]}" y2="${Gp[1]}" ${dash}/>
      <g stroke="${S}" stroke-width="${sw}" stroke-linejoin="miter"><polygon points="${pts(A, B, C, D)}" fill="${fc}" fill-opacity="${opt.face ? 1 : .92}"/>
      <polygon points="${pts(A, E, Fp, B)}" fill="${tc}"/><polygon points="${pts(B, Fp, Gp, C)}" fill="${sc}"/></g>`;
  } else if (t === 'cau') {
    body = `<defs><radialGradient id="${id}" cx=".35" cy=".32" r=".75"><stop offset="0" stop-color="${shade(F, .75)}"/><stop offset=".55" stop-color="${F}"/><stop offset="1" stop-color="${shade(F, -.3)}"/></radialGradient></defs>
      <circle cx="100" cy="100" r="80" fill="url(#${id})" stroke="${S}" stroke-width="${sw}"/>
      <path d="M20,100 A80,22 0 0 0 180,100" stroke="${S}" stroke-width="2" fill="none"/><path d="M20,100 A80,22 0 0 1 180,100" ${dash}/>`;
  } else if (t === 'tru') {
    const rx = opt.vr === 1 ? 46 : 58, ry = rx * .3, top = 38, bot = 162, L = 100 - rx, R = 100 + rx;
    const topc = opt.face === 'top' ? hl : shade(F, .4);
    body = `<defs><linearGradient id="${id}"><stop offset="0" stop-color="${shade(F, -.2)}"/><stop offset=".4" stop-color="${shade(F, .35)}"/><stop offset="1" stop-color="${shade(F, -.25)}"/></linearGradient></defs>
      <path d="M${L},${top} L${L},${bot} A${rx},${ry} 0 0 0 ${R},${bot} L${R},${top}" fill="url(#${id})" stroke="${S}" stroke-width="${sw}"/>
      <path d="M${L},${bot} A${rx},${ry} 0 0 1 ${R},${bot}" ${dash}/>
      <ellipse cx="100" cy="${top}" rx="${rx}" ry="${ry}" fill="${topc}" stroke="${S}" stroke-width="${sw}"/>`;
  } else if (t === 'non') {
    const rx = 66, ry = 20, by = 160, ay = 26;
    const basec = opt.face === 'bottom' ? hl : 'none';
    body = `<defs><linearGradient id="${id}"><stop offset="0" stop-color="${shade(F, -.2)}"/><stop offset=".42" stop-color="${shade(F, .4)}"/><stop offset="1" stop-color="${shade(F, -.28)}"/></linearGradient></defs>
      ${opt.face === 'bottom' ? `<ellipse cx="100" cy="${by}" rx="${rx}" ry="${ry}" fill="${hl}" stroke="${S}" stroke-width="2"/>` : ''}
      <path d="M100,${ay} L${100 - rx},${by} A${rx},${ry} 0 0 0 ${100 + rx},${by} Z" fill="url(#${id})" stroke="${S}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="M${100 - rx},${by} A${rx},${ry} 0 0 1 ${100 + rx},${by}" ${opt.face === 'bottom' ? `stroke="${S}" stroke-width="2" fill="none"` : dash}/>`;
    void basec;
  }
  return `<svg viewBox="${vb}" width="${size}" height="${size}">${body}</svg>`;
}

const parse2D = t => { t = (t || '').toLowerCase(); return /bầu dục|ô van|oval/.test(t) ? 'oval' : /tròn/.test(t) ? 'tron' : /chữ nhật|nhật/.test(t) ? 'chunhat' : /tam giác|giác/.test(t) ? 'tamgiac' : /vuông/.test(t) ? 'vuong' : null; };
const parse3D = t => { t = (t || '').toLowerCase(); return /lập phương/.test(t) ? 'lapphuong' : /hộp|chữ nhật/.test(t) ? 'hopcn' : /cầu|quả bóng/.test(t) ? 'cau' : /trụ/.test(t) ? 'tru' : /nón/.test(t) ? 'non' : null; };
const rotOf = t => t === 'tron' ? 0 : pick([0, 0, 0, 15, -20, 30, 90, 180]);

/* ===== Các dạng câu hỏi ===== */
function gName2D() {
  const t = pick(MAIN2), opts = shuffle([t, ...shuffle(MAIN2.filter(k => k !== t)).slice(0, 2)]);
  return { prompt: 'Đây là hình gì?', speech: pick(['Đây là hình gì?', 'Con nhìn xem, đây là hình gì?', 'Hình này tên là gì nhỉ?']),
    visual: svg2D(t, 200, undefined, rotOf(t)), options: opts.map(k => ({ html: cap(SH2[k]), value: k, name: SH2[k] })), optClass: 'text', answer: t, parse: parse2D,
    explain: { tron: 'Hình tròn không có cạnh, không có góc.', vuong: 'Hình vuông có bốn cạnh dài bằng nhau.', chunhat: 'Hình chữ nhật có hai cạnh dài và hai cạnh ngắn.', tamgiac: 'Hình tam giác có ba cạnh và ba góc.' }[t] };
}
function gFind2D() {
  const t = pick(MAIN2);
  const tricky = { tron: 'oval', vuong: 'chunhat', chunhat: 'vuong', tamgiac: pick(['vuong', 'chunhat']) }[t];
  const opts = shuffle([t, tricky, pick(MAIN2.filter(k => k !== t && k !== tricky))]);
  return { prompt: `Chạm vào ${SH2[t]}`, speech: pick([`Con hãy chạm vào ${SH2[t]}.`, `Đâu là ${SH2[t]}?`, `${cap(SH2[t])} ở đâu nhỉ? Con chạm vào nhé.`]),
    visual: '', options: opts.map(k => ({ html: svg2D(k, 120, undefined, rotOf(k)), value: k, name: SH2[k] })), answer: t, parse: parse2D, explain: `Đây là ${SH2[t]}.` };
}
function gOdd2D() {
  const t = pick(MAIN2), o = pick(MAIN2.filter(k => k !== t)), pos = rnd(0, 3);
  const items = Array.from({ length: 4 }, (_, k) => k === pos ? o : t);
  return { prompt: 'Hình nào khác các hình còn lại?', speech: 'Có một hình không giống các hình kia. Con tìm xem hình nào khác nhé.', visual: '',
    options: items.map((k, j) => ({ html: svg2D(k, 100, undefined, rotOf(k), rnd(0, 3)), value: j === pos ? 'odd' : 'same' + j, name: SH2[k] })), answer: 'odd', parse: null,
    explain: `Ba hình kia là ${SH2[t]}, còn hình này là ${SH2[o]}.` };
}
function gCount2D() {
  const t = pick(MAIN2), n = rnd(1, 5), total = rnd(Math.max(n + 2, 6), 9);
  const list = shuffle([...Array(n).fill(t), ...Array.from({ length: total - n }, () => pick(MAIN2.filter(k => k !== t)))]);
  const cols = Math.ceil(total / 2), W = cols * 110;
  const els = list.map((k, j) => el2D(k, 55 + (j % cols) * 110 + rnd(-8, 8), 60 + Math.floor(j / cols) * 115 + rnd(-6, 6), rnd(62, 84), undefined, rotOf(k))).join('');
  return numQ({ prompt: `Có bao nhiêu ${SH2[t]}?`, speech: pick([`Con đếm xem có bao nhiêu ${SH2[t]}?`, `Trong tranh có mấy ${SH2[t]}?`]),
    visual: `<svg viewBox="0 0 ${W} 235" width="${Math.min(640, W * 1.1)}">${els}</svg>`, options: numOptions(n, 1, 9), answer: n, explain: `Có ${numWord(n)} ${SH2[t]}.` });
}
/* Tranh ghép từ nhiều hình (kiểu TIMO) */
function gPicture() {
  const P = pick(G_PAL), parts = [];
  const add = (t, cx, cy, s, rot = 0, vr = 0, pal) => parts.push([t, el2D(t, cx, cy, s, pal || pick(G_PAL), rot, vr)]);
  const kind = rnd(0, 2);
  if (kind === 0) { // ngôi nhà
    add('vuong', 200, 250, 150, 0, 0, P); add('tamgiac', 200, 106, 180, 0, 0);
    const win = rnd(1, 2); for (let k = 0; k < win; k++) add('vuong', win === 1 ? 165 : 165 + k * 72, 216, 40);
    add('chunhat', 232, 278, 70, 0, 3); if (Math.random() < .7) add('tron', 345, 50, 50, 0, 0, G_PAL[1]);
    if (Math.random() < .6) { add('chunhat', 62, 285, 56, 0, 3, G_PAL[5]); add('tamgiac', 62, 222, 90, 0, 2, G_PAL[6]); if (Math.random() < .5) add('tamgiac', 62, 180, 72, 0, 2, G_PAL[6]); }
  } else if (kind === 1) { // tên lửa
    add('chunhat', 200, 175, 150, 0, 3, P); add('tamgiac', 200, 69, 70, 0, 0);
    const w = rnd(1, 3); for (let k = 0; k < w; k++) add('tron', 200, 135 + k * 42, 30, 0, 0, G_PAL[4]);
    add('tamgiac', 275, 230, 50, 0, 1); add('tamgiac', 125, 230, 50, 'flip', 1);
    const st = rnd(0, 3); for (let k = 0; k < st; k++) add('tron', [70, 330, 90][k], [60, 90, 150][k], 22, 0, 0, G_PAL[1]);
  } else { // người máy
    add('vuong', 200, 75, 80, 0, 0, P); add('tron', 182, 70, 16); add('tron', 218, 70, 16); add('chunhat', 200, 155, 120, 0, 0, P);
    add('chunhat', 122, 155, 60, 0, 3); add('chunhat', 278, 155, 60, 0, 3); add('chunhat', 178, 215, 50, 0, 3); add('chunhat', 222, 215, 50, 0, 3);
    if (Math.random() < .5) add('tamgiac', 200, 21, 30); const b = rnd(0, 3); for (let k = 0; k < b; k++) add('vuong', 170 + k * 30, 155, 20);
  }
  const counts = {}; parts.forEach(([t]) => counts[t] = (counts[t] || 0) + 1);
  const t = pick(Object.keys(counts)), n = counts[t];
  return numQ({ prompt: `Bức tranh có mấy ${SH2[t]}?`, speech: `Bức tranh được ghép từ nhiều hình. Con đếm xem có mấy ${SH2[t]}?`,
    visual: `<svg viewBox="0 0 400 ${kind === 0 ? 330 : 260}" width="${kind === 0 ? 380 : 440}">${parts.map(p => p[1]).join('')}</svg>`, options: numOptions(n, 1, 10), answer: n, explain: `Có ${numWord(n)} ${SH2[t]}.` });
}
const K3 = Object.keys(SH3);
function gName3D() {
  const t = pick(K3), opts = shuffle([t, ...shuffle(K3.filter(k => k !== t)).slice(0, 2)]);
  return { prompt: 'Đây là khối gì?', speech: pick(['Đây là khối gì?', 'Con quan sát nhé. Đây là khối gì?']), visual: svg3D(t, 210),
    options: opts.map(k => ({ html: cap(SH3[k]), value: k, name: SH3[k] })), optClass: 'text', answer: t, parse: parse3D,
    explain: { lapphuong: 'Khối lập phương có sáu mặt đều là hình vuông.', hopcn: 'Khối hộp chữ nhật có các mặt là hình chữ nhật.', cau: 'Khối cầu tròn như quả bóng.', tru: 'Khối trụ giống cái lon sữa.', non: 'Khối nón giống cái nón lá.' }[t] };
}
function gFind3D() {
  const t = pick(K3), opts = shuffle([t, ...shuffle(K3.filter(k => k !== t)).slice(0, 2)]);
  return { prompt: `Chạm vào ${SH3[t]}`, speech: pick([`Con hãy chạm vào ${SH3[t]}.`, `Đâu là ${SH3[t]}?`]), visual: '',
    options: opts.map(k => ({ html: svg3D(k, 130), value: k, name: SH3[k] })), answer: t, parse: parse3D, explain: `Đây là ${SH3[t]}.` };
}
function gFlat() {
  const is3 = Math.random() < .5, t = is3 ? pick(K3) : pick(MAIN2);
  return { prompt: 'Đây là hình phẳng hay khối?', speech: 'Con nhìn xem, đây là hình phẳng hay là khối?', visual: is3 ? svg3D(t, 190) : svg2D(t, 180, undefined, rotOf(t)),
    options: [{ html: 'Hình phẳng', value: 'p', name: 'hình phẳng' }, { html: 'Khối', value: 'k', name: 'khối' }], optClass: 'text', answer: is3 ? 'k' : 'p',
    parse: s => /phẳng/i.test(s) ? 'p' : /khối/i.test(s) ? 'k' : null,
    explain: is3 ? `Đây là ${SH3[t]}, khối có thể cầm lên được.` : `Đây là ${SH2[t]}, hình phẳng nằm trên mặt giấy.` };
}
function gRoll() {
  const rollers = ['cau', 'tru', 'non'], stay = ['lapphuong', 'hopcn'], askRoll = Math.random() < .5;
  const ans = askRoll ? pick(rollers) : pick(stay), others = askRoll ? stay : shuffle(rollers).slice(0, 2);
  return { prompt: askRoll ? 'Khối nào lăn được?' : 'Khối nào không lăn được?', speech: askRoll ? 'Trong ba khối, khối nào lăn được?' : 'Trong ba khối, khối nào không lăn được?', visual: '',
    options: shuffle([ans, ...others]).map(k => ({ html: svg3D(k, 120), value: k, name: SH3[k] })), answer: ans, parse: parse3D,
    explain: askRoll ? `${cap(SH3[ans])} có mặt cong nên lăn được.` : `${cap(SH3[ans])} có các mặt phẳng nên không lăn được.` };
}
function gFace() {
  const c = pick([['lapphuong', 'front', 'vuong'], ['hopcn', 'front', 'chunhat'], ['tru', 'top', 'tron'], ['non', 'bottom', 'tron']]);
  const [t, face, ans] = c, opts = shuffle([ans, ...shuffle(MAIN2.filter(k => k !== ans)).slice(0, 2)]);
  return { prompt: `Mặt tô màu hồng của ${SH3[t]} là hình gì?`, speech: `Con nhìn mặt tô màu hồng của ${SH3[t]}. Mặt đó là hình gì?`,
    visual: svg3D(t, 210, undefined, { face, vr: t === 'hopcn' ? 0 : undefined }), options: opts.map(k => ({ html: svg2D(k, 90, G_PAL[0]), value: k, name: SH2[k] })), answer: ans, parse: parse2D,
    explain: `Mặt đó là ${SH2[ans]}.` };
}
const _oldShape = MODULES.hinh.gen;
function gReal() { for (let k = 0; k < 12; k++) { const q = _oldShape(); if (/^Đồ vật/.test(q.prompt)) return q; } return gName3D(); }
const GEO_GENS = [[gName2D, 2], [gFind2D, 2], [gCount2D, 2], [gOdd2D, 1], [gPicture, 2], [gName3D, 2], [gFind3D, 2], [gFlat, 1], [gRoll, 1], [gFace, 1], [gReal, 1]];
function genGeometry() {
  let r = Math.random() * GEO_GENS.reduce((s, g) => s + g[1], 0);
  for (const [g, w] of GEO_GENS) { if ((r -= w) < 0) return g(); }
  return gName2D();
}
MODULES.hinh.gen = genGeometry; MODULES.hinh.sub = 'Hình phẳng và khối (2D, 3D)';
