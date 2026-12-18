import type { RefObject } from 'react';
import { IntroChemistryBackdrop } from './IntroChemistryBackdrop';
import type { FlipTransform } from './moleculeMath';

export type IntroPhase =
  | 'logo-reveal'
  | 'logo-fly'
  | 'molecule-showcase'
  | 'transfer'
  | 'done';

interface IntroOverlayProps {
  phase: IntroPhase;
  logoFlip: FlipTransform | null;
  captionVisible: boolean;
  introBrandRef: RefObject<HTMLDivElement | null>;
  onLogoDocked: () => void;
  onSkip: () => void;
}

export function IntroOverlay({
  phase,
  logoFlip,
  captionVisible,
  introBrandRef,
  onLogoDocked,
  onSkip,
}: IntroOverlayProps) {
  if (phase === 'done') {
    return null;
  }

  const shouldFlyToHeader =
    phase === 'logo-fly' ||
    phase === 'molecule-showcase' ||
    phase === 'transfer';
  const isDissolving = phase === 'transfer';

  const brandStyle: React.CSSProperties =
    shouldFlyToHeader && logoFlip
      ? {
          transform: `translate3d(${logoFlip.dx}px, ${logoFlip.dy}px, 0) scale(${logoFlip.scale})`,
        }
      : {
          transform: 'translate3d(0px, 0px, 0px) scale(1)',
        };

  function handleBrandTransitionEnd(event: React.TransitionEvent<HTMLDivElement>) {
    if (
      phase === 'logo-fly' &&
      event.target === event.currentTarget &&
      event.propertyName === 'transform'
    ) {
      onLogoDocked();
    }
  }

  return (
    <div
      id="nitrogen-intro-curtain"
      className={`intro-curtain${isDissolving ? ' intro-curtain-dissolve' : ''}`}
      aria-label="Màn hình mở đầu Nitrogen"
    >
      <IntroChemistryBackdrop />

      <button
        type="button"
        className="intro-skip-btn"
        onClick={onSkip}
      >
        Bỏ qua →
      </button>

      {/* Thẻ ngoài chỉ giữ transform FLIP để không xung đột với animation quét nét bên trong */}
      <div
        ref={introBrandRef}
        className="intro-brand"
        style={brandStyle}
        onTransitionEnd={handleBrandTransitionEnd}
        aria-hidden="true"
      >
        <div className="intro-brand-inner">
          <img
            src="/n-inverse.svg"
            alt=""
            width={75}
            height={75}
            className="intro-brand-mark"
          />
          <span className="intro-brand-text">Nitrogen</span>
        </div>
      </div>

      <p
        className={`intro-caption${captionVisible && !isDissolving ? ' intro-caption-visible' : ''}`}
        aria-hidden="true"
      >
        <span>NH₃</span>
        <span className="intro-caption-rule" />
        <span>Hóa học trực quan 3D</span>
      </p>
    </div>
  );
}
