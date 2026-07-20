export type PlanCardLayoutState = 'left' | 'center' | 'right';

export const PLAN_CAROUSEL_AUTOPLAY_MS = 3900;

export const PLAN_CARD_MOTION = {
  left: { x: -228, y: 24, scale: 0.81, rotate: -7, rotateY: '12deg', zIndex: 1 },
  center: { x: 0, y: 0, scale: 1, rotate: 0, rotateY: '0deg', zIndex: 3 },
  right: { x: 228, y: 26, scale: 0.81, rotate: 7, rotateY: '-12deg', zIndex: 1 },
} as const;

export function getNextPlanIndex(currentIndex: number, total: number): number {
  return (currentIndex + 1) % total;
}

export function getPreviousPlanIndex(currentIndex: number, total: number): number {
  return (currentIndex - 1 + total) % total;
}

export function getPlanCardLayoutState(
  index: number,
  activeIndex: number,
  total: number,
): PlanCardLayoutState {
  if (index === activeIndex) {
    return 'center';
  }

  if (index === (activeIndex - 1 + total) % total) {
    return 'left';
  }

  return 'right';
}
