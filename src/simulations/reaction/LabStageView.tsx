import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { LabStage, type StageState } from './stage/labStage';

interface LabStageViewProps extends StageState {
  label: string;
  /** Lời thoại của nhà bác học. */
  line: string;
  /** Bấm vào bong bóng thoại để nghe lại câu đó; bỏ trống khi đang tắt giọng nói. */
  onSpeak?: () => void;
  stageRef: RefObject<LabStage | null>;
  /** Các bảng nổi trên cảnh: phần đoán, mô hình hạt, kết quả. */
  children: ReactNode;
}

export function LabStageView({ label, line, onSpeak, stageRef, children, ...state }: LabStageViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<StageState>(state);
  const [isUnsupported, setIsUnsupported] = useState(false);

  useEffect(() => {
    stateRef.current = state;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    let stage: LabStage;
    try {
      stage = new LabStage(canvas);
    } catch {
      setIsUnsupported(true);
      return;
    }
    stageRef.current = stage;

    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isVisible = true;
    let frameId = 0;
    let canLower = true;
    let slowFrames = 0;
    let last = 0;
    const draw = (now: number) => {
      const elapsed = now - last;
      last = now;
      if (isVisible) {
        // Dưới ~35 khung hình/giây liên tục thì giảm độ phân giải; bỏ qua lúc tab vừa quay lại.
        slowFrames = elapsed > 28 && elapsed < 250 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (canLower && slowFrames > 30) {
          canLower = stage.lowerQuality();
          slowFrames = 0;
        }
        stage.render(stateRef.current, isStill ? 0 : now / 1000);
      }
      frameId = requestAnimationFrame(draw);
    };
    const resizeObserver = new ResizeObserver(([entry]) => {
      stage.resize(entry.contentRect.width, entry.contentRect.height);
    });
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      stage.dispose();
      stageRef.current = null;
    };
  }, [stageRef]);

  return (
    <div className="lab-canvas-wrap">
      {isUnsupported ? (
        <p className="lab-unsupported">
          Trình duyệt này chưa bật WebGL nên không hiển thị được cảnh 3D. Bạn vẫn xem được mô hình
          hạt và kết quả.
        </p>
      ) : (
        <canvas ref={canvasRef} className="lab-canvas" role="img" aria-label={label} />
      )}
      {onSpeak ? (
        <button type="button" className="lab-speech" title="Nghe câu này" onClick={onSpeak}>
          {line}
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M3 7.5h3L10.5 4v12L6 12.5H3z" fill="currentColor" />
            <path d="M13 7.2a4 4 0 0 1 0 5.6M15.2 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      ) : (
        <p className="lab-speech">{line}</p>
      )}
      {children}
    </div>
  );
}
