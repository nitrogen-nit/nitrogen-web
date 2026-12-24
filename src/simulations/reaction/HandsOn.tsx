import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import type { Additive } from './chemicals';
import { ADD_START } from './reactionEngine';
import type { LabStage } from './stage/labStage';

interface HandsOnProps {
  form: Additive['form'];
  progress: number;
  stageRef: RefObject<LabStage | null>;
  /** Kéo món đang cầm tới gần cốc: tiến trình đi theo tay. */
  onDrag: (progress: number) => void;
  /** Đang đổ hay không. Thả tay giữa chừng thì ngừng đổ. */
  onPour: (isPouring: boolean) => void;
}

const HINTS: Record<Additive['form'], string> = {
  solution: 'Kéo tới cốc, giữ để rót',
  powder: 'Kéo tới cốc, giữ để đổ',
  strip: 'Kéo thả vào cốc',
  nugget: 'Kéo thả vào cốc',
  lump: 'Kéo thả vào cốc',
  wire: 'Kéo vào ngọn lửa',
  gas: 'Nhấn giữ để mở khí',
};
const ARRIVED = 0.94;
const RETURN_MS = 260;
/** Lúc tay bác học tới nơi trong mô phỏng. */
const REACH_END = ADD_START - 0.01;

/** Tay trong cảnh đi theo đường cong 3s² − 2s³; hai hàm này đổi qua lại để món đồ bám đúng con trỏ. */
function shareAt(progress: number): number {
  const s = Math.min(1, progress / REACH_END);
  return s * s * (3 - 2 * s);
}

function progressAt(share: number): number {
  return (0.5 - Math.sin(Math.asin(1 - 2 * share) / 3)) * REACH_END;
}

/** Lớp phủ để học sinh tự tay đưa hóa chất vào cốc. */
export function HandsOn({ form, progress, stageRef, onDrag, onPour }: HandsOnProps) {
  const grabRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const targetRef = useRef<SVGCircleElement>(null);
  const dragRef = useRef<{ x: number; y: number; from: number } | null>(null);
  const isPouringRef = useRef(false);
  const returnRef = useRef(0);
  const mustHold = form === 'solution' || form === 'powder' || form === 'gas';
  const hasArrived = shareAt(progress) >= ARRIVED;

  // Vòng sáng bám theo món đồ trong cảnh 3D, kể cả khi học sinh xoay góc nhìn.
  useEffect(() => {
    let frameId = 0;
    const place = () => {
      const anchors = stageRef.current?.grabAnchors(form);
      if (anchors && grabRef.current) {
        const { item, to } = anchors;
        grabRef.current.style.transform = `translate(${item.x}px, ${item.y}px)`;
        const lift = Math.min(item.y, to.y) - 46;
        lineRef.current?.setAttribute('d', `M${item.x} ${item.y} Q${(item.x + to.x) / 2} ${lift} ${to.x} ${to.y}`);
        targetRef.current?.setAttribute('cx', String(to.x));
        targetRef.current?.setAttribute('cy', String(to.y));
      }
      frameId = requestAnimationFrame(place);
    };
    place();
    return () => {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(returnRef.current);
    };
  }, [form, stageRef]);

  function pour(isPouring: boolean) {
    if (isPouringRef.current !== isPouring) {
      isPouringRef.current = isPouring;
      onPour(isPouring);
    }
  }

  function handleDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    cancelAnimationFrame(returnRef.current);
    dragRef.current = { x: event.clientX, y: event.clientY, from: shareAt(progress) };
    if (form === 'gas' || hasArrived) {
      pour(true);
    }
  }

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const anchors = stageRef.current?.grabAnchors(form);
    if (!drag || !anchors || isPouringRef.current) {
      return;
    }
    const alongX = anchors.to.x - anchors.from.x;
    const alongY = anchors.to.y - anchors.from.y;
    const moved = (event.clientX - drag.x) * alongX + (event.clientY - drag.y) * alongY;
    const share = Math.min(1, Math.max(0, drag.from + moved / (alongX ** 2 + alongY ** 2)));
    if (share >= ARRIVED) {
      pour(true);
    } else {
      onDrag(progressAt(share));
    }
  }

  function handleUp() {
    if (!dragRef.current) {
      return;
    }
    dragRef.current = null;
    if (isPouringRef.current) {
      // Vật rắn đã thả thì rơi luôn; chất lỏng, bột và khí thì ngừng lại.
      if (mustHold) {
        pour(false);
      }
      return;
    }
    // Thả tay khi chưa tới cốc: đưa món đồ về chỗ cũ.
    const start = performance.now();
    const back = (now: number) => {
      const left = 1 - Math.min(1, (now - start) / RETURN_MS);
      onDrag(progress * left);
      if (left > 0) {
        returnRef.current = requestAnimationFrame(back);
      }
    };
    returnRef.current = requestAnimationFrame(back);
  }

  return (
    <div className="lab-hands" aria-hidden="true">
      {form !== 'gas' && !hasArrived && (
        <svg>
          <path ref={lineRef} />
          <circle ref={targetRef} r="26" />
        </svg>
      )}
      <div
        ref={grabRef}
        className="lab-grab"
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
      >
        <span className="lab-grab-ring" />
        <span className="lab-grab-hint">{hasArrived && mustHold ? 'Giữ tiếp để đổ hết' : HINTS[form]}</span>
      </div>
    </div>
  );
}
