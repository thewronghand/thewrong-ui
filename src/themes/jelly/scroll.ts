import { tint, type Pair } from "./colors";
import { amount } from "./drops";
import { alsoWatch, TRAIL, WATCH } from "./motion";

/**
 * 스크롤 막대. 스크롤하면 지나온 쪽으로 늘어나며 방울 둘이 떨어지고, 멈추면 다시 붙으며 출렁인다.
 *
 * 스크롤한 자리(`scroll`)와 그것을 용수철로 늦게 따라오는 값(`trail`)의 차이만큼 늘어난다. 전환은 물려받은 값이 바뀔 때만 걸리므로 자리는 부모가 재고 스크롤하는 요소가 물려받는다.
 */

/** 막대의 색. 테마의 `--scrollbar-thumb`과 `--scrollbar-thumb-hover`에 적는다. */
export const THUMB_COLOR: Pair = [tint("var(--color-primary)", 30, "var(--color-primary-active)"), "var(--color-primary-active)"];
export const THUMB_HOVER: Pair = ["var(--color-primary-active)", "var(--color-primary)"];

const THUMB = "::-webkit-scrollbar-thumb";
const AXES = { y: "vertical", x: "horizontal" } as const;
/** 막대가 값을 물려받으면 스크롤하는 요소의 바로 안쪽 자식도 프레임마다 다시 계산된다. 줄이 바로 들어 있는 긴 목록이 느려지지 않게, 자식이 많으면 움직이지 않는다. */
const LIGHT = ":not(:has(> :nth-child(41)))";
/** 전환이 있는 요소의 것을 덮지 않는다. `:where`로 순위를 0으로 낮춰 테마나 앱이 적은 것이 이기게 한다. 여러 줄 입력칸은 낮아서 늘어날 자리가 없다. */
const BOX = `:theme:where(.ui-scrollbar:not([class*="transition"], textarea)${LIGHT})`;
const HOLDER = `:theme:where(:not(html, body, .ui-scrollbar, [class*="ui-motion-"], [class*="anima"]):has(> .ui-scrollbar))`;
/** 페이지 전체의 막대는 body에 적은 모양을 쓴다. */
const PAGE = ":theme:where(html.ui-scrollbar)";
const BODY = ":theme:where(html.ui-scrollbar > body)";
const MOVING_BODY = `:theme:where(html.ui-scrollbar > body${LIGHT})`;

const thumbs = (boxes: string[], state = "") => boxes.map((box) => `${box}${THUMB}${state}`).join(", ");
const STILL = [":theme:where(.ui-scrollbar)", BODY];
const MOVING = [BOX, MOVING_BODY];

/** 바탕을 막대보다 4px 넓게 잡고 투명한 테두리만큼 안쪽에 그린다. */
export const SCROLL = `
${BODY} { scrollbar-color: auto; }
${STILL.map((box) => `${box}::-webkit-scrollbar`).join(", ")} { width: calc(var(--scrollbar-size) + 4px); height: calc(var(--scrollbar-size) + 4px); }
${BODY}::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); }
${thumbs(STILL)} { min-width: 24px; min-height: 24px; border: 2px solid transparent; border-radius: var(--scrollbar-radius); background: var(--scrollbar-thumb) padding-box; }
${thumbs(STILL, ":hover")} { background: var(--scrollbar-thumb-hover) padding-box; }`;

/** 막대의 양 끝에 비워 두는 길이(px). 방울이 떨어질 자리다. */
const ROOM = 17;
const BAR = "var(--jelly-bar)";
/** 지나온 쪽으로 늘어난 정도(0~1). 긴 목록에서는 막대가 조금씩만 움직이므로 작은 차이를 키운다. */
const reach = (from: string, to: string) => `pow(clamp(0, (${from} - ${to}) * 8, 1), 0.6)`;

/** 떨어진 자리(끝에서 px), 떨어지기 시작하는 정도, 반지름(px), 가운데에서 비낀 거리(px). */
const FALLEN: [far: number, late: number, radius: number, aside: number, isMany?: boolean][] = [
  [10, 0.1, 3.1, 0],
  [2.6, 0.35, 2.1, 0],
  [5.5, 0.5, 1.5, 4, true],
];

function paint(axis: keyof typeof AXES) {
  const isDown = axis === "y";
  const at = (along: string, aside = "50%") => (isDown ? `${aside} ${along}` : `${along} ${aside}`);
  const drops = (["start", "end"] as const).flatMap((side) => FALLEN.map(([far, late, radius, aside, isMany]) => {
    const pulled = `var(--jelly-${side})`;
    const along = `${ROOM + 5}px - ${ROOM + 5 - far}px * clamp(0, (${pulled} - ${late}) / ${1 - late}, 1)`;
    return `radial-gradient(circle calc(${radius}px * clamp(0, (${pulled} - ${late}) * 8, 1) * ${amount(isMany)}) at ${at(`calc(${side === "start" ? "" : "100% - "}(${along}))`, `calc(50% + ${aside}px)`)}, ${BAR} 88%, #0000)`;
  }));
  const cap = (along: string, long: string) => `radial-gradient(${isDown ? `var(--jelly-half) ${long}` : `${long} var(--jelly-half)`} at ${at(along)}, ${BAR} 92%, #0000)`;
  const edge = (side: "-" | "+", nudge: number) => `calc(50% ${side} var(--jelly-half) + ${nudge}px)`;
  const [from, long] = ["var(--jelly-before) + var(--jelly-head)", "100% - var(--jelly-before) - var(--jelly-head) - var(--jelly-after) - var(--jelly-foot)"];
  const middle = `linear-gradient(${isDown ? "to right" : "to bottom"}, #0000 ${edge("-", -0.3)}, ${BAR} ${edge("-", 0.3)} ${edge("+", -0.3)}, #0000 ${edge("+", 0.3)})`;
  return [
    ...drops,
    cap(`calc(${from})`, "var(--jelly-head)"),
    cap("calc(100% - var(--jelly-after) - var(--jelly-foot))", "var(--jelly-foot)"),
    `${middle} ${isDown ? `0 calc(${from}) / 100% calc(${long})` : `calc(${from}) 0 / calc(${long}) 100%`} no-repeat`,
  ].join(", ");
}

const axes = (write: (axis: keyof typeof AXES) => string) => (Object.keys(AXES) as (keyof typeof AXES)[]).map(write);

export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) and (timeline-scope: --jelly) {
  ${HOLDER} { ${alsoWatch()} }
  ${PAGE} { animation: ${WATCH}; animation-timeline: scroll(root), scroll(root x); }
  ${BOX} { scroll-timeline: --jelly-scroll-y y, --jelly-scroll-x x; }
  ${MOVING.join(", ")} { ${axes((axis) => `--jelly-scroll-${axis}: inherit; --jelly-trail-${axis}: var(--jelly-scroll-${axis});`).join(" ")} transition: ${TRAIL}; }
  ${thumbs(MOVING)} {
    --jelly-bar: var(--scrollbar-thumb); --jelly-half: calc(var(--scrollbar-size) / 2 - 2.2px * max(var(--jelly-start), var(--jelly-end)));
    --jelly-before: calc(${ROOM}px - 4px * var(--jelly-start) + 4px * var(--jelly-end)); --jelly-after: calc(${ROOM}px - 4px * var(--jelly-end) + 4px * var(--jelly-start));
    --jelly-head: calc(var(--jelly-half) + 16px * var(--jelly-start)); --jelly-foot: calc(var(--jelly-half) + 16px * var(--jelly-end));
    border: 0; border-radius: 0;
  }
  ${thumbs(MOVING, ":hover")} { --jelly-bar: var(--scrollbar-thumb-hover); }
${axes((axis) => `  ${thumbs(MOVING, `:${AXES[axis]}`)} {
    --jelly-scroll-${axis}: inherit; --jelly-trail-${axis}: inherit; --jelly-start: ${reach(`var(--jelly-scroll-${axis})`, `var(--jelly-trail-${axis})`)}; --jelly-end: ${reach(`var(--jelly-trail-${axis})`, `var(--jelly-scroll-${axis})`)};
    min-${axis === "y" ? "height" : "width"}: 60px; background: ${paint(axis)};
  }`).join("\n")}
}`;
