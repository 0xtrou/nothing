import Tram.CoBan
/-!
# Trầm · Nhân vật

Năm sinh, năm mất. Người thật lấy theo `nghien-cuu/02-the-gioi.md`;
`none` nghĩa là sử không chép hoặc truyện chưa định.
-/
namespace Tram

structure NhanVat where
  ai : Nguoi
  sinh : Option Nat
  mat : Option Nat
  coThat : Bool
  ghi : String := ""

def nhanVat : List NhanVat := [
  -- hư cấu
  { ai := .tranLu,     sinh := some 1490, mat := some 1527, coThat := false },
  { ai := .vuThi,      sinh := some 1500, mat := some 1543, coThat := false },
  { ai := .tranCon,    sinh := some 1525, mat := some 1601, coThat := false },
  { ai := .nghi,       sinh := some 1526, mat := some 1586, coThat := false },
  { ai := .caDang,     sinh := some 1495, mat := some 1561, coThat := false },
  { ai := .quachTao,   sinh := some 1507, mat := some 1593, coThat := false },
  { ai := .man,        sinh := some 1528, mat := none,      coThat := false },
  { ai := .dinhLu,     sinh := some 1527, mat := some 1600, coThat := false },
  { ai := .tranKinh,   sinh := some 1547, mat := none,      coThat := false },
  { ai := .tranThien,  sinh := some 1550, mat := none,      coThat := false },
  { ai := .tranQuyet,  sinh := some 1578, mat := none,      coThat := false },
  { ai := .doUy,       sinh := some 1568, mat := some 1600, coThat := false },
  { ai := .haDuyTrung, sinh := some 1530, mat := some 1569, coThat := false },
  -- có thật
  { ai := .tranCao,         sinh := none,      mat := none,      coThat := true, ghi := "TT16: đi tu, biệt tích" },
  { ai := .macDangDung,     sinh := some 1483, mat := some 1541, coThat := true },
  { ai := .nguyenBinhKhiem, sinh := some 1491, mat := some 1585, coThat := true },
  { ai := .nguyenKim,       sinh := some 1468, mat := some 1545, coThat := true, ghi := "mất 20/5 Ất Tỵ" },
  { ai := .nguyenUong,      sinh := none,      mat := some 1550, coThat := true, ghi := "chỉ sử Nguyễn chép, khoảng 1549–1556" },
  { ai := .nguyenHoang,     sinh := some 1525, mat := some 1613, coThat := true },
  { ai := .trinhKiem,       sinh := some 1503, mat := some 1570, coThat := true, ghi := "mất 18/2 Canh Ngọ" },
  { ai := .ngocBao,         sinh := none,      mat := none,      coThat := true },
  { ai := .trinhCoi,        sinh := none,      mat := none,      coThat := true },
  { ai := .trinhTung,       sinh := some 1550, mat := some 1623, coThat := true },
  { ai := .trungHauHau,     sinh := none,      mat := none,      coThat := true, ghi := "sau 1545 sử không nhắc" },
  { ai := .macKinhDien,     sinh := none,      mat := some 1580, coThat := true },
  { ai := .leAnhTong,       sinh := some 1532, mat := some 1573, coThat := true },
  { ai := .macMauHop,       sinh := some 1560, mat := some 1592, coThat := true, ghi := "bị bắt, chém cuối năm Nhâm Thìn" },
  { ai := .phanNgan,        sinh := none,      mat := some 1600, coThat := true },
  { ai := .daoDuyTu,        sinh := some 1572, mat := some 1634, coThat := true }
]

def tra (p : Nguoi) : Option NhanVat := nhanVat.find? (·.ai == p)

def laNguoiThat (p : Nguoi) : Bool := (tra p).any (·.coThat)

/-- Người `p` còn sống trong năm `n` (năm mất vẫn tính là còn sống). -/
def songLuc (p : Nguoi) (n : Nat) : Bool :=
  match tra p with
  | none => false
  | some v => v.sinh.all (· ≤ n) && v.mat.all (n ≤ ·)

def tuoi (p : Nguoi) (n : Nat) : Option Nat :=
  ((tra p).bind (·.sinh)).map (n - ·)

end Tram
