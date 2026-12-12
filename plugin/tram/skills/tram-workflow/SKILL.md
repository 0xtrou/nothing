---
name: tram-workflow
description: Quy trình viết cuốn tiểu thuyết chương hồi "Trầm" (Trần Côn, 1525–1601, Nam–Bắc triều và Trịnh–Nguyễn). Dùng mỗi khi viết, sửa, lên dàn ý, thêm nhân vật, thêm hồi, hoặc soát văn cho cuốn Trầm (thư mục tram/). Bắt buộc theo thứ tự: Lean kiểm logic trước (skill tram-lean), rồi văn phong và vốn từ, rồi cốt truyện (biên kịch và đạo diễn), rồi mới viết hồi.
---

# Trầm · Quy trình

Tác giả đã chốt quy trình này. Làm đúng thứ tự, không nhảy bước.

## Bước 0 · Lean trước (skill `tram-lean`)

- **Mọi thay đổi về bối cảnh và cốt truyện đi vào mô hình Lean ở `tram/lean/` trước**, rồi mới vào `bien-kich.md`, `dao-dien.md`, `dan-y.md`, rồi mới vào văn. Ví dụ: thêm người, đổi năm sinh, năm mất, thêm cảnh, đổi hồi, trao đồ vật, ai biết bí mật gì.
- `lake build` phải qua: hai định lý `khongConLoi`, `khongChoCu` được chứng minh. `lake exe kiemtra` phải trả về 0.
- Lỗi nào là quyết định của tác giả thì không tự sửa văn cho qua. Ghi nó vào `choTacGia` và hỏi tác giả.

## Bước 1 · Văn phong và vốn từ (trước khi viết bất cứ câu nào)

- Đọc `tram/nghien-cuu/01-van-phong-va-von-tu.md`.
- Nguồn học là **các tác phẩm đoạt Nobel có bản dịch tiếng Việt uy tín** trước (Mạc Ngôn – Trần Đình Hiến, Sholokhov – Nguyễn Thụy Ứng, Andrić – Nguyễn Hiến Lê, Pamuk – Phạm Viêm Phương, Márquez – Nguyễn Trung Đức và cộng sự, Hemingway – Nguyễn Vĩnh, Hồ Thể Tần / Lê Huy Bắc, Ishiguro – An Lý, Kawabata – Chu Việt…), rồi tới mẫu chương hồi tiếng Việt (*Tam quốc diễn nghĩa* bản Phan Kế Bính, *Hoàng Lê nhất thống chí*).
- Khi gặp một loại cảnh mới (vây thành, xử án, hôn lễ, đi biển…), tra thêm: tác phẩm nào trong tủ sách làm cảnh ấy hay nhất, kỹ thuật là gì. Ghi bổ sung vào tài liệu bước 1, có nguồn. Kiểm tên dịch giả bằng tìm kiếm, không ghi theo trí nhớ.
- Không chép văn của bản dịch nào. Học kỹ thuật, viết câu của mình.
- Soát vốn từ theo thời: bảng "Từ và vật phải tránh" (ngô, khoai lang, ớt, phi lao, lý trưởng, phút, mét…).

## Bước 2 · Cốt truyện: biên kịch và đạo diễn

- Đọc `tram/nghien-cuu/02-the-gioi.md` (thế giới, sử liệu đã kiểm), `tram/bien-kich.md` (tuyến nhân vật) và `tram/dao-dien.md` (nhịp, cảnh lớn, hình ảnh).
- **Câu chuyện là góc nhìn để kể về thế giới ấy.** Mỗi tuyến nhân vật mở một cửa sổ vào một tầng của nước Nam thế kỷ XVI (triều đình, quân lính, dân chài, người buôn trầm, đàn bà, phe Mạc…).
- **Mỗi nhân vật là một tuyến hoàn chỉnh**: muốn gì, cần gì, vết thương, bí mật, điểm đổi, kết cục. Nhân vật phụ cũng có lối ra của riêng mình, không biến mất giữa chừng.
- **Bám sát lịch sử làm tư liệu:** sự kiện, nhân vật, phong tục, đồ vật, địa danh đều lấy từ cái có thật và ghi nguồn trong `tram/nghien-cuu/02-the-gioi.md` (sử liệu) và `03-chat-lieu.md` (phong tục, đồ vật, đời sống). Mỗi hồi phải có ít nhất một đồ vật hoặc phong tục có thật, có nguồn, làm việc trong cảnh (không chỉ để trang trí). Chưa tìm được nguồn thì tra trước, chưa có nguồn thì không viết như sự thật.
- **Chất liệu phải cụ thể**, như chuyện Lưu Bị xưng dòng Trung Sơn Tĩnh vương: một cái tên, một năm, một đồ vật, một lời tâu có thật mà người đọc tra được. Họ Trần của nhân vật chính dựa trên chuyện Trần Cảo năm 1516 (xem `tram/bien-kich.md`, mục "Dòng máu họ Trần").
- Sự kiện thật giữ đúng mốc sử. Chỗ sử im lặng là chỗ tiểu thuyết chen vào, và người kể nói rõ là sử không chép.
- Đổi cốt truyện thì sửa ba tài liệu trên trước, rồi mới sửa hồi.

## Bước 3 · Viết hồi

- Mỗi hồi có thẻ cảnh trong `tram/dao-dien.md` trước khi viết: tuyến nào, góc nhìn nào, cảnh hành động nào, đồng hồ nào, vật nào, câu treo cuối.
- Quy ước chương hồi và mười hai kỹ thuật: tài liệu bước 1.
- **Chất liệu vào văn theo skill `tram-thuy-mac`**: một nét đậm, còn lại để trắng; không tả lời, không để nhân vật đọc hồ sơ cho nhau nghe.
- Câu dễ hiểu ngay lần đọc đầu; kết cảnh bằng hình ảnh, không bằng bài học (sở thích chung của tác giả, xem `book/review/wording-review.md`).
- Viết xong: chạy `lake exe kiemtra` (soát văn: sai thời, "dó bầu", chất liệu, con số, can chi); tự đọc lại cả hồi; soát mốc sử với `02-the-gioi.md`; cập nhật bảng liên tục trong `bien-kich.md` cho khớp mô hình Lean.

## Tệp

- `tram/README-vi.md` lời giới thiệu · `tram/dan-y.md` dàn ý 30 hồi
- `tram/nghien-cuu/` bước 1 và tư liệu thế giới · `tram/bien-kich.md` · `tram/dao-dien.md`
- `tram/hoi-vi/NN.md` các hồi
- `tram/lean/` mô hình Lean của toàn bộ bối cảnh và cốt truyện
