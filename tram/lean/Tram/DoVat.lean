import Tram.CoBan
/-!
# Trầm · Đồ vật xuyên suốt

Mỗi dòng: từ năm/hồi ấy, vật nằm trong tay ai. `none` là vật đã mất, bán, đốt.
-/
namespace Tram

inductive Vat where
  | khucTram | sachKhoaHu | muiTen | theDong | theDongThuHai | binhHoa
  deriving DecidableEq, Repr

def Vat.ten : Vat → String
  | .khucTram => "khúc trầm" | .sachKhoaHu => "bản Khóa hư lục chép tay"
  | .muiTen => "mũi tên Quách Tạo" | .theDong => "thẻ đồng điện tiền của con Mận"
  | .theDongThuHai => "thẻ đồng thứ hai" | .binhHoa => "bình hoa lam"

structure GiuVat where
  vat : Vat
  ai : Option Nguoi
  nam : Nat
  hoi : Nat
  ghi : String := ""

open Nguoi in
def giuVat : List GiuVat := [
  { vat := .khucTram, ai := some tranLu, nam := 1525, hoi := 1 },
  { vat := .khucTram, ai := some vuThi, nam := 1527, hoi := 1, ghi := "mẹ ôm xuống thuyền" },
  { vat := .khucTram, ai := some tranCon, nam := 1543, hoi := 2, ghi := "mẹ trao trên cồn cát" },
  { vat := .khucTram, ai := none, nam := 1601, hoi := 28, ghi := "Côn đốt" },

  { vat := .sachKhoaHu, ai := some tranLu, nam := 1525, hoi := 1 },
  { vat := .sachKhoaHu, ai := some vuThi, nam := 1527, hoi := 1 },
  { vat := .sachKhoaHu, ai := some tranCon, nam := 1543, hoi := 1, ghi := "cứu trong mưa" },
  { vat := .sachKhoaHu, ai := some nghi, nam := 1545, hoi := 3, ghi := "rương sách: Nghi giữ" },
  { vat := .sachKhoaHu, ai := some tranCon, nam := 1586, hoi := 17, ghi := "Nghi mất, rương sách về tay Côn" },
  { vat := .sachKhoaHu, ai := some tranQuyet, nam := 1600, hoi := 25, ghi := "Quyết mang vào Nam" },

  { vat := .muiTen, ai := some tranCon, nam := 1543, hoi := 2, ghi := "nhổ ở mạn thuyền" },
  { vat := .muiTen, ai := some quachTao, nam := 1592, hoi := 19, ghi := "đặt lên chén rượu" },
  { vat := .muiTen, ai := none, nam := 1593, hoi := 20, ghi := "chìm theo Quách Tạo" },

  { vat := .theDong, ai := some man, nam := 1543, hoi := 1 },
  { vat := .theDong, ai := some nghi, nam := 1543, hoi := 2, ghi := "giật ở bờ ngòi" },
  { vat := .theDong, ai := some tranCon, nam := 1586, hoi := 17, ghi := "Nghi mất, thẻ nằm trong rương sách" },
  { vat := .theDong, ai := some tranQuyet, nam := 1600, hoi := 25, ghi := "theo rương sách vào Nam" },

  { vat := .theDongThuHai, ai := some man, nam := 1543, hoi := 2 },

  { vat := .binhHoa, ai := some tranLu, nam := 1525, hoi := 1 },
  { vat := .binhHoa, ai := some vuThi, nam := 1527, hoi := 1 },
  { vat := .binhHoa, ai := none, nam := 1535, hoi := 1, ghi := "bán để con đi học" }
]

/-- Ai cầm, dùng, nhìn thấy vật ở cảnh nào: người ấy phải đang giữ vật. -/
structure DungVat where
  ai : Nguoi
  vat : Vat
  nam : Nat
  hoi : Nat
  canh : String
  /-- Cảnh trao vật đi: người dùng phải giữ vật ngay trước lượt giao trong cùng hồi. -/
  truocKhiTrao : Bool := false

open Nguoi in
def dungVat : List DungVat := [
  { ai := tranCon, vat := .khucTram, nam := 1543, hoi := 3, canh := "dâng Nguyễn Kim xem" },
  { ai := tranCon, vat := .muiTen, nam := 1592, hoi := 19, canh := "chenRuou", truocKhiTrao := true },
  { ai := tranQuyet, vat := .sachKhoaHu, nam := 1600, hoi := 25, canh := "mang vào Nam" },
  { ai := tranQuyet, vat := .theDong, nam := 1631, hoi := 30,
    canh := "nhận ra thẻ thứ hai giống hệt: phải đang có thẻ thứ nhất" },
  { ai := man, vat := .theDongThuHai, nam := 1631, hoi := 30, canh := "gapMan" },
  { ai := tranCon, vat := .khucTram, nam := 1601, hoi := 28, canh := "dotTram" }
]

end Tram
