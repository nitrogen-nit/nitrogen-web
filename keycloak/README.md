# Theme đăng nhập Nitrogen cho Keycloak

Đây là custom Keycloak login theme dành cho trải nghiệm học sinh Nitrogen. Theme kế thừa trực tiếp template chuẩn `keycloak`, giữ nguyên toàn bộ cơ chế bảo mật, form xác thực, MFA và luồng đăng nhập của Keycloak; chỉ tùy biến giao diện (`nitrogen.css`), bộ chữ `IBM Plex Sans`, logo sáng trên nền than (`n-inverse.svg`) và nhãn tiếng Việt.

## Cài đặt vào development realm

1. Đảm bảo bản phân phối Keycloak đang dùng có parent login theme là `keycloak`. Ghi lại tên theme hiện tại để có thể khôi phục khi cần.
2. Sao chép (hoặc mount volume nếu chạy Docker) toàn bộ thư mục `themes/nitrogen` vào thư mục `themes` của Keycloak (ví dụ `/opt/keycloak/themes/nitrogen/login/theme.properties`).
3. Trong Keycloak Admin Console, chọn test realm:
   - Vào **Realm settings → Themes**, chọn **nitrogen** ở mục **Login theme** rồi lưu lại (giữ nguyên các theme account, admin và email).
   - Vào **Realm settings → Localization**, bật **Internationalization**, thêm **vi** vào danh sách Supported locales và đặt **Default locale** là **vi** (theme cũng đã đặt sẵn chuỗi tiếng Việt trong cả `messages_vi.properties` và `messages_en.properties` để hiển thị tiếng Việt ngay cả khi chưa bật Localization).
4. Mở cửa sổ ẩn danh và chạy luồng đăng nhập mới từ ứng dụng phát triển để kiểm tra trên đúng phiên bản Keycloak của nhóm.

## Kiểm tra sau khi gắn theme

- Xác nhận thanh header `#343D46` sát mép, logo `n-inverse.svg`, font `IBM Plex Sans`, tiêu đề **Đăng nhập vào Nitrogen** và nút **Đăng nhập** (`#1F5F99`) tải đầy đủ, không có asset 404.
- Kiểm tra focus bàn phím, responsive di động, hiển thị mật khẩu, nhập sai tài khoản, quên mật khẩu, MFA/passkey (nếu bật) và đăng xuất.

## Khôi phục (Rollback)

Chọn lại login theme trước đó trong **Realm settings → Themes**, lưu lại và thử mở lại màn hình đăng nhập. Chỉ xóa thư mục `themes/nitrogen` khi không còn realm/client nào tham chiếu tới.

## Tài nguyên đi kèm

- Font local `IBM Plex Sans` (`Plex-400.woff`, `Plex-700.woff`) kèm giấy phép SIL Open Font License trong `resources/fonts/`.
- Logo `resources/img/n-inverse.svg` tối ưu tương phản cho thanh header `#343D46`.
