import Tram.CoBan
/-!
# Trầm · Ba mươi hồi và khoảng năm của từng hồi

`daViet` là các hồi đã có văn trong `tram/hoi-vi/`.
-/
namespace Tram

structure Hoi where
  so : Nat
  tu : Nat
  den : Nat
  daViet : Bool := false
  deriving Repr

def cacHoi : List Hoi := [
  { so := 1,  tu := 1516, den := 1543, daViet := true },
  { so := 2,  tu := 1543, den := 1543, daViet := true },
  { so := 3,  tu := 1543, den := 1545, daViet := true },
  { so := 4,  tu := 1545, den := 1550 },
  { so := 5,  tu := 1550, den := 1550 },
  { so := 6,  tu := 1555, den := 1555 },
  { so := 7,  tu := 1556, den := 1558 },
  { so := 8,  tu := 1559, den := 1560 },
  { so := 9,  tu := 1562, den := 1562 },
  { so := 10, tu := 1562, den := 1562 },
  { so := 11, tu := 1569, den := 1569 },
  { so := 12, tu := 1570, den := 1570 },
  { so := 13, tu := 1570, den := 1570 },
  { so := 14, tu := 1572, den := 1573 },
  { so := 15, tu := 1574, den := 1578 },
  { so := 16, tu := 1580, den := 1580 },
  { so := 17, tu := 1585, den := 1586 },
  { so := 18, tu := 1586, den := 1591 },
  { so := 19, tu := 1592, den := 1592 },
  { so := 20, tu := 1592, den := 1593 },
  { so := 21, tu := 1595, den := 1599 },
  { so := 22, tu := 1599, den := 1599 },
  { so := 23, tu := 1599, den := 1600 },
  { so := 24, tu := 1600, den := 1600 },
  { so := 25, tu := 1600, den := 1600 },
  { so := 26, tu := 1600, den := 1600 },
  { so := 27, tu := 1600, den := 1600 },
  { so := 28, tu := 1601, den := 1601 },
  { so := 29, tu := 1627, den := 1631 },
  { so := 30, tu := 1631, den := 1631 }
]

def traHoi (h : Nat) : Option Hoi := cacHoi.find? (·.so == h)

end Tram
