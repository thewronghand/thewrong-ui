import { scrollTrace } from "@/themes/scroll-trace";

import { BAR } from "./images";
import { image, INK, OUT, t, ui } from "./parts";

/** 스크롤 막대. 앞은 바로 가고, 지나온 쪽 끝은 꼬리빛으로 풀렸다가 슬라이더처럼 늦게 따라 찬다. 멈추면 꽉 찬 네모다. */

export const TRACE = scrollTrace("akira", { axes: ["y", "x"], mostChildren: 60, lag: `${t(620)} cubic-bezier(.3, .3, .3, 1)` });
type Axis = "y" | "x";
const thumbs = (axis: Axis) => [TRACE.boxes(), TRACE.body].map((box) => `${box}::-webkit-scrollbar-thumb:${axis === "y" ? "vertical" : "horizontal"}`).join(", ");

function thumb(axis: Axis) {
  const isDown = axis === "y";
  const size = (long: string) => (isDown ? `100% ${long}` : `${long} 100%`);
  const place = (along: string) => (isDown ? `0 ${along}` : `${along} 0`);
  const [head, foot] = isDown ? ["top", "bottom"] : ["left", "right"];
  const gap = `1000 * (var(--akira-scroll-${axis}) - var(--akira-trail-${axis}))`;
  return `${thumbs(axis)} { --akira-scroll-${axis}: inherit; --akira-trail-${axis}: inherit; image-rendering: pixelated;
    --akira-back: clamp(0, (var(--akira-trail-${axis}) - var(--akira-scroll-${axis})) * 9999999, 1);
    --akira-loose: calc(round(clamp(0, log(max(1, 2 * (${gap}), -2 * (${gap})), 2), 6) / 6, .0625) * min(${BAR.long}px, 80%));
    background: ${image(`bar-${head}`)} ${place("0")} / ${size("calc(var(--akira-loose) * (1 - var(--akira-back)))")} no-repeat, ${image(`bar-${foot}`)} ${place("100%")} / ${size("calc(var(--akira-loose) * var(--akira-back))")} no-repeat,
      linear-gradient(var(--scrollbar-thumb) 0 0) ${place("calc(100% * (1 - var(--akira-back)))")} / ${size("calc(100% - var(--akira-loose))")} no-repeat; }`;
}

export const SCROLL = `
.ui-scrollbar:theme::-webkit-scrollbar-track:vertical { border-left: 2px solid ${INK}; }
.ui-scrollbar:theme::-webkit-scrollbar-track:horizontal { border-top: 2px solid ${INK}; }`;
export const SCROLL_MOTION = `${TRACE.page}${TRACE.rules}
${thumb("y")}
${thumb("x")}
/* 꼬리빛이 들어갈 만큼 막대를 조금 길게 둔다. WebKit은 여기의 %를 0으로 보아 Chromium에서만 쓴다. */
@supports (app-region: drag) { ${thumbs("y")} { min-height: clamp(24px, 60%, 76px); } ${thumbs("x")} { min-width: clamp(24px, 60%, 76px); } }
${ui("textarea")}:theme { transition: --akira-n ${t(280)} ${OUT}, ${TRACE.trail}; }`;
