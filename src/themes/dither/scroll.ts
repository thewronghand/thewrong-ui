import { cells, TRACE } from "./motion";

/**
 * 스크롤 막대. 멈춰 있으면 각진 막대(`--scrollbar-radius`)이고, 스크롤하면 지나온 쪽 끝이 성겨졌다가 슬라이더의 채움처럼 늦게 따라 찬다.
 *
 * 스크롤한 자리(`scroll`)와 그것을 늦게 따라오는 값(`trail`)의 차이가 빠르기다. 재는 일은 `scroll-trace.ts`가 한다.
 */

/** 흩어지는 끝의 길이(칸). */
const TAIL = 5;
const { body: BODY } = TRACE;

const THUMB = "::-webkit-scrollbar-thumb";
const RATE = "1000 * (var(--dither-scroll-y) - var(--dither-trail-y))";
/** 끝이 따라온 정도. 1이면 꽉 차 있다. 긴 목록에서는 차이가 작으므로 배로 줄 때마다 같은 만큼씩 찬다. */
const FILL = `calc(1 - clamp(0, log(max(1, 2 * (${RATE}), -2 * (${RATE})), 2), 7) / 7)`;
/** 위로 스크롤하면 1. 지나온 쪽인 아래 끝이 성겨진다. */
const UP = "clamp(0, (var(--dither-trail-y) - var(--dither-scroll-y)) * 9999999, 1)";
/** 막대의 폭인 두 칸에 놓는 문턱값(위에서부터 두 칸씩). 칸마다 정해져 있어 깜빡이지 않고, 안쪽부터 옅게, 반투명, 채움으로 짙어지기만 한다. */
const LIMITS = [0.55, 0.05, 0.2, 0.9, 0.75, 0.3, 0.1, 0.65, 0.5, 0];
const TIPS = LIMITS.map((limit, cell) => {
  const row = Math.floor(cell / 2);
  const start = ((row / (TAIL - 1)) * 0.95 - limit * 0.55 - 0.15).toFixed(2);
  return `linear-gradient(rgb(from var(--dither-bar) r g b / calc(alpha * clamp(0, round(var(--dither-fill-up) * 1.8 + ${start}, 0.33), 1))) 0 0) ${(cell % 2) * 100}% calc(100% * var(--dither-up) + ${cells(row)} * (1 - 2 * var(--dither-up))) / 50% calc(${cells(1)} * var(--dither-loose)) no-repeat`;
});

const thumbs = (state = "") => [TRACE.boxes(), BODY].map((box) => `${box}${THUMB}:vertical${state}`).join(", ");

export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) and (width: calc(1px * log(2, 2))) {
  ${BODY} { scrollbar-color: auto; }
  ${BODY}::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
  ${BODY}::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); }
  ${BODY}::-webkit-scrollbar-corner { background: transparent; }
  ${BODY}${THUMB} { background: var(--scrollbar-thumb, var(--color-icon-secondary)); }
  ${BODY}${THUMB}:horizontal { min-width: 24px; }${TRACE.rules}
  ${thumbs()} {
    --dither-scroll-y: inherit; --dither-trail-y: inherit; --dither-bar: var(--scrollbar-thumb, var(--color-icon-secondary));
    --dither-fill-up: ${FILL}; --dither-up: ${UP}; --dither-loose: round(up, 1 - var(--dither-fill-up), 1);
    background: ${TIPS.join(", ")}, linear-gradient(var(--dither-bar) 0 0) 0 calc(${cells(TAIL)} * var(--dither-loose) * (1 - var(--dither-up))) / 100% calc(100% - ${cells(TAIL)} * var(--dither-loose)) no-repeat;
  }
  /* 긴 목록에서도 잘 보이게 막대를 조금 길게 둔다. 상자보다 길면 막대가 사라지므로 높이에 맞춘다. WebKit은 여기에 %를 적으면 최소 길이를 0으로 보아 Chromium에서만 쓴다(\`app-region\`은 Chromium에만 있다). */
  @supports (app-region: drag) { ${thumbs()} { min-height: clamp(24px, 60%, ${cells(12)}); } }
  ${thumbs(":hover")} { --dither-bar: var(--scrollbar-thumb-hover, var(--scrollbar-thumb, var(--color-fg-muted))); }
}`;
