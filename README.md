# nitrogen-web

Nitrogen React web application (Landing Page, Demo Sign-in, Student Dashboard MVP và Keycloak Login Theme).

## Chạy demo độc lập

Ứng dụng mặc định chạy ở chế độ mock độc lập (`VITE_DATA_MODE=mock`) để demo trực tiếp khi chưa bật backend.

```bash
npm install
npm run dev
```

Các đường dẫn chính:

- `http://localhost:5173/` — Trang Landing tiếng Việt tương tác phân tử 3D (NH₃, H₂O, CO₂, CH₄), luyện tập 1 câu/chủ đề và giới thiệu sản phẩm.
- `http://localhost:5173/login` — Màn hình **Đăng nhập bản demo** vào hồ sơ mẫu **Minh Anh**.
- `http://localhost:5173/dashboard` — Trang **Tổng quan** học sinh Hóa học 10 (tiếng Việt).
- `http://localhost:5173/practice/:attemptId` — Trang xem trước câu luyện tập mẫu theo lượt.

## Kiểm thử các trạng thái demo

- **Không tự tạo attempt khi xem Landing:** mở `/`, cuộn trang hoặc đổi phân tử sẽ không ghi attempt mới vào `sessionStorage`. Dữ liệu chỉ được lưu khi bấm **Check answer** và đồng bộ sang `/dashboard`.
- **Thử trạng thái học sinh mới (chưa có lượt đang làm trên `/dashboard`):** mở DevTools Console của tab đang chạy và thực thi:

  ```js
  sessionStorage.setItem('nitrogen.demo.practiceAttempts.v1', '[]');
  location.reload();
  ```

- **Khôi phục dữ liệu demo mặc định:**

  ```js
  sessionStorage.removeItem('nitrogen.demo.practiceAttempts.v1');
  sessionStorage.removeItem('nitrogen.landing.lastTopicId.v1');
  sessionStorage.removeItem('nitrogen.demo.studentSession.v1');
  location.reload();
  ```

- **Chế độ dữ liệu:** xem cấu hình mẫu tại `.env.example` (`VITE_DATA_MODE=mock` hoặc `api`). Khi bật `api` mà chưa tích hợp backend, ứng dụng không âm thầm fallback sang dữ liệu mẫu.

## Custom Keycloak Login Theme

Gói theme đăng nhập tùy chỉnh cho Keycloak nằm tại `keycloak/themes/nitrogen/` (kế thừa parent `keycloak`, giữ nguyên toàn bộ template xác thực bảo mật của Keycloak). Xem hướng dẫn cài đặt vào development realm, kiểm thử và rollback chi tiết tại [keycloak/README.md](./keycloak/README.md).

## Các lệnh kiểm tra

```bash
npm run typecheck
npm test
npm run build
```
