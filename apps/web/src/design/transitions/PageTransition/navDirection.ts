/**
 * Navigation direction for page transitions:
 *  +1 drill-down (slide from right), -1 back (slide from left), 0 lateral/tab (fade-scale).
 */
let direction = 0;
export function setNavDirection(value: -1 | 0 | 1): void {
  direction = value;
}
export function getNavDirection(): number {
  return direction;
}

/** Depth of a route: deeper paths are drill-downs. */
export function routeDepth(pathname: string): number {
  return pathname.split('/').filter(Boolean).length;
}
