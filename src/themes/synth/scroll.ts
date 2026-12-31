import { scrollTrace } from "@/themes/scroll-trace";

/**
 * 스크롤 막대. 멈추면 보라 한 덩어리(`--scrollbar-thumb`)이고, 스크롤하면 노을색이 켜지며 지나온 쪽 끝이 가로살로 갈라진다. 살의 틈이 곧 빠르기다.
 * 자리를 재는 일은 `scroll-trace.ts`가 한다.
 */

const TRACE = scrollTrace("synth", { axes: ["y"], mostChildren: 60, lag: "620ms cubic-bezier(.3,.3,.3,1)" });
export const { alsoWatch, properties: SCROLL_PROPERTIES, keyframes: SCROLL_KEYFRAMES } = TRACE;

const RATE = "1000 * (var(--synth-scroll-y) - var(--synth-trail-y))";
const COLORS = ["#c23a94", "#ff4f8b", "#ff7a59", "#ffab3d", "#ffd75e"];
const lit = (color: string) => `color-mix(in srgb, ${color} calc(100% * var(--synth-lit)), var(--scrollbar-thumb))`;
/** 지나온 끝의 틈 넷. 끝에 가까울수록 넓다. */
const gaps = (way: string, isOn: string) => {
  const stops = [0, 1, 2, 3].map((index) => {
    const from = index * 7 + 2;
    return `#0000 ${from}px, var(--scrollbar-track) 0 calc(${from}px + ${5 - index}px * var(--synth-lit) * ${isOn}), #0000 0`;
  });
  return `linear-gradient(${way}, ${stops.join(", ")})`;
};
const thumbs = [TRACE.boxes(), TRACE.body].map((box) => `${box}::-webkit-scrollbar-thumb:vertical`).join(", ");

export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) and (width: calc(1px * log(2, 2))) {${TRACE.page}${TRACE.rules}
  ${thumbs} {
    --synth-scroll-y: inherit; --synth-trail-y: inherit;
    --synth-lit: calc(clamp(0, log(max(1, 2 * (${RATE}), -2 * (${RATE})), 2), 5) / 5);
    --synth-down: clamp(0, (${RATE}) * 9999, 1);
    background: ${gaps("to bottom", "var(--synth-down)")}, ${gaps("to top", "(1 - var(--synth-down))")}, linear-gradient(${COLORS.map((color, index) => `${lit(color)} 0 ${(index + 1) * 20}%`).join(", ")});
  }
  /* 살이 보일 만큼 막대를 조금 길게 둔다. WebKit은 여기에 %를 적으면 최소 길이를 0으로 보아 Chromium에서만 쓴다. */
  @supports (app-region: drag) { ${thumbs} { min-height: clamp(24px, 60%, 56px); } }
}`;
