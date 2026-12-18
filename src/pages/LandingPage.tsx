import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HelpSection } from '../components/landing/HelpSection';
import { IntroOverlay, type IntroPhase } from '../components/landing/IntroOverlay';
import {
  LandingHeader,
  type LandingSectionId,
} from '../components/landing/LandingHeader';
import { MoleculeLesson } from '../components/landing/MoleculeLesson';
import {
  computeCenterStageFlip,
  computeFlipTransform,
  type FlipTransform,
} from '../components/landing/moleculeMath';
import { PracticeSection } from '../components/landing/PracticeSection';
import { ValueSection } from '../components/landing/ValueSection';
import { isDemoStudentSignedIn } from '../services/demoSession';
import '../styles/landing.css';

const LANDING_TITLE = 'Nitrogen · Khám phá hình học phân tử và luyện tập Hóa học';

function shouldSkipIntroImmediately(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

export function LandingPage() {
  const [activeSection, setActiveSection] = useState<LandingSectionId>('molecules');
  const [introPhase, setIntroPhase] = useState<IntroPhase>(() =>
    shouldSkipIntroImmediately() ? 'done' : 'logo-reveal',
  );
  const [logoFlip, setLogoFlip] = useState<FlipTransform | null>(null);
  const [stageFlip, setStageFlip] = useState<FlipTransform | null>(null);
  const [captionVisible, setCaptionVisible] = useState(false);

  const headerBrandRef = useRef<HTMLAnchorElement | null>(null);
  const introBrandRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);
  const showcaseTriggeredRef = useRef(false);
  const finishedRef = useRef(shouldSkipIntroImmediately());

  const isSignedIn = isDemoStudentSignedIn();

  const clearIntroSchedulers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    for (const id of rafsRef.current) {
      window.cancelAnimationFrame(id);
    }
    rafsRef.current = [];
  }, []);

  const scheduleTimer = useCallback((delayMs: number, fn: () => void) => {
    const id = window.setTimeout(fn, delayMs);
    timersRef.current.push(id);
  }, []);

  const finishIntroImmediately = useCallback(() => {
    finishedRef.current = true;
    clearIntroSchedulers();
    setCaptionVisible(false);
    setIntroPhase('done');
    document.documentElement.classList.remove('intro-scroll-locked');
    document.body.classList.remove('intro-scroll-locked');
  }, [clearIntroSchedulers]);

  const measureLogoFlip = useCallback((): FlipTransform | null => {
    if (!introBrandRef.current || !headerBrandRef.current) {
      return null;
    }
    const from = introBrandRef.current.getBoundingClientRect();
    const to = headerBrandRef.current.getBoundingClientRect();
    if (from.width <= 0 || to.width <= 0) {
      return null;
    }
    return computeFlipTransform(
      { left: from.left, top: from.top, width: from.width, height: from.height },
      { left: to.left, top: to.top, width: to.width, height: to.height },
    );
  }, []);

  // Chỉ chạy Pha 3 (hiện 3D NH3 giữa màn hình) SAU KHI logo Nitrogen đã đậu xong tại góc trái Navbar
  const startMoleculeShowcaseAfterLogoDock = useCallback(() => {
    if (showcaseTriggeredRef.current || finishedRef.current) {
      return;
    }
    showcaseTriggeredRef.current = true;

    // Nhịp thở 90ms sau khi logo dừng hẳn ở góc trái rồi mới hiện NH3 ở giữa màn hình
    scheduleTimer(90, () => {
      if (finishedRef.current) return;
      setIntroPhase('molecule-showcase');
    });

    scheduleTimer(310, () => {
      if (finishedRef.current) return;
      setCaptionVisible(true);
    });

    // Pha 4: NH3 thu nhỏ lướt vào khung Hero + màn che & nền nguyên tố tan mờ + hiện nội dung Hero
    scheduleTimer(1220, () => {
      if (finishedRef.current) return;
      setIntroPhase('transfer');
    });

    // Pha 5: Hoàn tất, gỡ màn che và mở khóa cuộn trang
    scheduleTimer(2320, () => {
      finishIntroImmediately();
    });
  }, [finishIntroImmediately, scheduleTimer]);

  useEffect(() => {
    document.documentElement.lang = 'vi';
    document.title = LANDING_TITLE;
  }, []);

  // Đo tọa độ thực tế trước paint đầu tiên để đặt NH3 vào đúng giữa màn hình và tính sẵn tọa độ logo đích
  useLayoutEffect(() => {
    if (shouldSkipIntroImmediately()) {
      setIntroPhase('done');
      return;
    }

    window.scrollTo(0, 0);
    document.documentElement.classList.add('intro-scroll-locked');
    document.body.classList.add('intro-scroll-locked');

    if (stageRef.current) {
      const slotRect = stageRef.current.getBoundingClientRect();
      setStageFlip(
        computeCenterStageFlip(
          {
            left: slotRect.left,
            top: slotRect.top,
            width: slotRect.width,
            height: slotRect.height,
          },
          window.innerWidth,
          window.innerHeight,
        ),
      );
    }

    const initialLogoFlip = measureLogoFlip();
    if (initialLogoFlip) {
      setLogoFlip(initialLogoFlip);
    }

    return () => {
      document.documentElement.classList.remove('intro-scroll-locked');
      document.body.classList.remove('intro-scroll-locked');
    };
  }, [measureLogoFlip]);

  // Điều phối chuỗi mở màn tuần tự: Logo giữa -> Logo bay lên Navbar xong -> Hiện 3D NH3 -> Bay vào Hero
  useEffect(() => {
    if (shouldSkipIntroImmediately()) {
      return;
    }

    finishedRef.current = false;
    showcaseTriggeredRef.current = false;

    // Pha 2 (t = 1.05s): Đo lại lần cuối (phòng font vừa tải xong) và bay logo lên góc trái Navbar
    scheduleTimer(1050, () => {
      if (finishedRef.current) return;
      const freshFlip = measureLogoFlip();
      if (freshFlip) {
        setLogoFlip(freshFlip);
      }

      const rafId = window.requestAnimationFrame(() => {
        if (finishedRef.current) return;
        setIntroPhase('logo-fly');
      });
      rafsRef.current.push(rafId);
    });

    // Timer dự phòng kích hoạt Pha 3 đúng sau thời gian bay 820ms + 120ms nếu onTransitionEnd không bắn
    scheduleTimer(1050 + 940, () => {
      startMoleculeShowcaseAfterLogoDock();
    });

    // Failsafe 6.2s phòng trường hợp tab nền trì hoãn timer
    scheduleTimer(6200, () => {
      finishIntroImmediately();
    });

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        finishIntroImmediately();
      }
    };
    window.addEventListener('keydown', handleEscape);

    return () => {
      clearIntroSchedulers();
      window.removeEventListener('keydown', handleEscape);
      document.documentElement.classList.remove('intro-scroll-locked');
      document.body.classList.remove('intro-scroll-locked');
    };
  }, [
    clearIntroSchedulers,
    finishIntroImmediately,
    measureLogoFlip,
    scheduleTimer,
    startMoleculeShowcaseAfterLogoDock,
  ]);

  useEffect(() => {
    const ids: LandingSectionId[] = ['molecules', 'practice', 'about', 'help'];

    function updateCurrentSection() {
      const offset = 120;
      let current: LandingSectionId = 'molecules';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = id;
        }
      }
      setActiveSection(current);
    }

    updateCurrentSection();
    window.addEventListener('scroll', updateCurrentSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateCurrentSection);
    };
  }, []);

  const scrollToSection = useCallback((sectionId: LandingSectionId) => {
    const target = document.getElementById(sectionId);
    if (!target) {
      return;
    }
    setActiveSection(sectionId);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  function handleBackToTop(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  const hideChromeDuringIntro =
    introPhase === 'logo-reveal' ||
    introPhase === 'logo-fly' ||
    introPhase === 'molecule-showcase';

  return (
    <div id="top" className="landing-page">
      <IntroOverlay
        phase={introPhase}
        logoFlip={logoFlip}
        captionVisible={captionVisible}
        introBrandRef={introBrandRef}
        onLogoDocked={startMoleculeShowcaseAfterLogoDock}
        onSkip={finishIntroImmediately}
      />

      <LandingHeader
        activeSection={activeSection}
        isSignedIn={isSignedIn}
        brandRef={headerBrandRef}
        introHidden={hideChromeDuringIntro}
        onNavigateSection={scrollToSection}
      />

      <main id="main-content">
        <MoleculeLesson
          introPhase={introPhase}
          stageFlip={stageFlip}
          stageRef={stageRef}
          onJumpToPractice={() => scrollToSection('practice')}
        />
        <PracticeSection isSignedIn={isSignedIn} />
        <ValueSection isSignedIn={isSignedIn} />
        <HelpSection />
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <span className="landing-footer-brand">Nitrogen</span>

          <div className="landing-footer-links">
            <a
              href="#top"
              className="landing-footer-link"
              onClick={handleBackToTop}
            >
              Lên đầu trang
            </a>
            <a
              href="https://github.com/nitrogen-nit/nitrogen-web"
              target="_blank"
              rel="noreferrer"
              className="landing-footer-link"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
