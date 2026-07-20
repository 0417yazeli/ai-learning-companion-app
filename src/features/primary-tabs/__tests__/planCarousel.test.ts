import {
  PLAN_CARD_MOTION,
  PLAN_CAROUSEL_AUTOPLAY_MS,
  getPlanCardLayoutState,
  getNextPlanIndex,
  getPreviousPlanIndex,
} from '../planCarousel';

describe('planCarousel helpers', () => {
  it('marks the exam card as center when activeIndex is 1', () => {
    expect(getPlanCardLayoutState(0, 1, 3)).toBe('left');
    expect(getPlanCardLayoutState(1, 1, 3)).toBe('center');
    expect(getPlanCardLayoutState(2, 1, 3)).toBe('right');
  });

  it('rotates indices forward and backward in a loop', () => {
    expect(getNextPlanIndex(0, 3)).toBe(1);
    expect(getNextPlanIndex(2, 3)).toBe(0);
    expect(getPreviousPlanIndex(0, 3)).toBe(2);
    expect(getPreviousPlanIndex(2, 3)).toBe(1);
  });

  it('uses a stronger side-card depth profile and slower autoplay rhythm for smoother animation', () => {
    expect(PLAN_CARD_MOTION.left.x).toBeLessThan(-182);
    expect(PLAN_CARD_MOTION.right.x).toBeGreaterThan(182);
    expect(PLAN_CARD_MOTION.left.scale).toBeLessThan(0.74);
    expect(PLAN_CARD_MOTION.right.scale).toBeLessThan(0.74);
    expect(PLAN_CARD_MOTION.left.rotateY).toBe('16deg');
    expect(PLAN_CARD_MOTION.right.rotateY).toBe('-16deg');
    expect(PLAN_CAROUSEL_AUTOPLAY_MS).toBeGreaterThan(3600);
  });
});
