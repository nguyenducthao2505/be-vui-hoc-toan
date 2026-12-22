/* ==== Lời hướng dẫn học (Tiên Nhỏ đọc ở đầu mỗi bài) ==== */
'use strict';
const GUIDES = {
  home: 'Chào công chúa nhỏ! Mình là Tiên Nhỏ. Hôm nay mình cùng học toán nhé. Con chọn một bài để bắt đầu.',
  hoc: 'Bài học số. Con bấm nút nghe để nghe cách đọc số, rồi bấm micro và đọc theo nhé. Bấm mũi tên để sang số tiếp theo.',
  thuthach: 'Ôn tập tổng hợp. Các câu hỏi được trộn từ nhiều bài. Con nghe câu hỏi, rồi chọn đáp án hoặc nói to đáp án vào micro nhé.',
  dem: 'Bài đếm số. Con chỉ tay vào từng đồ vật và đếm thầm: một, hai, ba. Đếm xong, con chọn số đúng, hoặc bấm micro rồi nói to đáp án nhé.',
  chuc: 'Bài chục và đơn vị. Mỗi thanh dài là một chục, tức là mười. Mỗi ô nhỏ là một đơn vị. Con đếm số thanh chục trước, rồi đếm các ô nhỏ sau nhé.',
  tachgop: 'Bài tách và gộp số. Số ở vòng tròn trên cùng được tách thành hai phần ở hai vòng tròn bên dưới. Gộp hai phần lại thì được số ở trên. Con tìm số còn thiếu nhé.',
  cong: 'Bài phép cộng. Cộng là gộp lại, là thêm vào. Con đếm nhóm thứ nhất, rồi đếm tiếp nhóm thứ hai để biết tất cả là bao nhiêu nhé.',
  tru: 'Bài phép trừ. Trừ là bớt đi. Những hình bị gạch chéo là đã bớt đi rồi. Con đếm những hình còn lại nhé.',
  loivan: 'Bài toán có lời văn. Con nghe kỹ câu chuyện. Nếu có thêm vào thì làm phép cộng. Nếu bị bớt đi, bay mất hay ăn mất thì làm phép trừ nhé.',
  tranh: 'Bài nhìn tranh viết phép tính. Nếu tranh có thêm vào thì chọn phép cộng. Nếu có hình bị gạch đi thì chọn phép trừ. Rồi con kiểm tra kết quả cho đúng nhé.',
  sosanh: 'Bài so sánh. Nhóm nào có nhiều hơn thì số đó lớn hơn. Dấu lớn hơn và dấu bé hơn giống cái miệng cá sấu, luôn há về phía số lớn hơn. Hai số bằng nhau thì dùng dấu bằng.',
  hinh: 'Bài hình học. Hình tròn không có góc. Hình vuông có bốn cạnh dài bằng nhau. Hình tam giác có ba cạnh. Hình chữ nhật có hai cạnh dài và hai cạnh ngắn. Con quan sát thật kỹ nhé.',
  quyluat: 'Bài quy luật. Các hình hoặc các số được xếp lặp đi lặp lại. Con đọc từ đầu dãy, tìm phần lặp lại, rồi đoán cái tiếp theo nhé.',
  vitri: 'Bài vị trí. Con nhìn kỹ xem bạn nhỏ ở trên, ở dưới, bên trái hay bên phải đồ vật. Đứng ở giữa là có bạn ở cả hai bên.',
  thutu: 'Bài thứ tự. Con đếm từ trái sang phải: bạn đầu tiên đứng thứ nhất, rồi đến thứ hai, thứ ba. Số liền sau là đếm thêm một, số liền trước là đếm bớt một.',
  dongho: 'Bài xem đồng hồ. Kim ngắn chỉ giờ, kim dài chỉ phút. Khi kim dài chỉ số mười hai, con đọc số mà kim ngắn chỉ vào. Đó là giờ đúng.',
  dodai: 'Bài đo độ dài. Con so hai đầu bút chì: bút nào thò ra xa hơn thì dài hơn. Khi đo bằng ô vuông, con đếm xem bút dài bằng bao nhiêu ô nhé.',
  t_hinh: 'Bài đếm hình. Con đếm cả hình nhỏ và hình ghép từ nhiều hình nhỏ lại với nhau. Đếm lần lượt từng loại để không bỏ sót nhé.',
  t_can: 'Bài cân thăng bằng. Khi cân thăng bằng, hai bên nặng bằng nhau. Con dùng điều đó để tìm xem một vật nặng bằng bao nhiêu vật khác nhé.',
  t_hang: 'Bài xếp hàng. Con có thể đếm từng bạn trong hàng. Nhớ là bạn Na chỉ được đếm một lần thôi nhé.',
  t_oso: 'Bài ô số bí ẩn. Con thử từng số vào ô dấu hỏi. Số nào làm phép tính đúng thì đó là đáp án. Những hình giống nhau là cùng một số.',
  t_day: 'Bài dãy số quy luật. Con xem mỗi số tăng thêm hay bớt đi bao nhiêu so với số đứng trước, rồi làm tiếp như vậy để tìm số tiếp theo nhé.',
  t_thap: 'Bài tháp số. Mỗi viên gạch bằng tổng hai viên gạch ngay bên dưới nó. Con cộng hai viên dưới, hoặc lấy viên trên trừ đi một viên dưới, để tìm số còn thiếu.',
  t_khoi: 'Bài đếm khối lập phương. Con đếm từng cột, từ dưới lên trên, rồi cộng các cột lại với nhau nhé.',
  t_logic: 'Bài suy luận. Con đọc kỹ từng câu và sắp xếp các bạn từ cao đến thấp. Với câu hỏi về tuổi, hơn bao nhiêu tuổi thì cộng thêm bấy nhiêu.',
  t_nhom: 'Bài nhóm bằng nhau. Các nhóm có số lượng giống nhau. Con đếm nhóm đầu tiên, rồi đếm tiếp từng nhóm cho đến hết nhé.'
};

/* Màn hướng dẫn: Tiên Nhỏ đọc lời hướng dẫn, bé bấm "Bắt đầu" để vào bài (hoặc tự vào khi đọc xong) */
function guideScreen(key, title, onStart) {
  const text = GUIDES[key]; if (!text || settings.guide === false) return onStart();
  setTitle(title); if (MODULES[key]) setScene(MODULES[key].bg);
  const tok = screenTok; let started = false;
  const go = () => { if (started || !alive(tok)) return; started = true; TTS.stop(); onStart(); };
  app.innerHTML = `<div class="guide">${Owl.html('', 'think')}<div class="guide-card"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p>
    <div class="row"><button class="btn" id="gAgain">🔊 Nghe lại</button><button class="btn primary" id="gStart">▶️ Bắt đầu</button></div></div></div>`;
  $('#gStart').onclick = () => { sfx.pop(); go(); };
  $('#gAgain').onclick = () => TTS.say(text);
  TTS.say(text).then(() => setTimeout(go, 700));
}
