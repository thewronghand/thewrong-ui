import { any, cells } from "./motion";

/** 스크롤 막대. 양 끝 세 칸이 흩어져 있고, 스크롤하는 동안에만 그 칸들이 바뀐다. 막대의 색은 앱이 바꾼 `--scrollbar-*`를 그대로 따른다. */

const BAR = ".ui-scrollbar:theme";
const THUMB = "::-webkit-scrollbar-thumb";
const COLOR = "var(--dither-bar)";
const FACE = `linear-gradient(${COLOR} 0 0)`;
/** 장면마다 두 줄을 오가는 칸의 자리(0 또는 1). */
const FLIP = "mod(var(--dither-roll), 2)";
const FAR_ROW = "round(down, mod(var(--dither-roll), 4) / 2, 1)";

const layer = (isVertical: boolean, across: string, along: string, length = cells(1)) =>
  isVertical ? `${FACE} ${across} ${along} / 50% ${length} no-repeat` : `${FACE} ${along} ${across} / ${length} 50% no-repeat`;
/** 몸통에 붙은 줄에 한 칸, 그 바깥 두 줄 가운데 하나에 엇갈려 한 칸을 켠다. */
const tips = (isVertical: boolean) => {
  const [near, far] = [`calc(100% * ${FLIP})`, `calc(100% * (1 - ${FLIP}))`];
  const outer = `${cells(1)} * ${FAR_ROW}`;
  const body = isVertical ? `${FACE} 0 50% / 100% calc(100% - ${cells(6)}) no-repeat` : `${FACE} 50% 0 / calc(100% - ${cells(6)}) 100% no-repeat`;
  return [
    layer(isVertical, near, cells(2)), layer(isVertical, far, `calc(${outer})`),
    layer(isVertical, far, `calc(100% - ${cells(2)})`), layer(isVertical, near, `calc(100% - ${outer})`),
    body,
  ].join(", ");
};

export const SCROLL = `
${BAR}${THUMB} { --dither-roll: inherit; --dither-bar: var(--scrollbar-thumb, var(--color-icon-secondary)); background: ${tips(true)}; }
${BAR}${THUMB}:horizontal { background: ${tips(false)}; }
${BAR}${THUMB}:hover { background: var(--scrollbar-thumb-hover, var(--scrollbar-thumb, var(--color-fg-muted))); }
${BAR}${THUMB}:vertical { min-height: ${cells(10)}; }
${BAR}${THUMB}:horizontal { min-width: ${cells(10)}; }`;

/** 여는 움직임이 따로 있는 창은 막대 끝이 가만히 있다. */
const OPENING = `[class*="ui-motion-"], ${any("picker-panel", "search-box-panel")}`;

/** 스크롤한 거리만 따르므로 멈추면 함께 멈춘다. 이 기능을 모르는 브라우저에서는 끝이 흩어진 채로 가만히 있다. */
export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) {
  .ui-scrollbar:not(${OPENING}):theme { animation: dither-roll steps(60) both; animation-timeline: scroll(self); }
}`;
