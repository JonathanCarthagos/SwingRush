// Type and spacing ramps for the booking screens, from the mobile frame (402px) through the
// tablet range to the desktop frame (1280px and up). Sizes are in rem so they follow the
// site-wide scale above 1680px. Keep each value a complete literal for the Tailwind scanner.

/** Same container as the city page. */
export const CONTAINER =
  "mx-auto w-full max-w-[105rem] px-4 min-[768px]:px-tablet-gutter min-[1280px]:px-desktop-gutter";

/** Step title: 36px → 60px. */
export const STEP_TITLE =
  "font-display text-[2.25rem] uppercase leading-[0.95] min-[768px]:text-[clamp(2.25rem,4.6875vw,3.75rem)] min-[1280px]:text-[3.75rem] min-[1280px]:leading-[0.9]";

/** Big display moments (city name, confirmation): 50px → 75px. */
export const DISPLAY_TITLE =
  "font-display text-[3.125rem] uppercase leading-[0.86] min-[768px]:text-[clamp(3.125rem,calc(0.78125rem+4.8828125vw),4.6875rem)] min-[1280px]:text-[4.6875rem] min-[1280px]:leading-[0.84]";

/** Card and group titles: 28px → 40px. */
export const CARD_TITLE =
  "font-display text-[1.75rem] uppercase leading-[0.95] min-[768px]:text-[clamp(1.75rem,calc(0.625rem+2.34375vw),2.5rem)] min-[1280px]:text-[2.5rem]";

export const BODY = "font-body text-ramp-body leading-[1.3] tracking-body";

/** Secondary copy: 15px → 18px. */
export const SMALL =
  "font-body text-[0.9375rem] leading-[1.35] tracking-body min-[768px]:text-[clamp(0.9375rem,calc(0.65625rem+0.5859vw),1.125rem)] min-[1280px]:text-[1.125rem]";

/** Mono labels and status lines: 12px → 15px. */
export const LABEL =
  "font-nav text-[0.75rem] uppercase leading-[1.2] tracking-[0.08em] min-[768px]:text-[clamp(0.75rem,calc(0.46875rem+0.5859vw),0.9375rem)] min-[1280px]:text-[0.9375rem]";

/** Gap between blocks inside a step: 32px → 56px. */
export const STACK_GAP =
  "gap-8 min-[768px]:gap-[clamp(2rem,calc(-0.25rem+4.6875vw),3.5rem)] min-[1280px]:gap-14";

/** Selectable tile or card: thin white frame, brand fill when chosen. */
export const CHOICE_FRAME =
  "border border-white/35 bg-transparent text-white [transition:background-color_220ms_cubic-bezier(0.23,1,0.32,1),border-color_220ms_cubic-bezier(0.23,1,0.32,1),color_220ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)]:hover:border-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white peer-checked:border-brand peer-checked:bg-brand peer-disabled:cursor-not-allowed peer-disabled:border-white/15 [@media(hover:hover)]:peer-disabled:hover:border-white/15";

/**
 * Day and time-of-day tiles: the same thin frame, red with white text once chosen, like the
 * start times.
 */
export const TILE_FRAME =
  "border border-white/35 [transition:background-color_220ms_cubic-bezier(0.23,1,0.32,1),border-color_220ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)]:hover:border-white peer-checked:border-brand peer-checked:bg-brand peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white";

/**
 * White field at the size of the city-page waitlist field: 56px on mobile, 96px from 1280px, with
 * the name in the same 52px display face and a black asterisk. Its name sits inside the box and moves
 * to the top-left corner once the field is focused or filled, so the text starts lower. The
 * display face is slanted, so letters like A, H and y reach about 0.06em left of where the text
 * starts, and browsers clip an input's text at that edge. The 0.12em indent keeps the first
 * letter whole.
 */
export const FIELD_BOX =
  "peer block h-[3.5rem] w-full rounded-none border-0 bg-white px-[0.733rem] pt-[0.72em] pb-0 indent-[0.12em] font-display text-[clamp(1.25rem,calc(3.2vw+0.65rem),1.4375rem)] font-extrabold italic uppercase leading-[1.1] text-black caret-brand outline-none placeholder:text-transparent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-white min-[768px]:h-[clamp(3.5rem,calc(7.8vw-0.25rem),5.9963rem)] min-[768px]:px-[clamp(0.733rem,calc(2.006vw-0.23rem),1.375rem)] min-[768px]:text-[clamp(1.4375rem,calc(5.664vw-1.281rem),3.25rem)] min-[1280px]:h-[5.9963rem] min-[1280px]:px-[1.375rem] min-[1280px]:text-[3.25rem] [color-scheme:light] autofill:shadow-[inset_0_0_0_100rem_#fff] aria-invalid:shadow-[inset_0_-0.375rem_0_#f92524]";

/** Left edge of the text inside a field, for the name and the +1 drawn over it. */
export const FIELD_INSET =
  "left-[0.733rem] min-[768px]:left-[clamp(0.733rem,calc(2.006vw-0.23rem),1.375rem)] min-[1280px]:left-[1.375rem]";

/** The field's name at full size, while it is empty and not focused. */
export const FIELD_PLACEHOLDER =
  "font-display text-[clamp(1.25rem,calc(3.2vw+0.65rem),1.4375rem)] font-extrabold italic uppercase min-[768px]:text-[clamp(1.4375rem,calc(5.664vw-1.281rem),3.25rem)] min-[1280px]:text-[3.25rem]";

/** Field error line, same red as the waitlist errors. */
export const FIELD_ERROR =
  "font-body text-[0.9375rem] leading-[1.3] tracking-body text-brand min-[1280px]:text-[1.0625rem]";

/** Mobile and tablet keep room under the content for the fixed bottom bar. */
export const BOTTOM_BAR_CLEARANCE = "pb-36 min-[1280px]:pb-20";

/**
 * Continue while a choice is missing: dark red with white text instead of the shared button's 50%
 * fade, which read as gray. The reason it's blocked shows below it.
 */
export const CONTINUE_BLOCKED = "disabled:opacity-100 disabled:bg-brand-deep disabled:text-white";
