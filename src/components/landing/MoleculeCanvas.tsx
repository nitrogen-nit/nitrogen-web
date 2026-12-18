import { useCallback, useEffect, useRef } from 'react';
import {
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MOLECULES,
  projectPoint,
  sampleDragInertia,
  sampleViewTransition,
  type ElementSymbol,
  type MoleculeDefinition,
  type MoleculeId,
  type ProjectedPoint,
  type ViewAngles,
  type ViewTransition,
} from './moleculeMath';

export type CanvasIntroMode = 'hidden' | 'showcase' | 'docking' | 'done';

interface MoleculeCanvasProps {
  moleculeId: MoleculeId;
  showExplanation: boolean;
  hasManualRotation: boolean;
  resetCounter: number;
  introMode?: CanvasIntroMode;
  onManualRotate: () => void;
  onReset: () => void;
}

interface ElementPalette {
  highlight: string;
  mid: string;
  shadow: string;
  stroke: string;
}

const ELEMENT_PALETTES: Record<ElementSymbol, ElementPalette> = {
  N: {
    highlight: '#7CE4B4',
    mid: '#1E8E5A',
    shadow: '#0E482E',
    stroke: '#125335',
  },
  H: {
    highlight: '#FFFFFF',
    mid: '#EEF3F7',
    shadow: '#B9C6D3',
    stroke: '#8D9CA9',
  },
  O: {
    highlight: '#F49797',
    mid: '#C83737',
    shadow: '#771A1A',
    stroke: '#8B2222',
  },
  C: {
    highlight: '#84909D',
    mid: '#3F4954',
    shadow: '#191E24',
    stroke: '#252C34',
  },
};

const REVEAL_DURATION_MS = 480;
const SWITCH_DURATION_MS = 300;
const INERTIA_DURATION_MS = 260;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function drawBondStick(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  thickness: number,
) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 1) {
    return;
  }
  const nx = -dy / len;
  const ny = dx / len;

  const grad = ctx.createLinearGradient(
    (ax + bx) / 2 - nx * thickness,
    (ay + by) / 2 - ny * thickness,
    (ax + bx) / 2 + nx * thickness,
    (ay + by) / 2 + ny * thickness,
  );
  grad.addColorStop(0, '#B9C4CF');
  grad.addColorStop(0.45, '#7E8B98');
  grad.addColorStop(1, '#586470');

  ctx.save();
  ctx.strokeStyle = grad;
  ctx.lineWidth = thickness;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.restore();
}

function drawSphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  element: ElementSymbol,
) {
  const palette = ELEMENT_PALETTES[element];
  const lightX = cx - radius * 0.34;
  const lightY = cy - radius * 0.36;

  const grad = ctx.createRadialGradient(
    lightX,
    lightY,
    radius * 0.1,
    cx,
    cy,
    radius,
  );
  grad.addColorStop(0, palette.highlight);
  grad.addColorStop(0.55, palette.mid);
  grad.addColorStop(1, palette.shadow);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = palette.stroke;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(
    cx - radius * 0.3,
    cy - radius * 0.34,
    radius * 0.24,
    radius * 0.14,
    -0.55,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle =
    element === 'H' ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.32)';
  ctx.fill();
  ctx.restore();
}

function drawHydrogenPlane(
  ctx: CanvasRenderingContext2D,
  pts: [ProjectedPoint, ProjectedPoint, ProjectedPoint],
  revealAlpha: number,
) {
  const [p1, p2, p3] = pts;
  ctx.save();
  ctx.globalAlpha = revealAlpha;
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(31, 95, 153, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(31, 95, 153, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.restore();
}

function drawHydrogenPlaneCallout(
  ctx: CanvasRenderingContext2D,
  pts: [ProjectedPoint, ProjectedPoint, ProjectedPoint],
  revealAlpha: number,
) {
  const [p1, p2, p3] = pts;
  const targetX = p1.x * 0.56 + p2.x * 0.28 + p3.x * 0.16;
  const targetY = p1.y * 0.56 + p2.y * 0.28 + p3.y * 0.16;

  const labelText = 'Mặt phẳng H';
  const labelX = Math.min(LOGICAL_WIDTH - 132, Math.max(targetX + 52, 412));
  const labelY = Math.min(LOGICAL_HEIGHT - 28, Math.max(targetY + 54, 396));

  ctx.save();
  ctx.globalAlpha = revealAlpha;
  ctx.strokeStyle = '#1F5F99';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(labelX - 8, labelY - 4);
  ctx.lineTo(targetX, targetY);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(targetX, targetY, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#1F5F99';
  ctx.fill();

  ctx.font = '700 15px "IBM Plex Sans", system-ui, sans-serif';
  ctx.fillStyle = '#1F5F99';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, labelX, labelY - 4);
  ctx.restore();
}

function drawOpeningLabels(
  ctx: CanvasRenderingContext2D,
  projectedAtoms: Array<{
    atom: MoleculeDefinition['atoms'][number];
    proj: ProjectedPoint;
    radius: number;
  }>,
  labelAlpha: number,
) {
  if (labelAlpha <= 0.01) {
    return;
  }

  ctx.save();
  ctx.globalAlpha = labelAlpha;
  ctx.font = '700 16px "IBM Plex Sans", system-ui, sans-serif';
  ctx.fillStyle = '#212529';
  ctx.textBaseline = 'middle';

  for (const item of projectedAtoms) {
    if (!item.atom.openingLabel) {
      continue;
    }

    const isCenter =
      item.atom.position.x === 0 &&
      item.atom.position.y === 0 &&
      item.atom.position.z === 0;
    const dirX = isCenter ? -1 : item.proj.x >= LOGICAL_WIDTH / 2 ? 1 : -1;
    const dirY = isCenter ? -1 : item.proj.y >= LOGICAL_HEIGHT / 2 ? 0.55 : -0.55;

    const startX = item.proj.x + dirX * (item.radius + 4);
    const startY = item.proj.y + dirY * (item.radius * 0.72);
    const endX = startX + dirX * 22;
    const endY = startY + dirY * 14;

    ctx.strokeStyle = '#5D6873';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.textAlign = dirX > 0 ? 'left' : 'right';
    ctx.fillText(item.atom.openingLabel, endX + dirX * 6, endY);
  }

  ctx.restore();
}

function drawAngleAnnotation(
  ctx: CanvasRenderingContext2D,
  molecule: MoleculeDefinition,
  projected: ProjectedPoint[],
  revealAlpha: number,
) {
  if (!molecule.angleAnnotation) {
    return;
  }

  const { text, atomA, vertex, atomB } = molecule.angleAnnotation;
  const v = projected[vertex];
  const a = projected[atomA];
  const b = projected[atomB];

  const angA = Math.atan2(a.y - v.y, a.x - v.x);
  const angB = Math.atan2(b.y - v.y, b.x - v.x);

  ctx.save();
  ctx.globalAlpha = revealAlpha;
  if (molecule.id === 'co2') {
    ctx.strokeStyle = 'rgba(31, 95, 153, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(a.x, v.y - 68);
    ctx.lineTo(b.x, v.y - 68);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 15px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillStyle = '#1F5F99';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(text, v.x, v.y - 76);
  } else {
    let diff = angB - angA;
    while (diff <= -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;

    const arcRadius = 56;
    ctx.strokeStyle = '#1F5F99';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(v.x, v.y, arcRadius, angA, angA + diff, diff < 0);
    ctx.stroke();

    const mid = angA + diff / 2;
    const lx = v.x + Math.cos(mid) * (arcRadius + 26);
    const ly = v.y + Math.sin(mid) * (arcRadius + 26);

    ctx.font = '700 15px "IBM Plex Sans", system-ui, sans-serif';
    ctx.fillStyle = '#1F5F99';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, lx, ly);
  }
  ctx.restore();
}

function renderMoleculeScene(
  ctx: CanvasRenderingContext2D,
  molecule: MoleculeDefinition,
  view: ViewAngles,
  showExplanation: boolean,
  revealAlpha: number,
  scaleMultiplier = 1,
  openingLabelAlpha = 1,
) {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const scale = (molecule.id === 'co2' ? 162 : 148) * scaleMultiplier;
  const projected = molecule.atoms.map((atom) =>
    projectPoint(atom.position, view, LOGICAL_WIDTH, LOGICAL_HEIGHT, scale),
  );

  if (showExplanation && molecule.hydrogenPlaneIndices) {
    const [i1, i2, i3] = molecule.hydrogenPlaneIndices;
    drawHydrogenPlane(ctx, [projected[i1], projected[i2], projected[i3]], revealAlpha);
  }

  if (showExplanation && molecule.id === 'ch4') {
    const pairs: Array<[number, number]> = [
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 3],
      [2, 4],
      [3, 4],
    ];
    ctx.save();
    ctx.globalAlpha = revealAlpha;
    ctx.strokeStyle = 'rgba(31, 95, 153, 0.25)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    for (const [i, j] of pairs) {
      ctx.beginPath();
      ctx.moveTo(projected[i].x, projected[i].y);
      ctx.lineTo(projected[j].x, projected[j].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 1. Vẽ liên kết trước theo chiều sâu
  const bondEntries = molecule.bonds
    .map((bond) => {
      const a = projected[bond.from];
      const b = projected[bond.to];
      return { bond, a, b, depth: (a.z + b.z) / 2 };
    })
    .sort((u, v) => u.depth - v.depth);

  for (const { bond, a, b } of bondEntries) {
    const avgPersp = ((a.perspective + b.perspective) / 2) * scaleMultiplier;
    if (bond.order === 2) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * 6.5 * avgPersp;
      const ny = (dx / len) * 6.5 * avgPersp;
      drawBondStick(ctx, a.x + nx, a.y + ny, b.x + nx, b.y + ny, 6.5 * avgPersp);
      drawBondStick(ctx, a.x - nx, a.y - ny, b.x - nx, b.y - ny, 6.5 * avgPersp);
    } else {
      drawBondStick(ctx, a.x, a.y, b.x, b.y, 9.5 * avgPersp);
    }
  }

  // 2. Sắp xếp quả cầu nguyên tử và cặp e tự do theo chiều sâu
  type RenderItem =
    | {
        kind: 'atom';
        z: number;
        atom: MoleculeDefinition['atoms'][number];
        proj: ProjectedPoint;
        radius: number;
      }
    | { kind: 'dot'; z: number; proj: ProjectedPoint };

  const items: RenderItem[] = molecule.atoms.map((atom, index) => ({
    kind: 'atom',
    z: projected[index].z,
    atom,
    proj: projected[index],
    radius: atom.radius * projected[index].perspective * scaleMultiplier,
  }));

  if (showExplanation) {
    for (const pair of molecule.lonePairs) {
      for (const dotPos of pair.dots) {
        const proj = projectPoint(dotPos, view, LOGICAL_WIDTH, LOGICAL_HEIGHT, scale);
        items.push({ kind: 'dot', z: proj.z, proj });
      }
    }
  }

  items.sort((u, v) => u.z - v.z);

  for (const item of items) {
    if (item.kind === 'atom') {
      drawSphere(ctx, item.proj.x, item.proj.y, item.radius, item.atom.element);
    } else {
      ctx.save();
      ctx.globalAlpha = revealAlpha;
      ctx.beginPath();
      ctx.arc(item.proj.x, item.proj.y, 5.2 * item.proj.perspective, 0, Math.PI * 2);
      ctx.fillStyle = '#1E8E5A';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.restore();
    }
  }

  // 3. Chú thích nguyên tử / mặt phẳng H / góc liên kết
  if (!showExplanation) {
    const atomItems = items.filter(
      (item): item is Extract<RenderItem, { kind: 'atom' }> => item.kind === 'atom',
    );
    drawOpeningLabels(ctx, atomItems, openingLabelAlpha);
  } else {
    if (molecule.hydrogenPlaneIndices) {
      const [i1, i2, i3] = molecule.hydrogenPlaneIndices;
      drawHydrogenPlaneCallout(
        ctx,
        [projected[i1], projected[i2], projected[i3]],
        revealAlpha,
      );

      const lpCenter = projectPoint(
        { x: 0, y: 0, z: 0.72 },
        view,
        LOGICAL_WIDTH,
        LOGICAL_HEIGHT,
        scale,
      );
      ctx.save();
      ctx.globalAlpha = revealAlpha;
      ctx.font = '700 14px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillStyle = '#075741';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('Cặp e tự do', lpCenter.x, lpCenter.y - 8);
      ctx.restore();
    }

    if (molecule.angleAnnotation) {
      drawAngleAnnotation(ctx, molecule, projected, revealAlpha);
    }
  }
}

export function MoleculeCanvas({
  moleculeId,
  showExplanation,
  hasManualRotation,
  resetCounter,
  introMode = 'done',
  onManualRotate,
  onReset,
}: MoleculeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewRef = useRef<ViewAngles>({ ...MOLECULES.nh3.defaultView });
  const rafRef = useRef<number | null>(null);
  const interactedRef = useRef<boolean>(false);
  const prevMoleculeRef = useRef<MoleculeId>(moleculeId);
  const prevExplainRef = useRef<boolean>(showExplanation);
  const prevResetRef = useRef<number>(resetCounter);
  const prevIntroModeRef = useRef<CanvasIntroMode>(introMode);
  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number;
    lastX: number;
    lastY: number;
    velX: number;
    velY: number;
    isTouch: boolean;
  } | null>(null);

  const molecule = MOLECULES[moleculeId];

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const drawNow = useCallback(
    (
      explainOverride?: boolean,
      revealAlpha = 1,
      scaleMultiplier = 1,
      labelAlphaOverride?: number,
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(LOGICAL_WIDTH * dpr);
      const targetH = Math.round(LOGICAL_HEIGHT * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const openingLabelAlpha =
        labelAlphaOverride !== undefined
          ? labelAlphaOverride
          : introMode === 'done'
            ? 1
            : 0;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderMoleculeScene(
        ctx,
        MOLECULES[moleculeId],
        viewRef.current,
        explainOverride ?? showExplanation,
        revealAlpha,
        scaleMultiplier,
        openingLabelAlpha,
      );
      ctx.restore();
    },
    [moleculeId, showExplanation, introMode],
  );

  const drawNowRef = useRef(drawNow);
  drawNowRef.current = drawNow;

  const runTransition = useCallback(
    (
      targetView: ViewAngles,
      durationMs: number,
      explainFlag: boolean,
      options?: {
        fadeReveal?: boolean;
        settleScale?: boolean;
        labelAlpha?: number;
        fadeLabelsIn?: boolean;
      },
    ) => {
      stopAnimation();
      const reduced = prefersReducedMotion();
      const transition: ViewTransition = {
        from: { ...viewRef.current },
        to: { ...targetView },
        startTimeMs: performance.now(),
        durationMs,
      };

      if (reduced || durationMs <= 0) {
        viewRef.current = { ...targetView };
        drawNow(explainFlag, 1, 1, options?.labelAlpha ?? (options?.fadeLabelsIn ? 1 : undefined));
        return;
      }

      const tick = (now: number) => {
        const result = sampleViewTransition(transition, now, false);
        viewRef.current = result.view;
        const alpha = options?.fadeReveal
          ? Math.min(1, Math.max(0.15, result.progress))
          : 1;
        const scale = options?.settleScale ? 0.94 + 0.06 * result.progress : 1;
        const labelAlpha = options?.fadeLabelsIn
          ? result.progress
          : options?.labelAlpha;
        drawNow(explainFlag, alpha, scale, labelAlpha);
        if (!result.done) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [drawNow, stopAnimation],
  );

  const runInertia = useCallback(
    (velX: number, velY: number) => {
      if (prefersReducedMotion()) {
        return;
      }
      if (Math.hypot(velX, velY) < 0.0025) {
        return;
      }

      stopAnimation();
      const startView = { ...viewRef.current };
      const startTime = performance.now();

      const tick = (now: number) => {
        const result = sampleDragInertia(
          startView,
          velX,
          velY,
          now - startTime,
          INERTIA_DURATION_MS,
          false,
        );
        viewRef.current = result.view;
        drawNow();
        if (!result.done) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [drawNow, stopAnimation],
  );

  // Vòng đời mount: gắn listener resize và fonts ready
  useEffect(() => {
    drawNowRef.current();

    const handleResize = () => {
      drawNowRef.current();
    };
    window.addEventListener('resize', handleResize);

    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      void document.fonts.ready.then(() => {
        drawNowRef.current();
      });
    }

    return () => {
      stopAnimation();
      window.removeEventListener('resize', handleResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Điều phối trạng thái xoay 3D của phân tử NH3 theo pha mở màn (IntroSequence)
  useEffect(() => {
    const prevMode = prevIntroModeRef.current;
    prevIntroModeRef.current = introMode;

    if (introMode === 'hidden') {
      stopAnimation();
      viewRef.current = {
        rotZ: MOLECULES.nh3.defaultView.rotZ,
        rotX: MOLECULES.nh3.defaultView.rotX + 0.48,
        rotY: MOLECULES.nh3.defaultView.rotY - 0.65,
      };
      drawNow(false, 1, 1, 0);
      return;
    }

    if (introMode === 'showcase') {
      stopAnimation();
      if (prefersReducedMotion()) {
        viewRef.current = { ...MOLECULES.nh3.defaultView };
        drawNow(false, 1, 1, 0);
        return;
      }

      let lastTime = performance.now();
      const spin = (now: number) => {
        const dt = Math.min(50, now - lastTime);
        lastTime = now;
        viewRef.current = {
          rotZ: viewRef.current.rotZ,
          rotX: viewRef.current.rotX - dt * 0.00018,
          rotY: viewRef.current.rotY + dt * 0.00085,
        };
        drawNow(false, 1, 1, 0);
        rafRef.current = requestAnimationFrame(spin);
      };
      rafRef.current = requestAnimationFrame(spin);
      return () => {
        stopAnimation();
      };
    }

    if (introMode === 'docking') {
      runTransition(MOLECULES.nh3.defaultView, 1020, false, {
        labelAlpha: 0,
      });
      return;
    }

    if (introMode === 'done' && prevMode !== 'done') {
      if (prevMode === 'docking') {
        // Hiện mượt nhãn N / H ngay sau khi đáp xuống nền trắng
        runTransition(MOLECULES.nh3.defaultView, 260, false, {
          fadeLabelsIn: true,
        });
      } else {
        // Bỏ qua nhanh hoặc reduced motion -> khớp ngay về góc nhìn mở đầu
        stopAnimation();
        viewRef.current = { ...MOLECULES.nh3.defaultView };
        drawNow(false, 1, 1, 1);
      }
    }
  }, [introMode, drawNow, runTransition, stopAnimation]);

  // Chuyển phân tử, bật/tắt giải thích và đặt lại góc nhìn
  useEffect(() => {
    const moleculeChanged = prevMoleculeRef.current !== moleculeId;
    const explainChanged = prevExplainRef.current !== showExplanation;
    const resetChanged = prevResetRef.current !== resetCounter;

    prevMoleculeRef.current = moleculeId;
    prevExplainRef.current = showExplanation;
    prevResetRef.current = resetCounter;

    if (moleculeChanged) {
      stopAnimation();
      if (prefersReducedMotion()) {
        viewRef.current = { ...molecule.defaultView };
        drawNow(showExplanation, 1, 1);
      } else {
        viewRef.current = {
          rotZ: molecule.defaultView.rotZ,
          rotX: molecule.defaultView.rotX - 0.12,
          rotY: molecule.defaultView.rotY - 0.24,
        };
        runTransition(molecule.defaultView, SWITCH_DURATION_MS, showExplanation, {
          settleScale: true,
        });
      }
      return;
    }

    if (resetChanged) {
      const target = showExplanation ? molecule.revealView : molecule.defaultView;
      runTransition(target, 280, showExplanation);
      return;
    }

    if (explainChanged) {
      const destination = showExplanation ? molecule.revealView : molecule.defaultView;
      if (moleculeId === 'nh3' && showExplanation && !hasManualRotation) {
        runTransition(destination, REVEAL_DURATION_MS, true, { fadeReveal: true });
      } else if (showExplanation && !hasManualRotation) {
        runTransition(destination, 320, true, { fadeReveal: true });
      } else {
        stopAnimation();
        viewRef.current = { ...destination };
        drawNow(showExplanation, 1, 1);
      }
    }
  }, [
    moleculeId,
    molecule,
    showExplanation,
    hasManualRotation,
    resetCounter,
    drawNow,
    runTransition,
    stopAnimation,
  ]);

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    interactedRef.current = true;
    stopAnimation();

    pointerStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      velX: 0,
      velY: 0,
      isTouch: event.pointerType === 'touch',
    };

    if (event.pointerType !== 'touch') {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const state = pointerStateRef.current;
    if (!state || !state.active || state.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - state.lastX;
    const dy = event.clientY - state.lastY;
    state.lastX = event.clientX;
    state.lastY = event.clientY;

    if (Math.abs(dx) < 0.2 && Math.abs(dy) < 0.2) {
      return;
    }

    const deltaYaw = dx * 0.01;
    const deltaPitch = state.isTouch ? 0 : dy * 0.01;
    state.velY = Math.max(-0.04, Math.min(0.04, deltaYaw));
    state.velX = Math.max(-0.04, Math.min(0.04, deltaPitch));

    viewRef.current = {
      ...viewRef.current,
      rotY: viewRef.current.rotY + deltaYaw,
      rotX: viewRef.current.rotX + deltaPitch,
    };

    onManualRotate();
    drawNow();
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLCanvasElement>) {
    const state = pointerStateRef.current;
    if (state && state.pointerId === event.pointerId) {
      const { velX, velY } = state;
      pointerStateRef.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      runInertia(velX, velY);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLCanvasElement>) {
    const step = 0.14;
    let handled = true;

    switch (event.key) {
      case 'ArrowLeft':
        interactedRef.current = true;
        stopAnimation();
        viewRef.current = { ...viewRef.current, rotY: viewRef.current.rotY - step };
        onManualRotate();
        drawNow();
        break;
      case 'ArrowRight':
        interactedRef.current = true;
        stopAnimation();
        viewRef.current = { ...viewRef.current, rotY: viewRef.current.rotY + step };
        onManualRotate();
        drawNow();
        break;
      case 'ArrowUp':
        interactedRef.current = true;
        stopAnimation();
        viewRef.current = { ...viewRef.current, rotX: viewRef.current.rotX - step };
        onManualRotate();
        drawNow();
        break;
      case 'ArrowDown':
        interactedRef.current = true;
        stopAnimation();
        viewRef.current = { ...viewRef.current, rotX: viewRef.current.rotX + step };
        onManualRotate();
        drawNow();
        break;
      case 'Home':
        interactedRef.current = true;
        stopAnimation();
        onReset();
        break;
      default:
        handled = false;
    }

    if (handled) {
      event.preventDefault();
    }
  }

  return (
    <canvas
      ref={canvasRef}
      className="molecule-canvas"
      width={LOGICAL_WIDTH}
      height={LOGICAL_HEIGHT}
      tabIndex={0}
      role="img"
      aria-label={`Mô hình 3D tương tác của ${molecule.ariaName}. Dùng các phím mũi tên để xoay và phím Home để đặt lại góc nhìn.`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
    />
  );
}
