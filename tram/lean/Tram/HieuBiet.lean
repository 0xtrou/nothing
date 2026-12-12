import Tram.CoBan
/-!
# Trầm · Ai biết gì, từ hồi nào

Nhân vật chỉ được nói hoặc làm theo một bí mật từ hồi mình biết nó.
Có những bí mật một người không bao giờ được biết.
-/
namespace Tram

inductive BiMat where
  | giaLiet       -- Côn giả liệt (1543)
  | dongMauCa     -- hàng tên cá ở lề Khóa hư lục: họ Trần dòng vua
  | manConSong    -- Nghi không giết con Mận, đẩy nó lên thuyền muối
  | lenhYenMo     -- lệnh chặn cổng doanh chiều Yên Mô đi ra từ trướng Trịnh Kiểm
  | vuaSeBiGiet   -- vua Anh Tông sẽ bị giết (1573)
  | dungPhanNgan  -- Côn đứng sau cuộc nổi dậy năm Canh Tý
  deriving DecidableEq, Repr

def BiMat.ten : BiMat → String
  | .giaLiet => "Côn giả liệt" | .dongMauCa => "dòng máu tên cá"
  | .manConSong => "con Mận còn sống" | .lenhYenMo => "lệnh ở Yên Mô"
  | .vuaSeBiGiet => "vua sẽ bị giết" | .dungPhanNgan => "Côn dựng cuộc nổi dậy 1600"

structure Biet where
  ai : Nguoi
  bm : BiMat
  tuHoi : Nat

open Nguoi BiMat in
def biet : List Biet := [
  ⟨tranCon, giaLiet, 1⟩, ⟨nghi, giaLiet, 1⟩, ⟨vuThi, giaLiet, 1⟩,
  ⟨nguyenBinhKhiem, giaLiet, 1⟩, ⟨man, giaLiet, 1⟩, ⟨quachTao, giaLiet, 2⟩,
  ⟨tranCon, dongMauCa, 1⟩, ⟨nghi, dongMauCa, 1⟩, ⟨vuThi, dongMauCa, 1⟩,
  ⟨nguyenBinhKhiem, dongMauCa, 1⟩, ⟨quachTao, dongMauCa, 1⟩,
  ⟨nguyenKim, dongMauCa, 3⟩, ⟨trinhKiem, dongMauCa, 3⟩,
  ⟨nghi, manConSong, 2⟩, ⟨man, manConSong, 2⟩, ⟨tranQuyet, manConSong, 30⟩,
  ⟨trinhKiem, lenhYenMo, 3⟩, ⟨dinhLu, lenhYenMo, 3⟩, ⟨tranCon, lenhYenMo, 24⟩,
  ⟨tranCon, vuaSeBiGiet, 14⟩,
  ⟨tranCon, dungPhanNgan, 23⟩, ⟨nguyenHoang, dungPhanNgan, 23⟩
]

/-- Cảnh nhân vật hành động dựa trên bí mật. -/
structure DungBiet where
  ai : Nguoi
  bm : BiMat
  hoi : Nat
  canh : String

open Nguoi BiMat in
def dungBiet : List DungBiet := [
  ⟨man, giaLiet, 1, "muaGiong: chạy đi báo"⟩,
  ⟨quachTao, giaLiet, 2, "demGuom: 'lớn lên giả làm người liệt'"⟩,
  ⟨quachTao, dongMauCa, 1, "kimCham: miết bộ ngư trên tờ chiếu"⟩,
  ⟨nguyenKim, dongMauCa, 3, "gapNguyenKim: 'Tốt'"⟩,
  ⟨trinhKiem, dongMauCa, 3, "tuongSoi: 'Cá gì?'"⟩,
  ⟨nghi, manConSong, 2, "bữa cơm: 'nó về quê rồi mẹ ạ'"⟩,
  ⟨tranCon, vuaSeBiGiet, 14, "hoGia: biết mà không cứu"⟩,
  ⟨dinhLu, lenhYenMo, 24, "loiDinhLu"⟩,
  ⟨tranCon, lenhYenMo, 25, "demCanhTy"⟩,
  ⟨tranCon, dungPhanNgan, 24, "phanNganDayBinh"⟩
]

open Nguoi BiMat in
/-- Bí mật người này không bao giờ được biết, tới hết truyện. -/
def khongBaoGioBiet : List (Nguoi × BiMat) := [
  (tranCon, manConSong),
  (quachTao, manConSong),
  (trinhTung, dungPhanNgan)
]

end Tram
