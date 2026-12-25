import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HelpSection } from '../components/landing/HelpSection';
import { IntroOverlay } from '../components/landing/IntroOverlay';
import {
  LandingHeader,
  type LandingSectionId,
} from '../components/landing/LandingHeader';
import { MoleculeLesson } from '../components/landing/MoleculeLesson';
import {
  computeCenterStageFlip,
  computeFlipTransform,
  INTRO_TIMINGS,
  sampleIntroTimeline,
  type FlipTransform,
  type IntroTimelinePhase,
  type IntroTimelineSample,
} from '../components/landing/moleculeMath';
import { PracticeSection } from '../components/landing/PracticeSection';
import { ValueSection } from '../components/landing/ValueSection';
import { LabShowcase } from '../components/LabShowcase';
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
  const [introPhase, setIntroPhase] = useState<IntroTimelinePhase>(() =>
    shouldSkipIntroImmediately() ? 'done' : 'logo-reveal',
  );

  const curtainRef = useRef<HTMLDivElement | null>(null);
  const headerBrandRef = useRef<HTMLAnchorElement | null>(null);
  const introBrandRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLParagraphElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const logoFlipRef = useRef<FlipTransform | null>(null);
  const stageFlipRef = useRef<FlipTransform | null>(null);
  const introRafRef = useRef<number | null>(null);
  const finishedRef = useRef(shouldSkipIntroImmediately());

  const isSignedIn = isDemoStudentSignedIn();

  const clearStageInlineStyles = useCallback(() => {
    if (stageRef.current) {
      stageRef.current.style.transform = '';
      stageRef.current.style.opacity = '';
      stageRef.current.style.pointerEvents = '';
    }
  }, []);

  const finishIntroImmediately = useCallback(() => {
    finishedRef.current = true;
    if (introRafRef.current !== null) {
      window.cancelAnimationFrame(introRafRef.current);
      introRafRef.current = null;
    }
    clearStageInlineStyles();
    document.documentElement.classList.remove('intro-scroll-locked');
    document.body.classList.remove('intro-scroll-locked');
    setIntroPhase('done');
  }, [clearStageInlineStyles]);

  const measureLogoFlipFromNaturalCenter = useCallback((): FlipTransform | null => {
    const introEl = introBrandRef.current;
    const headerEl = headerBrandRef.current;
    if (!introEl || !headerEl) {
      return null;
    }

    const prevTransform = introEl.style.transform;
    introEl.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
    const from = introEl.getBoundingClientRect();
    const to = headerEl.getBoundingClientRect();
    introEl.style.transform = prevTransform;

    if (from.width <= 0 || to.width <= 0) {
      return null;
    }
    return computeFlipTransform(
      { left: from.left, top: from.top, width: from.width, height: from.height },
      { left: to.left, top: to.top, width: to.width, height: to.height },
    );
  }, []);

  const applyTimelineFrame = useCallback((sample: IntroTimelineSample) => {
    const logoFlip = logoFlipRef.current;
    const stageFlip = stageFlipRef.current;

    if (introBrandRef.current) {
      if (logoFlip && sample.logoFlightProgress > 0) {
        const p = sample.logoFlightProgress;
        const dx = logoFlip.dx * p;
        const dy = logoFlip.dy * p;
        const scale = 1 + (logoFlip.scale - 1) * p;
        introBrandRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0px) scale(${scale})`;
      } else {
        introBrandRef.current.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
      }
    }

    if (stageRef.current) {
      if (stageFlip) {
        const remain = 1 - sample.moleculeFlightProgress;
        const dx = stageFlip.dx * remain;
        const dy = stageFlip.dy * remain;
        const scale = 1 + (stageFlip.scale - 1) * remain;
        stageRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0px) scale(${scale})`;
      }
      stageRef.current.style.opacity = String(sample.moleculeOpacity);
      stageRef.current.style.pointerEvents = 'none';
    }

    if (curtainRef.current) {
      curtainRef.current.style.opacity = String(sample.curtainOpacity);
      curtainRef.current.style.pointerEvents =
        sample.phase === 'transfer' ? 'none' : 'auto';
    }

    if (captionRef.current) {
      captionRef.current.style.opacity = String(sample.captionOpacity);
      const lift = (1 - sample.captionOpacity) * 10;
      captionRef.current.style.transform = `translate(-50%, ${lift}px)`;
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = 'vi';
    document.title = LANDING_TITLE;
  }, []);

  // Đo tọa độ thực tế và áp khung t = 0 trước paint đầu tiên (không nháy, không lệ thuộc CSS transition)
  useLayoutEffect(() => {
    if (shouldSkipIntroImmediately()) {
      setIntroPhase('done');
      return;
    }

    window.scrollTo(0, 0);
    document.documentElement.classList.add('intro-scroll-locked');
    document.body.classList.add('intro-scroll-locked');

    if (stageRef.current) {
      stageRef.current.style.transform = '';
      const slotRect = stageRef.current.getBoundingClientRect();
      stageFlipRef.current = computeCenterStageFlip(
        {
          left: slotRect.left,
          top: slotRect.top,
          width: slotRect.width,
          height: slotRect.height,
        },
        window.innerWidth,
        window.innerHeight,
      );
    }

    logoFlipRef.current = measureLogoFlipFromNaturalCenter();
    applyTimelineFrame(sampleIntroTimeline(0));

    return () => {
      document.documentElement.classList.remove('intro-scroll-locked');
      document.body.classList.remove('intro-scroll-locked');
      clearStageInlineStyles();
    };
  }, [applyTimelineFrame, clearStageInlineStyles, measureLogoFlipFromNaturalCenter]);

  // Một vòng lặp requestAnimationFrame duy nhất điều khiển toàn bộ chuỗi mở màn:
  // tạm dừng tự động nếu tab ở nền và đảm bảo logo lên vị trí xong 100% mới hiện NH3.
  useEffect(() => {
    if (shouldSkipIntroImmediately()) {
      return;
    }

    finishedRef.current = false;
    let elapsedMs = 0;
    let lastNow: number | null = null;
    let measuredBeforeFlight = false;
    let lastPhase: IntroTimelinePhase = 'logo-reveal';

    const tick = (now: number) => {
      if (finishedRef.current) {
        return;
      }

      if (document.visibilityState !== 'visible') {
        lastNow = null;
        introRafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      if (lastNow === null) {
        lastNow = now;
      }

      const dt = Math.min(40, Math.max(0, now - lastNow));
      lastNow = now;
      elapsedMs += dt;

      // Đo lại tọa độ logo đích ngay thời điểm bắt đầu bay (sau khi webfont đã sẵn sàng)
      if (!measuredBeforeFlight && elapsedMs >= INTRO_TIMINGS.logoFlyStartMs) {
        measuredBeforeFlight = true;
        const freshFlip = measureLogoFlipFromNaturalCenter();
        if (freshFlip) {
          logoFlipRef.current = freshFlip;
        }
      }

      const sample = sampleIntroTimeline(elapsedMs);
      applyTimelineFrame(sample);

      if (sample.phase !== lastPhase) {
        lastPhase = sample.phase;
        if (!sample.done) {
          setIntroPhase(sample.phase);
        }
      }

      if (sample.done) {
        finishIntroImmediately();
        return;
      }

      introRafRef.current = window.requestAnimationFrame(tick);
    };

    introRafRef.current = window.requestAnimationFrame(tick);

    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') {
        lastNow = null;
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        finishIntroImmediately();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('keydown', handleEscape);

    return () => {
      if (introRafRef.current !== null) {
        window.cancelAnimationFrame(introRafRef.current);
        introRafRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('keydown', handleEscape);
      document.documentElement.classList.remove('intro-scroll-locked');
      document.body.classList.remove('intro-scroll-locked');
      clearStageInlineStyles();
    };
  }, [
    applyTimelineFrame,
    clearStageInlineStyles,
    finishIntroImmediately,
    measureLogoFlipFromNaturalCenter,
  ]);

  useEffect(() => {
    const ids: LandingSectionId[] = ['molecules', 'lab', 'practice', 'about', 'help'];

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
        isOpen={introPhase !== 'done'}
        curtainRef={curtainRef}
        introBrandRef={introBrandRef}
        captionRef={captionRef}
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
          stageRef={stageRef}
          onJumpToPractice={() => scrollToSection('practice')}
        />
        <section id="lab" className="landing-lab" aria-labelledby="lab-heading">
          <div className="landing-container">
            <h2 id="lab-heading" className="landing-h2">
              Vào phòng thí nghiệm
            </h2>
            <p className="landing-section-lead">Tự tay làm phản ứng cùng nhà bác học, không cần đăng nhập.</p>
            <LabShowcase />
          </div>
        </section>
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
