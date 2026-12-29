import { INK, tint, type Pair } from "./colors";
import { amount } from "./drops";
import { alsoWatch, APP_TRAIL, scope, TRAIL, WATCH, WATCH_INNER, WATCH_PAGE, type Place } from "./motion";

/**
 * 스크롤 막대. 스크롤하면 지나온 쪽으로 늘어나며 방울 둘이 떨어지고, 멈추면 다시 붙으며 출렁인다.
 *
 * 스크롤한 자리(`scroll`)와 그것을 용수철로 늦게 따라오는 값(`trail`)의 차이만큼 늘어난다. 전환은 물려받은 값이 바뀔 때만 걸리므로 자리는 부모가 재고 스크롤하는 요소가 물려받는다.
 */

/** 막대의 색. 버튼의 분홍은 흰 바탕에서 1.6:1이라 가는 막대로는 잘 안 보여, 한 단계 진한 분홍을 쓴다(라이트에서 카드 위 3.1:1, 페이지 바탕 위 2.9:1). */
export const THUMB_COLOR = "var(--color-primary-active)";
export const THUMB_HOVER: Pair = [tint(THUMB_COLOR, 85, INK), "var(--color-primary)"];

const THUMB = "::-webkit-scrollbar-thumb";
const AXES = { y: "vertical", x: "horizontal" } as const;
type Axis = keyof typeof AXES;
const BOXES = ".ui-scrollbar";
/** 자리를 재는 부모와 스크롤하는 요소는 바로 안쪽 자식까지 프레임마다 다시 계산된다. 줄이 바로 들어 있는 긴 목록이 느려지지 않게, 자식이 많으면 움직이지 않는다. */
const LIGHT = ":where(:not(:has(> :nth-child(101))))";
/** 나뉜 화면의 패널은 폭의 전환이 있어, 막대의 전환을 함께 적는다. */
const PANE = '[data-ui="split-pane-panel"]';
const NAVIGATION = '[data-ui="app-shell-navigation"]';
const within = (selector: string) => `:theme:where(${selector})`;
const boxes = (where = "*") => within(`${BOXES}:is(${where})${LIGHT}`);
const BOX = boxes();
/** 여러 줄 입력칸은 서너 줄 높이라 막대도 짧다. */
const FIELD = boxes("textarea");
const HOLDER = within(`:not(html, ${BOXES}):has(> ${BOXES})`);
const OUTER = within(`${BOXES}:has(> ${BOXES})`);
/** 페이지 전체의 막대는 body에 적은 모양을 쓴다. */
const PAGE = within(`html${BOXES}`);
const BODY = within(`html${BOXES} > body`);
const MOVING_BODY = within(`html${BOXES} > body${LIGHT}`);

const thumbs = (boxes: string[], state = "") => boxes.map((box) => `${box}${THUMB}${state}`).join(", ");
const STILL = [within(BOXES), BODY];
const MOVING = [BOX, MOVING_BODY];

/** 바탕을 막대보다 4px 넓게 잡고 투명한 테두리만큼 안쪽에 그린다. */
export const SCROLL = `
@supports selector(::-webkit-scrollbar) {
  ${BODY} { scrollbar-color: auto; }
  ${STILL.map((box) => `${box}::-webkit-scrollbar`).join(", ")} { width: calc(var(--scrollbar-size) + 4px); height: calc(var(--scrollbar-size) + 4px); }
  ${BODY}::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); }
  ${BODY}::-webkit-scrollbar-corner { background: transparent; }
  ${thumbs(STILL)} { min-width: 24px; min-height: 24px; border: 2px solid transparent; border-radius: var(--scrollbar-radius); background: var(--scrollbar-thumb) padding-box; }
  ${thumbs(STILL, ":hover")} { background: var(--scrollbar-thumb-hover) padding-box; }
}`;

/** 막대의 양 끝에 비워 두는 길이(px). 방울이 떨어질 자리다. */
const ROOM = 17;
/** 비워 두는 길이와 방울, 늘어나는 길이의 배율. 여러 줄 입력칸에서만 작게 줄인다. */
const SCALE = "var(--jelly-scale)";
const FIELD_SCALE = 0.7;
/** 늘어나는 모양을 그릴 수 있는 막대의 길이(px). 낮은 상자의 막대는 이보다 짧아, 양 끝을 비우지 않은 멈춘 모양으로 그린다. */
const LONG = 60;
const FIELD_LONG = 46;
const IS_LONG = "(100% - var(--jelly-long) + 0.5px) * 9999";
const longOnly = (length: string) => `clamp(0px, ${IS_LONG}, ${length})`;
const shortOnly = (length: string) => `clamp(0px, -1 * ${IS_LONG}, ${length})`;
const BAR = "var(--jelly-bar)";
/** 지나온 쪽으로 늘어난 정도(0~1). 긴 목록에서는 막대가 조금씩만 움직이므로 작은 차이를 키운다. */
const reach = (from: string, to: string) => `pow(clamp(0, (${from} - ${to}) * 8, 1), 0.6)`;

/** 떨어진 자리(끝에서 px), 떨어지기 시작하는 정도, 반지름(px), 가운데에서 비낀 거리(px). */
const FALLEN: [far: number, late: number, radius: number, aside: number, isMany?: boolean][] = [
  [10, 0.1, 3.1, 0],
  [2.6, 0.35, 2.1, 0],
  [5.5, 0.5, 1.5, 4, true],
];

function paint(axis: Axis) {
  const isDown = axis === "y";
  const at = (along: string, aside = "50%") => (isDown ? `${aside} ${along}` : `${along} ${aside}`);
  const drops = (["start", "end"] as const).flatMap((side) => FALLEN.map(([far, late, radius, aside, isMany]) => {
    const pulled = `var(--jelly-${side})`;
    const along = `(${ROOM + 5}px - ${ROOM + 5 - far}px * clamp(0, (${pulled} - ${late}) / ${1 - late}, 1)) * ${SCALE}`;
    return `radial-gradient(circle calc(${radius}px * ${SCALE} * clamp(0, (${pulled} - ${late}) * 8, 1) * ${amount(isMany)}) at ${at(`calc(${side === "start" ? "" : "100% - "}(${along}))`, `calc(50% + ${aside}px)`)}, ${BAR} 88%, #0000) 0 0 / ${isDown ? `100% ${longOnly("100%")}` : `${longOnly("100%")} 100%`} no-repeat`;
  }));
  /** 양 끝의 타원과 그 사이의 면. 비워 두는 길이, 끝의 길이, 굵기의 절반을 받는다. */
  const body = (fit: typeof longOnly, half: string, [before, head]: [string, string], [after, foot]: [string, string]) => {
    /** 짧은 막대에서 반대쪽까지 내려오지 않도록 제 쪽 절반만 그린다. */
    const cap = (isStart: boolean, room: string, long: string) => {
      const length = fit(`${room} + ${long}`);
      // 가장자리가 92%부터 옅어지므로, 가장 넓은 곳이 가운데 면과 같은 폭이 되도록 그만큼 넓힌다.
      const wide = `calc(${half} * 1.04)`;
      const place = isStart ? "0" : "100%";
      return `radial-gradient(${isDown ? `${wide} ${long}` : `${long} ${wide}`} at ${at(isStart ? "100%" : "0%")}, ${BAR} 92%, #0000) ${isDown ? `0 ${place} / 100% ${length}` : `${place} 0 / ${length} 100%`} no-repeat`;
    };
    const edge = (side: "-" | "+", nudge: number) => `calc(50% ${side} ${half} + ${nudge}px)`;
    const middle = `linear-gradient(${isDown ? "to right" : "to bottom"}, #0000 ${edge("-", -0.3)}, ${BAR} ${edge("-", 0.3)} ${edge("+", -0.3)}, #0000 ${edge("+", 0.3)})`;
    // 1px씩 겹쳐야 이은 자리에 실금이 생기지 않는다.
    const from = `calc(${before} + ${head} - 1px)`;
    const length = fit(`100% - ${before} - ${head} - ${after} - ${foot} + 2px`);
    return [cap(true, before, head), cap(false, after, foot), `${middle} ${isDown ? `0 ${from} / 100% ${length}` : `${from} 0 / ${length} 100%`} no-repeat`];
  };
  const size = "var(--scrollbar-size) / 2";
  return [
    ...drops,
    ...body(longOnly, "var(--jelly-half)", ["var(--jelly-before)", "var(--jelly-head)"], ["var(--jelly-after)", "var(--jelly-foot)"]),
    ...body(shortOnly, `calc(${size})`, ["2px", `calc(${size})`], ["2px", `calc(${size})`]),
  ].join(", ");
}

const axes = (write: (axis: Axis) => string) => (Object.keys(AXES) as Axis[]).map(write);
/** 부모가 잰 자리를 물려받아 따라간다. */
const follow = (place: Place) => `${place === "page" ? "" : `scroll-timeline: ${axes((axis) => `--jelly-${place}-${axis} ${axis}`).join(", ")}; `}${
  axes((axis) => `--jelly-${place}-${axis}: inherit; --jelly-scroll-${axis}: var(--jelly-${place}-${axis}); --jelly-trail-${axis}: var(--jelly-${place}-${axis});`).join(" ")}`;
/** 잴 이름이 남지 않은 자리(나란한 셋째부터, 겹친 안쪽의 둘째부터). 이름이 겹쳐 다른 막대까지 멈추지 않게 재지 않는다. */
const STOP = `scroll-timeline: none; ${axes((axis) => `--jelly-scroll-${axis}: 0; --jelly-trail-${axis}: 0;`).join(" ")}`;
/** 늘어난 정도. 오른쪽에서 왼쪽으로 쓰는 글의 가로 스크롤은 오른쪽 끝에서부터 센다. */
const pull = (axis: Axis, isReversed = false) => {
  const ahead = reach(`var(--jelly-scroll-${axis})`, `var(--jelly-trail-${axis})`);
  const behind = reach(`var(--jelly-trail-${axis})`, `var(--jelly-scroll-${axis})`);
  return `--jelly-start: ${isReversed ? behind : ahead}; --jelly-end: ${isReversed ? ahead : behind};`;
};

/**
 * 앱의 요소에 거는 전환과 애니메이션은 가장 낮은 레이어(Tailwind의 `theme`)에 둔다. 레이어 밖에 두면 순위가 0이어도 앱이 레이어에 적은 것을 이긴다.
 * 앱이나 컴포넌트가 제 움직임을 적은 요소에서는 그것이 이겨 막대가 멈춰 있고, 컴포넌트의 것은 레이어 밖에서 함께 적는다.
 */
export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) and (timeline-scope: --jelly) {
  @layer theme {
    /* 부모에 \`:has()\`를 붙여 그 자식만 고르면, Chromium이 요소를 하나 넣을 때마다 화면 전체를 다시 계산한다. */
    :theme { ${(["first", "next", "inner"] as const).flatMap((place) => axes((axis) => `--jelly-${place}-${axis}: initial;`)).join(" ")} }
    ${HOLDER} { ${scope(["first", "next"])} }
    ${OUTER} { ${scope(["inner"])} }
    ${HOLDER}${LIGHT} { ${WATCH} }
    ${OUTER}${LIGHT} { ${WATCH_INNER} }
    ${PAGE} { ${WATCH_PAGE} }
    ${BOX} { ${follow("first")} }
    ${boxes(`${BOXES} ~ *`)} { ${follow("next")} }
    ${boxes(`${BOXES} > *`)} { ${follow("inner")} }
    ${boxes(`${BOXES} ~ ${BOXES} ~ *, ${BOXES} > ${BOXES} ~ *, ${BOXES} > ${BOXES} > *`)} { ${STOP} }
    ${MOVING_BODY} { ${follow("page")} }
    ${MOVING.join(", ")} { transition: ${APP_TRAIL}; }
  }
  ${PANE}[class*="transition"]:theme { transition: width var(--duration-fast) var(--ease-control), height var(--duration-fast) var(--ease-control), ${TRAIL}; }
  ${NAVIGATION}:theme { ${alsoWatch("ui-slide-in calc(220ms * var(--motion-scale)) var(--ease-control)")} }
  ${NAVIGATION}[data-closing]:theme { ${alsoWatch("ui-slide-out calc(180ms * var(--motion-scale)) var(--ease-control) forwards")} }
  ${thumbs(MOVING)} {
    --jelly-bar: var(--scrollbar-thumb); --jelly-half: calc(var(--scrollbar-size) / 2 - 2.2px * max(var(--jelly-start), var(--jelly-end)));
    --jelly-scale: 1; --jelly-long: ${LONG}px;
    --jelly-before: calc((${ROOM}px - 4px * var(--jelly-start) + 4px * var(--jelly-end)) * ${SCALE}); --jelly-after: calc((${ROOM}px - 4px * var(--jelly-end) + 4px * var(--jelly-start)) * ${SCALE});
    --jelly-head: calc(var(--jelly-half) + 16px * ${SCALE} * var(--jelly-start)); --jelly-foot: calc(var(--jelly-half) + 16px * ${SCALE} * var(--jelly-end));
    border: 0; border-radius: 0;
  }
  ${FIELD}${THUMB} { --jelly-scale: ${FIELD_SCALE}; --jelly-long: ${FIELD_LONG}px; }
  ${thumbs(MOVING, ":hover")} { --jelly-bar: var(--scrollbar-thumb-hover); }
${axes((axis) => `  ${thumbs(MOVING, `:${AXES[axis]}`)} {
    --jelly-scroll-${axis}: inherit; --jelly-trail-${axis}: inherit; ${pull(axis)}
    background: ${paint(axis)};
  }`).join("\n")}
  /* 긴 목록에서도 늘어나게 막대를 조금 길게 둔다. WebKit은 여기에 %나 식을 적으면 최소 길이를 0으로 보므로 Chromium에서만 쓴다(\`app-region\`은 Chromium에만 있다). */
  @supports (app-region: drag) {
${axes((axis) => `    ${thumbs(MOVING, `:${AXES[axis]}`)} { min-${axis === "y" ? "height" : "width"}: clamp(24px, 60%, ${LONG}px); }`).join("\n")}
    ${FIELD}${THUMB}:vertical { min-height: clamp(24px, 100% - 26px, ${FIELD_LONG}px); }
  }
  ${thumbs(MOVING.map((box) => `${box}:dir(rtl)`), ":horizontal")} { ${pull("x", true)} }
}`;
