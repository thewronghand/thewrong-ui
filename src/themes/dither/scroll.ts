import { alsoWatch, any, cells, WATCH } from "./motion";

/**
 * 스크롤 막대. 멈춰 있으면 각진 막대(`--scrollbar-radius`)이고, 스크롤하는 동안에만 지나온 쪽 끝이 칸으로 흩어졌다가 멈추면 다시 찬다.
 *
 * 스크롤한 자리(`now`)와 그것을 늦게 따라오는 값(`late`)의 차이가 빠르기다. 전환은 물려받은 값이 바뀔 때만 걸리므로 자리는 부모가 재고 스크롤하는 요소가 물려받는다.
 */

/** 흩어지는 끝의 길이(칸). */
const TAIL = 6;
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
const COLOR = "var(--dither-bar)";
const FACE = `linear-gradient(${COLOR} 0 0)`;
const RATE = "(var(--dither-now) - var(--dither-late))";
/** 위(아래로 스크롤할 때)와 아래에서 흩어진 칸 수. 긴 목록에서는 차이가 작으므로 배로 늘 때마다 한 칸씩 늘린다. */
const loose = (sign: string) => `round(down, clamp(0, log(max(1, ${sign}${RATE} * 2), 2), ${TAIL}), 1)`;
/** 막대의 폭이 두 칸이라 한 줄에 한 칸씩 엇갈려 켜고, 바깥에서 둘째 줄은 비운다. 스크롤하면 켜진 칸이 옆으로 바뀐다. */
const tail = (count: string, isTop: boolean) =>
  Array.from({ length: TAIL }, (_, row) => {
    const side = `calc(100% * mod(round(down, var(--dither-now) / 7, 1) + ${row}, 2))`;
    const place = isTop ? cells(row) : `calc(100% - ${cells(row)})`;
    return `${FACE} ${side} ${place} / 50% calc(${cells(1)} * ${row === 1 ? 0 : `clamp(0, ${count} - ${row}, 1)`}) no-repeat`;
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
    --dither-top: ${loose("")}; --dither-bottom: ${loose("-1 * ")}; min-height: ${cells(10)};
    background: ${[...tail("var(--dither-top)", true), ...tail("var(--dither-bottom)", false)].join(", ")}, ${FACE} 0 calc(${cells(1)} * var(--dither-top)) / 100% calc(100% - ${cells(1)} * (var(--dither-top) + var(--dither-bottom))) no-repeat;
  }
  ${thumbs(":hover")} { --dither-bar: var(--scrollbar-thumb-hover, var(--scrollbar-thumb, var(--color-fg-muted))); }
}`;
