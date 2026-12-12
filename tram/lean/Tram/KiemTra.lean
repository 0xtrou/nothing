import Tram.NhanVat
import Tram.Hoi
import Tram.SuKien
import Tram.DoVat
import Tram.HieuBiet
import Tram.LoiKe
import Tram.ChatLieu
/-!
# Trầm · Luật logic của cả truyện

Mỗi luật là một hàm trả về danh sách lỗi. Định lý cuối file nói:
sau khi trừ các chỗ đang chờ tác giả quyết, không còn lỗi nào.
Thêm hay sửa một sự kiện mà phạm luật thì `lake build` không qua.
-/
namespace Tram

def nhung (b : Bool) (l : Loi) : List Loi := if b then [] else [l]

/-- L1. Ai có mặt, đánh nhau, giết người, làm việc công khai thì phải đang sống. -/
def luatSong : List Loi :=
  suKien.flatMap fun e =>
    (e.coMat ++ e.danh ++ e.keGiet ++ e.congKhai).flatMap fun p =>
      nhung (songLuc p e.nam)
        ⟨s!"song:{e.ma}:{p.ten}", s!"{p.ten} không còn sống (hoặc chưa sinh) năm {e.nam}, cảnh {e.ma}, hồi {e.hoi}"⟩

/-- L2. Người chết trong sự kiện thì năm mất phải đúng năm ấy; mỗi người chết một lần. -/
def luatChet : List Loi :=
  (suKien.flatMap fun e => e.chet.flatMap fun p =>
    nhung ((tra p).any (·.mat == some e.nam))
      ⟨s!"chet:{e.ma}:{p.ten}", s!"{p.ten} chết ở cảnh {e.ma} năm {e.nam} nhưng năm mất ghi khác"⟩) ++
  (nhanVat.flatMap fun v =>
    let n := (suKien.filter (·.chet.contains v.ai)).length
    nhung (n ≤ 1) ⟨s!"chetHaiLan:{v.ai.ten}", s!"{v.ai.ten} chết {n} lần"⟩)

/-- L3. Người thật chết thì phải theo sử (có nguồn), và không do tay người hư cấu. -/
def luatNguoiThat : List Loi :=
  (suKien.flatMap fun e => e.chet.flatMap fun p =>
    if laNguoiThat p then
      nhung (!e.nguon.laHuCau)
        ⟨s!"thatChetHuCau:{e.ma}", s!"{p.ten} là người thật, cái chết ở {e.ma} phải có nguồn sử"⟩ ++
      e.keGiet.flatMap fun k => nhung (laNguoiThat k)
        ⟨s!"huCauGietThat:{e.ma}:{k.ten}", s!"{k.ten} là người hư cấu, không được giết người thật {p.ten}"⟩
    else []) ++
  (suKien.flatMap fun e => nhung e.nguon.ghiDu
    ⟨s!"nguon:{e.ma}", s!"cảnh {e.ma} ghi là sử/truyền thuyết nhưng chưa ghi nguồn"⟩)

/-- L4. Bảng hồi liền mạch, và mỗi sự kiện nằm trong khoảng năm của hồi mình. -/
def luatHoi : List Loi :=
  ((List.range 30).flatMap fun i =>
    match traHoi (i + 1) with
    | none => [⟨s!"thieuHoi:{i+1}", s!"thiếu hồi {i+1}"⟩]
    | some h => nhung (h.tu ≤ h.den) ⟨s!"hoiNguoc:{h.so}", s!"hồi {h.so}: năm bắt đầu sau năm kết thúc"⟩) ++
  ((List.range 29).flatMap fun i =>
    match traHoi (i + 1), traHoi (i + 2) with
    | some a, some b => nhung (a.tu ≤ b.tu)
        ⟨s!"thuTuHoi:{b.so}", s!"hồi {b.so} bắt đầu ({b.tu}) trước hồi {a.so} ({a.tu})"⟩
    | _, _ => []) ++
  (suKien.flatMap fun e =>
    match traHoi e.hoi with
    | none => [⟨s!"hoiLa:{e.ma}", s!"cảnh {e.ma} ở hồi {e.hoi} không có trong bảng"⟩]
    | some h => nhung (h.tu ≤ e.nam && e.nam ≤ h.den)
        ⟨s!"namNgoaiHoi:{e.ma}", s!"cảnh {e.ma} năm {e.nam} nằm ngoài hồi {h.so} ({h.tu}–{h.den})"⟩)

/-- L5. Người đánh nhau phải trong khoảng 15–70 tuổi. -/
def luatSucDanh : List Loi :=
  suKien.flatMap fun e => e.danh.flatMap fun p =>
    match tuoi p e.nam with
    | none => []
    | some t => nhung (15 ≤ t && t ≤ 70)
        ⟨s!"sucDanh:{e.ma}:{p.ten}", s!"{p.ten} {t} tuổi mà trực tiếp đánh nhau ở cảnh {e.ma} (năm {e.nam})"⟩

/-- L5b. Người hư cấu không có mặt bằng xương thịt khi đã quá 90 tuổi (người thật thì theo sử). -/
def luatTuoiThoi : List Loi :=
  suKien.flatMap fun e => (e.coMat.filter (!laNguoiThat ·)).flatMap fun p =>
    match tuoi p e.nam with
    | none => []
    | some t => nhung (t ≤ 90)
        ⟨s!"tuoiTho:{e.ma}:{p.ten}", s!"{p.ten} đã {t} tuổi ở cảnh {e.ma} (năm {e.nam})"⟩

/-- L6. Đang giả liệt, giả lú thì không làm việc trước thiên hạ. -/
def luatGiaVo : List Loi :=
  suKien.flatMap fun e => e.congKhai.flatMap fun p =>
    trangThai.flatMap fun s =>
      nhung (!(s.ai == p && s.tuHoi ≤ e.hoi && e.hoi ≤ s.denHoi && s.tuNam ≤ e.nam && e.nam ≤ s.denNam))
        ⟨s!"giaVo:{e.ma}", s!"{p.ten} đang {s.ten} (hồi {s.tuHoi}–{s.denHoi}) mà làm việc công khai ở {e.ma}"⟩

/-- L7. Cột mốc "lần đầu". -/
def luatLanDau : List Loi :=
  lanDauGiet.flatMap fun m =>
    let cac := suKien.filter (·.keGiet.contains m.ai)
    (cac.flatMap fun e => nhung (m.hoi ≤ e.hoi)
      ⟨s!"lanDau:{e.ma}", s!"{m.ai.ten} {m.viec} ở hồi {e.hoi}, trước cột mốc hồi {m.hoi}"⟩) ++
    nhung (cac.any (·.hoi == m.hoi))
      ⟨s!"lanDauThieu:{m.ai.ten}", s!"{m.ai.ten} phải {m.viec} lần đầu ở hồi {m.hoi}"⟩

/-- L8. Tuổi và khoảng năm văn nói ra phải khớp. -/
def luatSo : List Loi :=
  (noiTuoi.flatMap fun c =>
    match tuoi c.ai c.nam with
    | none => [⟨s!"tuoiKhongRo:{c.cho}", s!"{c.ai.ten} chưa có năm sinh để kiểm: {c.cho}"⟩]
    | some t => nhung (c.lo ≤ t && t ≤ c.hi)
        ⟨s!"tuoi:{c.cho}", s!"{c.cho}: {c.ai.ten} năm {c.nam} là {t} tuổi, văn nói {c.lo}–{c.hi}"⟩) ++
  (noiKhoang.flatMap fun c =>
    let d := c.den - c.tu
    nhung (c.lo ≤ d && d ≤ c.hi) ⟨s!"khoang:{c.cho}", s!"{c.cho}: thực là {d} năm, văn nói {c.lo}–{c.hi}"⟩) ++
  (noiCanChi.flatMap fun (n, ten, cho) =>
    nhung (canChi n == ten) ⟨s!"canChi:{n}", s!"{cho}: năm {n} là {canChi n}, văn gọi {ten}"⟩)

/-- Người giữ vật tại một thời điểm (bỏ qua việc vật bị hủy ở chính hồi đang dùng). -/
def nguoiGiu (v : Vat) (nam hoi : Nat) (truocKhiTrao : Bool) : Option (Option Nguoi) :=
  ((giuVat.filter fun g => g.vat == v && g.nam ≤ nam &&
      (g.hoi < hoi || (g.hoi == hoi && g.ai.isSome && !truocKhiTrao))).getLast?).map (·.ai)

/-- L9. Đồ vật: lịch giữ theo thứ tự; người giữ phải còn sống tới lượt giao tiếp theo; ai dùng phải đang giữ. -/
def luatDoVat : List Loi :=
  let theoVat (v : Vat) := giuVat.filter (·.vat == v)
  let cacVat : List Vat := [.khucTram, .sachKhoaHu, .muiTen, .theDong, .theDongThuHai, .binhHoa]
  (cacVat.flatMap fun v =>
    let ds := theoVat v
    (ds.zip ds.tail).flatMap fun (a, b) =>
      nhung (a.nam ≤ b.nam && a.hoi ≤ b.hoi)
        ⟨s!"vatThuTu:{v.ten}:{b.nam}", s!"{v.ten}: lượt giữ năm {b.nam} đứng trước lượt năm {a.nam}"⟩ ++
      match a.ai with
      | none => [⟨s!"vatHuySong:{v.ten}:{b.nam}", s!"{v.ten} đã mất/hủy năm {a.nam} mà năm {b.nam} lại có người giữ"⟩]
      | some p => nhung (songLuc p b.nam)
          ⟨s!"vatNguoiChet:{v.ten}:{p.ten}", s!"{v.ten} nằm trong tay {p.ten} từ {a.nam} tới {b.nam}, nhưng {p.ten} đã mất trước đó"⟩) ++
  (cacVat.flatMap fun v =>
    match (theoVat v).getLast? with
    | some ⟨_, some p, n, _, _⟩ => nhung (songLuc p 1631)
        ⟨s!"vatCuoi:{v.ten}", s!"{v.ten}: người giữ cuối cùng là {p.ten} (từ {n}) đã mất mà vật không được giao cho ai"⟩
    | _ => []) ++
  (dungVat.flatMap fun d =>
    nhung (nguoiGiu d.vat d.nam d.hoi d.truocKhiTrao == some (some d.ai))
      ⟨s!"dungVat:{d.canh}", s!"{d.ai.ten} dùng {d.vat.ten} ở '{d.canh}' (hồi {d.hoi}) nhưng không đang giữ nó"⟩)

/-- L10. Ai biết gì: hành động dựa trên bí mật phải sau khi biết; có bí mật không bao giờ được biết. -/
def luatHieuBiet : List Loi :=
  (dungBiet.flatMap fun d =>
    nhung (biet.any fun b => b.ai == d.ai && b.bm == d.bm && b.tuHoi ≤ d.hoi)
      ⟨s!"biet:{d.canh}", s!"{d.ai.ten} dùng bí mật '{d.bm.ten}' ở hồi {d.hoi} ({d.canh}) khi chưa biết"⟩) ++
  (khongBaoGioBiet.flatMap fun (p, bm) =>
    nhung (!(biet.any fun b => b.ai == p && b.bm == bm))
      ⟨s!"khongBiet:{p.ten}:{bm.ten}", s!"{p.ten} không bao giờ được biết '{bm.ten}'"⟩) ++
  (biet.flatMap fun b =>
    match traHoi b.tuHoi with
    | none => []
    | some h => nhung (songLuc b.ai h.tu || songLuc b.ai h.den)
        ⟨s!"bietKhiChet:{b.ai.ten}:{b.bm.ten}", s!"{b.ai.ten} biết '{b.bm.ten}' ở hồi {b.tuHoi} khi không còn sống"⟩)

/-- L11. Mỗi hồi đã viết có ít nhất một chất liệu có thật, có nguồn, có mặt đúng thời. -/
def luatChatLieu : List Loi :=
  (cacHoi.filter (·.daViet)).flatMap fun h =>
    let cl := chatLieu.filter (·.hoi == h.so)
    nhung (!cl.isEmpty) ⟨s!"chatLieuThieu:{h.so}", s!"hồi {h.so} chưa có chất liệu có thật nào"⟩ ++
    cl.flatMap fun c =>
      nhung (c.nguon != "") ⟨s!"chatLieuNguon:{c.tu}", s!"chất liệu '{c.tu}' thiếu nguồn"⟩ ++
      nhung (c.coTu ≤ h.den) ⟨s!"chatLieuSom:{c.tu}", s!"'{c.tu}' chỉ có từ {c.coTu}, mà hồi {h.so} kết thúc năm {h.den}"⟩

def tatCaLoi : List Loi :=
  luatSong ++ luatChet ++ luatNguoiThat ++ luatHoi ++ luatSucDanh ++ luatTuoiThoi ++ luatGiaVo ++
  luatLanDau ++ luatSo ++ luatDoVat ++ luatHieuBiet ++ luatChatLieu

/-- Chỗ Lean đã bắt ra nhưng là quyết định của tác giả: ghi rõ ở đây cho tới khi tác giả chọn. -/
def choTacGia : List (String × String) := [
  ("namNgoaiHoi:quyetRaDoi",
   "Quyết sinh 1578 (Hồi 15–16) nhưng dàn ý đặt 'cháu nội ra đời' ở Hồi 18 (1586–1591)"),
  ("sucDanh:demCanhTy:Đinh Lừ",
   "Đinh Lừ 73 tuổi vẫn cầm giáo giữ cổng đêm Canh Tý"),
  ("tuoiTho:gapMan:con Mận",
   "Quyết gặp bà già Mận ở Vĩ thanh năm 1631 thì Mận đã 103 tuổi")
]

def loiConLai : List Loi := tatCaLoi.filter fun l => !(choTacGia.any (·.1 == l.ma))

def loiChoCu : List String :=
  (choTacGia.filter fun c => !(tatCaLoi.any (·.ma == c.1))).map (·.1)

/-- Định lý: trừ các chỗ đang chờ tác giả, cốt truyện không phạm luật nào. -/
theorem khongConLoi : loiConLai.isEmpty = true := by native_decide

/-- Định lý: mọi chỗ chờ tác giả vẫn đúng là lỗi đang có (không để sót mục cũ). -/
theorem khongChoCu : loiChoCu.isEmpty = true := by native_decide

end Tram
