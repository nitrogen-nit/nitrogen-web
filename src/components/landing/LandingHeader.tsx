import { useEffect, useRef, useState, type RefObject } from 'react';
import { Link } from 'react-router-dom';

export type LandingSectionId = 'molecules' | 'lab' | 'practice' | 'about' | 'help';

interface LandingHeaderProps {
  activeSection: LandingSectionId;
  isSignedIn: boolean;
  brandRef?: RefObject<HTMLAnchorElement | null>;
  introHidden?: boolean;
  onNavigateSection: (sectionId: LandingSectionId) => void;
}

const SECTION_LINKS: Array<{ id: LandingSectionId; label: string }> = [
  { id: 'molecules', label: 'Phân tử' },
  { id: 'lab', label: 'Thí nghiệm' },
  { id: 'practice', label: 'Luyện tập' },
  { id: 'about', label: 'Giới thiệu' },
  { id: 'help', label: 'Hướng dẫn' },
];

export function LandingHeader({
  activeSection,
  isSignedIn,
  brandRef,
  introHidden = false,
  onNavigateSection,
}: LandingHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node | null;
      if (
        target &&
        headerRef.current &&
        !headerRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [menuOpen]);

  function handleSectionClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    sectionId: LandingSectionId,
  ) {
    event.preventDefault();
    setMenuOpen(false);
    onNavigateSection(sectionId);
  }

  return (
    <header ref={headerRef} className="landing-header">
      <a href="#main-content" className="skip-link">
        Chuyển tới nội dung chính
      </a>

      <div className="landing-container landing-header-inner">
        <div className="landing-header-left">
          <Link
            ref={brandRef}
            to="/"
            className="landing-brand"
            aria-label="Nitrogen — Trang chủ"
          >
            <img
              src="/n-inverse.svg"
              alt=""
              width={30}
              height={30}
              className="landing-brand-mark"
            />
            <span>Nitrogen</span>
          </Link>

          <nav
            className={`landing-nav-desktop landing-reveal-item${introHidden ? ' landing-reveal-hidden' : ''}`}
            aria-label="Các mục trên trang"
          >
            {SECTION_LINKS.map((item) => {
              const isCurrent = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`landing-nav-link${isCurrent ? ' landing-nav-link-active' : ''}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  onClick={(event) => handleSectionClick(event, item.id)}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div
          className={`landing-header-right landing-reveal-item${introHidden ? ' landing-reveal-hidden' : ''}`}
        >
          <button
            ref={menuButtonRef}
            type="button"
            className="landing-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'Đóng' : 'Menu'}
          </button>

          {isSignedIn ? (
            <Link to="/dashboard" className="landing-auth-link">
              Tổng quan
            </Link>
          ) : (
            <Link to="/login" className="landing-auth-link">
              Đăng nhập
            </Link>
          )}
        </div>
      </div>

      {menuOpen && (
        <div
          id="landing-mobile-menu"
          ref={menuPanelRef}
          className="landing-mobile-menu"
        >
          <nav className="landing-container landing-mobile-nav" aria-label="Các mục trên trang">
            {SECTION_LINKS.map((item) => {
              const isCurrent = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`landing-mobile-link${isCurrent ? ' landing-mobile-link-active' : ''}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  onClick={(event) => handleSectionClick(event, item.id)}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
