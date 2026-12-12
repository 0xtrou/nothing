import Tram.CoBan
/-!
# Trầm · Chất liệu có thật trong từng hồi, và từ sai thời

`chatLieu`: đồ vật, phong tục có thật làm việc trong hồi. `tu` là chữ phải có trong văn.
`coTu` là năm sớm nhất vật ấy có thể có mặt.

`tuSaiThoi`: chữ không được xuất hiện trong văn trước năm `duocTu`
(0 nghĩa là luôn cấm trong sách này).
-/
namespace Tram

structure ChatLieu where
  hoi : Nat
  tu : String
  coTu : Nat
  nguon : String

def chatLieu : List ChatLieu := [
  ⟨1, "Khóa hư lục", 1258, "Trần Thái Tông soạn; thế kỷ XVI chỉ có bản chép tay (03-chat-lieu §1)"⟩,
  ⟨1, "ô sa", 1486, "quy chế mũ chầu 1486 (03-chat-lieu §3)"⟩,
  ⟨1, "bổ tử", 1471, "định mẫu bổ tử 1471 (03-chat-lieu §3)"⟩,
  ⟨1, "hoa lam", 1470, "gốm hoa lam thời Lê sơ (03-chat-lieu §2)"⟩,
  ⟨1, "Minh Đức", 1527, "TT: niên hiệu Mạc Đăng Dung"⟩,
  ⟨2, "Quảng Hòa", 1541, "tiền Quảng Hòa thông bảo 1541–1546 (03-chat-lieu §2)"⟩,
  ⟨2, "hàng đăng", 0, "nghề chài; dội lại cọc Bạch Đằng 1288"⟩,
  ⟨3, "Nguyên Hòa", 1533, "tiền Lê Trang Tông 1533–1548 (03-chat-lieu §2)"⟩,
  ⟨3, "dưa", 0, "TT16: 陰置毒于瓜中"⟩,
  ⟨3, "Tây Đô", 1397, "thành nhà Hồ"⟩
]

structure TuSaiThoi where
  cum : String
  duocTu : Nat
  vi : String

def tuSaiThoi : List TuSaiThoi := [
  ⟨"hạt ngô", 1597, "ngô theo Phùng Khắc Khoan về sau năm 1597"⟩,
  ⟨"bắp ngô", 1597, "ngô theo Phùng Khắc Khoan về sau năm 1597"⟩,
  ⟨"khoai lang", 1580, "khoai lang sớm nhất khoảng 1580, nguồn yếu"⟩,
  ⟨"ớt", 1601, "ớt chưa có trước 1600"⟩,
  ⟨"thuốc lá", 1601, "thuốc lá chưa có trước 1600"⟩,
  ⟨"củ lạc", 1601, "lạc chưa có trước 1600"⟩,
  ⟨"lạc rang", 1601, "lạc chưa có trước 1600"⟩,
  ⟨"phi lao", 0, "phi lao du nhập thời Pháp; dùng cây bần, cây sú"⟩,
  ⟨"lý trưởng", 0, "chức thời Nguyễn; thời này là xã trưởng"⟩,
  ⟨"phút", 0, "đơn vị giờ tây; dùng khắc, canh, tuần hương"⟩,
  ⟨"mét", 0, "đơn vị tây; dùng sải, trượng, thước, gang"⟩,
  ⟨"Cửa Bắc", 0, "tên thời Nguyễn"⟩,
  ⟨"Trần Khiêm", 0, "tên cũ, nay là Trần Lư"⟩,
  ⟨"Trần Trầm", 0, "tên cũ, nay là Trần Côn"⟩,
  ⟨"Phạm Trầm", 0, "tên cũ, nay là Trần Côn"⟩,
  ⟨"Dương Chấp Nhất", 0, "Toàn thư chỉ ghi tước Trung Hậu hầu; trong văn gọi theo tước"⟩
]

end Tram
