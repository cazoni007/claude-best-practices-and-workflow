/**
 * The only breakpoints of the site, mobile first (min-width only). CSS uses the same values
 * (stylelint rejects any other); keep both in sync. In rem so layouts follow the visitor's
 * font size, not just the screen width.
 */
export const breakpoints = {
  sm: '35rem', // 560px: room for the header call to action
  md: '40rem', // 640px: two-column forms and cards
  lg: '48rem', // 768px: tablet, grids and the HD video
  xl: '60rem', // 960px: desktop layout and full navigation
} as const;

export type Breakpoint = keyof typeof breakpoints;

/** Media query for a breakpoint, for matchMedia and image `sizes` */
export function mediaQuery(breakpoint: Breakpoint) {
  return `(min-width: ${breakpoints[breakpoint]})`;
}
