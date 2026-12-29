import { alsoWatch, any, cells, WATCH } from "./motion";

/**
 * 스크롤 막대. 멈춰 있으면 각진 막대(`--scrollbar-radius`)이고, 스크롤하는 동안에만 지나온 쪽 끝이 칸으로 흩어졌다가 멈추면 다시 찬다.
 *
 * 스크롤한 자리(`now`)와 그것을 늦게 따라오는 값(`late`)의 차이가 빠르기다. 전환은 물려받은 값이 바뀔 때만 걸리므로 자리는 부모가 재고 스크롤하는 요소가 물려받는다.
 */

/** 흩어지는 끝의 길이(칸). */
const TAIL = 7;
/** 여는 움직임이나 전환이 있는 요소의 것을 덮지 않는다. 클래스로 건 것은 이름으로 거르고, 이 테마가 건 것은 `:where`로 순위를 낮춰 그쪽이 이기게 한다. */
const BUSY = `:not([class*="ui-motion-"], [class*="anima"], [class*="transition"], ${any("picker-panel", "search-box-panel", "textarea")})`;
/** 막대가 값을 물려받으면 스크롤하는 요소의 바로 안쪽 자식도 프레임마다 다시 계산된다. 줄이 바로 들어 있는 긴 목록이 느려지지 않게, 자식이 많으면 네모로만 둔다. */
const LIGHT = ":not(:has(> :nth-child(41)))";
const BOX = `:theme:where(.ui-scrollbar${BUSY}${LIGHT})`;
const HOLDER = `:theme:where(:not(html, body, .ui-scrollbar)${BUSY}:has(> .ui-scrollbar))`;
/** 페이지 전체의 막대는 body에 적은 모양을 쓴다. */
const PAGE = "html.ui-scrollbar:theme";
const BODY = `${PAGE} > body${LIGHT}`;

const THUMB = "::-webkit-scrollbar-thumb";
const RATE = "var(--dither-now) - var(--dither-late)";
/** 흩어진 칸 수. 긴 목록에서는 차이가 작으므로 배로 늘 때마다 한 칸씩 늘린다. */
const LOOSE = `round(down, clamp(0, log(max(1, 2 * (${RATE}), -2 * (${RATE})), 2), ${TAIL}), 1)`;
/** 위로 스크롤하면 1. 지나온 쪽인 아래 끝이 흩어진다. */
const UP = `clamp(0, (var(--dither-late) - var(--dither-now)) * 9999, 1)`;
/** 0~1 사이에 불규칙하게 놓이는 칸마다의 값. 스크롤하거나 뒤따라 차는 동안 바뀐다. */
const noise = (cell: number) => `mod(var(--dither-beat) * ${((cell * cell * 0.137 + cell * 0.618 + 0.37) % 1).toFixed(3)} + ${((cell * cell * 0.271 + cell * 0.381) % 1).toFixed(3)}, 1)`;
/** 막대의 폭은 두 칸이다. 칸마다 비움, 옅게, 반투명, 채움 가운데 하나이고 바깥 줄일수록 성기다. */
const TIPS = Array.from({ length: TAIL * 2 }, (_, cell) => {
  const row = Math.floor(cell / 2);
  const strength = `clamp(0, round(${noise(cell)} * 0.9 + ${((row / (TAIL - 1)) * 0.85 - 0.35).toFixed(2)}, 0.33), 1)`;
  return `linear-gradient(rgb(from var(--dither-bar) r g b / calc(alpha * ${strength})) 0 0) ${(cell % 2) * 100}% calc(100% * var(--dither-up) + ${cells(row)} * (1 - 2 * var(--dither-up))) / 50% calc(${cells(1)} * clamp(0, var(--dither-loose) - ${row}, 1)) no-repeat`;
});

const thumbs = (state = "") => [BOX, BODY].map((box) => `${box}${THUMB}:vertical${state}`).join(", ");

export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) and (width: calc(1px * log(2, 2))) {
  ${BODY} { scrollbar-color: auto; }
  ${BODY}::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
  ${BODY}::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); }
  ${BODY}${THUMB} { background: var(--scrollbar-thumb, var(--color-icon-secondary)); }
  ${BODY}${THUMB}:horizontal { min-width: 24px; }
  ${HOLDER} { ${alsoWatch()} }
  ${PAGE} { animation: ${WATCH}; animation-timeline: scroll(root); }
  ${BOX} { scroll-timeline: --dither-scroll; }
  ${BOX}, ${BODY} { --dither-now: inherit; --dither-late: var(--dither-now); transition: --dither-late 420ms cubic-bezier(0.2, 0.6, 0.3, 1); }
  ${thumbs()} {
    --dither-now: inherit; --dither-late: inherit; --dither-bar: var(--scrollbar-thumb, var(--color-icon-secondary));
    --dither-loose: ${LOOSE}; --dither-up: ${UP}; --dither-beat: round(down, var(--dither-now) / 9 + var(--dither-late) / 13, 1); min-height: ${cells(10)};
    background: ${TIPS.join(", ")}, linear-gradient(var(--dither-bar) 0 0) 0 calc(${cells(1)} * var(--dither-loose) * (1 - var(--dither-up))) / 100% calc(100% - ${cells(1)} * var(--dither-loose)) no-repeat;
  }
  ${thumbs(":hover")} { --dither-bar: var(--scrollbar-thumb-hover, var(--scrollbar-thumb, var(--color-fg-muted))); }
}`;
