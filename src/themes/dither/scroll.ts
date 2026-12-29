import { alsoWatch, APP_TRAIL, cells, SCOPE, TRAIL, ui, WATCH, WATCH_PAGE, type Place } from "./motion";

/**
 * 스크롤 막대. 멈춰 있으면 각진 막대(`--scrollbar-radius`)이고, 스크롤하면 지나온 쪽 끝이 성겨졌다가 슬라이더의 채움처럼 늦게 따라 찬다.
 *
 * 스크롤한 자리(`scrolled`)와 그것을 늦게 따라오는 값(`lagged`)의 차이가 빠르기다. 전환은 물려받은 값이 바뀔 때만 걸리므로 자리는 부모가 재고 스크롤하는 요소가 물려받는다.
 */

/** 흩어지는 끝의 길이(칸). */
const TAIL = 5;
const BOXES = ".ui-scrollbar";
/** 자리를 재는 부모와 스크롤하는 요소는 바로 안쪽 자식까지 프레임마다 다시 계산된다. 줄이 바로 들어 있는 긴 목록이 느려지지 않게, 자식이 많으면 네모로만 둔다. */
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
/** 부모가 잰 자리를 물려받아 따라간다. */
const follow = (place: Place) => `${place === "page" ? "" : `scroll-timeline: --dither-${place}; `}--dither-${place}: inherit; --dither-scrolled: var(--dither-${place}); --dither-lagged: var(--dither-${place});`;

const THUMB = "::-webkit-scrollbar-thumb";
const RATE = "var(--dither-scrolled) - var(--dither-lagged)";
/** 끝이 따라온 정도. 1이면 꽉 차 있다. 긴 목록에서는 차이가 작으므로 배로 줄 때마다 같은 만큼씩 찬다. */
const FILL = `calc(1 - clamp(0, log(max(1, 2 * (${RATE}), -2 * (${RATE})), 2), 7) / 7)`;
/** 위로 스크롤하면 1. 지나온 쪽인 아래 끝이 성겨진다. */
const UP = "clamp(0, (var(--dither-lagged) - var(--dither-scrolled)) * 9999, 1)";
/** 막대의 폭인 두 칸에 놓는 문턱값(위에서부터 두 칸씩). 칸마다 정해져 있어 깜빡이지 않고, 안쪽부터 옅게, 반투명, 채움으로 짙어지기만 한다. */
const LIMITS = [0.55, 0.05, 0.2, 0.9, 0.75, 0.3, 0.1, 0.65, 0.5, 0];
const TIPS = LIMITS.map((limit, cell) => {
  const row = Math.floor(cell / 2);
  const start = ((row / (TAIL - 1)) * 0.95 - limit * 0.55 - 0.15).toFixed(2);
  return `linear-gradient(rgb(from var(--dither-bar) r g b / calc(alpha * clamp(0, round(var(--dither-fill-up) * 1.8 + ${start}, 0.33), 1))) 0 0) ${(cell % 2) * 100}% calc(100% * var(--dither-up) + ${cells(row)} * (1 - 2 * var(--dither-up))) / 50% calc(${cells(1)} * var(--dither-loose)) no-repeat`;
});

const thumbs = (state = "") => [BOX, BODY].map((box) => `${box}${THUMB}:vertical${state}`).join(", ");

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
  ${BODY}${THUMB} { background: var(--scrollbar-thumb, var(--color-icon-secondary)); }
  ${BODY}${THUMB}:horizontal { min-width: 24px; }
  @layer theme {
    /* 스크롤하는 요소가 아닌 자식과 안쪽의 다른 테마까지 물려받지 않게 끊는다. 부모에 \`:has()\`를 붙여 그 자식만 고르면, Chromium이 요소를 하나 넣을 때마다 화면 전체를 다시 계산한다. */
    :theme, :theme > :where([data-theme]) { --dither-first: initial; --dither-next: initial; }
    ${within(HOLDER)} { ${SCOPE} }
    ${within(`${HOLDER}${LIGHT}`)} { ${WATCH} }
    ${PAGE} { ${WATCH_PAGE} }
    ${BOX} { ${follow("first")} }
    ${boxes(`${BOXES} ~ *`)} { ${follow("next")} }
    /* 이름이 남지 않은 자리(나란한 셋째부터, 다른 스크롤 영역 바로 안). 다른 막대까지 멈추지 않게 재지 않는다. */
    ${boxes(`${BOXES} ~ ${BOXES} ~ *, ${BOXES} > *`)} { scroll-timeline: none; --dither-scrolled: 0; --dither-lagged: 0; }
    ${BODY} { ${follow("page")} }
    ${BOX}, ${BODY} { transition: ${APP_TRAIL}; }
  }
  ${PANE}[class*="transition"]:theme { transition: width var(--duration-fast) var(--ease-control), height var(--duration-fast) var(--ease-control), ${TRAIL}; }
  ${NAVIGATION}:theme { ${alsoWatch("ui-slide-in calc(220ms * var(--motion-scale)) var(--ease-control)")} }
  ${NAVIGATION}[data-closing]:theme { ${alsoWatch("ui-slide-out calc(180ms * var(--motion-scale)) var(--ease-control) forwards")} }
  ${thumbs()} {
    --dither-scrolled: inherit; --dither-lagged: inherit; --dither-bar: var(--scrollbar-thumb, var(--color-icon-secondary));
    --dither-fill-up: ${FILL}; --dither-up: ${UP}; --dither-loose: round(up, 1 - var(--dither-fill-up), 1);
    background: ${TIPS.join(", ")}, linear-gradient(var(--dither-bar) 0 0) 0 calc(${cells(TAIL)} * var(--dither-loose) * (1 - var(--dither-up))) / 100% calc(100% - ${cells(TAIL)} * var(--dither-loose)) no-repeat;
  }
  /* 긴 목록에서도 잘 보이게 막대를 조금 길게 둔다. 상자보다 길면 막대가 사라지므로 높이에 맞춘다. WebKit은 여기에 %를 적으면 최소 길이를 0으로 보아 Chromium에서만 쓴다(\`app-region\`은 Chromium에만 있다). */
  @supports (app-region: drag) { ${thumbs()} { min-height: clamp(24px, 60%, ${cells(12)}); } }
  ${thumbs(":hover")} { --dither-bar: var(--scrollbar-thumb-hover, var(--scrollbar-thumb, var(--color-fg-muted))); }
}`;
