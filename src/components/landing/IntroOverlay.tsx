import type { RefObject } from 'react';
import { IntroChemistryBackdrop } from './IntroChemistryBackdrop';

interface IntroOverlayProps {
  isOpen: boolean;
  curtainRef: RefObject<HTMLDivElement | null>;
  introBrandRef: RefObject<HTMLDivElement | null>;
  captionRef: RefObject<HTMLParagraphElement | null>;
  onSkip: () => void;
}

export function IntroOverlay({
  isOpen,
  curtainRef,
  introBrandRef,
  captionRef,
  onSkip,
}: IntroOverlayProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={curtainRef}
      id="nitrogen-intro-curtain"
      className="intro-curtain"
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

      {/* Vị trí và tỷ lệ của thẻ ngoài được điều khiển trực tiếp 60fps bằng rAF */}
      <div
        ref={introBrandRef}
        className="intro-brand"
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
        ref={captionRef}
        className="intro-caption"
        aria-hidden="true"
      >
        <span>NH₃</span>
        <span className="intro-caption-rule" />
        <span>Hóa học trực quan 3D</span>
      </p>
    </div>
  );
}
