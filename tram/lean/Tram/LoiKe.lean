import Tram.CoBan
/-!
# Trầm · Những con số văn đã nói ra

Mỗi khi văn (hoặc dàn ý) nói một tuổi, một khoảng năm, một năm can chi,
ghi lại ở đây kèm chỗ nói. Lean kiểm nó khớp với năm sinh và dòng thời gian.
-/
namespace Tram

/-- "Năm ấy X khoảng lo–hi tuổi." -/
structure NoiTuoi where
  ai : Nguoi
  nam : Nat
  lo : Nat
  hi : Nat
  cho : String

open Nguoi in
def noiTuoi : List NoiTuoi := [
  ⟨tranCon, 1527, 2, 2, "hồi 1: đứa bé hai tuổi"⟩,
  ⟨tranCon, 1532, 7, 7, "hồi 1: năm bảy tuổi, con cò"⟩,
  ⟨tranCon, 1535, 10, 10, "hồi 1: năm thằng Côn lên mười"⟩,
  ⟨tranCon, 1541, 16, 16, "hồi 1: năm mười sáu, bài phú"⟩,
  ⟨tranCon, 1542, 17, 17, "hồi 1: năm mười bảy lấy vợ"⟩,
  ⟨nghi, 1542, 16, 16, "hồi 1: Nghi kém Côn một tuổi"⟩,
  ⟨quachTao, 1527, 19, 21, "hồi 1: chừng hai mươi tuổi"⟩,
  ⟨quachTao, 1543, 31, 39, "hồi 1: nay đã ngoài ba mươi"⟩,
  ⟨man, 1543, 15, 15, "hồi 1: con bé chừng mười lăm tuổi"⟩,
  ⟨nghi, 1543, 17, 17, "hồi 2: năm ấy Đặng thị mười bảy tuổi"⟩,
  ⟨tranCon, 1543, 18, 18, "hồi 3: năm ấy cả hai đều mười tám"⟩,
  ⟨nguyenHoang, 1543, 18, 18, "hồi 3: năm ấy cả hai đều mười tám"⟩,
  ⟨trinhKiem, 1543, 37, 43, "hồi 3: trạc bốn mươi"⟩,
  ⟨nghi, 1544, 18, 18, "hồi 3: chị mới mười tám"⟩,
  ⟨nguyenKim, 1545, 77, 77, "hồi 3: thọ bảy mươi bảy tuổi"⟩,
  ⟨tranCon, 1599, 70, 79, "dàn ý hồi 22: lão già bảy mươi"⟩,
  ⟨tranCon, 1600, 75, 75, "dàn ý: năm bảy mươi lăm tuổi mới ra tay"⟩
]

/-- "Từ năm A tới năm B là khoảng lo–hi năm." -/
structure NoiKhoang where
  tu : Nat
  den : Nat
  lo : Nat
  hi : Nat
  cho : String

def noiKhoang : List NoiKhoang := [
  ⟨1400, 1516, 100, 129, "hồi 1: họ Trần đã mất ngôi hơn một trăm năm"⟩,
  ⟨1428, 1527, 90, 110, "hồi 1: nhà Lê truyền được một trăm năm"⟩,
  ⟨1527, 1543, 16, 16, "hồi 1: mười sáu năm trước (Quách Tạo)"⟩,
  ⟨1527, 1543, 16, 16, "hồi 2: sống bên con sông này mười sáu năm"⟩,
  ⟨1527, 1543, 16, 16, "hồi 3: Mạc giữ kinh thành mười sáu năm"⟩,
  ⟨1288, 1543, 200, 299, "hồi 2: hơn hai trăm năm trước, sông Bạch Đằng"⟩,
  ⟨1543, 1573, 30, 30, "hồi 2: ba mươi năm sau, tìm cồn cát"⟩,
  ⟨1527, 1593, 60, 69, "dàn ý: Quách Tạo săn đuổi Côn suốt sáu mươi năm"⟩,
  ⟨1558, 1593, 35, 35, "dàn ý hồi 20: ba mươi lăm năm, Hoàng trở lại đất Bắc"⟩,
  ⟨1593, 1600, 7, 7, "dàn ý hồi 23: bị giữ ở kinh bảy năm"⟩,
  ⟨1527, 1599, 72, 72, "biên kịch: bảy mươi hai năm sau, Côn soạn nghi lễ"⟩
]

/-- Năm can chi văn gọi tên. -/
def noiCanChi : List (Nat × String × String) := [
  (1516, "Bính Tý", "hồi 1"), (1521, "Tân Tỵ", "hồi 1"), (1525, "Ất Dậu", "hồi 1"),
  (1527, "Đinh Hợi", "hồi 1–3"), (1535, "Ất Mùi", "hồi 1: khoa thi của Trạng Trình"),
  (1543, "Quý Mão", "hồi 1"), (1545, "Ất Tỵ", "hồi 3"), (1570, "Canh Ngọ", "hồi 12"),
  (1592, "Nhâm Thìn", "hồi 19"), (1600, "Canh Tý", "hồi 24–26")
]

/-- Câu văn chứa con số đã kiểm ở trên: phải còn nguyên trong tệp hồi.
Sửa văn mà đổi con số thì phải sửa cả ở đây, Lean kiểm lại. -/
def trichVan : List (Nat × String) := [
  (1, "hai tuổi"), (1, "Năm bảy tuổi"), (1, "lên mười"), (1, "Năm mười sáu"),
  (1, "Năm mười bảy tuổi"), (1, "kém Côn một tuổi"), (1, "chừng hai mươi tuổi"),
  (1, "ngoài ba mươi"), (1, "chừng mười lăm tuổi"), (1, "hơn một trăm năm"),
  (1, "Nhà Lê truyền được một trăm năm"), (1, "mười sáu năm trước"),
  (2, "mười bảy tuổi"), (2, "mười sáu năm"), (2, "Hơn hai trăm năm trước"), (2, "ba mươi năm sau"),
  (3, "đều mười tám tuổi"), (3, "trạc bốn mươi"), (3, "mới mười tám"),
  (3, "bảy mươi bảy tuổi"), (3, "mười sáu năm")
]

end Tram
