import { scrollTrace } from "@/themes/scroll-trace";

/**
 * 스크롤 막대. 멈춰 있으면 두 잉크가 딱 겹친 각진 막대(`--scrollbar-thumb`)이고, 스크롤하면 가는 쪽 끝에 분홍이, 지나온 쪽 끝에 파랑이 드러났다가 다시 겹친다.
 *
 * 스크롤한 자리(`scroll`)와 그것을 늦게 따라오는 값(`trail`)의 차이가 빠르기다. 재는 일은 `scroll-trace.ts`가 한다.
 */

const TRACE = scrollTrace("riso", { axes: ["y"], mostChildren: 40, lag: "520ms cubic-bezier(0.3, 0.3, 0.3, 1)" });
export const { alsoWatch, properties: SCROLL_PROPERTIES, keyframes: SCROLL_KEYFRAMES } = TRACE;
const { body: BODY } = TRACE;

const THUMB = "::-webkit-scrollbar-thumb";
const RATE = "1000 * (var(--riso-scroll-y) - var(--riso-trail-y))";
/** 한쪽 잉크만 보이는 끝의 길이. 긴 목록에서는 차이가 작으므로 로그로 잰다. */
const GAP = `calc(18px * clamp(0, log(max(1, 2 * (${RATE}), -2 * (${RATE})), 2), 6) / 6)`;
const DOWN = `clamp(0, (${RATE}) * 9999, 1)`;
const end = (pinkShare: string) => `color-mix(in srgb, var(--riso-pink) calc(100% * ${pinkShare}), var(--riso-blue))`;
const thumbs = [TRACE.boxes(), BODY].map((box) => `${box}${THUMB}:vertical`).join(", ");

export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) and (width: calc(1px * log(2, 2))) {
  ${BODY} { scrollbar-color: auto; }
  ${BODY}::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
  ${BODY}::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); }
  ${BODY}::-webkit-scrollbar-corner { background: transparent; }
  ${BODY}${THUMB} { background: var(--scrollbar-thumb); }
  ${BODY}${THUMB}:horizontal { min-width: 24px; }${TRACE.rules}
  ${thumbs} {
    --riso-scroll-y: inherit; --riso-trail-y: inherit; --riso-gap: ${GAP}; --riso-down: ${DOWN};
    background: linear-gradient(${end("(1 - var(--riso-down))")} var(--riso-gap), var(--scrollbar-thumb) 0 calc(100% - var(--riso-gap)), ${end("var(--riso-down)")} 0);
  }
  /* 두 색이 보일 만큼 막대를 조금 길게 둔다. 상자보다 길면 막대가 사라지므로 높이에 맞춘다. WebKit은 여기에 %를 적으면 최소 길이를 0으로 보아 Chromium에서만 쓴다(\`app-region\`은 Chromium에만 있다). */
  @supports (app-region: drag) { ${thumbs} { min-height: clamp(24px, 60%, 48px); } }
}`;
