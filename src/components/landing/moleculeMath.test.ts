import { describe, expect, it } from 'vitest';
import {
  computeBondAngleDegrees,
  computeCenterStageFlip,
  computeFlipTransform,
  INTRO_TIMINGS,
  MOLECULES,
  sampleDragInertia,
  sampleIntroTimeline,
  sampleViewTransition,
  type ViewTransition,
} from './moleculeMath';

describe('moleculeMath', () => {
  it('tính đúng góc liên kết hình học của 4 phân tử (NH3, H2O, CO2, CH4)', () => {
    const nh3 = MOLECULES.nh3.atoms;
    expect(computeBondAngleDegrees(nh3[1].position, nh3[0].position, nh3[2].position)).toBeCloseTo(
      106.7,
      1,
    );

    const h2o = MOLECULES.h2o.atoms;
    expect(computeBondAngleDegrees(h2o[1].position, h2o[0].position, h2o[2].position)).toBeCloseTo(
      104.5,
      1,
    );

    const co2 = MOLECULES.co2.atoms;
    expect(computeBondAngleDegrees(co2[1].position, co2[0].position, co2[2].position)).toBeCloseTo(
      180,
      1,
    );

    const ch4 = MOLECULES.ch4.atoms;
    expect(computeBondAngleDegrees(ch4[1].position, ch4[0].position, ch4[2].position)).toBeCloseTo(
      109.47,
      1,
    );
  });

  it('bỏ qua chuyển động trung gian khi bật prefers-reduced-motion', () => {
    const transition: ViewTransition = {
      from: { rotX: 0, rotY: 0, rotZ: 0 },
      to: { rotX: 1.27, rotY: 0.2, rotZ: 0.43 },
      startTimeMs: 100,
      durationMs: 480,
    };

    const reducedResult = sampleViewTransition(transition, 120, true);
    expect(reducedResult.done).toBe(true);
    expect(reducedResult.progress).toBe(1);
    expect(reducedResult.view).toEqual(transition.to);
  });

  it('nội suy mượt theo thời gian và dừng đúng điểm đích khi không bật reduced motion', () => {
    const transition: ViewTransition = {
      from: { rotX: 0, rotY: 0, rotZ: 0 },
      to: { rotX: 1, rotY: 0.5, rotZ: 0.25 },
      startTimeMs: 0,
      durationMs: 1100,
    };

    const mid = sampleViewTransition(transition, 550, false);
    expect(mid.done).toBe(false);
    expect(mid.view.rotX).toBeGreaterThan(0.5);
    expect(mid.view.rotX).toBeLessThan(1);

    const end = sampleViewTransition(transition, 1100, false);
    expect(end.done).toBe(true);
    expect(end.view).toEqual(transition.to);
  });

  it('tính quán tính kéo thả giảm chấn và bỏ qua quán tính khi bật reduced motion', () => {
    const start = { rotX: 0.2, rotY: 0.4, rotZ: 0 };

    const reduced = sampleDragInertia(start, 0.02, 0.03, 100, 260, true);
    expect(reduced.done).toBe(true);
    expect(reduced.view).toEqual(start);

    const mid = sampleDragInertia(start, 0.02, 0.03, 130, 260, false);
    expect(mid.done).toBe(false);
    expect(mid.view.rotY).toBeGreaterThan(start.rotY);

    const end = sampleDragInertia(start, 0.02, 0.03, 260, 260, false);
    expect(end.done).toBe(true);
    expect(end.view.rotY).toBeGreaterThan(mid.view.rotY);
  });

  it('tính đúng phép biến đổi FLIP từ logo lớn ở giữa vào đúng vị trí Navbar', () => {
    const from = { left: 520, top: 410, width: 400, height: 80 };
    const to = { left: 144, top: 15, width: 140, height: 30 };

    const flip = computeFlipTransform(from, to);
    expect(flip.scale).toBeCloseTo(0.35, 3);
    expect(flip.dx).toBeCloseTo(144 + 70 - (520 + 200), 3);
    expect(flip.dy).toBeCloseTo(15 + 15 - (410 + 40), 3);
  });

  it('tính vị trí giữa màn hình cho mô hình NH3 và giới hạn scale trên màn hình hẹp', () => {
    const desktopFlip = computeCenterStageFlip(
      { left: 750, top: 140, width: 570, height: 436 },
      1440,
      900,
    );
    expect(desktopFlip.scale).toBeCloseTo(1.18, 2);
    expect(desktopFlip.dx).toBeLessThan(0);

    const mobileFlip = computeCenterStageFlip(
      { left: 17, top: 320, width: 341, height: 261 },
      375,
      640,
    );
    expect(mobileFlip.scale * 341).toBeLessThanOrEqual(375 - 32 + 0.01);
  });

  it('đảm bảo bất biến: NH3 luôn ẩn (opacity = 0) cho tới khi logo Nitrogen lên xong vị trí Navbar', () => {
    for (let t = 0; t < INTRO_TIMINGS.moleculeStartMs; t += 50) {
      const sample = sampleIntroTimeline(t);
      expect(sample.moleculeOpacity).toBe(0);
      if (t >= INTRO_TIMINGS.logoFlyEndMs) {
        expect(sample.logoFlightProgress).toBe(1);
      }
    }

    const duringShowcase = sampleIntroTimeline(INTRO_TIMINGS.moleculeStartMs + 400);
    expect(duringShowcase.phase).toBe('molecule-showcase');
    expect(duringShowcase.logoFlightProgress).toBe(1);
    expect(duringShowcase.moleculeOpacity).toBeGreaterThan(0.5);

    const end = sampleIntroTimeline(INTRO_TIMINGS.totalDurationMs);
    expect(end.done).toBe(true);
    expect(end.phase).toBe('done');
    expect(end.curtainOpacity).toBe(0);
    expect(end.moleculeFlightProgress).toBe(1);
  });
});
