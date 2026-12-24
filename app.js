/* ==== Điều hướng, trang chủ, góc bố mẹ ==== */
'use strict';
const app = document.getElementById('app');

/* Thứ tự các bài trên trang chủ */
const LESSON_ORDER = ['dem', 'chuc', 'tachgop', 'cong', 'tru', 'loivan', 'tranh', 'sosanh', 'hinh', 'quyluat', 'vitri', 'thutu', 'dongho', 'dodai'];

function home() {
  setTitle('Bé Vui Học Toán'); setScene('nen-trang-chu');
  const name = settings.childName ? ' ' + escapeHtml(settings.childName) : '';
  const mTile = k => { const m = MODULES[k], st = progress.stats[k]; return tile('bai/' + k, m.icon && hasArt(m.icon) ? art(m.icon, 'tile-art') : m.ic, m.name, m.sub, m.color, st ? `<span class="badge">✔ ${st.ok}</span>` : ''); };
  const tile = (h, ic, nm, sub, color, badge = '') => `<button class="tile" style="background:${color}" data-h="${h}"><span class="ic">${ic}</span>${nm}<small>${sub}</small>${badge}</button>`;
  const warn = [];
  if (Native.on ? TTS.nativeVi === false : (TTS.ok && !TTS.voice && speechSynthesis.getVoices().length)) warn.push('Máy chưa có giọng đọc tiếng Việt – xem hướng dẫn trong “Góc bố mẹ”.');
  if (!TTS.ok) warn.push('Trình duyệt không hỗ trợ giọng đọc. Hãy mở bằng Google Chrome.');
  app.innerHTML = `<div class="hero">${Owl.html()}<div class="bubble">Chào ${settings.theme === 'princess' ? 'công chúa nhỏ' : 'bé'}${name}! Hôm nay mình học gì nào? ${settings.theme === 'princess' ? '👑' : '🌈'}</div></div>
    ${warn.map(w => `<div class="warn">⚠️ ${w}</div>`).join('')}
    <h2 class="section-title">📚 Học toán</h2>
    <div class="home-grid">${tile('hoc', hasArt('ic-hoc-so') ? art('ic-hoc-so', 'tile-art') : '🔟', 'Học số', `Từ 0 đến ${settings.max}`, '#ffb703')}
      ${LESSON_ORDER.filter(k => MODULES[k]).map(k => mTile(k)).join('')}</div>
    <h2 class="section-title">🧠 Toán tư duy TIMO</h2>
    <div class="home-grid">${Object.keys(TIMO).map(k => mTile(k)).join('')}
      ${tile('thuthach', hasArt('ic-on-tap') ? art('ic-on-tap', 'tile-art') : '🎤', 'Ôn tập tổng hợp', 'Trộn các bài, nói to đáp án', '#ef476f')}</div>
    <h2 class="section-title">🎁 Khác</h2>
    <div class="home-grid">${tile('suutap', '🎁', 'Bộ sưu tập', `${progress.stickers.length} hình dán`, '#52b788')}${tile('bome', '👨‍👩‍👧', 'Góc bố mẹ', 'Cài đặt & tiến độ', '#577590')}</div>`;
  $$('.tile', app).forEach(t => t.onclick = () => { sfx.pop(); go(t.dataset.h); });
  if (!window.__welcomed) { window.__welcomed = true; TTS.say(GUIDES.home); }
}

function stickerBook() {
  setTitle('Bộ sưu tập');
  const list = progress.stickers;
  app.innerHTML = `<div class="panel"><div class="row">${Owl.html('small')}<h2>Hình dán của bé: ${list.length}</h2></div>
    ${list.length ? `<div class="sbook">${list.map((s, k) => `<span style="animation-delay:${Math.min(k, 40) * 40}ms">${stickerHTML(s)}</span>`).join('')}</div>` : '<p style="font-size:22px">Con hãy làm xong một bài học hoặc trò chơi để nhận hình dán nhé!</p>'}</div>`;
  TTS.say(list.length ? `Con đã có ${numWord(Math.min(list.length, 99))} hình dán. Giỏi quá!` : 'Con chưa có hình dán nào. Mình cùng học để nhận hình dán nhé!');
}

function parentGate() {
  // Bàn phím số vẽ sẵn trên màn hình: không dùng bàn phím của máy (tránh lỗi bấm "Vào" khi bàn phím Android đang mở)
  setTitle('Góc bố mẹ'); const a = rnd(6, 9), b = rnd(6, 9); let v = '';
  app.innerHTML = `<div class="panel gate"><div>🔒 Dành cho bố mẹ</div><div>${a} × ${b} = <span id="gateIn" class="gate-val">?</span></div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✔'].map(k => `<button class="btn key" data-k="${k}">${k}</button>`).join('')}</div></div>`;
  const show = () => { $('#gateIn').textContent = v || '?'; };
  const ok = () => { if (+v === a * b) parentScreen(); else { v = ''; show(); toast('Chưa đúng, thử lại nhé'); } };
  app.querySelectorAll('.key').forEach(btn => btn.onclick = () => {
    const k = btn.dataset.k;
    if (k === '⌫') v = v.slice(0, -1); else if (k === '✔') return ok(); else if (v.length < 2) v += k;
    show(); if (v.length === 2) setTimeout(ok, 250);
  });
}

function parentScreen() {
  const voices = 'speechSynthesis' in window ? speechSynthesis.getVoices().filter(v => /^vi/i.test(v.lang)) : [];
  const rows = Object.entries(MODULES).map(([k, m]) => { const s = progress.stats[k] || { ok: 0, total: 0 }; return `<tr><td>${m.ic} ${m.name}</td><td>${s.ok}/${s.total}</td><td>${s.total ? Math.round(s.ok / s.total * 100) + '%' : '–'}</td></tr>`; }).join('');
  app.innerHTML = `<div class="panel">
    <h2>⚙️ Cài đặt</h2>
    <label>Tên của bé <input type="text" id="sName" value="${escapeHtml(settings.childName)}" placeholder="VD: Bống"></label>
    <label>Chủ đề <select id="sTheme"><option value="princess">👑 Công chúa – Nàng tiên – Tiên cá</option><option value="animal">🐶 Thú cưng – Hoa quả</option></select></label>
    <label>Nhân vật dẫn dắt <select id="sMascot"><option value="tien">🧚 Tiên Nhỏ</option><option value="cu">🦉 Cú Tí Hon</option></select></label>
    <label>Số câu mỗi bài <select id="sQc">${[10, 15, 20, 30].map(v => `<option value="${v}">${v} câu</option>`).join('')}</select></label>
    <label>Phạm vi số <select id="sMax">${RANGES.map(v => `<option value="${v}">0 – ${v}</option>`).join('')}</select></label>
    <label>Tốc độ đọc <input type="range" id="sRate" min="0.6" max="1.3" step="0.05" value="${settings.rate}"></label>
    <label>Giọng đọc <input type="checkbox" id="sVoice" ${settings.voice ? 'checked' : ''}></label>
    <label>Dùng gói thuyết minh có sẵn (giọng Hoài My, ${Voice.set.size} đoạn) <input type="checkbox" id="sPack" ${settings.pack !== false ? 'checked' : ''}></label>
    <label>Đọc hướng dẫn ở đầu mỗi bài <input type="checkbox" id="sGuide" ${settings.guide !== false ? 'checked' : ''}></label>
    <label>Âm thanh hiệu ứng <input type="checkbox" id="sSfx" ${settings.sfx ? 'checked' : ''}></label>
    <label>Tự bật micro sau mỗi câu hỏi <input type="checkbox" id="sAuto" ${settings.autoListen ? 'checked' : ''}></label>
    <div class="row" style="margin-top:12px"><button class="btn" id="testV">🔊 Thử giọng đọc</button>${SR ? '<button class="btn" id="testM">🎤 Thử micro</button>' : ''}</div>
    <p class="muted" id="diag">Chế độ: ${Native.on ? 'Ứng dụng APK' : 'Trình duyệt'} · Giọng tiếng Việt: ${Native.on ? (TTS.nativeVi ? 'có' : TTS.nativeVi === false ? 'CHƯA CÓ' : 'đang kiểm tra') : voices.length ? voices.map(v => v.name).join(', ') : 'CHƯA CÓ'} · Nhận giọng nói: ${SR ? 'có hỗ trợ' : 'không hỗ trợ (hãy dùng Chrome)'}</p>
    <details><summary style="font-size:18px;font-weight:800">❓ Cách cài giọng đọc tiếng Việt trên Android</summary>
      <ol style="font-size:16px;line-height:1.6"><li>Cài đặt → Hệ thống (hoặc Quản lý chung) → Ngôn ngữ và nhập liệu → Đầu ra chuyển văn bản thành giọng nói.</li>
      <li>Chọn công cụ ưu tiên: <b>Dịch vụ lời nói của Google</b>.</li><li>Bấm ⚙️ → Cài đặt dữ liệu giọng nói → <b>Tiếng Việt</b> → tải về.</li>
      <li>Micro: khi được hỏi quyền dùng micro, chọn <b>Cho phép</b>.</li>
      <li>Muốn bé nói đáp án khi <b>không có mạng</b> (bản APK): mở ứng dụng Google → ảnh đại diện → Cài đặt → Giọng nói → Nhận dạng lời nói ngoại tuyến → tải <b>Tiếng Việt</b> (nếu máy hỗ trợ).</li></ol></details>
    <h2>📊 Tiến độ</h2>
    <p style="font-size:18px">⭐ Tổng sao: <b>${progress.stars}</b> · 🎁 Hình dán: <b>${progress.stickers.length}</b></p>
    <table><tr><th>Bài</th><th>Đúng ngay lần đầu</th><th>Tỉ lệ</th></tr>${rows}</table>
    <div class="row" style="margin-top:16px"><button class="btn warn" id="reset">🗑️ Xoá tiến độ</button><button class="btn primary" id="done">✅ Xong</button></div>
  </div>`;
  $('#sMax').value = String(settings.max); $('#sQc').value = String(settings.qcount || 15); $('#sTheme').value = settings.theme; $('#sMascot').value = settings.mascot;
  const upd = () => { settings.childName = $('#sName').value.trim().slice(0, 20); settings.max = +$('#sMax').value; settings.qcount = +$('#sQc').value; settings.rate = +$('#sRate').value; settings.voice = $('#sVoice').checked; settings.sfx = $('#sSfx').checked; settings.autoListen = $('#sAuto').checked; settings.pack = $('#sPack').checked; settings.guide = $('#sGuide').checked; settings.theme = $('#sTheme').value; settings.mascot = $('#sMascot').value; save(); applyTheme(); };
  $$('input,select', app).forEach(el => { el.onchange = upd; });
  $('#testV').onclick = () => { upd(); TTS.say('Xin chào! Mình là ' + Owl.name() + '. Ba cộng hai bằng năm.'); };
  const tm = $('#testM'); if (tm) tm.onclick = async () => { try { const a = await listen(); toast(a.length ? 'Nghe được: ' + a[0] : 'Không nghe thấy gì'); } catch (e) { toast('Lỗi micro: ' + e); } };
  let armed = false;
  $('#reset').onclick = e => { if (!armed) { armed = true; e.target.textContent = 'Bấm lần nữa để xác nhận'; return; } progress.stars = 0; progress.stickers = []; progress.stats = {}; save(); $('#starCount').textContent = 0; toast('Đã xoá tiến độ'); parentScreen(); };
  $('#done').onclick = () => { upd(); go(''); };
}

function route() {
  setScene(null);
  screenTok++; TTS.stop(); stopRec(); app.scrollTop = 0;
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  switch (a) {
    case '': case undefined: return home();
    case 'hoc': return guideScreen('hoc', 'Học số', learnNumbers);
    case 'bai': return MODULES[b] ? guideScreen(b, MODULES[b].name, () => runQuiz(b)) : home();
    case 'thuthach': return guideScreen('thuthach', 'Ôn tập tổng hợp', () => runQuiz(null, { mixed: true, listenAuto: !!SR }));
    case 'suutap': return stickerBook();
    case 'bome': return parentGate();
    default: return home();
  }
}

/* ---- Khởi động ---- */
(function init() {
  TTS.init(); applyTheme();
  $('#starCount').textContent = progress.stars;
  const sky = $('#sky-bg');
  for (let i = 0; i < 6; i++) { const s = document.createElement('div'); s.className = 'sparkle'; s.textContent = pick(['✨', '💖', '⭐', '🌸']); s.style.left = rnd(3, 95) + '%'; s.style.top = rnd(10, 90) + '%'; s.style.animationDelay = (-i * .6) + 's'; sky.appendChild(s); }
  if (Native.on) $('#btnFull').style.display = 'none';
  for (let i = 0; i < 4; i++) { const c = document.createElement('div'); c.className = 'cloud'; c.textContent = '☁️'; c.style.top = (5 + i * 22) + '%'; c.style.animationDuration = (40 + i * 15) + 's'; c.style.animationDelay = (-i * 12) + 's'; c.style.fontSize = (60 + i * 15) + 'px'; sky.appendChild(c); }
  $('#btnHome').onclick = () => { sfx.pop(); if (location.hash && location.hash !== '#') go(''); else route(); };
  $('#btnFull').onclick = () => { try { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (e) {} };
  window.addEventListener('hashchange', route);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { TTS.stop(); stopRec(); } });
  route();
  if (!Native.on && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
