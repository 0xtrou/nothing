/-!
# Trầm · Các kiểu cơ bản

Mọi năm trong mô hình là năm dương lịch của năm âm lịch tương ứng
(ví dụ năm Đinh Hợi = 1527). Tuổi tính theo kiểu tây: năm trừ năm sinh.
-/
namespace Tram

/-- Mọi người có mặt trong truyện, thật và hư cấu. -/
inductive Nguoi where
  -- hư cấu
  | tranLu | vuThi | tranCon | nghi | caDang | quachTao | man | dinhLu
  | tranKinh | tranThien | tranQuyet | doUy | haDuyTrung
  -- có thật
  | tranCao | macDangDung | nguyenBinhKhiem | nguyenKim | nguyenUong | nguyenHoang
  | trinhKiem | ngocBao | trinhCoi | trinhTung | trungHauHau | macKinhDien
  | leAnhTong | macMauHop | phanNgan | daoDuyTu
  deriving DecidableEq, Repr, Inhabited

def Nguoi.ten : Nguoi → String
  | .tranLu => "Trần Lư" | .vuThi => "Vũ thị" | .tranCon => "Trần Côn"
  | .nghi => "Đặng thị Nghi" | .caDang => "ông Cả Đặng" | .quachTao => "Quách Tạo"
  | .man => "con Mận" | .dinhLu => "Đinh Lừ" | .tranKinh => "Trần Kình"
  | .tranThien => "Trần Thiện" | .tranQuyet => "Trần Quyết" | .doUy => "Đỗ Uy"
  | .haDuyTrung => "Hà Duy Trung" | .tranCao => "Trần Cảo"
  | .macDangDung => "Mạc Đăng Dung" | .nguyenBinhKhiem => "Nguyễn Bỉnh Khiêm"
  | .nguyenKim => "Nguyễn Kim" | .nguyenUong => "Nguyễn Uông"
  | .nguyenHoang => "Nguyễn Hoàng" | .trinhKiem => "Trịnh Kiểm"
  | .ngocBao => "Ngọc Bảo" | .trinhCoi => "Trịnh Cối" | .trinhTung => "Trịnh Tùng"
  | .trungHauHau => "Trung Hậu hầu" | .macKinhDien => "Mạc Kính Điển"
  | .leAnhTong => "Lê Anh Tông" | .macMauHop => "Mạc Mậu Hợp"
  | .phanNgan => "Phan Ngạn" | .daoDuyTu => "Đào Duy Từ"

/-- Nguồn của một sự kiện: sử có ghi nguồn, truyền thuyết có ghi nguồn, hay hư cấu. -/
inductive Nguon where
  | su (ghi : String)
  | truyenThuyet (ghi : String)
  | hucau
  deriving DecidableEq, Repr

def Nguon.ghiDu : Nguon → Bool
  | .su g | .truyenThuyet g => g != ""
  | .hucau => true

def Nguon.laHuCau : Nguon → Bool
  | .hucau => true
  | _ => false

/-- Một lỗi logic. `ma` dùng để đối chiếu với danh sách chờ tác giả quyết. -/
structure Loi where
  ma : String
  noiDung : String
  deriving Repr, BEq

/-! ## Can chi -/

def can : List String := ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"]
def chi : List String := ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]

def canChi (nam : Nat) : String :=
  can.getD ((nam + 6) % 10) "" ++ " " ++ chi.getD ((nam + 8) % 12) ""

end Tram
