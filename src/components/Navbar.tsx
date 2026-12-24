import { Link, useLocation, useNavigate } from 'react-router-dom';
import { leaveDemoStudentSession } from '../services/demoSession';
import { getDataMode } from '../services/practiceRepository';
import type { StudentProfile } from '../types/practice';

interface NavbarProps {
  profile: StudentProfile;
}

export function Navbar({ profile }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const isPracticeRoute = location.pathname.startsWith('/practice');
  const isLabRoute = location.pathname.startsWith('/lab');
  const isElementsRoute = location.pathname.startsWith('/elements');
  const isTopicsAnchor =
    location.pathname === '/dashboard' && location.hash === '#topics';
  const isOverviewActive = !isPracticeRoute && !isLabRoute && !isElementsRoute && !isTopicsAnchor;
  const isPracticeActive = isPracticeRoute || isTopicsAnchor;
  const isDemoMode = getDataMode() === 'mock';

  function handleTopicsClick() {
    const target = document.getElementById('topics');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleDemoSignOut() {
    leaveDemoStudentSession();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-left">
          <Link to="/" className="navbar-brand" aria-label="Nitrogen — Trang chủ">
            <img
              src="/n-inverse.svg"
              alt=""
              width={30}
              height={30}
              className="nav-logo-img"
            />
            <span>Nitrogen</span>
          </Link>

          <nav className="navbar-links" aria-label="Điều hướng chính">
            <Link
              to="/dashboard"
              className={`navbar-link${isOverviewActive ? ' navbar-link-active' : ''}`}
              aria-current={isOverviewActive ? 'page' : undefined}
            >
              Tổng quan
            </Link>
            <Link
              to="/dashboard#topics"
              onClick={handleTopicsClick}
              className={`navbar-link${isPracticeActive ? ' navbar-link-active' : ''}`}
              aria-current={isPracticeActive ? 'page' : undefined}
            >
              Luyện tập
            </Link>
            <Link
              to="/lab"
              className={`navbar-link${isLabRoute ? ' navbar-link-active' : ''}`}
              aria-current={isLabRoute ? 'page' : undefined}
            >
              Thí nghiệm
            </Link>
            <Link
              to="/elements"
              className={`navbar-link${isElementsRoute ? ' navbar-link-active' : ''}`}
              aria-current={isElementsRoute ? 'page' : undefined}
            >
              Bảng tuần hoàn
            </Link>
          </nav>
        </div>

        <div className="navbar-profile" aria-label={`Tài khoản ${profile.fullName}`}>
          <span className="navbar-avatar" aria-hidden="true">
            {profile.initials}
          </span>
          <span className="navbar-user-name">{profile.fullName}</span>
          {isDemoMode && (
            <button
              type="button"
              className="navbar-signout-btn"
              onClick={handleDemoSignOut}
            >
              Đăng xuất
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

