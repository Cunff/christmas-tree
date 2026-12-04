# A Christmas Wish — 3D Gesture Tree

Một trải nghiệm cây thông Noel 3D tương tác chạy trên trình duyệt, có thể triển khai trực tiếp bằng GitHub Pages.

## Tính năng
- Cây thông 3D với 28.000 hạt sáng GPU shader, đồ trang trí, dây đèn, ngôi sao và tuyết rơi.
- Điều khiển camera bằng cử chỉ tay: nắm tay để gom hạt, xòe tay để bung hạt, di chuyển tay để xoay, OK để tạo hiệu ứng điều ước.
- Thêm ảnh kỷ niệm, phóng to ảnh khi nhấn.
- Tùy chỉnh lời chúc, toàn màn hình và chế độ ẩn giao diện.
- Xoay bằng chuột/chạm và zoom bằng con lăn.
- Camera được xử lý ngay trong trình duyệt; ảnh tải lên không được gửi đến máy chủ.

## Chạy thử
Vì ES Modules và quyền camera, hãy chạy qua máy chủ HTTP/HTTPS, không mở `index.html` bằng cách nhấp đúp.

Ví dụ với Python:
```bash
python -m http.server 8000
```
Mở `http://localhost:8000`.

Hoặc dùng VS Code Live Server. Camera hoạt động trên `localhost` hoặc website HTTPS; hãy cho phép quyền camera khi trình duyệt hỏi.

## Triển khai GitHub Pages
1. Tạo repository mới trên GitHub.
2. Tải toàn bộ nội dung thư mục này lên nhánh `main` (giữ nguyên cấu trúc).
3. Vào **Settings → Pages**.
4. Ở **Build and deployment**, chọn **Deploy from a branch**.
5. Chọn branch `main`, folder `/ (root)`, nhấn **Save**.
6. Chờ GitHub Actions hoàn tất. Website sẽ có dạng `https://TEN-GITHUB.github.io/TEN-REPOSITORY/`.

Repo đã kèm workflow `.github/workflows/pages.yml` để triển khai tự động bằng GitHub Pages Actions. Nếu dùng workflow này, vào Settings → Pages và chọn **GitHub Actions** ở phần Build and deployment.

## Phụ thuộc
- Three.js 0.160.0 (ES Module, CDN)
- MediaPipe Tasks Vision 0.10.14 (CDN) và model Hand Landmarker (Google-hosted)
- Google Fonts (Cormorant Garamond, Manrope)

Cần Internet để tải các thư viện/model ở lần chạy đầu. Không có backend và không cần npm build.

## Điều khiển
| Cử chỉ | Tác dụng |
|---|---|
| Nắm tay | Gom hạt thành cây |
| Xòe tay | Bung hạt ra |
| Di chuyển tay ngang | Xoay cây |
| OK | Hiệu ứng điều ước |
| Kéo chuột / chạm | Xoay góc nhìn |
| Con lăn | Zoom |

## Ghi chú
Đây là một triển khai độc lập lấy cảm hứng từ trải nghiệm cây thông 3D và điều khiển bằng cử chỉ. Không chứa mã nguồn hoặc tài sản độc quyền của repository tham khảo. Tên, hình ảnh và mã nguồn gốc thuộc về chủ sở hữu tương ứng.
