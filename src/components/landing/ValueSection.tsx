import { Link } from 'react-router-dom';

interface ValueSectionProps {
  isSignedIn: boolean;
}

export function ValueSection({ isSignedIn }: ValueSectionProps) {
  return (
    <section
      id="about"
      className="landing-section landing-value"
      aria-labelledby="value-heading"
    >
      <div className="landing-container">
        <div className="landing-section-header">
          <h2 id="value-heading" className="landing-h2">
            Học Hóa học 10 trực quan cùng Nitrogen
          </h2>
          <p className="landing-section-lead">
            Kết hợp mô hình phân tử 3D với bài luyện tập bám sát từng chủ đề để bạn hiểu bản chất liên kết thay vì học thuộc lòng.
          </p>
        </div>

        <div className="value-grid">
          <article className="value-card">
            <div className="value-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="10" r="3.5" stroke="#1E8E5A" strokeWidth="1.75" />
                <line x1="9.3" y1="12.2" x2="5.5" y2="16.5" stroke="#5D6873" strokeWidth="1.6" />
                <line x1="14.7" y1="12.2" x2="18.5" y2="16.5" stroke="#5D6873" strokeWidth="1.6" />
                <line x1="12" y1="13.5" x2="12" y2="19.5" stroke="#5D6873" strokeWidth="1.6" />
                <circle cx="4.5" cy="17.5" r="2" fill="#1F5F99" />
                <circle cx="19.5" cy="17.5" r="2" fill="#1F5F99" />
                <circle cx="12" cy="20.5" r="2" fill="#1F5F99" />
              </svg>
            </div>
            <h3 className="value-card-title">Quan sát cấu trúc 3D trực tiếp</h3>
            <p className="value-card-body">
              Tự xoay NH₃, H₂O, CO₂ và CH₄ ngay trên trình duyệt để thấy rõ vai trò của cặp electron tự do lên hình dạng phân tử.
            </p>
          </article>

          <article className="value-card">
            <div className="value-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="3.5" y="4" width="17" height="16" stroke="#1F5F99" strokeWidth="1.6" />
                <path d="M8 12.2L10.7 14.8L16.2 9.2" stroke="#1E8E5A" strokeWidth="1.8" strokeLinecap="square" />
              </svg>
            </div>
            <h3 className="value-card-title">Phản hồi ngay kèm giải thích ngắn</h3>
            <p className="value-card-body">
              Mỗi câu hỏi đều chỉ rõ đáp án đúng, phân biệt lựa chọn sai và nêu ngắn gọn lý do hóa học giúp ghi nhớ bền hơn.
            </p>
          </article>

          <article className="value-card">
            <div className="value-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M4 6.5H20M4 12H15M4 17.5H12" stroke="#1F5F99" strokeWidth="1.7" />
                <path d="M16.5 15.5L20 18L16.5 20.5V15.5Z" fill="#1E8E5A" />
              </svg>
            </div>
            <h3 className="value-card-title">Luyện tập liền mạch theo chủ đề</h3>
            <p className="value-card-body">
              Vào bảng Tổng quan học sinh để theo dõi bài đang làm dở và tiếp tục đúng lượt trước trên cả laptop lẫn điện thoại.
            </p>
          </article>
        </div>

        <div className="value-cta-band">
          <div className="value-cta-copy">
            <h3 className="value-cta-title">Bắt đầu phiên học thử Hóa học 10 ngay</h3>
            <p className="value-cta-text">
              Trải nghiệm đầy đủ bảng Tổng quan học sinh với hồ sơ mẫu Minh Anh — không cần đăng ký hay mật khẩu.
            </p>
          </div>
          <Link
            to={isSignedIn ? '/dashboard' : '/login'}
            className="landing-btn-primary"
          >
            {isSignedIn ? 'Vào bảng Tổng quan →' : 'Trải nghiệm bản demo →'}
          </Link>
        </div>
      </div>
    </section>
  );
}

