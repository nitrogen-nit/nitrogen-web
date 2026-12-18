import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { enterDemoStudentSession } from '../services/demoSession';
import { getDataMode } from '../services/practiceRepository';
import '../styles/landing.css';

export function DemoSignInPage() {
  const navigate = useNavigate();
  const isMockMode = getDataMode() === 'mock';

  useEffect(() => {
    document.documentElement.lang = 'vi';
    document.title = 'Đăng nhập bản demo · Nitrogen';
  }, []);

  function handleContinueDemo() {
    enterDemoStudentSession();
    navigate('/dashboard');
  }

  return (
    <div className="demo-login-page">
      <header className="landing-header">
        <div className="landing-container landing-header-inner">
          <div className="landing-header-left">
            <Link to="/" className="landing-brand" aria-label="Nitrogen — Trang chủ">
              <img
                src="/n-inverse.svg"
                alt=""
                width={30}
                height={30}
                className="landing-brand-mark"
              />
              <span>Nitrogen</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="demo-login-main">
        <div className="demo-login-column landing-enter">
          {isMockMode ? (
            <>
              <h1 className="demo-login-title">Đăng nhập bản demo</h1>
              <p className="demo-login-copy">
                Mở bảng Tổng quan Hóa học 10 với hồ sơ học sinh mẫu. Các câu trả
                lời bạn vừa kiểm tra sẽ được giữ nguyên trong tab trình duyệt này.
              </p>

              <button
                type="button"
                className="landing-btn-primary demo-login-submit"
                onClick={handleContinueDemo}
              >
                Tiếp tục với tài khoản Minh Anh
              </button>

              <p className="demo-login-note">Không cần tài khoản hay mật khẩu.</p>
            </>
          ) : (
            <>
              <h1 className="demo-login-title">Đăng nhập vào Nitrogen</h1>
              <p className="demo-login-copy">
                Chế độ API thật sử dụng cổng xác thực Keycloak của hệ thống.
                Đăng nhập bản demo đã được tắt trong chế độ này.
              </p>
            </>
          )}

          <div className="demo-login-footer">
            <Link to="/" className="landing-secondary-link">
              Quay lại trang chủ Nitrogen
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
