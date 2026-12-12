import Tram
/-!
# `lake exe kiemtra`

1. In kết quả các luật cốt truyện (đã được định lý trong `Tram.KiemTra` chứng minh khi build).
2. Soát văn các hồi đã viết trong `../hoi-vi/`:
   khung chương hồi, từ sai thời, chữ "dó" phải là "dó bầu" (trừ "giấy dó"),
   chất liệu có thật phải có mặt, câu văn chứa con số đã kiểm phải còn nguyên,
   năm can chi nào xuất hiện cũng phải nằm trong danh sách đã kiểm.
Trả mã 1 nếu có lỗi.
-/
open Tram

def laNgat (c : Char) : Bool :=
  c.isWhitespace || ".,;:!?—–-()[]*\"'“”‘’…/>|#_`".toList.contains c

def tachTu (s : String) : Array String := Id.run do
  let mut out : Array String := #[]
  let mut cur := ""
  for c in s.toList do
    if laNgat c then
      if cur != "" then out := out.push cur
      cur := ""
    else
      cur := cur.push c
  if cur != "" then out := out.push cur
  return out

/-- Văn đã tách từ, nối bằng một dấu cách, có cách hai đầu, để tìm cụm từ trọn chữ. -/
def chuanHoa (s : String) : String := " " ++ " ".intercalate (tachTu s).toList ++ " "

def coCum (van cum : String) : Bool :=
  ((chuanHoa van).splitOn (chuanHoa cum)).length > 1

def tenTep (h : Nat) : String :=
  s!"../hoi-vi/{if h < 10 then "0" else ""}{h}.md"

def soatHoi (h : Hoi) : IO (List String) := do
  let duong := tenTep h.so
  let van ← IO.FS.readFile duong
  let tu := tachTu van
  let mut loi : List String := []
  -- khung chương hồi
  unless van.startsWith "# Hồi" do
    loi := loi ++ [s!"{duong}: không mở bằng tên hồi"]
  unless coCum van "hồi sau sẽ rõ" || coCum van "hồi sau phân giải" do
    loi := loi ++ [s!"{duong}: thiếu câu treo cuối hồi"]
  -- từ sai thời
  for t in tuSaiThoi do
    if coCum van t.cum && (t.duocTu == 0 || h.tu < t.duocTu) then
      loi := loi ++ [s!"{duong}: có chữ '{t.cum}': {t.vi}"]
  -- dó phải là dó bầu
  for i in [0:tu.size] do
    if tu[i]! == "dó" && tu.getD (i+1) "" != "bầu" && tu.getD (i-1) "" != "giấy" then
      loi := loi ++ [s!"{duong}: chữ 'dó' đứng một mình (cây cho trầm là dó bầu; dó là cây giấy)"]
  -- chất liệu
  for c in chatLieu.filter (·.hoi == h.so) do
    unless coCum van c.tu do
      loi := loi ++ [s!"{duong}: chất liệu '{c.tu}' đã khai mà văn không có"]
  -- con số đã kiểm
  for (hh, cum) in trichVan do
    if hh == h.so && !coCum van cum then
      loi := loi ++ [s!"{duong}: câu có con số đã kiểm '{cum}' không còn trong văn; sửa lại Tram/LoiKe.lean"]
  -- can chi
  for i in [0:tu.size] do
    if can.contains tu[i]! && chi.contains (tu.getD (i+1) "") then
      let ten := tu[i]! ++ " " ++ tu[i+1]!
      unless noiCanChi.any (·.2.1 == ten) do
        loi := loi ++ [s!"{duong}: năm '{ten}' chưa được khai và kiểm trong Tram/LoiKe.lean"]
  return loi

def main : IO UInt32 := do
  IO.println "== Cốt truyện =="
  for l in tatCaLoi do
    let cho := choTacGia.find? (·.1 == l.ma)
    match cho with
    | some (_, ghi) => IO.println s!"  [chờ tác giả] {l.noiDung}\n      ↳ {ghi}"
    | none => IO.println s!"  [LỖI] {l.noiDung}"
  IO.println s!"  {loiConLai.length} lỗi, {choTacGia.length} chỗ chờ tác giả quyết"
  IO.println "== Văn các hồi đã viết =="
  let mut tong := loiConLai.length
  for h in cacHoi.filter (·.daViet) do
    let loi ← soatHoi h
    for l in loi do IO.println s!"  [LỖI] {l}"
    tong := tong + loi.length
    if loi.isEmpty then IO.println s!"  hồi {h.so}: sạch"
  return (if tong == 0 then 0 else 1)
