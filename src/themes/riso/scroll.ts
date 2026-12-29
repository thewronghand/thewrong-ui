import { ui } from "./ink";

/**
 * 스크롤 막대. 멈춰 있으면 두 잉크가 딱 겹친 각진 막대(`--scrollbar-thumb`)이고, 스크롤하면 가는 쪽 끝에 분홍이, 지나온 쪽 끝에 파랑이 드러났다가 다시 겹친다.
 *
 * 스크롤한 자리(`scrolled`)와 그것을 늦게 따라오는 값(`lagged`)의 차이가 빠르기다. 전환은 물려받은 값이 바뀔 때만 걸리므로 자리는 부모가 재고 스크롤하는 요소가 물려받는다.
 */

const BOXES = ".ui-scrollbar";
/** 자리를 재는 부모와 스크롤하는 요소는 바로 안쪽 자식까지 프레임마다 다시 계산된다. 줄이 바로 들어 있는 긴 목록이 느려지지 않게, 자식이 많으면 겹친 막대로만 둔다. */
const LIGHT = ":not(:has(> :nth-child(41)))";
const within = (selector: string) => `:theme:where(${selector})`;
const boxes = (where = "*") => within(`${BOXES}:is(${where})${LIGHT}`);
const BOX = boxes();
const HOLDER = `:not(html, ${BOXES}):has(> ${BOXES})`;
/** 폭의 전환이 있어 막대의 전환을 함께 적는다. */
const PANE = ui("split-pane-panel");
const NAVIGATION = ui("app-shell-navigation");
/** 페이지 전체의 막대는 body에 적은 모양을 쓴다. */
const PAGE = within(`html${BOXES}`);
const BODY = within(`html${BOXES} > body${LIGHT}`);

/** 스크롤한 자리를 재는 이름. 한 부모 안에서 이름이 겹치면 브라우저가 둘 다 재지 않으므로, 나란한 둘째(`next`)와 페이지 전체(`page`)를 따로 둔다. */
const NEAR = ["first", "next"] as const;
type Place = (typeof NEAR)[number] | "page";
/**
 * 스크롤한 자리를 재는 애니메이션. 시간(1s)은 스크롤한 길이에 맞춰 늘어나므로 뜻이 없지만, 없으면 WebKit이 끝 값에 굳는다.
 * 끝을 1px 넘겨 두어, 바닥에 닿을 때마다 애니메이션이 끝났다는 이벤트가 앱으로 올라가지 않게 한다.
 */
const watch = (animations: readonly string[], places: readonly Place[] = NEAR) =>
  `animation: ${[...animations, ...places.map((place) => `riso-${place} 1s linear both`)].join(", ")}; animation-timeline: ${[...animations.map(() => "auto"), ...places.map((place) => (place === "page" ? "scroll(root)" : `--riso-${place}`))].join(", ")}; animation-range: 0% calc(100% + 1px);`;
/** 안쪽 상자가 내놓은 이름을 이 요소에 가둔다. */
const SCOPE = `timeline-scope: ${NEAR.map((place) => `--riso-${place}`).join(", ")};`;
/** 안쪽 `.ui-scrollbar`가 스크롤한 자리를 잰다. 여는 움직임이 있는 창은 그 움직임을 넘겨 함께 적는다. */
export const alsoWatch = (...animations: string[]) => `${watch(animations)} ${SCOPE}`;
/** 부모가 잰 자리를 물려받아 따라간다. */
const follow = (place: Place) => `${place === "page" ? "" : `scroll-timeline: --riso-${place}; `}--riso-${place}: inherit; --riso-scrolled: var(--riso-${place}); --riso-lagged: var(--riso-${place});`;
/** 앱의 요소에 거는 것은 앞의 여덟 칸을 비운다. 앱이 `animation-name`이나 `transition-property`처럼 낱개로 적으면 앞 칸부터 바뀌므로, 막대의 타임라인과 곡선이 앱의 것에 붙지 않는다. */
const spare = (empty: string) => Array.from({ length: 8 }, () => empty);
/** 스크롤하는 요소가 그 자리를 늦게 따라가는 전환. */
const TRAIL = "--riso-lagged 520ms cubic-bezier(0.3, 0.3, 0.3, 1)";

const THUMB = "::-webkit-scrollbar-thumb";
const RATE = "var(--riso-scrolled) - var(--riso-lagged)";
/** 한쪽 잉크만 보이는 끝의 길이. 긴 목록에서는 차이가 작으므로 로그로 잰다. */
const GAP = `calc(18px * clamp(0, log(max(1, 2 * (${RATE}), -2 * (${RATE})), 2), 6) / 6)`;
const DOWN = `clamp(0, (${RATE}) * 9999, 1)`;
const end = (pinkShare: string) => `color-mix(in srgb, var(--riso-pink) calc(100% * ${pinkShare}), var(--riso-blue))`;
const thumbs = [BOX, BODY].map((box) => `${box}${THUMB}:vertical`).join(", ");

export const SCROLL_KEYFRAMES = [...NEAR, "page"].map((place) => `@keyframes riso-${place} { to { --riso-${place}: 1000; } }`).join("\n");
/**
 * 앱의 요소에 거는 전환과 애니메이션은 가장 낮은 레이어(Tailwind의 `theme`)에 둔다. 레이어 밖에 두면 순위가 0이어도 앱이 레이어에 적은 것을 이긴다.
 * 앱이나 컴포넌트가 제 움직임을 적은 요소에서는 그것이 이겨 막대가 멈춰 있고, 컴포넌트의 것은 레이어 밖에서 함께 적는다.
 */
export const SCROLL_MOTION = `
@supports (animation-timeline: scroll()) and (width: calc(1px * log(2, 2))) {
  ${BODY} { scrollbar-color: auto; }
  ${BODY}::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
  ${BODY}::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); }
  ${BODY}::-webkit-scrollbar-corner { background: transparent; }
  ${BODY}${THUMB} { background: var(--scrollbar-thumb); }
  ${BODY}${THUMB}:horizontal { min-width: 24px; }
  @layer theme {
    /* 스크롤하는 요소가 아닌 자식과 안쪽의 다른 테마까지 물려받지 않게 끊는다. 부모에 \`:has()\`를 붙여 그 자식만 고르면, Chromium이 요소를 하나 넣을 때마다 화면 전체를 다시 계산한다. */
    :theme, :theme > :where([data-theme]) { --riso-first: initial; --riso-next: initial; }
    ${within(HOLDER)} { ${SCOPE} }
    ${within(`${HOLDER}${LIGHT}`)} { ${watch(spare("none"))} }
    ${PAGE} { ${watch(spare("none"), ["page"])} }
    ${BOX} { ${follow("first")} }
    ${boxes(`${BOXES} ~ *`)} { ${follow("next")} }
    /* 이름이 남지 않은 자리(나란한 셋째부터, 다른 스크롤 영역 바로 안). 다른 막대까지 멈추지 않게 재지 않는다. */
    ${boxes(`${BOXES} ~ ${BOXES} ~ *, ${BOXES} > *`)} { scroll-timeline: none; --riso-scrolled: 0; --riso-lagged: 0; }
    ${BODY} { ${follow("page")} }
    /* \`all\`은 \`transition-duration\`만 적은 앱의 것이 그대로 돌게 한다. */
    ${BOX}, ${BODY} { transition: ${[...spare("all 0s"), TRAIL].join(", ")}; }
  }
  ${PANE}[class*="transition"]:theme { transition: width var(--duration-fast) var(--ease-control), height var(--duration-fast) var(--ease-control), ${TRAIL}; }
  ${NAVIGATION}:theme { ${alsoWatch("ui-slide-in calc(220ms * var(--motion-scale)) var(--ease-control)")} }
  ${NAVIGATION}[data-closing]:theme { ${alsoWatch("ui-slide-out calc(180ms * var(--motion-scale)) var(--ease-control) forwards")} }
  ${thumbs} {
    --riso-scrolled: inherit; --riso-lagged: inherit; --riso-gap: ${GAP}; --riso-down: ${DOWN};
    background: linear-gradient(${end("(1 - var(--riso-down))")} var(--riso-gap), var(--scrollbar-thumb) 0 calc(100% - var(--riso-gap)), ${end("var(--riso-down)")} 0);
  }
  /* 두 색이 보일 만큼 막대를 조금 길게 둔다. 상자보다 길면 막대가 사라지므로 높이에 맞춘다. WebKit은 여기에 %를 적으면 최소 길이를 0으로 보아 Chromium에서만 쓴다(\`app-region\`은 Chromium에만 있다). */
  @supports (app-region: drag) { ${thumbs} { min-height: clamp(24px, 60%, 48px); } }
}`;
