import { useEffect, useRef, type RefObject } from 'react';
import type { LabStage } from '../stage/labStage';
import { holdHandlers } from './AmountPanel';
import type { AddKind } from './amounts';

interface PourSpotProps {
  kind: AddKind;
  isPouring: boolean;
  /** Chưa cho gì vào cốc thì hiện chữ hướng dẫn. */
  showsHint: boolean;
  stageRef: RefObject<LabStage | null>;
  onPour: (isPouring: boolean) => void;
  onAdd: (amount: number) => void;
}

const FORMS = { solution: 'solution', gas: 'gas', piece: 'lump' } as const;

/** Vòng sáng quanh tay nhà bác học: bấm giữ ngay trong cảnh để rót. Bàn phím dùng các nút trong bảng. */
export function PourSpot({ kind, isPouring, showsHint, stageRef, onPour, onAdd }: PourSpotProps) {
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId = 0;
    const place = () => {
      const anchors = stageRef.current?.grabAnchors(FORMS[kind]);
      if (anchors && spotRef.current) {
        spotRef.current.style.transform = `translate(${anchors.item.x}px, ${anchors.item.y}px)`;
      }
      frameId = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frameId);
  }, [kind, stageRef]);

  const { onPointerDown, onPointerUp, onPointerCancel, onContextMenu } = holdHandlers(onPour);
  return (
    <div className="lab-hands" aria-hidden="true">
      <div
        ref={spotRef}
        className="lab-grab lab-pour-spot"
        data-active={isPouring}
        onPointerDown={kind === 'piece' ? (event) => event.button === 0 && onAdd(1) : onPointerDown}
        onPointerUp={kind === 'piece' ? undefined : onPointerUp}
        onPointerCancel={kind === 'piece' ? undefined : onPointerCancel}
        onContextMenu={onContextMenu}
      >
        <span className="lab-grab-ring" />
        {showsHint && (
          <span className="lab-grab-hint">{kind === 'piece' ? 'Bấm để thả từng viên' : 'Giữ để rót, thả là dừng'}</span>
        )}
      </div>
    </div>
  );
}
