import Tram.CoBan
/-!
# Trầm · Sự kiện

Mỗi sự kiện thuộc một hồi, một năm. `coMat` là người có mặt bằng xương thịt.
`danh` là người trực tiếp đánh nhau. `keGiet` là người tự tay giết ai đó.
`congKhai` là người làm việc trước mặt thiên hạ (không thể đang giả liệt, giả lú).
-/
namespace Tram

structure SuKien where
  ma : String
  hoi : Nat
  nam : Nat
  coMat : List Nguoi := []
  chet : List Nguoi := []
  keGiet : List Nguoi := []
  danh : List Nguoi := []
  congKhai : List Nguoi := []
  nguon : Nguon := .hucau
  deriving Repr

open Nguoi in
def suKien : List SuKien := [
  -- Hồi 1
  { ma := "tranCaoDayBinh", hoi := 1, nam := 1516, coMat := [tranCao],
    nguon := .su "TT; vi.wikipedia Trần Cảo" },
  { ma := "macChemTranCung", hoi := 1, nam := 1521, coMat := [macDangDung],
    nguon := .su "TT: Trần Cung bị bắt ở Thất Nguyên, giải về kinh chém" },
  { ma := "datTenCon", hoi := 1, nam := 1525, coMat := [tranLu, vuThi, tranCon] },
  { ma := "congPhuongDong", hoi := 1, nam := 1527, coMat := [tranLu, vuThi, tranCon, quachTao],
    chet := [tranLu], congKhai := [tranLu] },
  { ma := "macLenNgoi", hoi := 1, nam := 1527, coMat := [macDangDung],
    nguon := .su "TT: tháng 6 Đinh Hợi, niên hiệu Minh Đức" },
  { ma := "conCo", hoi := 1, nam := 1532, coMat := [tranCon] },
  { ma := "banBinhHoa", hoi := 1, nam := 1535, coMat := [vuThi] },
  { ma := "baiPhu", hoi := 1, nam := 1541, coMat := [tranCon], congKhai := [tranCon] },
  { ma := "tanHon", hoi := 1, nam := 1542, coMat := [tranCon, nghi, vuThi] },
  { ma := "bachVanAm", hoi := 1, nam := 1543, coMat := [tranCon, nguyenBinhKhiem] },
  { ma := "kimCham", hoi := 1, nam := 1543, coMat := [tranCon, quachTao, nghi] },
  { ma := "manVaoNha", hoi := 1, nam := 1543, coMat := [man, vuThi, nghi, tranCon] },
  { ma := "muaGiong", hoi := 1, nam := 1543, coMat := [tranCon, man] },
  -- Hồi 2
  { ma := "cayCau", hoi := 2, nam := 1543, coMat := [nghi, man], danh := [nghi] },
  { ma := "demGuom", hoi := 2, nam := 1543, coMat := [quachTao, tranCon, nghi] },
  { ma := "songThaiBinh", hoi := 2, nam := 1543, coMat := [tranCon, nghi, vuThi, caDang, quachTao] },
  { ma := "conCat", hoi := 2, nam := 1543, coMat := [tranCon, nghi, vuThi, caDang], chet := [vuThi] },
  { ma := "lachTruong", hoi := 2, nam := 1543, coMat := [tranCon, nghi, caDang, nguyenHoang] },
  -- Hồi 3
  { ma := "tayDoHang", hoi := 3, nam := 1543, coMat := [trungHauHau],
    nguon := .su "TT16 năm Quý Mão: Trung Hậu hầu lạy ở cửa Nam thành Tây Đô" },
  { ma := "gapNguyenKim", hoi := 3, nam := 1543,
    coMat := [tranCon, nguyenHoang, nguyenKim, trinhKiem, trungHauHau] },
  { ma := "demBep", hoi := 3, nam := 1544, coMat := [tranCon, nguyenHoang] },
  { ma := "yenMoDua", hoi := 3, nam := 1545, coMat := [nguyenKim, trungHauHau, dinhLu, tranCon],
    chet := [nguyenKim], keGiet := [trungHauHau],
    nguon := .su "TT16: 陰置毒于瓜中 … 及回，心悶而薨" },
  { ma := "demDuoi", hoi := 3, nam := 1545, coMat := [tranCon, nguyenHoang], danh := [nguyenHoang] },
  { ma := "tuongSoi", hoi := 3, nam := 1545, coMat := [trinhKiem, tranCon, nguyenUong, nguyenHoang] },
  -- Quyển II
  { ma := "kinhRaDoi", hoi := 4, nam := 1547, coMat := [tranCon, nghi, tranKinh] },
  { ma := "uongChet", hoi := 4, nam := 1550, coMat := [nguyenUong], chet := [nguyenUong],
    keGiet := [trinhKiem], nguon := .truyenThuyet "ĐNTL: Nguyễn Uông bị Trịnh Kiểm hại" },
  { ma := "hoangGiaDai", hoi := 4, nam := 1550, coMat := [nguyenHoang, tranCon] },
  { ma := "veDatMac", hoi := 5, nam := 1550, coMat := [tranCon, nghi, nguyenBinhKhiem, quachTao] },
  { ma := "thienRaDoi", hoi := 5, nam := 1550, coMat := [nghi, tranThien] },
  { ma := "daiLai1555", hoi := 6, nam := 1555, coMat := [trinhKiem, macKinhDien, tranCon],
    nguon := .su "TT16: Kính Điển vào cửa Thần Phù, ngược sông Đại Lại" },
  { ma := "anhTongLen", hoi := 7, nam := 1556, coMat := [trinhKiem, leAnhTong],
    nguon := .su "TT16: đón Lê Duy Bang ở Bố Vệ" },
  { ma := "hoangVaoNam", hoi := 7, nam := 1558, coMat := [nguyenHoang, tranCon, ngocBao],
    nguon := .su "ĐNTL; TT16" },
  -- Quyển III
  { ma := "suAiLao", hoi := 8, nam := 1559, coMat := [tranCon, dinhLu],
    danh := [tranCon, dinhLu], keGiet := [tranCon] },
  { ma := "dongCuaThanh", hoi := 9, nam := 1562, coMat := [tranCon, macKinhDien] },
  { ma := "aoYem", hoi := 10, nam := 1562, coMat := [tranCon, macKinhDien], congKhai := [tranCon] },
  { ma := "chemHaDuyTrung", hoi := 11, nam := 1569, coMat := [tranCon, haDuyTrung, dinhLu],
    chet := [haDuyTrung], danh := [tranCon, dinhLu], keGiet := [tranCon] },
  { ma := "kiemHapHoi", hoi := 12, nam := 1570, coMat := [trinhKiem, tranCon], chet := [trinhKiem],
    nguon := .su "TT16: 18/2 Canh Ngọ" },
  { ma := "coiHangMac", hoi := 13, nam := 1570, coMat := [trinhCoi, trinhTung, tranCon],
    nguon := .su "TT16" },
  -- Quyển IV
  { ma := "hoGia", hoi := 14, nam := 1572, coMat := [tranCon, leAnhTong] },
  { ma := "anhTongChet", hoi := 14, nam := 1573, coMat := [leAnhTong], chet := [leAnhTong],
    nguon := .su "TT: ruộng mía, Lôi Dương, Tống Đức Vị bức" },
  { ma := "baiBoiThanPhu", hoi := 15, nam := 1577, coMat := [tranCon, nghi, tranKinh, quachTao],
    danh := [tranKinh, quachTao, nghi] },
  { ma := "kinhDienMat", hoi := 16, nam := 1580, coMat := [macKinhDien], chet := [macKinhDien],
    nguon := .su "TT17" },
  { ma := "doanhTrong", hoi := 16, nam := 1580, coMat := [tranCon] },
  { ma := "trangTrinhMat", hoi := 17, nam := 1585, coMat := [nguyenBinhKhiem], chet := [nguyenBinhKhiem],
    nguon := .su "vi.wikipedia Nguyễn Bỉnh Khiêm" },
  { ma := "mangVo", hoi := 17, nam := 1585, coMat := [tranCon, nghi, tranKinh, tranThien] },
  { ma := "nghiMat", hoi := 17, nam := 1586, coMat := [nghi, tranCon], chet := [nghi] },
  { ma := "quyetRaDoi", hoi := 18, nam := 1578, coMat := [tranKinh, tranQuyet] },
  { ma := "thienCuoiVo", hoi := 18, nam := 1588, coMat := [tranThien] },
  { ma := "kinhDepLoan", hoi := 18, nam := 1589, coMat := [tranKinh], danh := [tranKinh] },
  { ma := "layThangLong", hoi := 19, nam := 1592, coMat := [trinhTung, tranCon, quachTao],
    nguon := .su "TT17: năm Nhâm Thìn" },
  { ma := "chenRuou", hoi := 19, nam := 1592, coMat := [tranCon, quachTao] },
  { ma := "mauHopBiBat", hoi := 20, nam := 1592, coMat := [macMauHop], chet := [macMauHop],
    nguon := .su "TT17: chém ở bến Bồ Đề" },
  { ma := "hoangRaBac", hoi := 20, nam := 1593, coMat := [nguyenHoang, tranCon], nguon := .su "TT17; ĐNTL" },
  { ma := "quachChetBien", hoi := 20, nam := 1593, coMat := [quachTao], chet := [quachTao] },
  -- Quyển V
  { ma := "soanLeBinhAnVuong", hoi := 21, nam := 1599, coMat := [tranCon, trinhTung],
    congKhai := [tranCon], nguon := .su "TT18: Trịnh Tùng lên Bình An vương năm 1599" },
  { ma := "giaoAn", hoi := 21, nam := 1599, coMat := [tranCon, doUy], congKhai := [tranCon] },
  { ma := "giaLu", hoi := 22, nam := 1599, coMat := [tranCon] },
  { ma := "danhCo", hoi := 23, nam := 1599, coMat := [tranCon, nguyenHoang] },
  { ma := "phanNganDayBinh", hoi := 24, nam := 1600, coMat := [phanNgan], nguon := .su "TT18" },
  { ma := "loiDinhLu", hoi := 24, nam := 1600, coMat := [dinhLu, tranCon] },
  { ma := "demCanhTy", hoi := 25, nam := 1600, coMat := [tranCon, tranKinh, dinhLu, tranQuyet],
    chet := [dinhLu], danh := [tranKinh, dinhLu], congKhai := [tranCon] },
  { ma := "hoangVaoNam1600", hoi := 25, nam := 1600, coMat := [nguyenHoang, tranQuyet],
    nguon := .su "TT18; ĐNTL" },
  { ma := "theSongNhi", hoi := 26, nam := 1600, coMat := [tranThien, doUy, tranCon], congKhai := [tranCon] },
  { ma := "hoDoBiDiet", hoi := 26, nam := 1600, coMat := [doUy], chet := [doUy] },
  { ma := "trieuKien", hoi := 27, nam := 1600, coMat := [trinhTung, tranCon], congKhai := [tranCon] },
  { ma := "dotTram", hoi := 28, nam := 1601, coMat := [tranCon, tranKinh, tranThien], chet := [tranCon] },
  -- Vĩ thanh
  { ma := "luyThay", hoi := 29, nam := 1630, coMat := [tranQuyet, daoDuyTu],
    nguon := .su "ĐNTL: lũy Trường Dục 1630, lũy Nhật Lệ 1631" },
  { ma := "gapMan", hoi := 30, nam := 1631, coMat := [tranQuyet, man] }
]

/-- Giả liệt, giả lú: trong các hồi này người ấy không thể làm việc trước thiên hạ. -/
structure TrangThai where
  ai : Nguoi
  ten : String
  tuHoi : Nat
  denHoi : Nat
  tuNam : Nat
  denNam : Nat

def trangThai : List TrangThai := [
  { ai := .tranCon, ten := "giả liệt", tuHoi := 1, denHoi := 2, tuNam := 1543, denNam := 1543 },
  { ai := .nguyenHoang, ten := "giả dại", tuHoi := 4, denHoi := 4, tuNam := 1550, denNam := 1550 },
  { ai := .tranCon, ten := "giả lú", tuHoi := 22, denHoi := 24, tuNam := 1599, denNam := 1600 }
]

/-- Cột mốc "lần đầu": người `ai` không được làm việc `viec` trước hồi `hoi`, và phải làm nó ở đúng hồi ấy. -/
structure LanDau where
  ai : Nguoi
  hoi : Nat
  viec : String

def lanDauGiet : List LanDau := [
  { ai := .tranCon, hoi := 8, viec := "giết người" }
]

end Tram
