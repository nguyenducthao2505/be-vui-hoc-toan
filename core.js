/* ==== Bé Vui Học Toán — phần lõi: tiện ích, giọng nói, âm thanh, linh vật ==== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---- Lưu trữ ---- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('bvht_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('bvht_' + k, JSON.stringify(v)); } catch (e) {} }
};
const settings = Object.assign({ pack: true, guide: true, qcount: 15, max: 100, rate: 0.9, voice: true, sfx: true, autoListen: false, childName: '', theme: 'princess', mascot: 'tien' }, store.get('settings', {}));
const progress = Object.assign({ stars: 0, stickers: [], stats: {}, videos: [] }, store.get('progress', {}));
// Phạm vi học: 20, 40, 60 hoặc 100 (mặc định 100). Máy đã cài bản cũ tự chuyển sang 100 một lần.
const RANGES = [20, 40, 60, 100];
if (!settings.rangeV3) { settings.max = 100; settings.rangeV3 = true; }
if (!RANGES.includes(settings.max)) settings.max = RANGES.find(r => r >= settings.max) || 100;
function save() { store.set('settings', settings); store.set('progress', progress); }
function addStar(n = 1) {
  progress.stars += n; save();
  const el = $('#starCount'); el.textContent = progress.stars;
  const box = el.parentElement; box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
}
function stat(mod, ok) { const s = progress.stats[mod] || (progress.stats[mod] = { ok: 0, total: 0 }); s.total++; if (ok) s.ok++; save(); }

/* ---- Màn hình hiện tại (để huỷ việc cũ khi chuyển màn) ---- */
let screenTok = 0;
const alive = tok => tok === screenTok;

/* ---- Số thành chữ tiếng Việt ---- */
const UNITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
function numWord(n) {
  if (n < 10) return UNITS[n];
  if (n === 10) return 'mười';
  if (n < 20) { const u = n % 10; return 'mười ' + (u === 5 ? 'lăm' : UNITS[u]); }
  if (n === 100) return 'một trăm';
  const t = Math.floor(n / 10), u = n % 10;
  return UNITS[t] + ' mươi' + (u ? ' ' + (u === 5 ? 'lăm' : u === 1 ? 'mốt' : UNITS[u]) : '');
}

/* ---- Nhận dạng số từ lời nói ---- */
const WORDNUM = { 'không': 0, 'một': 1, 'mốt': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'tư': 4, 'năm': 5, 'lăm': 5, 'nhăm': 5, 'sáu': 6, 'bảy': 7, 'bẩy': 7, 'tám': 8, 'chín': 9 };
function parseNumber(text) {
  text = (text || '').toLowerCase().normalize('NFC');
  const d = text.match(/\d+/); if (d) return parseInt(d[0], 10);
  const tk = text.split(/[\s,.!?]+/).filter(Boolean);
  for (let i = 0; i < tk.length; i++) {
    const w = tk[i];
    if (w === 'trăm' && i > 0 && WORDNUM[tk[i - 1]] === 1) return 100;
    if (w === 'một' && tk[i + 1] === 'trăm') return 100;
    if (w === 'mười') { const nx = WORDNUM[tk[i + 1]]; return 10 + (nx > 0 ? nx : 0); }
    if (!(w in WORDNUM)) continue;
    const v = WORDNUM[w];
    if (tk[i + 1] === 'mươi') { const nx = WORDNUM[tk[i + 2]]; return v * 10 + (nx > 0 ? nx : 0); }
    if (v >= 2 && ['mốt', 'tư', 'lăm', 'nhăm'].includes(tk[i + 1])) return v * 10 + WORDNUM[tk[i + 1]]; // nói tắt: "ba mốt" = 31
    return v;
  }
  return null;
}

/* ---- Cầu nối với Android khi chạy dạng APK (Capacitor) ---- */
const Native = (() => {
  const C = window.Capacitor; const on = !!(C && C.isNativePlatform && C.isNativePlatform());
  const P = on && C.Plugins ? C.Plugins : {};
  return { on, tts: on ? P.TextToSpeech : null, sr: on ? P.SpeechRecognition : null };
})();

/* ---- Gói thuyết minh: giọng AI Hoài My thu sẵn (img/vo/<mã>.mp3) ----
   Câu được tách thành các đoạn: phần chữ và phần số (đọc bằng chữ). Mỗi đoạn có một tệp mp3,
   tạo tự động trên GitHub Actions từ voice/phrases.json. Thiếu đoạn nào thì dùng giọng của máy. */
const voiceKey = t => t.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
function fnv(s) { let h = 0x811c9dc5; for (const x of new TextEncoder().encode(s)) { h ^= x; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
let NUM_RE = null;
function splitSpeech(text) {
  if (!NUM_RE) { const ws = []; for (let n = 0; n <= 100; n++) ws.push(numWord(n)); ws.sort((a, b) => b.length - a.length);
    NUM_RE = new RegExp('(?<![\\p{L}])(' + ws.map(w => w.replace(/ /g, '\\s+')).join('|') + ')(?![\\p{L}])', 'giu'); }
  const out = [], sents = String(text).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) || [];
  for (let sn of sents) { sn = sn.trim(); if (!sn) continue; let last = 0; NUM_RE.lastIndex = 0; let m;
    while ((m = NUM_RE.exec(sn))) { const pre = sn.slice(last, m.index).trim(); if (pre) out.push(pre); out.push(m[0].trim()); last = m.index + m[0].length; }
    const rest = sn.slice(last).trim(); if (rest) out.push(rest); }
  return out.map(x => x.replace(/^[\s,;:–-]+/, '')).filter(x => /[\p{L}\d]/u.test(x)).map(voiceKey);
}
const Voice = {
  set: new Set(window.VOICE_HASHES || []), cur: null, token: 0,
  can(text) { if (!this.set.size || settings.pack === false) return null; const ks = splitSpeech(text).map(fnv); return ks.length && ks.every(k => this.set.has(k)) ? ks : null; },
  play(keys) {
    const tok = ++this.token; const rate = Math.max(.6, Math.min(1.5, (settings.rate || .9) / .9));
    const auds = keys.map(k => { const a = new Audio(`img/vo/${k}.mp3`); a.preload = 'auto'; a.playbackRate = rate; return a; });
    return new Promise(res => {
      let i = 0; Owl.talk(true);
      const next = () => {
        if (tok !== this.token || i >= auds.length) { Owl.talk(false); this.cur = null; return res(); }
        const a = auds[i++]; this.cur = a; a.onended = () => setTimeout(next, 40); a.onerror = () => next();
        a.play().catch(() => next());
      };
      next();
    });
  },
  stop() { this.token++; if (this.cur) { try { this.cur.pause(); } catch (e) {} this.cur = null; } }
};

/* ---- Giọng đọc (Text-to-Speech) ---- */
const TTS = {
  voice: null, ok: !!Native.tts || 'speechSynthesis' in window, nativeVi: null,
  init() {
    if (Native.tts) {
      Native.tts.getSupportedLanguages().then(r => { this.nativeVi = (r.languages || []).some(l => /^vi/i.test(l)); }).catch(() => {});
      return;
    }
    if (!this.ok) return;
    const choose = () => {
      const vs = speechSynthesis.getVoices();
      this.voice = vs.find(v => /^vi[-_]VN/i.test(v.lang) && /google/i.test(v.name)) || vs.find(v => /^vi/i.test(v.lang)) || null;
    };
    choose(); speechSynthesis.onvoiceschanged = choose;
  },
  say(text, opt = {}) {
    if (!settings.voice || !text) return Promise.resolve();
    this.stop(); const ks = Voice.can(text); if (ks) return Voice.play(ks);
    if (!this.ok) return Promise.resolve();
    if (Native.tts) {
      return new Promise(res => {
        let done = false; const fin = () => { if (done) return; done = true; Owl.talk(false); res(); };
        Owl.talk(true);
        Native.tts.stop().catch(() => {}).then(() => Native.tts.speak({ text, lang: 'vi-VN', rate: opt.rate || settings.rate, pitch: opt.pitch || 1.15, volume: 1, category: 'playback' })).then(fin, fin);
        setTimeout(fin, 3000 + text.length * 120 / (settings.rate || 1));
      });
    }
    speechSynthesis.cancel();
    return new Promise(res => {
      let done = false; const fin = () => { if (done) return; done = true; Owl.talk(false); res(); };
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'vi-VN'; if (this.voice) u.voice = this.voice;
      u.rate = opt.rate || settings.rate; u.pitch = opt.pitch || 1.15;
      u.onstart = () => Owl.talk(true); u.onend = fin; u.onerror = fin;
      speechSynthesis.speak(u);
      setTimeout(fin, 1500 + text.length * 110 / (settings.rate || 1));
    });
  },
  stop() { Voice.stop(); if (Native.tts) Native.tts.stop().catch(() => {}); else if ('speechSynthesis' in window) speechSynthesis.cancel(); Owl.talk(false); }
};

/* ---- Nhận giọng nói (Speech Recognition) ---- */
const WebSR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const SR = Native.sr || WebSR; // có micro hay không
let currentRec = null;
async function listenNative() {
  TTS.stop();
  let p = await Native.sr.checkPermissions();
  if (p.speechRecognition !== 'granted') { p = await Native.sr.requestPermissions(); if (p.speechRecognition !== 'granted') throw 'not-allowed'; }
  const a = await Native.sr.available(); if (!a.available) throw 'unsupported';
  currentRec = 'native';
  try { const r = await Native.sr.start({ language: 'vi-VN', maxResults: 5, partialResults: false, popup: false }); return (r && r.matches) || []; }
  catch (e) { const m = String(e && e.message || e); if (/no match|didn't understand|7/i.test(m)) return []; throw /network/i.test(m) ? 'network' : 'error'; }
  finally { currentRec = null; }
}
function listen() {
  if (Native.sr) return listenNative();
  return new Promise((res, rej) => {
    if (!WebSR) return rej('unsupported');
    TTS.stop();
    const r = new WebSR(); currentRec = r;
    r.lang = 'vi-VN'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let got = false;
    r.onresult = e => { got = true; res([...e.results[0]].map(a => a.transcript)); };
    r.onerror = e => { got = true; rej(e.error); };
    r.onend = () => { currentRec = null; if (!got) res([]); };
    try { r.start(); } catch (e) { rej('busy'); }
  });
}
function stopRec() { if (currentRec === 'native') { Native.sr.stop().catch(() => {}); currentRec = null; return; } if (currentRec) { try { currentRec.abort(); } catch (e) {} currentRec = null; } }

/* ---- Hiệu ứng âm thanh (tạo bằng WebAudio, không cần tệp) ---- */
let actx;
function tone(freqs, dur = .12, type = 'sine', vol = .2) {
  if (!settings.sfx) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime;
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, t0 + i * dur); g.gain.exponentialRampToValueAtTime(.001, t0 + (i + 1) * dur);
      o.connect(g).connect(actx.destination); o.start(t0 + i * dur); o.stop(t0 + (i + 1) * dur + .02);
    });
  } catch (e) {}
}
const sfx = {
  ok: () => tone([523, 659, 784], .1, 'triangle'),
  bad: () => tone([260, 200], .15, 'square', .06),
  pop: () => tone([880, 1320], .05, 'sine', .15),
  flip: () => tone([660], .06, 'triangle', .12),
  boing: () => tone([300, 450, 600], .07, 'sine', .15),
  whoosh: () => tone([900, 700, 500, 300], .05, 'sawtooth', .04),
  win: () => tone([523, 659, 784, 1047, 784, 1047], .13, 'triangle')
};

/* ---- Pháo giấy ---- */
const Confetti = (() => {
  let cv, cx, parts = [], running = false;
  const COLS = ['#e63946', '#ffb703', '#2a9d8f', '#219ebc', '#8e44ad', '#fb8500', '#ff006e'];
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => { p.vy += .25; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); });
    parts = parts.filter(p => p.life > 0 && p.y < cv.height + 20);
    if (parts.length) requestAnimationFrame(loop); else { running = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }
  return {
    burst(x, y, n = 60) {
      cv = cv || $('#confetti'); cx = cx || cv.getContext('2d');
      cv.width = innerWidth; cv.height = innerHeight;
      if (x == null) { x = innerWidth / 2; y = innerHeight / 3; }
      for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 14, vy: -Math.random() * 12 - 4, r: 0, vr: (Math.random() - .5) * .4, s: rnd(8, 16), c: pick(COLS), life: 120 });
      if (!running) { running = true; loop(); }
    },
    at(el, n) { const b = el.getBoundingClientRect(); this.burst(b.left + b.width / 2, b.top + b.height / 2, n); }
  };
})();

/* ---- Linh vật: Cú Tí Hon ---- */
const OWL_SVG = `<svg viewBox="0 0 100 110"><g class="body">
<ellipse cx="50" cy="104" rx="26" ry="5" fill="rgba(0,0,0,.12)"/>
<path class="wingL" d="M22 52 Q6 70 18 92 Q28 80 30 62Z" fill="#6f4518"/>
<path class="wingR" d="M78 52 Q94 70 82 92 Q72 80 70 62Z" fill="#6f4518"/>
<path d="M20 30 L26 8 L38 22 Q50 18 62 22 L74 8 L80 30 Q88 60 76 90 Q64 104 50 104 Q36 104 24 90 Q12 60 20 30Z" fill="#8d5524"/>
<ellipse cx="50" cy="76" rx="20" ry="22" fill="#f4d6a0"/>
<path d="M40 70 q3 3 6 0 M54 70 q3 3 6 0 M44 82 q3 3 6 0 M50 82 q3 3 6 0" stroke="#c9a66b" stroke-width="2" fill="none"/>
<circle cx="36" cy="40" r="14" fill="#fff"/><circle cx="64" cy="40" r="14" fill="#fff"/>
<circle cx="38" cy="42" r="7" fill="#222"/><circle cx="62" cy="42" r="7" fill="#222"/>
<circle cx="40" cy="39" r="2.5" fill="#fff"/><circle cx="64" cy="39" r="2.5" fill="#fff"/>
<g class="eyelid" style="transform-box:fill-box"><rect x="22" y="26" width="28" height="28" rx="14" fill="#8d5524"/><rect x="50" y="26" width="28" height="28" rx="14" fill="#8d5524"/></g>
<path class="beak" style="transform-box:fill-box;transform-origin:50% 0" d="M45 52 L55 52 L50 61Z" fill="#fb8500"/>
<circle cx="28" cy="55" r="4" fill="#ff8fab" opacity=".7"/><circle cx="72" cy="55" r="4" fill="#ff8fab" opacity=".7"/>
<path d="M40 100 l-4 6 M44 101 l0 6 M56 101 l0 6 M60 100 l4 6" stroke="#fb8500" stroke-width="3" stroke-linecap="round"/>
</g></svg>`;
const FAIRY_SVG = `<svg viewBox="0 0 100 120"><defs>
<radialGradient id="fwg" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#e0c3fc"/><stop offset="1" stop-color="#8ec5fc" stop-opacity=".55"/></radialGradient>
<linearGradient id="fdr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fab"/><stop offset="1" stop-color="#c77dff"/></linearGradient></defs>
<g class="body">
<ellipse cx="50" cy="116" rx="24" ry="4" fill="rgba(0,0,0,.12)"/>
<g class="wingL"><ellipse cx="28" cy="58" rx="20" ry="13" transform="rotate(-30 28 58)" fill="url(#fwg)" stroke="#fff" stroke-width="1.5"/><ellipse cx="30" cy="78" rx="12" ry="8" transform="rotate(20 30 78)" fill="url(#fwg)" stroke="#fff" stroke-width="1.5"/></g>
<g class="wingR"><ellipse cx="72" cy="58" rx="20" ry="13" transform="rotate(30 72 58)" fill="url(#fwg)" stroke="#fff" stroke-width="1.5"/><ellipse cx="70" cy="78" rx="12" ry="8" transform="rotate(-20 70 78)" fill="url(#fwg)" stroke="#fff" stroke-width="1.5"/></g>
<path d="M50 58 L30 104 Q50 110 70 104Z" fill="url(#fdr)"/>
<path d="M33 98 Q50 106 67 98" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="3 3"/>
<rect x="45" y="104" width="4" height="8" rx="2" fill="#ffd7b5"/><rect x="52" y="104" width="4" height="8" rx="2" fill="#ffd7b5"/>
<path d="M38 70 Q28 74 24 66" stroke="#ffd7b5" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M62 70 Q72 66 76 56" stroke="#ffd7b5" stroke-width="4" fill="none" stroke-linecap="round"/>
<line x1="77" y1="56" x2="84" y2="38" stroke="#b5838d" stroke-width="2.5" stroke-linecap="round"/>
<path class="wandstar" d="M85 26 l2.6 5.6 6 .7 -4.5 4 1.2 6 -5.3-3 -5.3 3 1.2-6 -4.5-4 6-.7z" fill="#ffd166" stroke="#f4a261" stroke-width="1"/>
<path d="M28 34 Q26 64 34 66 Q30 44 40 30Z M72 34 Q74 64 66 66 Q70 44 60 30Z" fill="#8d5524"/>
<circle cx="50" cy="38" r="20" fill="#ffd7b5"/>
<path d="M30 36 Q32 14 50 14 Q68 14 70 36 Q62 24 50 26 Q40 24 30 36Z" fill="#8d5524"/>
<path d="M38 15 L42 6 L46 13 L50 4 L54 13 L58 6 L62 15Z" fill="#ffd166" stroke="#f4a261" stroke-width="1"/>
<circle cx="50" cy="10" r="2" fill="#ff006e"/>
<ellipse cx="42" cy="40" rx="3.2" ry="4" fill="#3d2c2e"/><ellipse cx="58" cy="40" rx="3.2" ry="4" fill="#3d2c2e"/>
<circle cx="43" cy="38.5" r="1.2" fill="#fff"/><circle cx="59" cy="38.5" r="1.2" fill="#fff"/>
<g class="eyelid" style="transform-box:fill-box"><rect x="37" y="34" width="10" height="11" rx="5" fill="#ffd7b5"/><rect x="53" y="34" width="10" height="11" rx="5" fill="#ffd7b5"/></g>
<circle cx="36" cy="47" r="3.5" fill="#ff8fab" opacity=".7"/><circle cx="64" cy="47" r="3.5" fill="#ff8fab" opacity=".7"/>
<path class="beak" style="transform-box:fill-box;transform-origin:50% 0" d="M45 49 Q50 54 55 49 Q50 51 45 49Z" fill="#e5383b"/>
</g></svg>`;
/* ==== Kho hình ảnh ====
   Ảnh vẽ bằng Gemini đặt trong thư mục img/ (tên-tệp.webp). Tệp nào đã có thì ghi tên vào ART_LIST;
   chưa có thì ứng dụng tự dùng biểu tượng emoji thay thế, nên app luôn chạy được. */
const ART_LIST = new Set([/*ART_LIST*/'nen-tiem-banh', 'nen-rung-nam', 'but-chi', 'cup', 'huy-chuong', 'ruong-mo', 'binh-phep', 'huy-hieu', 'dua-phep', 'tim-hong', 'cau-vong', 'vo-so-ngoc', 'kv-vuong', 'kv-chu-nhat', 'kv-tam-giac', 'kv-tron', 'kv-lap-phuong', 'kv-hop', 'kv-cau', 'kv-tru', 'kv-non', 'nen-may', 'nen-trang-chu', 'tien-goc', 'tien-chao', 'tien-chi', 'tien-reo', 'tien-dong-vien', 'tien-nghi', 'vuong-mien', 'kim-cuong', 'vo-so', 'ngoc-trai', 'ky-lan', 'banh-cupcake', 'no', 'hoa-hong', 'hoa-tulip', 'buom', 'dau-tay', 'tao', 'ngoi-sao', 'trai-tim', 'bong-bay', 'ca-nho', 'keo-mut', 'gau-bong', 'hop-qua', 'nhan', 'nen-dong-co', 'nen-lau-dai', 'nen-bien', 'nen-lop-hoc', 'nen-tiec-tra', 'nen-dem', 'ban-na', 'ban-chi', 'ban-an', 'ban-binh', 'ban-minh', 'meo-con', 'tho-con', 'ga-con', 'ech-con', 'chim-non', 'dua-hau', 'cam', 'chuoi', 'gio', 'dia', 'ruong-bau', 'be-ca', 'dong-ho-tron', 'banh-quy', 'guong-tron', 'cua-so', 'khung-anh', 'goi-vuong', 'mieng-dua', 'mu-tiec', 'banh-kep', 'cua-ra-vao', 'quyen-sach', 'thanh-socola', 'xuc-xac', 'khoi-go', 'hop-qua-vuong', 'hop-giay', 'ic-hoc-so', 'ic-dem', 'ic-chuc', 'ic-tach-gop', 'ic-cong', 'ic-tru', 'ic-loi-van', 'ic-tranh', 'ic-so-sanh', 'ic-hinh', 'ic-quy-luat', 'ic-vi-tri', 'ic-thu-tu', 'ic-dong-ho', 'ic-do-dai', 'ic-t-dem-hinh', 'ic-t-can', 'ic-t-xep-hang', 'ic-t-o-so', 'ic-t-day-so', 'ic-t-thap', 'ic-t-khoi', 'ic-t-suy-luan', 'ic-t-nhom', 'ic-on-tap', 'hop-sua', 'hop-qua-dai']);
const hasArt = k => ART_LIST.has(k);
const artSrc = k => `img/${k}.webp`;
const ART = {
  'vuong-mien': ['👑', 'chiếc vương miện'], 'kim-cuong': ['💎', 'viên kim cương'], 'vo-so': ['🐚', 'vỏ sò'], 'ngoc-trai': ['⚪', 'viên ngọc trai'],
  'ky-lan': ['🦄', 'chú kỳ lân'], 'banh-cupcake': ['🧁', 'chiếc bánh'], 'no': ['🎀', 'chiếc nơ'], 'hoa-hong': ['🌹', 'bông hoa hồng'],
  'hoa-tulip': ['🌷', 'bông tulip'], 'buom': ['🦋', 'con bướm'], 'dau-tay': ['🍓', 'quả dâu'], 'tao': ['🍎', 'quả táo'], 'cam': ['🍊', 'quả cam'],
  'ngoi-sao': ['⭐', 'ngôi sao'], 'trai-tim': ['💖', 'trái tim'], 'bong-bay': ['🎈', 'quả bóng bay'], 'ca-nho': ['🐠', 'chú cá'],
  'keo-mut': ['🍭', 'cây kẹo mút'], 'gau-bong': ['🧸', 'chú gấu bông'], 'hop-qua': ['🎁', 'hộp quà'], 'nhan': ['💍', 'chiếc nhẫn'],
  'chim-non': ['🐦', 'chú chim'], 'meo-con': ['🐱', 'mèo con'], 'ech-con': ['🐸', 'chú ếch'], 'ga-con': ['🐥', 'chú gà con'],
  'tho-con': ['🐰', 'bạn thỏ'], 'dua-hau': ['🍉', 'quả dưa hấu'], 'chuoi': ['🍌', 'quả chuối'], 'but-chi': ['✏️', 'cây bút chì'],
  // vật chứa
  'gio': ['🧺', 'cái giỏ'], 'dia': ['🍽️', 'cái đĩa'], 'ruong-bau': ['🧰', 'rương báu'], 'be-ca': ['🫙', 'bể cá'],
  // bạn nhỏ (dùng cho xếp hàng, so sánh chiều cao)
  'ban-na': ['👧', 'Na'], 'ban-an': ['👦', 'An'], 'ban-binh': ['🧒', 'Bình'], 'ban-chi': ['👧🏻', 'Chi'], 'ban-minh': ['👦🏻', 'Minh'],
  // hình khối trong đời sống
  'dong-ho-tron': ['🕰️', 'đồng hồ'], 'banh-quy': ['🍪', 'bánh quy'], 'guong-tron': ['🪞', 'gương tròn'],
  'cua-so': ['🪟', 'cửa sổ'], 'khung-anh': ['🖼️', 'khung ảnh'], 'goi-vuong': ['🟪', 'gối vuông'],
  'mieng-dua': ['🍉', 'miếng dưa hấu'], 'mu-tiec': ['🥳', 'mũ sinh nhật'], 'banh-kep': ['🥪', 'bánh kẹp'],
  'cua-ra-vao': ['🚪', 'cửa ra vào'], 'quyen-sach': ['📕', 'quyển sách'], 'thanh-socola': ['🍫', 'thanh sô-cô-la'],
  'xuc-xac': ['🎲', 'xúc xắc'], 'khoi-go': ['🧊', 'khối gỗ'], 'hop-qua-vuong': ['🎁', 'hộp quà'],
  'hop-giay': ['👟', 'hộp giày'], 'hop-sua': ['🥛', 'hộp sữa'], 'hop-qua-dai': ['📦', 'hộp quà dài'],
  // phần thưởng
  'cup': ['🏆', 'cúp'], 'huy-chuong': ['🏅', 'huy chương'], 'ruong-mo': ['💰', 'rương báu'], 'binh-phep': ['🧪', 'bình phép'], 'huy-hieu': ['🌟', 'huy hiệu'],
  'dua-phep': ['🪄', 'đũa phép'], 'tim-hong': ['💖', 'trái tim'], 'cau-vong': ['🌈', 'cầu vồng'], 'vo-so-ngoc': ['🐚', 'vỏ sò ngọc trai'],
  'kv-vuong': ['🟪', 'hình vuông'], 'kv-chu-nhat': ['▬', 'hình chữ nhật'], 'kv-tam-giac': ['🔺', 'hình tam giác'], 'kv-tron': ['🟣', 'hình tròn'],
  'kv-lap-phuong': ['🧊', 'khối lập phương'], 'kv-hop': ['📦', 'khối hộp chữ nhật'], 'kv-cau': ['⚽', 'khối cầu'], 'kv-tru': ['🥫', 'khối trụ'], 'kv-non': ['🍦', 'khối nón']
};
function art(k, cls = '') { const a = ART[k] || ['❓', k]; return hasArt(k) ? `<img class="art ${cls}" src="${artSrc(k)}" alt="" draggable="false">` : `<span class="emo ${cls}">${a[0]}</span>`; }
const artName = k => (ART[k] || ['', k])[1];
/* Tư thế của Tiên Nhỏ (ảnh Gemini) */
const MASCOT_POSE = { idle: 'tien-chi', happy: 'tien-reo', sad: 'tien-dong-vien', hello: 'tien-chao', think: 'tien-nghi' };
function mascotInner(pose = 'idle') {
  if (settings.mascot === 'cu') return OWL_SVG;
  const k = MASCOT_POSE[pose] || pose;
  return hasArt(k) ? `<img class="mascot-img" src="${artSrc(k)}" alt="">` : FAIRY_SVG;
}
/* Phông nền theo bài */
function setScene(bg) {
  const a = document.getElementById('app');
  if (bg && hasArt(bg)) { a.style.backgroundImage = `linear-gradient(rgba(255,255,255,.35),rgba(255,255,255,.35)),url(${artSrc(bg)})`; a.classList.add('has-bg'); }
  else { a.style.backgroundImage = ''; a.classList.remove('has-bg'); }
}

const Owl = {
  html(cls = '', pose = 'idle') { return `<div class="owl ${cls}" onclick="Owl.poke(this)">${mascotInner(pose)}</div>`; },
  name() { return settings.mascot === 'cu' ? 'Cú Tí Hon' : 'Tiên Nhỏ'; },
  each(f) { $$('.owl').forEach(f); },
  talk(on) { this.each(o => o.classList.toggle('talk', on)); },
  mood(m) {
    this.each(o => {
      o.classList.remove('happy', 'sad'); void o.offsetWidth; o.classList.add(m);
      const img = o.querySelector('.mascot-img'); if (img && hasArt(MASCOT_POSE[m])) img.src = artSrc(MASCOT_POSE[m]);
      setTimeout(() => { o.classList.remove(m); if (img && hasArt(MASCOT_POSE.idle)) img.src = artSrc(MASCOT_POSE.idle); }, 1800);
    });
  },
  poke(el) { sfx.boing(); this.mood('happy'); TTS.say(pick([`Chào bạn nhỏ! Mình là ${this.name()}.`, 'Hôm nay mình cùng học toán nhé!', settings.mascot === 'cu' ? 'Hu hu! Bạn giỏi lắm đó!' : 'Phép thuật toán học, biến!', 'Cùng chơi với mình nào!'])); }
};

const PRAISE = ['Giỏi quá!', 'Đúng rồi!', 'Tuyệt vời!', 'Con làm tốt lắm!', 'Hoan hô!', 'Xuất sắc!', 'Đúng rồi, giỏi ghê!', 'Con giỏi như công chúa vậy!', 'Lấp lánh quá, đúng rồi!'];
const RETRY = ['Chưa đúng rồi, con thử lại nhé!', 'Gần đúng rồi, thử lần nữa nào!', 'Không sao, con nghĩ thêm chút nữa nhé!'];
const STICKERS = ['👑', '💎', '🦄', '🧚', '🧜‍♀️', '👸', '🏰', '🎀', '🐚', '🪄', '🧁', '🌸', '💖', '🌟', '🦁', '🐯', '🐼', '🐨', '🐸', '🐵', '🦊', '🐰', '🐻', '🐷', '🐮', '🦄', '🐙', '🦕', '🐳', '🦋', '🐢', '🦜', '🐧', '🦒', '🐘', '🦓', '🐬', '🐝', '🌈', '🚀', '🚂', '🎠', '🍦', '🍩'];

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2500); }
function setTitle(t) { $('#title').textContent = t; document.title = t + ' – Bé Vui Học Toán'; }
function go(h) { location.hash = h; }

/* ---- Đồ vật để đếm ---- */
const THINGS_ANIMAL = [['🍎', 'quả táo'], ['🍌', 'quả chuối'], ['🐟', 'con cá'], ['🐥', 'chú gà con'], ['⭐', 'ngôi sao'], ['🚗', 'chiếc ô tô'], ['🎈', 'quả bóng bay'], ['🐞', 'con bọ rùa'], ['🍓', 'quả dâu'], ['🐶', 'chú cún'], ['🌸', 'bông hoa'], ['🦋', 'con bướm'], ['🐢', 'chú rùa'], ['🍊', 'quả cam']];
const PRINCESS_KEYS = ['vuong-mien', 'kim-cuong', 'vo-so', 'ngoc-trai', 'ky-lan', 'banh-cupcake', 'no', 'hoa-hong', 'hoa-tulip', 'buom', 'dau-tay', 'tao', 'ngoi-sao', 'trai-tim', 'bong-bay', 'ca-nho', 'keo-mut', 'gau-bong', 'hop-qua', 'nhan'];
const THINGS = [];
/* Hình dán: 'art:<khoá>' là ảnh Gemini, còn lại là emoji (bản cũ) */
const STICKER_ART = ['cup', 'huy-chuong', 'ruong-mo', 'binh-phep', 'huy-hieu', 'dua-phep', 'tim-hong', 'cau-vong', 'vo-so-ngoc', 'but-chi', 'vuong-mien', 'kim-cuong', 'ky-lan', 'banh-cupcake', 'no', 'hoa-hong', 'buom', 'gau-bong', 'hop-qua', 'nhan', 'keo-mut', 'bong-bay', 'meo-con', 'tho-con'];
const newSticker = () => { const ks = STICKER_ART.filter(hasArt); return ks.length ? 'art:' + pick(ks) : pick(STICKERS); };
const stickerHTML = (s, cls = 'stk') => s.startsWith('art:') ? art(s.slice(4), cls) : s;
function applyTheme() {
  THINGS.splice(0, THINGS.length, ...(settings.theme === 'princess' ? PRINCESS_KEYS.map(k => [art(k), artName(k), k]) : THINGS_ANIMAL));
  document.body.classList.toggle('princess', settings.theme === 'princess');
}
const COLORS = ['#e63946', '#fb8500', '#ffb703', '#2a9d8f', '#219ebc', '#8e44ad', '#ff006e', '#52b788'];
function objs(n, emoji, cls = '') {
  return `<div class="objs ${typeof cls === 'string' ? cls : ''}">${Array.from({ length: n }, (_, k) =>
    `<span class="ob ${typeof cls === 'function' ? cls(k) : ''}" style="animation-delay:${k * 60}ms">${emoji}</span>`).join('')}</div>`;
}

/* ---- Hình học ---- */
const SHAPES = { tron: 'hình tròn', vuong: 'hình vuông', tamgiac: 'hình tam giác', chunhat: 'hình chữ nhật' };
function shapeSVG(t, c, size = 90, outline = false) {
  let inner;
  if (t === 'tron') inner = '<circle cx="50" cy="50" r="42"/>';
  else if (t === 'vuong') inner = '<rect x="10" y="10" width="80" height="80" rx="4"/>';
  else if (t === 'tamgiac') inner = '<polygon points="50,8 94,88 6,88"/>';
  else inner = '<rect x="3" y="24" width="94" height="52" rx="4"/>';
  const style = outline ? 'fill="none" stroke="#999" stroke-width="4" stroke-dasharray="8 6"' : `fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="3"`;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="overflow:visible"><g ${style}>${inner}</g></svg>`;
}
function parseShape(t) {
  t = (t || '').toLowerCase();
  if (/tròn/.test(t)) return 'tron';
  if (/chữ nhật|nhật/.test(t)) return 'chunhat';
  if (/vuông/.test(t)) return 'vuong';
  if (/tam giác|giác/.test(t)) return 'tamgiac';
  return null;
}

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ---- Biểu diễn chục – đơn vị (que tính / thanh chục) ----
   goneT, goneU: số thanh chục / khối đơn vị bị gạch đi (dùng cho phép trừ) */
function placeValue(n, goneT = 0, goneU = 0, cls = '') {
  const t = Math.floor(n / 10), u = n % 10;
  const tens = Array.from({ length: t }, (_, k) => `<span class="ten ${k >= t - goneT ? 'gone' : ''}" style="animation-delay:${k * 70}ms"><b>10</b>${'<i></i>'.repeat(10)}</span>`).join('');
  const units = Array.from({ length: u }, (_, k) => `<span class="unit ${k >= u - goneU ? 'gone' : ''}" style="animation-delay:${(t + k) * 70}ms"><i></i></span>`).join('');
  return `<div class="pv ${cls}"><div class="pv-t">${tens}</div><div class="pv-u">${units}</div></div>`;
}
/* Hiện đồ vật nếu số nhỏ, hiện thanh chục nếu số lớn */
function showQty(n, emoji, cls = '') { return n <= 20 ? objs(n, emoji, cls) : placeValue(n); }
function pvWords(n) { const t = Math.floor(n / 10), u = n % 10; return n === 100 ? 'mười chục' : `${numWord(t)} chục${u ? ' và ' + numWord(u) + ' đơn vị' : ''}`; }
