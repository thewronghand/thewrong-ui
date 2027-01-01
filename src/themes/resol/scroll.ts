import { FAR, scrollTrace, type Axis } from "@/themes/scroll-trace";

/**
 * 스크롤 막대. 막대는 한 면 그대로 가고, 지나온 자리에 점이 남아 먼 것부터 작아지며 사라진다. 점은 막대를 따라가지 않고 길에 붙어 있다.
 * 막대 앞뒤의 길(track-piece)은 막대의 가운데에서 갈리므로, 막대의 길이를 구해 가려지는 만큼을 뺀다. 자리와 길이를 재는 일은 `scroll-trace.ts`가 한다.
 */

const TRACE = scrollTrace("resol", { axes: ["y", "x"], mostChildren: 40, lag: "calc(700ms * var(--resol-pace, 1)) cubic-bezier(.25,.5,.3,1)", hasLength: true });
export const { alsoWatch, properties: SCROLL_PROPERTIES, keyframes: SCROLL_KEYFRAMES } = TRACE;

const CELL = 5, ROWS = 27;
const INKS = 3, REPEAT = CELL * INKS;
type Piece = "start" | "end";

function drawBar(axis: Axis): string {
  const isY = axis === "y", way = isY ? "vertical" : "horizontal";
  const take = ["scroll", "trail", "px", "rest", "view"].map((name) => `--resol-${name}-${axis}: inherit; --resol-${name}: var(--resol-${name}-${axis});`).join(" ");
  /** 줄 하나. 길의 처음에서 잰 자리에 놓고, 막대에서 멀수록 작다. 막대에 걸친 줄도 멈추면 사라지게 한다. */
  const row = (index: number, piece: Piece) => {
    const isStart = piece === "start";
    const at = `calc(var(--resol-base) ${isStart ? "-" : "+"} ${index * CELL}px)`;
    const far = isStart ? `(var(--resol-edge) - var(--resol-base) + ${index * CELL - CELL / 2}px)` : `(var(--resol-base) + ${index * CELL + CELL / 2}px - var(--resol-edge))`;
    const size = `clamp(0px, min(3.4px * (1 - max(0px, ${far}) / var(--resol-len)), 10 * var(--resol-len) - 1px), 2.9px)`;
    const color = `color-mix(in srgb, var(--resol-ink-${(isStart ? 30 - index : index) % INKS}) 72%, var(--resol-off))`;
    const spot = `calc(${at} - var(--resol-start))`;
    return `radial-gradient(circle, ${color} calc(${size} - .6px), #0000 ${size}) ${isY ? `0 ${spot}` : `${spot} 0`} / ${CELL}px ${CELL}px ${isY ? "repeat-x" : "repeat-y"}`;
  };
  const rows = (piece: Piece) => Array.from({ length: ROWS }, (_, index) => row(piece === "start" ? index + 1 : index, piece)).join(", ");
  const least = isY ? "min-height" : "min-width";
  const views = [[TRACE.boxes(), `calc(1px * max(1, (var(--resol-view) - var(--resol-px)) * ${FAR}))`], [TRACE.body, isY ? "100vh" : "100vw"]] as const;
  return views.map(([box, view]) => `
    ${box}::-webkit-scrollbar-track-piece:${way} { ${take} --resol-window: ${view}; --resol-more: calc(1px * (var(--resol-px) + 1 - var(--resol-rest)) * ${FAR});
      --resol-bar: max(var(--resol-window) * (var(--resol-window) / max(1px, var(--resol-window) + var(--resol-more))), clamp(24px, var(--resol-window) * .6, 72px)); --resol-way: calc(var(--resol-window) - var(--resol-bar)); --resol-gone: calc(var(--resol-way) * (var(--resol-scroll) - var(--resol-trail))); }
    ${box}::-webkit-scrollbar-track-piece:${way}:start { --resol-start: 0px; --resol-edge: calc(var(--resol-way) * var(--resol-scroll)); --resol-base: round(up, var(--resol-edge), ${REPEAT}px); --resol-len: clamp(.01px, 2.6 * var(--resol-gone), 120px); background: ${rows("start")}; }
    ${box}::-webkit-scrollbar-track-piece:${way}:end { --resol-start: calc(var(--resol-way) * var(--resol-scroll) + var(--resol-bar) / 2); --resol-edge: calc(var(--resol-way) * var(--resol-scroll) + var(--resol-bar)); --resol-base: round(down, var(--resol-edge), ${REPEAT}px); --resol-len: clamp(.01px, -2.6 * var(--resol-gone), 120px); background: ${rows("end")}; }
    ${box}::-webkit-scrollbar-thumb:${way} { ${least}: clamp(24px, 60%, 72px); }`).join("");
}

/** 막대 밖에 그리는 것은 Chromium만 한다. 다른 브라우저에서는 움직이지 않는 네모다. */
export const SCROLL_MOTION = `${TRACE.page}
@supports (animation-timeline: scroll()) and (width: calc(1px * log(2, 2))) and (app-region: drag) {${TRACE.rules}
  ${drawBar("y")}${drawBar("x")}
}`;
