import { useEffect, useRef, useState } from 'react';
import type { ChemicalElement } from '../../chemistry/elements';
import { AtomStage } from './atomStage';

export function AtomView({ element }: { element: ChemicalElement }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState<AtomStage | null>(null);
  const [isUnsupported, setIsUnsupported] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    let created: AtomStage;
    try {
      created = new AtomStage(canvas);
    } catch {
      setIsUnsupported(true);
      return;
    }
    setStage(created);
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    const draw = (now: number) => {
      created.render(isStill ? 0 : now / 1000);
      frameId = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(([entry]) => {
      created.resize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(canvas);
    frameId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      created.dispose();
    };
  }, []);

  useEffect(() => {
    stage?.show(element.z, Number(element.mass.replace(/[()]/g, '')), element.shells);
  }, [stage, element]);

  if (isUnsupported) {
    return <p className="atom-unsupported">Trình duyệt này chưa bật WebGL nên không hiển thị được mô hình 3D.</p>;
  }
  return (
    <canvas
      ref={canvasRef}
      className="atom-canvas"
      role="img"
      aria-label={`Mô hình nguyên tử ${element.name}: ${element.shells.length} lớp electron, lần lượt ${element.shells.join(', ')}`}
    />
  );
}
