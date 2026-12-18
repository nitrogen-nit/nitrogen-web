import { Link, useLocation } from 'react-router-dom';
import type { StudentProfile } from '../types/practice';

interface NavbarProps {
  profile: StudentProfile;
}

export function Navbar({ profile }: NavbarProps) {
  const location = useLocation();
  const isPracticeRoute = location.pathname.startsWith('/practice');
  const isTopicsAnchor =
    location.pathname === '/dashboard' && location.hash === '#topics';
  const isOverviewActive = !isPracticeRoute && !isTopicsAnchor;
  const isPracticeActive = isPracticeRoute || isTopicsAnchor;

  function handleTopicsClick() {
    const target = document.getElementById('topics');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-left">
          <Link to="/dashboard" className="navbar-brand" aria-label="Nitrogen — Tổng quan">
            <img
              src="/logo_nitrogen.png"
              alt=""
              width={28}
              height={28}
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
          </nav>
        </div>

        <div className="navbar-profile" aria-label={`Tài khoản ${profile.fullName}`}>
          <span className="navbar-avatar" aria-hidden="true">
            {profile.initials}
          </span>
          <span className="navbar-user-name">{profile.fullName}</span>
        </div>
      </div>
    </header>
  );
}

