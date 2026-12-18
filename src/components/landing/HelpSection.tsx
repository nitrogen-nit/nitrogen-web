export function HelpSection() {
  return (
    <section
      id="help"
      className="landing-section landing-help"
      aria-labelledby="help-heading"
    >
      <div className="landing-container landing-help-inner">
        <h2 id="help-heading" className="landing-h2">
          Cách dùng Nitrogen
        </h2>

        <div className="help-list">
          <details className="help-item">
            <summary className="help-summary">
              Làm sao để xoay và đặt lại góc nhìn mô hình phân tử?
            </summary>
            <div className="help-answer">
              <p>
                Bạn có thể nhấn giữ và kéo chuột trực tiếp trên mô hình, hoặc vuốt
                ngang trên màn hình cảm ứng mà không làm cản trở thao tác cuộn trang.
                Khi dùng bàn phím, nhấn Tab để chọn mô hình, dùng các phím mũi tên
                để xoay và nhấn phím Home hoặc nút Đặt lại góc nhìn để trở về góc ban đầu.
              </p>
            </div>
          </details>

          <details className="help-item">
            <summary className="help-summary">
              Màu sắc quả cầu, thanh nối và các chấm thể hiện điều gì?
            </summary>
            <div className="help-answer">
              <p>
                Quả cầu màu xanh lục là nguyên tử nitrogen, màu trắng là hydrogen,
                màu đỏ là oxygen và màu xám đậm là carbon. Một thanh nối biểu diễn
                liên kết đơn, hai thanh song song biểu diễn liên kết đôi, còn các
                cặp chấm xanh biểu diễn cặp electron tự do. Kích thước và độ dài mang
                tính minh họa để làm rõ cấu trúc hình học.
              </p>
            </div>
          </details>

          <details className="help-item">
            <summary className="help-summary">
              Các đáp án tôi vừa kiểm tra được lưu trong bao lâu?
            </summary>
            <div className="help-answer">
              <p>
                Các câu trả lời bạn đã kiểm tra được lưu tạm trong tab trình duyệt
                hiện tại ngay cả khi tải lại trang và tự động đồng bộ sang bảng Tổng
                quan demo. Khi đóng tab, dữ liệu tạm của phiên demo sẽ được xóa.
              </p>
            </div>
          </details>

          <details className="help-item">
            <summary className="help-summary">
              Đăng nhập bản demo mở ra những gì?
            </summary>
            <div className="help-answer">
              <p>
                Đăng nhập bản demo mở bảng Tổng quan Hóa học 10 với hồ sơ học sinh
                mẫu (Minh Anh) mà không cần tạo tài khoản hay nhập mật khẩu. Hồ sơ
                mẫu chỉ phục vụ xem trước giao diện và không truy cập vào dữ liệu
                học sinh thật.
              </p>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
