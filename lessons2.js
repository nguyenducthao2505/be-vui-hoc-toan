/* ==== Bài học bổ sung (chương trình Toán 1, phạm vi 20) ==== */
'use strict';

const M20 = () => settings.max; // phạm vi đang chọn: 20, 40, 60 hoặc 100
const unitOf = name => name.split(' ')[0]; // "quả táo" -> "quả"
const textOpts = arr => arr.map(([html, value, name]) => ({ html, value, name }));
function addPair() { const [a, b] = noCarryAdd(M20()); return a && b ? [a, b] : addPair(); }
function subPair() { const [a, b] = noBorrowSub(M20()); return b > 0 && b < a ? [a, b] : subPair(); }

/* ---- Sơ đồ tách – gộp ---- */
function bondSVG(top, l, r) {
  const c = (x, y, t, col) => `<circle cx="${x}" cy="${y}" r="34" fill="${col}" stroke="#7b2cbf" stroke-width="4"/><text x="${x}" y="${y + 2}" class="bt">${t}</text>`;
  return `<svg class="bond" viewBox="0 0 260 190"><line x1="130" y1="50" x2="60" y2="140" stroke="#c77dff" stroke-width="6"/><line x1="130" y1="50" x2="200" y2="140" stroke="#c77dff" stroke-width="6"/>
    ${c(130, 46, top, '#ffe5ec')}${c(60, 146, l, '#f3e8ff')}${c(200, 146, r, '#f3e8ff')}</svg>`;
}

/* 1. Tách – gộp số */
function genBond() {
  const M = M20(); const big = M > 10 && Math.random() < .35;
  let n = big ? rnd(11, M) : rnd(2, 10); if (big && n % 10 === 0) n--;
  const a = big ? n - n % 10 : rnd(1, n - 1), b = n - a; const [e, name] = pick(THINGS); const v = rnd(0, 2);
  const pics = `<div class="eq">${showQty(a, e)}<span class="opsym">|</span>${showQty(b, e)}</div>`;
  if (v === 0) return numQ({ prompt: `${n} gồm ${a} và mấy?`, speech: `${numWord(n)} gồm ${numWord(a)} và mấy?`, visual: bondSVG(n, a, '?') + pics, options: numOptions(b, 0, M), answer: b, explain: `${numWord(n)} gồm ${numWord(a)} và ${numWord(b)}.` });
  if (v === 1) return numQ({ prompt: `${a} và ${b} gộp lại được mấy?`, speech: `${numWord(a)} và ${numWord(b)} gộp lại được mấy?`, visual: bondSVG('?', a, b) + pics, options: numOptions(n, 1, M), answer: n, explain: `${numWord(a)} và ${numWord(b)} gộp lại được ${numWord(n)}.` });
  const wrong = new Set(); while (wrong.size < 2) { const x = rnd(1, Math.max(1, n - 1)), y = n - x + pick([-1, 1, 2]); if (y > 0 && x + y !== n) wrong.add(`${x} và ${y}`); }
  return { prompt: `Tách ${n} thành hai phần. Cách nào đúng?`, speech: `Tách ${numWord(n)} thành hai phần. Cách nào đúng?`, visual: bondSVG(n, '?', '?') + showQty(n, e),
    options: shuffle([[`${a} và ${b}`, 'ok'], ...[...wrong].map(w => [w, w])]).map(([h, v2]) => ({ html: h, value: v2 })), optClass: 'text', answer: 'ok', parse: null, explain: `${numWord(n)} gồm ${numWord(a)} và ${numWord(b)}.` };
}

/* 2. Toán có lời văn – thêm vào */
const ADD_STORIES = [
  ['gio', 'tao', 'Trong giỏ có', 'Bé hái thêm'], ['gio', 'dau-tay', 'Trong giỏ có', 'Mẹ hái thêm'], ['dia', 'banh-cupcake', 'Trên đĩa có', 'Công chúa làm thêm'],
  ['be-ca', 'ca-nho', 'Trong bể có', 'Bố thả thêm'], ['ruong-bau', 'kim-cuong', 'Trong rương có', 'Nàng tiên tìm thêm'], ['ruong-bau', 'ngoc-trai', 'Trong rương có', 'Tiên cá nhặt thêm'],
  [null, 'buom', 'Trong vườn có', 'Bay đến thêm'], [null, 'chim-non', 'Trên cành có', 'Bay đến thêm'], [null, 'bong-bay', 'Bé có', 'Bà mua thêm'],
  ['gio', 'cam', 'Trong giỏ có', 'Bà cho thêm'], ['gio', 'chuoi', 'Trên bàn có', 'Mẹ mua thêm'], ['dia', 'banh-quy', 'Trên đĩa có', 'Chị nướng thêm'],
  [null, 'hoa-hong', 'Trong bình có', 'Bé cắm thêm'], [null, 'hoa-tulip', 'Ngoài vườn có', 'Bố trồng thêm'], [null, 'ga-con', 'Trong sân có', 'Chạy đến thêm'],
  [null, 'ech-con', 'Bên hồ có', 'Nhảy đến thêm'], [null, 'tho-con', 'Trên đồi có', 'Chạy đến thêm'], [null, 'meo-con', 'Trong nhà có', 'Đi đến thêm'],
  [null, 'ngoi-sao', 'Trên trời có', 'Hiện ra thêm'], [null, 'no', 'Công chúa có', 'Mẹ tặng thêm'], [null, 'but-chi', 'Trong hộp có', 'Bé mua thêm'],
  [null, 'gau-bong', 'Trên giường có', 'Bé được tặng thêm'], [null, 'vo-so', 'Trên bãi biển có', 'Tiên cá nhặt thêm'], [null, 'keo-mut', 'Bé có', 'Ông cho thêm']
];
function genStoryAdd() {
  const [c, k, pre, act] = pick(ADD_STORIES), [a, b] = addPair(), s = a + b, nm = artName(k), u = unitOf(nm), e = art(k);
  const box = a > 20 ? placeValue(a) : c ? `<div class="cont">${art(c, 'cont-img')}<div class="cont-items">${objs(a, e)}</div></div>` : objs(a, e);
  return numQ({ prompt: `<span class="story">${pre} ${a} ${nm}. ${act} ${b} ${u}. Hỏi có tất cả mấy ${u}?</span>`,
    speech: `${pre} ${numWord(a)} ${nm}. ${act} ${numWord(b)} ${u}. Hỏi có tất cả mấy ${u}?`,
    visual: `<div class="eq">${box}<span class="opsym">+</span><div class="incoming">${showQty(b, e)}</div></div><div class="eq-text">${a} + ${b} = <span class="ans">?</span></div>`,
    options: numOptions(s, 0, M20()), answer: s, explain: `${numWord(a)} cộng ${numWord(b)} bằng ${numWord(s)}. Có tất cả ${numWord(s)} ${u}.`, onCorrect: () => { $('.ans', app).textContent = s; } });
}

/* 3. Toán có lời văn – bớt đi */
const SUB_STORIES = [
  ['bong-bay', 'Bé có', 'bay mất'], ['chim-non', 'Trên cành có', 'bay đi'], ['banh-cupcake', 'Trên đĩa có', 'đã được ăn'], ['kim-cuong', 'Công chúa có', 'đem tặng bạn'],
  ['ca-nho', 'Trong bể có', 'bơi sang bể khác'], ['buom', 'Trong vườn có', 'bay đi'], ['keo-mut', 'Bé có', 'chia cho em'],
  ['tao', 'Trên cây có', 'bị rụng'], ['cam', 'Trong giỏ có', 'mẹ đem biếu bà'], ['ga-con', 'Trong sân có', 'chạy vào chuồng'], ['ech-con', 'Bên hồ có', 'nhảy xuống nước'],
  ['hoa-hong', 'Trong vườn có', 'được hái đi'], ['ngoi-sao', 'Trên trời có', 'bị mây che mất'], ['but-chi', 'Trong hộp có', 'bé cho bạn mượn'], ['tho-con', 'Trên đồi có', 'chạy về hang'],
  ['banh-quy', 'Trên đĩa có', 'đã được ăn'], ['vo-so', 'Trên bãi cát có', 'bị sóng cuốn đi'], ['chuoi', 'Trên bàn có', 'đã được ăn']
];
/* Hai bạn gộp lại, tìm số còn thiếu, cho bạn */
const STORY_KIDS = ['ban-an', 'ban-binh', 'ban-chi', 'ban-minh', 'ban-na'];
const STORY_ITEMS = ['tao', 'cam', 'keo-mut', 'but-chi', 'bong-bay', 'hoa-hong', 'banh-quy', 'vo-so', 'ngoi-sao', 'no', 'gau-bong', 'chuoi'];
function genStoryTwo() {
  const [x, y] = shuffle(STORY_KIDS).slice(0, 2), k = pick(STORY_ITEMS), [a, b] = addPair(), s2 = a + b, nm = artName(k), u = unitOf(nm), X = artName(x), Y = artName(y);
  return numQ({ prompt: `<span class="story">Bạn ${X} có ${a} ${nm}, bạn ${Y} có ${b} ${u}. Hỏi cả hai bạn có mấy ${u}?</span>`,
    speech: `Bạn ${X} có ${numWord(a)} ${nm}, bạn ${Y} có ${numWord(b)} ${u}. Hỏi cả hai bạn có mấy ${u}?`,
    visual: `<div class="eq"><div class="kidq">${art(x, 'q-art')}${showQty(a, art(k))}</div><span class="opsym">+</span><div class="kidq">${art(y, 'q-art')}${showQty(b, art(k))}</div></div><div class="eq-text">${a} + ${b} = <span class="ans">?</span></div>`,
    options: numOptions(s2, 0, M20()), answer: s2, explain: `${numWord(a)} cộng ${numWord(b)} bằng ${numWord(s2)}. Cả hai bạn có ${numWord(s2)} ${u}.`, onCorrect: () => { $('.ans', app).textContent = s2; } });
}
function genStoryGive() {
  const [x, y] = shuffle(STORY_KIDS).slice(0, 2), k = pick(STORY_ITEMS), [a, b] = subPair(), r = a - b, nm = artName(k), u = unitOf(nm), X = artName(x), Y = artName(y);
  return numQ({ prompt: `<span class="story">Bạn ${X} có ${a} ${nm}. ${X} cho bạn ${Y} ${b} ${u}. Hỏi ${X} còn mấy ${u}?</span>`,
    speech: `Bạn ${X} có ${numWord(a)} ${nm}. ${X} cho bạn ${Y} ${numWord(b)} ${u}. Hỏi ${X} còn mấy ${u}?`,
    visual: `<div class="kidq">${art(x, 'q-art')}</div>` + (a <= 20 ? objs(a, art(k), j => j >= a - b ? 'gone' : '') : placeValue(a, Math.floor(b / 10), b % 10)) + `<div class="eq-text">${a} − ${b} = <span class="ans">?</span></div>`,
    options: numOptions(r, 0, M20()), answer: r, explain: `${numWord(a)} trừ ${numWord(b)} còn ${numWord(r)}. Bạn ${X} còn ${numWord(r)} ${u}.`, onCorrect: () => { $('.ans', app).textContent = r; } });
}
function genStoryMissing() {
  const k = pick(STORY_ITEMS), [a, b] = addPair(), s2 = a + b, nm = artName(k), u = unitOf(nm), who = pick(['Mẹ', 'Bố', 'Bà', 'Chị', 'Nàng tiên']);
  return numQ({ prompt: `<span class="story">Lúc đầu có ${a} ${nm}. ${who} cho thêm một số ${u} nữa, bây giờ có ${s2} ${u}. Hỏi ${who.toLowerCase()} cho thêm mấy ${u}?</span>`,
    speech: `Lúc đầu có ${numWord(a)} ${nm}. ${who} cho thêm một số ${u} nữa, bây giờ có ${numWord(s2)} ${u}. Hỏi ${who.toLowerCase()} cho thêm mấy ${u}?`,
    visual: `<div class="eq-text">${a} + <span class="ans">?</span> = ${s2}</div>`,
    options: numOptions(b, 0, M20()), answer: b, explain: `${numWord(s2)} trừ ${numWord(a)} bằng ${numWord(b)}. ${who} cho thêm ${numWord(b)} ${u}.`, onCorrect: () => { $('.ans', app).textContent = b; } });
}
function genStorySub() {
  const [k, pre, act] = pick(SUB_STORIES), [a, b] = subPair(), r = a - b, nm = artName(k), u = unitOf(nm), e = art(k);
  return numQ({ prompt: `<span class="story">${pre} ${a} ${nm}. Có ${b} ${u} ${act}. Hỏi còn lại mấy ${u}?</span>`,
    speech: `${pre} ${numWord(a)} ${nm}. Có ${numWord(b)} ${u} ${act}. Hỏi còn lại mấy ${u}?`,
    visual: (a <= 20 ? objs(a, e, j => j >= a - b ? 'gone' : '') : placeValue(a, Math.floor(b / 10), b % 10)) + `<div class="eq-text">${a} − ${b} = <span class="ans">?</span></div>`,
    options: numOptions(r, 0, M20()), answer: r, explain: `${numWord(a)} trừ ${numWord(b)} còn ${numWord(r)}. Còn lại ${numWord(r)} ${u}.`, onCorrect: () => { $('.ans', app).textContent = r; } });
}

/* 4. Nhìn tranh viết phép tính */
function genPicEq() {
  const [e, name] = pick(THINGS); const add = Math.random() < .55;
  if (add) {
    const [a, b] = addPair(), s = a + b;
    const opts = [[`${a} + ${b} = ${s}`, 'ok'], [`${a} + ${b} = ${s + 1}`, 'w1'], [s - 1 >= 0 ? `${a} + ${b} = ${s - 1}` : `${a + 1} + ${b} = ${s}`, 'w2']];
    return { prompt: 'Phép tính nào đúng với tranh?', speech: 'Con nhìn tranh rồi chọn phép tính đúng nhé.', visual: `<div class="eq">${showQty(a, e)}<span class="opsym">+</span><div class="incoming">${showQty(b, e)}</div></div>`,
      options: shuffle(opts).map(([h, v]) => ({ html: h, value: v })), optClass: 'text', answer: 'ok', parse: null, explain: `${numWord(a)} cộng ${numWord(b)} bằng ${numWord(s)}.` };
  }
  const [a, b] = subPair(), r = a - b;
  const opts = [[`${a} − ${b} = ${r}`, 'ok'], [`${a} − ${b} = ${r + 1}`, 'w1'], [a + b <= M20() ? `${a} + ${b} = ${a + b}` : `${a} − ${b + 1} = ${r}`, 'w2']];
  return { prompt: 'Phép tính nào đúng với tranh?', speech: 'Con nhìn tranh rồi chọn phép tính đúng nhé. Các hình bị gạch là đã bớt đi.', visual: a <= 20 ? objs(a, e, j => j >= a - b ? 'gone' : '') : placeValue(a, Math.floor(b / 10), b % 10),
    options: shuffle(opts).map(([h, v]) => ({ html: h, value: v })), optClass: 'text', answer: 'ok', parse: null, explain: `${numWord(a)} trừ ${numWord(b)} còn ${numWord(r)}.` };
}

/* 5. So sánh – nhiều dạng */
function genCompare2() {
  const M = M20(); const v = rnd(0, 3);
  if (v === 0) {
    const [k1, k2] = shuffle(PRINCESS_KEYS).slice(0, 2); let a = rnd(1, Math.min(10, M)), b = rnd(1, Math.min(10, M)); while (b === a) b = rnd(1, Math.min(10, M));
    const more = Math.random() < .5; const ans = (a > b) === more ? k1 : k2;
    return { prompt: `Nhóm nào ${more ? 'nhiều' : 'ít'} hơn?`, speech: `Nhóm ${artName(k1)} và nhóm ${artName(k2)}, nhóm nào ${more ? 'nhiều' : 'ít'} hơn?`,
      visual: `<div class="cmp"><div class="cmp-side">${objs(a, art(k1))}</div><div class="cmp-side">${objs(b, art(k2))}</div></div>`,
      options: [{ html: art(k1, 'opt-art'), value: k1, name: artName(k1) }, { html: art(k2, 'opt-art'), value: k2, name: artName(k2) }], answer: ans, parse: null,
      explain: `${numWord(Math.max(a, b))} ${more ? 'nhiều hơn' : 'nhiều hơn'} ${numWord(Math.min(a, b))}, nên nhóm ${artName(ans)} ${more ? 'nhiều' : 'ít'} hơn.` };
  }
  if (v <= 2) {
    const nums = new Set(); while (nums.size < 3) nums.add(rnd(0, M)); const arr = [...nums]; const big = v === 1; const ans = big ? Math.max(...arr) : Math.min(...arr);
    return numQ({ prompt: `Số nào ${big ? 'lớn nhất' : 'bé nhất'}?`, speech: `Trong ba số, số nào ${big ? 'lớn nhất' : 'bé nhất'}?`, visual: `<div class="seq">${arr.map(x => `<span class="it">${x}</span>`).join('')}</div>`,
      options: arr.map(x => ({ html: x, value: x })), answer: ans, explain: `Số ${big ? 'lớn nhất' : 'bé nhất'} là ${numWord(ans)}.` });
  }
  const nums = new Set(); while (nums.size < 3) nums.add(rnd(0, M)); const s = [...nums].sort((x, y) => x - y);
  const opts = [[s.join(', '), 'ok'], [[s[1], s[0], s[2]].join(', '), 'w1'], [[s[2], s[1], s[0]].join(', '), 'w2']];
  return { prompt: 'Dãy nào xếp từ bé đến lớn?', speech: 'Dãy số nào được xếp từ bé đến lớn?', visual: `<div class="seq">${shuffle(s).map(x => `<span class="it">${x}</span>`).join('')}</div>`,
    options: shuffle(opts).map(([h, v2]) => ({ html: h, value: v2 })), optClass: 'text', answer: 'ok', parse: null, explain: `Từ bé đến lớn: ${s.map(numWord).join(', ')}.` };
}

/* 6. Hình và khối trong đời sống */
const REAL_SHAPES = {
  tron: ['hình tròn', ['dong-ho-tron', 'banh-quy', 'guong-tron']], vuong: ['hình vuông', ['cua-so', 'khung-anh', 'goi-vuong']],
  tamgiac: ['hình tam giác', ['mieng-dua', 'mu-tiec', 'banh-kep']], chunhat: ['hình chữ nhật', ['cua-ra-vao', 'quyen-sach', 'thanh-socola']],
  lapphuong: ['khối lập phương', ['xuc-xac', 'khoi-go', 'hop-qua-vuong']], hopcn: ['khối hộp chữ nhật', ['hop-giay', 'hop-sua', 'hop-qua-dai']]
};
function cubeSVG(w, h, d, col = '#c77dff', size = 140) {
  // khối hộp vẽ phối cảnh: mặt trước w×h, chiều sâu d
  const k = .5, dx = d * k, dy = d * k, W = w + dx + 8, H = h + dy + 8;
  return `<svg viewBox="0 0 ${W} ${H}" width="${size}" height="${size * H / W}"><g stroke="#3c096c" stroke-width="2.5" stroke-linejoin="round">
    <polygon points="4,${dy + 4} ${w + 4},${dy + 4} ${w + 4},${dy + h + 4} 4,${dy + h + 4}" fill="${col}"/>
    <polygon points="4,${dy + 4} ${dx + 4},4 ${dx + w + 4},4 ${w + 4},${dy + 4}" fill="#e0aaff"/>
    <polygon points="${w + 4},${dy + 4} ${dx + w + 4},4 ${dx + w + 4},${h + 4} ${w + 4},${dy + h + 4}" fill="#9d4edd"/></g></svg>`;
}
function genShape2() {
  const v = rnd(0, 2);
  if (v === 0) {
    const keys = Object.keys(REAL_SHAPES); const t = pick(keys); const others = shuffle(keys.filter(k => k !== t)).slice(0, 2);
    const items = shuffle([[pick(REAL_SHAPES[t][1]), t], ...others.map(o => [pick(REAL_SHAPES[o][1]), o])]);
    return { prompt: `Đồ vật nào có dạng ${REAL_SHAPES[t][0]}?`, speech: `Đồ vật nào có dạng ${REAL_SHAPES[t][0]}?`, visual: hasArt(KV[t]) ? art(KV[t], 'big-art') : `<div style="font-size:64px">🔍</div>`,
      options: items.map(([k, sh]) => ({ html: art(k, 'opt-art'), value: sh, name: `${artName(k)}, có dạng ${REAL_SHAPES[sh][0]}` })), answer: t, parse: null,
      explain: `Đúng rồi, nó có dạng ${REAL_SHAPES[t][0]}.` };
  }
  if (v === 1) {
    const cube = Math.random() < .5;
    return { prompt: 'Đây là khối gì?', speech: 'Con quan sát nhé. Đây là khối gì?', visual: hasArt('kv-hop') && Math.random() < .5 ? art(cube ? 'kv-lap-phuong' : 'kv-hop', 'big-art') : cube ? cubeSVG(90, 90, 70) : cubeSVG(150, 70, 60, '#ff8fab'),
      options: [{ html: 'Khối lập phương', value: 'lp' }, { html: 'Khối hộp chữ nhật', value: 'hcn' }], optClass: 'text', answer: cube ? 'lp' : 'hcn',
      parse: t => /lập phương/i.test(t) ? 'lp' : /hộp|chữ nhật/i.test(t) ? 'hcn' : null,
      explain: cube ? 'Khối lập phương có các mặt đều là hình vuông.' : 'Khối hộp chữ nhật có mặt là hình chữ nhật.' };
  }
  return genShape();
}

/* 7. Vị trí – trước, sau, ở giữa */
function genPosition2() {
  if (Math.random() < .5) return genPosition();
  const ks = shuffle(['tho-con', 'meo-con', 'ga-con', 'ech-con', 'ky-lan']).slice(0, 3);
  const v = rnd(0, 2); const ans = v === 0 ? ks[1] : v === 1 ? ks[0] : ks[2];
  const q = v === 0 ? 'Bạn nào đứng ở giữa?' : v === 1 ? `Bạn nào đứng ngay trước ${artName(ks[1])}?` : `Bạn nào đứng ngay sau ${artName(ks[1])}?`;
  return { prompt: q, speech: q + (v ? ' Các bạn đang đi về phía bên trái.' : ''), visual: `<div class="queue">${ks.map(k => `<div class="qk">${art(k, 'q-art')}</div>`).join('')}<div class="walk">⬅️ đi về phía này</div></div>`,
    options: ks.map(k => ({ html: art(k, 'opt-art'), value: k, name: artName(k) })), answer: ans, parse: null, explain: `Đó là ${artName(ans)}.` };
}

/* 8. Thứ tự và số liền trước, liền sau */
const ORD = ['', 'thứ nhất', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm'];
function genOrder() {
  const v = rnd(0, 3); const M = M20();
  if (v <= 1) {
    const ks = shuffle(['tho-con', 'meo-con', 'ga-con', 'ech-con', 'ky-lan', 'chim-non']).slice(0, 5); const i = rnd(1, 5);
    const row = `<div class="queue">${ks.map((k, j) => `<div class="qk">${art(k, 'q-art')}<small>${j + 1}</small></div>`).join('')}</div><div class="muted">Đếm từ trái sang phải ➡️</div>`;
    if (v === 0) return { prompt: `Bạn nào đứng ${ORD[i]}?`, speech: `Đếm từ trái sang phải, bạn nào đứng ${ORD[i]}?`, visual: row,
      options: shuffle([ks[i - 1], ...shuffle(ks.filter((_, j) => j !== i - 1)).slice(0, 2)]).map(k => ({ html: art(k, 'opt-art'), value: k, name: artName(k) })), answer: ks[i - 1], parse: null, explain: `${artName(ks[i - 1])} đứng ${ORD[i]}.` };
    const opts = shuffle([i, ...shuffle([1, 2, 3, 4, 5].filter(x => x !== i)).slice(0, 2)]);
    return { prompt: `${artName(ks[i - 1])} đứng thứ mấy?`, speech: `Đếm từ trái sang phải, ${artName(ks[i - 1])} đứng thứ mấy?`, visual: row.replace(/<small>\d<\/small>/g, ''),
      options: opts.map(x => ({ html: ORD[x].replace('thứ', 'Thứ'), value: x })), optClass: 'text', answer: i, parse: t => { const m = ORD.findIndex((o, j) => j && t.toLowerCase().includes(o.split(' ')[1])); return m > 0 ? m : parseNumber(t); }, explain: `${artName(ks[i - 1])} đứng ${ORD[i]}.` };
  }
  if (v === 2) { const n = rnd(1, M - 1), after = Math.random() < .5; const ans = after ? n + 1 : n - 1;
    if (ans < 0) return genOrder();
    return numQ({ prompt: `Số liền ${after ? 'sau' : 'trước'} của ${n} là số nào?`, speech: `Số liền ${after ? 'sau' : 'trước'} của ${numWord(n)} là số nào?`, visual: `<div class="seq">${after ? `<span class="it">${n}</span><span class="qbox">?</span>` : `<span class="qbox">?</span><span class="it">${n}</span>`}</div>`, options: numOptions(ans, 0, M), answer: ans, explain: `Số liền ${after ? 'sau' : 'trước'} của ${numWord(n)} là ${numWord(ans)}.`, onCorrect: () => { $('.qbox', app).textContent = ans; } }); }
  const n = rnd(1, M - 1);
  return numQ({ prompt: `Số nào ở giữa ${n - 1} và ${n + 1}?`, speech: `Số nào ở giữa ${numWord(n - 1)} và ${numWord(n + 1)}?`, visual: `<div class="seq"><span class="it">${n - 1}</span><span class="qbox">?</span><span class="it">${n + 1}</span></div>`, options: numOptions(n, 0, M), answer: n, explain: `Số ở giữa là ${numWord(n)}.`, onCorrect: () => { $('.qbox', app).textContent = n; } });
}

/* 9. Xem giờ đúng */
function clockSVG(h, size = 200) {
  const nums = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${100 + 70 * Math.sin(a)}" y="${100 - 70 * Math.cos(a) + 1}" class="ck">${i + 1}</text>`; }).join('');
  const ha = (h % 12) * 30;
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" class="clock"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#c77dff" stroke-width="8"/>
    ${Array.from({ length: 60 }, (_, i) => `<line x1="100" y1="${i % 5 ? 12 : 10}" x2="100" y2="${i % 5 ? 16 : 20}" stroke="#bbb" stroke-width="${i % 5 ? 1 : 3}" transform="rotate(${i * 6} 100 100)"/>`).join('')}
    ${nums}<line x1="100" y1="100" x2="100" y2="50" stroke="#e63946" stroke-width="8" stroke-linecap="round" transform="rotate(${ha} 100 100)"/>
    <line x1="100" y1="100" x2="100" y2="24" stroke="#3c096c" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#3c096c"/></svg>`;
}
const DAY_ACTS = [[7, 'Bé thức dậy lúc'], [8, 'Bé đến lớp lúc'], [11, 'Bé ăn trưa lúc'], [5, 'Bé đi học về lúc'], [9, 'Bé đi ngủ lúc'], [6, 'Cả nhà ăn tối lúc']];
function genClock() {
  const v = rnd(0, 2);
  if (v === 2) { const hs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3); const h = hs[0];
    return { prompt: `Đồng hồ nào chỉ ${h} giờ?`, speech: `Đồng hồ nào chỉ ${numWord(h)} giờ?`, visual: '<div class="muted">Kim ngắn chỉ giờ, kim dài chỉ số 12</div>',
      options: shuffle(hs).map(x => ({ html: clockSVG(x, 120), value: x, name: `${numWord(x)} giờ` })), answer: h, parse: null, explain: `Kim ngắn chỉ số ${numWord(h)}, kim dài chỉ số mười hai: ${numWord(h)} giờ.` }; }
  const [h0, act] = v === 1 ? pick(DAY_ACTS) : [rnd(1, 12), null]; const h = h0;
  const opts = shuffle([h, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(x => x !== h)).slice(0, 2)]);
  return { prompt: act ? `${act} mấy giờ?` : 'Đồng hồ chỉ mấy giờ?', speech: act ? `${act} mấy giờ? Con nhìn đồng hồ nhé.` : 'Đồng hồ chỉ mấy giờ?', visual: clockSVG(h),
    options: opts.map(x => ({ html: `${x} giờ`, value: x })), optClass: 'text', answer: h, parse: parseNumber, explain: `Kim ngắn chỉ số ${numWord(h)}, kim dài chỉ số mười hai. Đó là ${numWord(h)} giờ.` };
}

/* 10. Đo độ dài */
const PENCIL_COLS = [['#ff8fab', 'hồng'], ['#74c0fc', 'xanh dương'], ['#ffd166', 'vàng'], ['#80ed99', 'xanh lá'], ['#c77dff', 'tím']];
function pencilSVG(len, col, unit = 34) {
  const w = len * unit; return `<svg viewBox="0 0 ${w + 30} 34" width="${w + 30}" height="34" class="pencil"><rect x="2" y="5" width="${w - 22}" height="24" rx="5" fill="${col}" stroke="#555" stroke-width="2"/>
    <rect x="2" y="5" width="14" height="24" rx="4" fill="#ffafcc" stroke="#555" stroke-width="2"/><polygon points="${w - 20},5 ${w + 6},17 ${w - 20},29" fill="#f4d6a0" stroke="#555" stroke-width="2"/><polygon points="${w - 2},13 ${w + 6},17 ${w - 2},21" fill="#333"/></svg>`;
}
function genLength() {
  const v = rnd(0, 2);
  if (v <= 1) {
    const n = v === 0 ? 2 : 3; const lens = shuffle([3, 4, 5, 6, 7, 8, 9]).slice(0, n); const cols = shuffle(PENCIL_COLS).slice(0, n); const longest = Math.random() < .5;
    const target = longest ? Math.max(...lens) : Math.min(...lens); const word = n === 2 ? (longest ? 'dài hơn' : 'ngắn hơn') : (longest ? 'dài nhất' : 'ngắn nhất');
    return { prompt: `Bút chì nào ${word}?`, speech: `Bút chì nào ${word}?`, visual: `<div class="pencils">${lens.map((l, i) => pencilSVG(l, cols[i][0], 46)).join('')}</div>`,
      options: lens.map((l, i) => ({ html: `<span class="dot" style="background:${cols[i][0]}"></span> Bút ${cols[i][1]}`, value: l, name: `bút màu ${cols[i][1]}` })), optClass: 'text', answer: target,
      parse: t => { const i = cols.findIndex(c => t.toLowerCase().includes(c[1])); return i >= 0 ? lens[i] : null; }, explain: `Bút ${cols[lens.indexOf(target)][1]} ${word}.` };
  }
  const L = rnd(2, 9); const col = pick(PENCIL_COLS)[0];
  return numQ({ prompt: 'Bút chì dài mấy ô?', speech: 'Con đếm xem bút chì dài bằng mấy ô vuông?', visual: `<div class="measure">${pencilSVG(L, col, 40).replace(`width="${L * 40 + 30}"`, `width="${L * 40 + 30}" style="margin-left:0"`)}<div class="cells">${Array.from({ length: L + 2 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div></div>`,
    options: numOptions(L + 1, 1, 12), answer: L + 1, explain: `Bút chì dài ${numWord(L + 1)} ô.` });
}

/* Gắn các bài mới vào danh mục bài học */
Object.assign(MODULES, {
  tachgop: { name: 'Tách – gộp số', ic: '🧺', color: '#ff8fab', sub: 'Mấy và mấy?', gen: genBond, bg: 'nen-dong-co', icon: 'ic-tach-gop' },
  loivan: { name: 'Toán có lời văn', ic: '📖', color: '#4cc9f0', sub: 'Thêm vào, bớt đi', gen: () => pick([genStoryAdd, genStoryAdd, genStorySub, genStorySub, genStoryTwo, genStoryGive, genStoryMissing])(), bg: 'nen-tiem-banh', icon: 'ic-loi-van' },
  tranh: { name: 'Nhìn tranh viết phép tính', ic: '🖼️', color: '#f77f00', sub: 'Chọn phép tính đúng', gen: genPicEq, bg: 'nen-tiem-banh', icon: 'ic-tranh' },
  thutu: { name: 'Thứ tự', ic: '🥇', color: '#06d6a0', sub: 'Thứ nhất, thứ hai…', gen: genOrder, bg: 'nen-lau-dai', icon: 'ic-thu-tu' },
  dongho: { name: 'Xem đồng hồ', ic: '⏰', color: '#3a86ff', sub: 'Giờ đúng', gen: genClock, bg: 'nen-lop-hoc', icon: 'ic-dong-ho' },
  dodai: { name: 'Đo độ dài', ic: '📏', color: '#8338ec', sub: 'Dài hơn, ngắn hơn', gen: genLength, bg: 'nen-rung-nam', icon: 'ic-do-dai' }
});
// mở rộng các bài cũ bằng nhiều dạng hơn
MODULES.sosanh.gen = () => Math.random() < .5 ? genCompare() : genCompare2();
MODULES.hinh.gen = genShape2; MODULES.hinh.sub = 'Hình phẳng và khối';
MODULES.vitri.gen = genPosition2; MODULES.vitri.sub = 'Trên dưới, trước sau, ở giữa';
MODULES.cong.gen = () => Math.random() < .4 ? genStoryAdd() : genAdd();
MODULES.tru.gen = () => Math.random() < .4 ? genStorySub() : genSub();
Object.assign(MODULES.dem, { bg: 'nen-dong-co', icon: 'ic-dem' }); Object.assign(MODULES.sosanh, { bg: 'nen-bien', icon: 'ic-so-sanh' });
Object.assign(MODULES.cong, { bg: 'nen-lau-dai', icon: 'ic-cong' }); Object.assign(MODULES.tru, { bg: 'nen-dem', icon: 'ic-tru' });
Object.assign(MODULES.hinh, { bg: 'nen-lop-hoc', icon: 'ic-hinh' }); Object.assign(MODULES.quyluat, { bg: 'nen-may', icon: 'ic-quy-luat' });
Object.assign(MODULES.vitri, { bg: 'nen-lau-dai', icon: 'ic-vi-tri' }); Object.assign(MODULES.chuc, { bg: 'nen-tiem-banh', icon: 'ic-chuc' });
