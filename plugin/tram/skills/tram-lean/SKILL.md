---
name: tram-lean
description: Mô hình Lean 4 kiểm soát logic toàn bộ bối cảnh và cốt truyện cuốn "Trầm" (tram/lean/). Dùng TRƯỚC mọi thay đổi về nhân vật, năm tháng, sự kiện, hồi, đồ vật, bí mật (ai biết gì), và SAU khi viết hoặc sửa một hồi để soát văn. Bước 0 của tram-workflow.
---

# Trầm · Lean trước

Tác giả đã chốt: **từ nay mọi việc đi từ Lean trước** để kiểm soát logic của toàn bộ bối cảnh và cốt truyện. Lean không chấm văn hay dở. Lean giữ cho thế giới không tự mâu thuẫn.

## Chạy

```bash
# cài một lần cho mỗi máy, nếu chưa có ~/.elan
curl -sSfL https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y --default-toolchain none
export PATH=$HOME/.elan/bin:$PATH
cd tram/lean
lake build          # chứng minh định lý: cốt truyện không phạm luật
lake exe kiemtra    # in báo cáo và soát văn ../hoi-vi/*.md; mã 1 nếu có lỗi
```

## Tệp và việc của từng tệp

| Tệp | Chứa gì |
|---|---|
| `Tram/CoBan.lean` | kiểu `Nguoi`, `Nguon` (sử / truyền thuyết / hư cấu), can chi |
| `Tram/NhanVat.lean` | năm sinh, năm mất, thật hay hư cấu |
| `Tram/Hoi.lean` | 30 hồi, khoảng năm của mỗi hồi, hồi nào đã viết |
| `Tram/SuKien.lean` | mọi cảnh: hồi, năm, ai có mặt, ai chết, ai giết, ai đánh, ai làm việc công khai, nguồn; trạng thái giả liệt, giả lú; cột mốc "lần đầu" |
| `Tram/DoVat.lean` | đồ vật xuyên suốt: ai giữ từ năm nào; cảnh nào ai dùng vật |
| `Tram/HieuBiet.lean` | bí mật: ai biết từ hồi nào; cảnh nào dùng bí mật; ai không bao giờ được biết |
| `Tram/LoiKe.lean` | tuổi, khoảng năm, can chi mà văn nói ra; câu văn chứa các con số ấy |
| `Tram/ChatLieu.lean` | chất liệu có thật từng hồi (có nguồn, có năm); bảng từ sai thời |
| `Tram/KiemTra.lean` | các luật, danh sách `choTacGia`, hai định lý |
| `Main.lean` | soát văn các hồi đã viết |

## Luật đang kiểm

1. Ai có mặt, đánh, giết, làm việc công khai thì phải đang sống.
2. Chết đúng năm mất, mỗi người chết một lần.
3. Người thật chết theo sử có nguồn, không do tay người hư cấu. Cảnh ghi là sử thì phải có nguồn.
4. Bảng hồi liền mạch; mỗi cảnh nằm trong khoảng năm của hồi mình.
5. Người đánh nhau 15–70 tuổi; người hư cấu có mặt không quá 90 tuổi.
6. Đang giả liệt, giả lú thì không làm việc trước thiên hạ.
7. Cột mốc "lần đầu" (Côn lần đầu giết người ở hồi 8, không sớm hơn).
8. Tuổi, khoảng năm, can chi văn nói ra khớp với năm sinh và lịch.
9. Đồ vật: lịch giữ theo thứ tự; người giữ không chết khi vật còn trong tay; ai dùng vật phải đang giữ.
10. Ai biết gì: dùng bí mật sau khi biết; có bí mật không bao giờ lộ tới người nào đó; không biết điều gì khi đã chết.
11. Hồi đã viết có chất liệu có thật, có nguồn, không sớm hơn năm vật ấy có.
12. Văn (trong `kiemtra`): khung chương hồi; từ sai thời; "dó" phải là "dó bầu"; chất liệu đã khai phải có trong văn; câu có con số đã kiểm phải còn nguyên; năm can chi nào xuất hiện cũng phải đã khai.

## Cách làm việc

- **Đổi cốt truyện:** sửa dữ liệu Lean trước. Build. Lỗi nào lộ ra thì sửa tiếp trong Lean hoặc trong ý đồ cốt truyện, rồi mới cập nhật `bien-kich.md`, `dao-dien.md`, `dan-y.md`.
- **Viết hồi mới:** thêm cảnh vào `SuKien.lean`, đồ vật vào `DoVat.lean`, bí mật vào `HieuBiet.lean`, chất liệu vào `ChatLieu.lean`. Đặt `daViet := true` cho hồi trong `Hoi.lean`. Mỗi tuổi, khoảng năm, can chi trong văn thì khai ở `LoiKe.lean`, kèm câu trích.
- **Lỗi là quyết định của tác giả** (đổi kết cục, đổi tuổi, đổi năm một biến cố lớn): không tự quyết. Ghi vào `choTacGia` (mã lỗi, mô tả), báo tác giả kèm các phương án. Định lý `khongChoCu` buộc xóa mục ấy khi lỗi đã được giải.
- **Thêm luật mới** khi gặp một loại mâu thuẫn mới: viết hàm `luat…` trong `KiemTra.lean`, nối vào `tatCaLoi`.
- Không dùng `sorry`. Không tắt định lý cho build qua.
