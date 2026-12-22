/* ==== Toán tư duy kiểu TIMO (mức lớp 1) ==== */
'use strict';
const TM = () => settings.max;

/* T1. Đếm hình: đếm cả hình nhỏ và hình ghép */
function figFan(m) { // tam giác chia quạt: m phần ở đáy -> m(m+1)/2 tam giác
  const pts = Array.from({ length: m + 1 }, (_, i) => 20 + i * 220 / m);
  return `<svg viewBox="0 0 260 190" width="300" class="fig"><polygon points="130,12 20,175 240,175" fill="#ffe5ec" stroke="#7b2cbf" stroke-width="4" stroke-linejoin="round"/>
    ${pts.slice(1, -1).map(x => `<line x1="130" y1="12" x2="${x}" y2="175" stroke="#7b2cbf" stroke-width="4"/>`).join('')}</svg>`;
}
function figStrips(m) { // hình chữ nhật chia m dải -> m(m+1)/2 hình chữ nhật
  return `<svg viewBox="0 0 260 150" width="300" class="fig"><rect x="15" y="15" width="230" height="120" fill="#e0f7fa" stroke="#7b2cbf" stroke-width="4"/>
    ${Array.from({ length: m - 1 }, (_, i) => `<line x1="${15 + (i + 1) * 230 / m}" y1="15" x2="${15 + (i + 1) * 230 / m}" y2="135" stroke="#7b2cbf" stroke-width="4"/>`).join('')}</svg>`;
}
function figGrid2() { // hình vuông chia 4 -> 5 hình vuông
  return `<svg viewBox="0 0 200 200" width="230" class="fig"><rect x="15" y="15" width="170" height="170" fill="#fff3bf" stroke="#7b2cbf" stroke-width="4"/>
    <line x1="100" y1="15" x2="100" y2="185" stroke="#7b2cbf" stroke-width="4"/><line x1="15" y1="100" x2="185" y2="100" stroke="#7b2cbf" stroke-width="4"/></svg>`;
}
function figDiag() { // hình vuông có hai đường chéo -> 8 tam giác
  return `<svg viewBox="0 0 200 200" width="230" class="fig"><rect x="15" y="15" width="170" height="170" fill="#e7f5ff" stroke="#7b2cbf" stroke-width="4"/>
    <line x1="15" y1="15" x2="185" y2="185" stroke="#7b2cbf" stroke-width="4"/><line x1="185" y1="15" x2="15" y2="185" stroke="#7b2cbf" stroke-width="4"/></svg>`;
}
function genCountFig() {
  const v = rnd(0, 3);
  if (v === 0) { const m = rnd(1, 4), ans = m * (m + 1) / 2; return numQ({ prompt: 'Có bao nhiêu hình tam giác?', speech: 'Con đếm cả hình tam giác nhỏ và hình tam giác ghép lại nhé. Có bao nhiêu hình tam giác?', visual: figFan(m), options: numOptions(ans, 1, 12), answer: ans, explain: `Có ${numWord(ans)} hình tam giác, gồm cả hình nhỏ và hình ghép.` }); }
  if (v === 1) { const m = rnd(2, 4), ans = m * (m + 1) / 2; return numQ({ prompt: 'Có bao nhiêu hình chữ nhật?', speech: 'Đếm cả hình chữ nhật nhỏ và hình ghép lại nhé. Có bao nhiêu hình chữ nhật?', visual: figStrips(m), options: numOptions(ans, 1, 12), answer: ans, explain: `Có ${numWord(ans)} hình chữ nhật.` }); }
  if (v === 2) return numQ({ prompt: 'Có bao nhiêu hình vuông?', speech: 'Có bao nhiêu hình vuông? Đừng quên hình vuông to bên ngoài nhé.', visual: figGrid2(), options: numOptions(5, 1, 9), answer: 5, explain: 'Có bốn hình vuông nhỏ và một hình vuông to, tất cả là năm hình vuông.' });
  return numQ({ prompt: 'Có bao nhiêu hình tam giác?', speech: 'Hình vuông có hai đường chéo. Có bao nhiêu hình tam giác?', visual: figDiag(), options: numOptions(8, 2, 12), answer: 8, explain: 'Có bốn tam giác nhỏ và bốn tam giác lớn ghép từ hai tam giác nhỏ, tất cả là tám.' });
}

/* T2. Cân thăng bằng */
function balanceHTML(left, right, q = false) {
  const pan = items => `<div class="pan"><div class="pan-items">${items}</div><div class="pan-plate"></div></div>`;
  return `<div class="balance">${pan(left)}<div class="beam"></div>${pan(right)}<div class="fulcrum"></div></div>`;
}
const many = (k, n) => Array.from({ length: n }, () => art(k, 'bal-art')).join('');
function genBalance() {
  const v = rnd(0, 2);
  if (v === 0) { // 1 A = k B; n A = ? B
    const [A, B] = pick([['dua-hau', 'tao'], ['gau-bong', 'keo-mut'], ['hop-qua', 'ngoi-sao'], ['ky-lan', 'trai-tim']]); const k = rnd(2, 4), n = rnd(2, 3), ans = k * n;
    return numQ({ prompt: `1 ${artName(A)} nặng bằng ${k} ${artName(B)}. ${n} ${artName(A)} nặng bằng mấy ${artName(B)}?`, speech: `Cân thăng bằng: một ${artName(A)} nặng bằng ${numWord(k)} ${artName(B)}. Vậy ${numWord(n)} ${artName(A)} nặng bằng mấy ${artName(B)}?`,
      visual: balanceHTML(many(A, 1), many(B, k)), options: numOptions(ans, 1, 20), answer: ans, explain: `Mỗi ${artName(A)} bằng ${numWord(k)} ${artName(B)}. ${numWord(n)} ${artName(A)} bằng ${numWord(ans)} ${artName(B)}.` });
  }
  if (v === 1) { // chuỗi: 1A = x B, 1B = y C -> 1A = xy C
    const x = rnd(2, 3), y = rnd(2, 3), ans = x * y;
    return numQ({ prompt: `1 🍉 = ${x} 🍊, 1 🍊 = ${y} 🍎. Vậy 1 🍉 = mấy 🍎?`, speech: `Một quả dưa hấu nặng bằng ${numWord(x)} quả cam. Một quả cam nặng bằng ${numWord(y)} quả táo. Vậy một quả dưa hấu nặng bằng mấy quả táo?`,
      visual: `<div class="row">${balanceHTML(many('dua-hau', 1), many('cam', x))}${balanceHTML(many('cam', 1), many('tao', y))}</div>`, options: numOptions(ans, 2, 12), answer: ans, explain: `Dưa hấu bằng ${numWord(x)} quả cam, mỗi quả cam bằng ${numWord(y)} quả táo, nên bằng ${numWord(ans)} quả táo.` });
  }
  // cân số: a + b = c + ?
  const M = Math.min(TM(), 20); const a = rnd(1, 9), b = rnd(1, Math.min(9, M - a)), c = rnd(1, a + b - 1), ans = a + b - c;
  return numQ({ prompt: `Cân thăng bằng: ${a} + ${b} = ${c} + ?`, speech: `Hai bên cân nặng bằng nhau. ${numWord(a)} cộng ${numWord(b)} bằng ${numWord(c)} cộng mấy?`,
    visual: balanceHTML(`<b class="bal-num">${a} + ${b}</b>`, `<b class="bal-num">${c} + ?</b>`), options: numOptions(ans, 0, 20), answer: ans, explain: `Bên trái là ${numWord(a + b)}, nên bên phải cần ${numWord(c)} cộng ${numWord(ans)}.` });
}

/* T3. Xếp hàng */
const KIDS = ['ban-an', 'ban-binh', 'ban-chi', 'ban-minh'];
function genQueue() {
  const v = rnd(0, 2);
  const row = (total, pos) => `<div class="queue kids">${Array.from({ length: total }, (_, i) => i === pos ? `<div class="qk me">${art('ban-na', 'q-art')}<small>Na</small></div>` : `<div class="qk">${art(KIDS[i % 4], 'q-art')}</div>`).join('')}</div>`;
  if (v === 0) { const a = rnd(2, 6), b = rnd(2, 6), ans = a + b - 1;
    return numQ({ prompt: `Na đứng thứ ${a} tính từ trái, thứ ${b} tính từ phải. Hàng có mấy bạn?`, speech: `Na đứng thứ ${numWord(a)} tính từ bên trái, và thứ ${numWord(b)} tính từ bên phải. Hàng có tất cả mấy bạn?`,
      visual: `<div class="queue kids"><div class="qk">⬅️ ${a}</div><div class="qk me">${art('ban-na', 'q-art')}<small>Na</small></div><div class="qk">${b} ➡️</div></div>`,
      options: numOptions(ans, 2, 15), answer: ans, explain: `${numWord(a)} cộng ${numWord(b)} là ${numWord(a + b)}, nhưng Na được đếm hai lần nên bớt đi một: hàng có ${numWord(ans)} bạn.`, onCorrect: () => { $('.visual', app).innerHTML = row(ans, a - 1); } }); }
  if (v === 1) { const a = rnd(1, 6), b = rnd(1, 6), ans = a + b + 1;
    return numQ({ prompt: `Trước Na có ${a} bạn, sau Na có ${b} bạn. Hàng có mấy bạn?`, speech: `Đứng trước Na có ${numWord(a)} bạn, đứng sau Na có ${numWord(b)} bạn. Hàng có tất cả mấy bạn?`,
      visual: `<div class="queue kids"><div class="qk">${a} bạn</div><div class="qk me">${art('ban-na', 'q-art')}<small>Na</small></div><div class="qk">${b} bạn</div></div>`,
      options: numOptions(ans, 2, 15), answer: ans, explain: `${numWord(a)} bạn, thêm ${numWord(b)} bạn, thêm cả Na nữa là ${numWord(ans)} bạn.`, onCorrect: () => { $('.visual', app).innerHTML = row(ans, a); } }); }
  const n = rnd(4, 9), a = rnd(1, n), ans = n - a + 1;
  return numQ({ prompt: `Hàng có ${n} bạn. Na đứng thứ ${a} từ trái. Na đứng thứ mấy từ phải?`, speech: `Hàng có ${numWord(n)} bạn. Na đứng thứ ${numWord(a)} tính từ bên trái. Vậy tính từ bên phải, Na đứng thứ mấy?`,
    visual: row(n, a - 1), options: numOptions(ans, 1, 10), answer: ans, explain: `Tính từ bên phải, Na đứng thứ ${numWord(ans)}.` });
}

/* T4. Ô số bí ẩn */
function genMystery() {
  const M = TM(); const v = rnd(0, 3);
  if (v <= 1) { const [a, b] = noCarryAdd(M); const s = a + b; const hideFirst = Math.random() < .5; const ans = hideFirst ? a : b;
    const sub = Math.random() < .4;
    if (sub) return numQ({ prompt: `${s} − <span class="qbox">?</span> = ${a}`, speech: `${numWord(s)} trừ mấy bằng ${numWord(a)}?`, visual: `<div class="big-num" style="font-size:1.4em">${s} − ? = ${a}</div>`, options: numOptions(b, 0, M), answer: b, explain: `${numWord(s)} trừ ${numWord(b)} bằng ${numWord(a)}.`, onCorrect: () => { $('.prompt .qbox', app).textContent = b; } });
    return numQ({ prompt: hideFirst ? `<span class="qbox">?</span> + ${b} = ${s}` : `${a} + <span class="qbox">?</span> = ${s}`, speech: hideFirst ? `Mấy cộng ${numWord(b)} bằng ${numWord(s)}?` : `${numWord(a)} cộng mấy bằng ${numWord(s)}?`,
      visual: `<div class="big-num" style="font-size:1.4em">${hideFirst ? '?' : a} + ${hideFirst ? b : '?'} = ${s}</div>`, options: numOptions(ans, 0, M), answer: ans, explain: `${numWord(a)} cộng ${numWord(b)} bằng ${numWord(s)}.`, onCorrect: () => { $('.prompt .qbox', app).textContent = ans; } });
  }
  const [k1, k2] = shuffle(['trai-tim', 'ngoi-sao', 'hoa-tulip', 'vo-so', 'kim-cuong']).slice(0, 2);
  if (v === 2) { const x = rnd(1, 9), n = rnd(2, 3);
    return numQ({ prompt: `${Array(n).fill(art(k1, 'sym')).join(' + ')} = ${n * x}`, speech: `${numWord(n)} ${artName(k1)} cộng lại bằng ${numWord(n * x)}. Mỗi ${artName(k1)} là số mấy?`,
      visual: `<div class="big-num">${art(k1, 'sym-big')} = ?</div>`, options: numOptions(x, 1, 10), answer: x, explain: `Mỗi ${artName(k1)} là ${numWord(x)}, vì ${Array(n).fill(numWord(x)).join(' cộng ')} bằng ${numWord(n * x)}.` }); }
  const x = rnd(1, 8), y = rnd(1, 9);
  return numQ({ prompt: `${art(k1, 'sym')} + ${art(k1, 'sym')} = ${2 * x}<br>${art(k1, 'sym')} + ${art(k2, 'sym')} = ${x + y}`, speech: `Hai ${artName(k1)} bằng ${numWord(2 * x)}. Một ${artName(k1)} cộng một ${artName(k2)} bằng ${numWord(x + y)}. Vậy ${artName(k2)} là số mấy?`,
    visual: `<div class="big-num">${art(k2, 'sym-big')} = ?</div>`, options: numOptions(y, 0, 12), answer: y, explain: `${artName(k1)} là ${numWord(x)}, nên ${artName(k2)} là ${numWord(y)}.` });
}

/* T5. Dãy số tìm quy luật */
function genSeq() {
  const M = TM(); const v = rnd(0, 3); let seq, ans, why;
  if (v === 0) { const d = pick([2, 3, 5]); const st = rnd(0, Math.max(0, Math.min(M, 30) - d * 5)); seq = Array.from({ length: 6 }, (_, i) => st + d * i); why = `mỗi số hơn số trước ${numWord(d)}`; }
  else if (v === 1) { const d = pick([2, 3]); const st = rnd(d * 5, Math.min(M, 30)); seq = Array.from({ length: 6 }, (_, i) => st - d * i); why = `mỗi số kém số trước ${numWord(d)}`; }
  else if (v === 2) { const st = rnd(1, 4); seq = [st]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + i); why = 'lần lượt cộng thêm một, hai, ba, bốn, năm'; }
  else { const a = rnd(1, 4), b = rnd(5, 9); seq = [a, b, a + 1, b + 1, a + 2, b + 2]; why = 'các số xen kẽ, mỗi dãy tăng thêm một'; }
  ans = seq[5];
  return numQ({ prompt: 'Số tiếp theo là số nào?', speech: 'Con tìm quy luật của dãy số. Số tiếp theo là số nào?', visual: `<div class="seq">${seq.slice(0, 5).map(x => `<span class="it">${x}</span>`).join('')}<span class="qbox">?</span></div>`,
    options: numOptions(ans, 0, Math.max(ans + 3, 20)), answer: ans, explain: `Số tiếp theo là ${numWord(ans)}, vì ${why}.`, onCorrect: () => { $('.qbox', app).textContent = ans; } });
}

/* T6. Tháp số: mỗi ô bằng tổng hai ô ngay dưới */
function genPyramid() {
  const cap = Math.min(TM(), 40); let a, b, c; do { a = rnd(1, 6); b = rnd(1, 6); c = rnd(1, 6); } while (a + 2 * b + c > cap);
  const cells = [[a + 2 * b + c], [a + b, b + c], [a, b, c]]; const hide = pick([[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]]); const ans = cells[hide[0]][hide[1]];
  const html = cells.map((row, r) => `<div class="prow">${row.map((x, i) => `<span class="brick ${r === hide[0] && i === hide[1] ? 'qbox' : ''}">${r === hide[0] && i === hide[1] ? '?' : x}</span>`).join('')}</div>`).join('');
  return numQ({ prompt: 'Tìm số còn thiếu trong tháp', speech: 'Mỗi viên gạch bằng tổng hai viên gạch ngay bên dưới. Số còn thiếu là số mấy?', visual: `<div class="pyramid">${html}</div>`,
    options: numOptions(ans, 1, 40), answer: ans, explain: `Số còn thiếu là ${numWord(ans)}.`, onCorrect: () => { $('.pyramid .qbox', app).textContent = ans; } });
}

/* T7. Đếm khối lập phương (xếp thành cột, nhìn thấy hết) */
function isoCubes(heights) {
  const s = 34, out = []; const W = heights.length * s + 40, H = Math.max(...heights) * s + 50;
  heights.forEach((h, i) => { for (let j = 0; j < h; j++) { const x = 10 + i * s, y = H - 20 - (j + 1) * s;
    out.push(`<g stroke="#3c096c" stroke-width="2" stroke-linejoin="round"><rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#ff8fab"/><polygon points="${x},${y} ${x + 12},${y - 12} ${x + s + 12},${y - 12} ${x + s},${y}" fill="#ffc8dd"/><polygon points="${x + s},${y} ${x + s + 12},${y - 12} ${x + s + 12},${y + s - 12} ${x + s},${y + s}" fill="#c9184a"/></g>`); } });
  return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(360, W * 1.6)}">${out.join('')}</svg>`;
}
function genCubes() {
  const n = rnd(2, 5); const hs = Array.from({ length: n }, () => rnd(1, 4)); const ans = hs.reduce((x, y) => x + y, 0);
  return numQ({ prompt: 'Có bao nhiêu khối lập phương?', speech: 'Con đếm từng cột nhé. Có tất cả bao nhiêu khối lập phương?', visual: isoCubes(hs), options: numOptions(ans, 2, 20), answer: ans, explain: `Các cột có ${hs.map(numWord).join(', ')} khối. Tất cả là ${numWord(ans)} khối.` });
}

/* T8. Suy luận: cao – thấp, tuổi */
function genLogic() {
  const v = rnd(0, 2);
  if (v === 0) { const [x, y, z] = shuffle(KIDS).slice(0, 3); const tallest = Math.random() < .5; const ans = tallest ? x : z;
    return { prompt: `${artName(x)} cao hơn ${artName(y)}. ${artName(y)} cao hơn ${artName(z)}. Bạn nào ${tallest ? 'cao nhất' : 'thấp nhất'}?`, speech: `${artName(x)} cao hơn ${artName(y)}. ${artName(y)} cao hơn ${artName(z)}. Bạn nào ${tallest ? 'cao nhất' : 'thấp nhất'}?`,
      visual: '<div style="font-size:60px">🤔📏</div>', options: shuffle([x, y, z]).map(k => ({ html: `${art(k, 'opt-art')}<small>${artName(k)}</small>`, value: k, name: artName(k) })), answer: ans,
      parse: t => [x, y, z].find(k => t.toLowerCase().includes(artName(k).toLowerCase())) || null, explain: `${artName(ans)} ${tallest ? 'cao nhất' : 'thấp nhất'}.` }; }
  if (v === 1) { const na = rnd(4, 7), d = rnd(2, 6), ans = na + d;
    return numQ({ prompt: `Na ${na} tuổi. Chị Mai hơn Na ${d} tuổi. Chị Mai mấy tuổi?`, speech: `Na ${numWord(na)} tuổi. Chị Mai hơn Na ${numWord(d)} tuổi. Chị Mai mấy tuổi?`, visual: `<div class="row">${art('ban-na', 'opt-art')}${art('ban-chi', 'opt-art')}</div>`,
      options: numOptions(ans, 1, 20), answer: ans, explain: `${numWord(na)} cộng ${numWord(d)} bằng ${numWord(ans)}. Chị Mai ${numWord(ans)} tuổi.` }); }
  const na = rnd(4, 7), y = rnd(1, 4), ans = na + y;
  return numQ({ prompt: `Năm nay Na ${na} tuổi. ${y} năm nữa Na mấy tuổi?`, speech: `Năm nay Na ${numWord(na)} tuổi. ${numWord(y)} năm nữa Na mấy tuổi?`, visual: `<div class="row">${art('ban-na', 'opt-art')}<span style="font-size:50px">🎂</span></div>`,
    options: numOptions(ans, 1, 20), answer: ans, explain: `Mỗi năm Na thêm một tuổi. ${numWord(y)} năm nữa Na ${numWord(ans)} tuổi.` });
}

/* T9. Nhóm bằng nhau: đếm chân, cánh hoa… */
const GROUPS = [['ga-con', 2, 'chân', 'con'], ['meo-con', 4, 'chân', 'con'], ['ech-con', 4, 'chân', 'con'], ['hoa-tulip', 5, 'cánh hoa', 'bông'], ['buom', 2, 'đôi cánh', 'con'], ['ngoi-sao', 5, 'cánh', 'ngôi sao']];
function genGroups() {
  const [k, per, what, cls] = pick(GROUPS); const n = rnd(2, Math.max(2, Math.floor(20 / per))); const ans = n * per;
  return numQ({ prompt: `Có ${n} ${artName(k)}, mỗi ${cls} có ${per} ${what}. Có tất cả mấy ${what}?`, speech: `Có ${numWord(n)} ${artName(k)}. Mỗi ${artName(k)} có ${numWord(per)} ${what}. Có tất cả mấy ${what}?`,
    visual: `<div class="groups">${Array.from({ length: n }, () => `<div class="grp">${art(k, 'opt-art')}<div class="dots">${'●'.repeat(per)}</div></div>`).join('')}</div>`,
    options: numOptions(ans, 2, 25), answer: ans, explain: `${Array(n).fill(numWord(per)).join(' cộng ')} bằng ${numWord(ans)}.` });
}

const TIMO = {
  t_hinh: { name: 'Đếm hình', ic: '🔺', color: '#ef476f', sub: 'Hình nhỏ và hình ghép', gen: genCountFig, bg: 'nen-lop-hoc', icon: 'ic-t-dem-hinh' },
  t_can: { name: 'Cân thăng bằng', ic: '⚖️', color: '#118ab2', sub: 'Nặng bằng mấy?', gen: genBalance, bg: 'nen-tiec-tra', icon: 'ic-t-can' },
  t_hang: { name: 'Xếp hàng', ic: '🚶', color: '#06d6a0', sub: 'Đứng thứ mấy?', gen: genQueue, bg: 'nen-lau-dai', icon: 'ic-t-xep-hang' },
  t_oso: { name: 'Ô số bí ẩn', ic: '❓', color: '#ffb703', sub: '? + 3 = 8', gen: genMystery, bg: 'nen-dem', icon: 'ic-t-o-so' },
  t_day: { name: 'Dãy số quy luật', ic: '🔢', color: '#8338ec', sub: 'Số tiếp theo', gen: genSeq, bg: 'nen-dem', icon: 'ic-t-day-so' },
  t_thap: { name: 'Tháp số', ic: '🧱', color: '#fb5607', sub: 'Cộng hai ô dưới', gen: genPyramid, bg: 'nen-lau-dai', icon: 'ic-t-thap' },
  t_khoi: { name: 'Đếm khối', ic: '🧊', color: '#ff006e', sub: 'Khối lập phương', gen: genCubes, bg: 'nen-lop-hoc', icon: 'ic-t-khoi' },
  t_logic: { name: 'Suy luận', ic: '🧠', color: '#3a86ff', sub: 'Ai cao nhất? Mấy tuổi?', gen: genLogic, bg: 'nen-dong-co', icon: 'ic-t-suy-luan' },
  t_nhom: { name: 'Nhóm bằng nhau', ic: '🐥', color: '#2a9d8f', sub: 'Đếm chân, đếm cánh', gen: genGroups, bg: 'nen-dong-co', icon: 'ic-t-nhom' }
};
Object.assign(MODULES, TIMO);
