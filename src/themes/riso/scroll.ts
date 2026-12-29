import { any } from "./ink";

/**
 * 스크롤 막대. 멈춰 있으면 두 잉크가 딱 겹친 각진 막대(`--scrollbar-thumb`)이고, 스크롤하면 가는 쪽 끝에 분홍이, 지나온 쪽 끝에 파랑이 드러났다가 다시 겹친다.
 *
 * 스크롤한 자리(`scrolled`)와 그것을 늦게 따라오는 값(`lagged`)의 차이가 빠르기다. 전환은 물려받은 값이 바뀔 때만 걸리므로 자리는 부모가 재고 스크롤하는 요소가 물려받는다.
 */

/** 여는 움직임이나 전환이 있는 요소의 것을 덮지 않는다. 라이브러리의 클래스로 건 것은 이름으로 거르고, 나머지는 `:where`로 순위를 0으로 낮춰 테마나 앱이 적은 것이 이기게 한다. */
const BUSY = `:not([class*="ui-motion-"], [class*="anima"], [class*="transition"], ${any("picker-panel", "search-box-panel", "textarea")})`;
/** 막대가 값을 물려받으면 스크롤하는 요소의 바로 안쪽 자식도 프레임마다 다시 계산된다. 자식이 많으면 꽉 찬 막대로만 둔다. */
const LIGHT = ":not(:has(> :nth-child(41)))";
const BOX = `:theme:where(.ui-scrollbar${BUSY}${LIGHT})`;
const HOLDER = `:theme:where(:not(html, body, .ui-scrollbar)${BUSY}:has(> .ui-scrollbar))`;
/** 페이지 전체의 막대는 body에 적은 모양을 쓴다. */
const PAGE = ":theme:where(html.ui-scrollbar)";
const BODY = `:theme:where(html.ui-scrollbar > body${LIGHT})`;

/** 안쪽 `.ui-scrollbar`가 스크롤한 자리를 재는 애니메이션. */
const WATCH = "riso-scrolled linear both";
/** 여는 움직임이 있는 창은 그 뒤에 이것을 잇는다. */
export const alsoWatch = (...animations: string[]) => `animation: ${[...animations, WATCH].join(", ")}; timeline-scope: --riso-scroll; animation-timeline: ${animations.map(() => "auto, ").join("")}--riso-scroll;`;

const THUMB = "::-webkit-scrollbar-thumb";
const RATE = "var(--riso-scrolled) - var(--riso-lagged)";
/** 한쪽 잉크만 보이는 끝의 길이. 긴 목록에서는 차이가 작으므로 로그로 잰다. */
const GAP = `calc(18px * clamp(0, log(max(1, 2 * (${RATE}), -2 * (${RATE})), 2), 6) / 6)`;
const DOWN = `clamp(0, (${RATE}) * 9999, 1)`;
const end = (pinkShare: string) => `color-mix(in srgb, var(--riso-pink) calc(100% * ${pinkShare}), var(--riso-blue))`;
const thumbs = [BOX, BODY].map((box) => `${box}${THUMB}:vertical`).join(", ");

export const SCROLL_KEYFRAMES = "@keyframes riso-scrolled { to { --riso-scrolled: 1000; } }";
export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) and (width: calc(1px * log(2, 2))) {
  ${BODY} { scrollbar-color: auto; }
  ${BODY}::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
  ${BODY}::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); }
  ${BODY}${THUMB} { background: var(--scrollbar-thumb); }
  ${BODY}${THUMB}:horizontal { min-width: 24px; }
  ${HOLDER} { ${alsoWatch()} }
  ${PAGE} { animation: ${WATCH}; animation-timeline: scroll(root); }
  ${BOX} { scroll-timeline: --riso-scroll; }
  ${BOX}, ${BODY} { --riso-scrolled: inherit; --riso-lagged: var(--riso-scrolled); transition: --riso-lagged 520ms cubic-bezier(0.3, 0.3, 0.3, 1); }
  ${thumbs} {
    --riso-scrolled: inherit; --riso-lagged: inherit; --riso-gap: ${GAP}; --riso-down: ${DOWN}; min-height: 48px;
    background: linear-gradient(${end("(1 - var(--riso-down))")} var(--riso-gap), var(--scrollbar-thumb) 0 calc(100% - var(--riso-gap)), ${end("var(--riso-down)")} 0);
  }
}`;
