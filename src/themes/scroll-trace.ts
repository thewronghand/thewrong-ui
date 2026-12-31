/**
 * 스크롤 막대가 움직이는 테마가 함께 쓰는 것. 스크롤한 자리(`scroll`)와 그것을 늦게 따라오는 값(`trail`)을 `.ui-scrollbar`마다 재고, 그 차이로 막대를 그리는 일만 테마에 남긴다.
 *
 * 전환은 물려받은 값이 바뀔 때만 걸리므로 자리는 부모가 재고 스크롤하는 요소가 물려받는다. 한 부모 안에서 재는 이름이 겹치면 브라우저가 둘 다 재지 않으므로,
 * 나란한 둘째(`next`), 스크롤 영역 바로 안의 것(`inner`), 페이지 전체(`page`)를 따로 둔다.
 */

export type Axis = "y" | "x";
const NEAR = ["first", "next"] as const;
const HANDED = [...NEAR, "inner"] as const;
type Place = (typeof HANDED)[number] | "page";

/** 길이를 잴 때 1이 뜻하는 px. 한 화면에서 스크롤할 거리보다 넉넉히 길다. */
export const FAR = 100000;
/** 막대의 길이를 구하는 데 드는 세 값. `px`는 스크롤한 거리, `rest`는 1에서 남은 거리를 뺀 것, `view`는 스크롤한 거리와 창의 길이를 더한 것이고, 모두 `FAR`로 나눈 수다. */
const LENGTHS = ["px", "rest", "view"] as const;
const BOXES = ".ui-scrollbar";
const PANE = '[data-ui="split-pane-panel"]';
const NAVIGATION = '[data-ui="app-shell-navigation"]';
const within = (selector: string) => `:theme:where(${selector})`;
const HOLDER = within(`:not(html, ${BOXES}):has(> ${BOXES})`);
const OUTER = within(`${BOXES}:has(> ${BOXES})`);
const PAGE = within(`html${BOXES}`);
/** 앱의 요소에 거는 것은 앞의 여덟 칸을 비운다. 앱이 `animation-name`이나 `transition-property`처럼 낱개로 적으면 앞 칸부터 바뀌므로, 막대의 타임라인과 곡선이 앱의 것에 붙지 않는다. */
const spare = (empty: string) => Array.from({ length: 8 }, () => empty);

/** 페이지 전체의 막대는 body에 적은 모양을 쓴다. */
export const PAGE_BODY = within(`html${BOXES} > body`);
/** 움직임과 상관없이 막대가 있는 곳. */
export const EVERY_BOX = within(BOXES);

interface Options {
  /** 재는 방향. 막대를 그리는 것만 적는다. */
  axes: readonly Axis[];
  /** 바로 안쪽 자식이 이보다 많으면 움직이지 않는다. 재는 부모와 스크롤하는 요소는 바로 안쪽 자식까지 프레임마다 다시 계산되기 때문이다. */
  mostChildren: number;
  /** 늦게 따라가는 전환의 시간과 곡선. */
  lag: string;
  /**
   * 막대의 길이를 구할 값까지 잰다. 막대 밖의 길에 그리는 테마만 켠다. 재는 애니메이션이 한 방향에 네 개로 는다.
   * `--테마-px-y`, `--테마-rest-y`, `--테마-view-y`로 읽는다(`LENGTHS`). 페이지 전체에서는 `view`를 재지 않으므로 창의 높이(`100vh`)를 쓴다.
   */
  hasLength?: boolean;
}

/** 값의 이름은 앱 전체에서 하나라 `--테마-scroll-y`처럼 테마의 이름을 붙인다. 0은 처음, 1은 끝이다. */
export function scrollTrace(theme: string, { axes, mostChildren, lag, hasLength = false }: Options) {
  const light = `:where(:not(:has(> :nth-child(${mostChildren + 1}))))`;
  const each = (write: (axis: Axis) => string) => axes.map(write);
  const namesOf = (places: readonly Place[]) => places.flatMap((place) => each((axis) => `${theme}-${place}-${axis}`));
  const lengths = hasLength ? LENGTHS : [];
  /** 재는 값의 이름. 자리마다 스크롤한 비율이 있고, 길이를 재면 셋이 더 있다. */
  const measuredOf = (places: readonly Place[]) => [...namesOf(places), ...namesOf(places).flatMap((name) => lengths.map((length) => `${name}-${length}`))];

  /** 안쪽 상자가 내놓은 이름을 이 요소에 가둔다. 재지 않는 부모에도 적어야 이름이 바깥으로 올라가 바깥 막대를 멈추지 않는다. */
  const scope = (places: readonly Place[]) => `timeline-scope: ${namesOf(places).flatMap((name) => (hasLength ? [`--${name}`, `--${name}-view`] : [`--${name}`])).join(", ")};`;
  /**
   * 스크롤한 자리를 재는 애니메이션. `animations`가 있으면 그 뒤에 잇는다.
   * 끝을 1px 넘겨 두어, 바닥에 닿을 때마다 애니메이션이 끝났다는 이벤트가 앱으로 올라가지 않게 한다. 시간(1s)은 스크롤한 길이에 맞춰 늘어나므로 뜻이 없지만, 없으면 WebKit이 재는 이름을 찾지 못한 동안 끝난 것으로 보아 1을 남긴다.
   */
  function watch(places: readonly Place[], animations: readonly string[] = spare("none")) {
    const isPage = places.includes("page");
    const timelines = isPage ? each((axis) => (axis === "y" ? "scroll(root)" : "scroll(root x)")) : namesOf(places).map((name) => `--${name}`);
    const names = namesOf(places);
    const long = timelines.flatMap((timeline, index) => lengths.filter((length) => !(isPage && length === "view")).map((length) => ({
      name: `${names[index]}-${length}`,
      timeline: length === "view" ? `${timeline}-view` : timeline,
      range: { px: `0% ${FAR}px`, rest: `calc(100% - ${FAR}px) calc(100% + 1px)`, view: `cover 0% cover ${FAR}px` }[length],
    })));
    const whole = "0% calc(100% + 1px)";
    const ranges = hasLength ? [...animations.map(() => "normal"), ...names.map(() => whole), ...long.map(({ range }) => range)].join(", ") : whole;
    return `animation: ${[...animations, ...[...names, ...long.map(({ name }) => name)].map((name) => `${name} 1s linear both`)].join(", ")}; animation-timeline: ${[...animations.map(() => "auto"), ...timelines, ...long.map(({ timeline }) => timeline)].join(", ")}; animation-range: ${ranges};${isPage ? "" : ` ${scope(places)}`}`;
  }
  /** 부모가 잰 자리를 물려받아 따라간다. */
  const follow = (place: Place) => `${place === "page" ? "" : `scroll-timeline: ${each((axis) => `--${theme}-${place}-${axis} ${axis}`).join(", ")}; `}${
    each((axis) => `--${theme}-${place}-${axis}: inherit; --${theme}-scroll-${axis}: var(--${theme}-${place}-${axis}); --${theme}-trail-${axis}: var(--${theme}-${place}-${axis});${lengths.map((length) => ` --${theme}-${place}-${axis}-${length}: inherit; --${theme}-${length}-${axis}: var(--${theme}-${place}-${axis}-${length});`).join("")}`).join(" ")}`;

  /** 막대가 움직이는 상자. `where`로 좁힌다. */
  const boxes = (where = "*") => within(`${BOXES}:is(${where})${light}`);
  const body = within(`html${BOXES} > body${light}`);
  /** 스크롤하는 요소가 그 자리를 늦게 따라가는 전환. 제 전환이 있는 요소에는 그 뒤에 이것을 잇는다. */
  const trail = each((axis) => `--${theme}-trail-${axis} ${lag}`).join(", ");
  /** 안쪽 `.ui-scrollbar`가 스크롤한 자리를 잰다. 여는 움직임이 있는 창은 그 움직임을 넘겨 함께 적는다. */
  const alsoWatch = (...animations: string[]) => watch(NEAR, animations);

  /** 창의 길이는 첫 자식이 보이기 시작하는 자리에서 구한다. 자식을 고르면서 부모에 `:has()`를 붙이면 요소를 하나 넣을 때마다 화면 전체를 다시 계산하므로 자식이 많은 상자도 빼지 않는다. */
  const views = [["first", "*"], ["next", `${BOXES} ~ *`], ["inner", `${BOXES} > *`]] as const;
  const viewed = hasLength ? views.map(([place, where]) => `\n    ${within(`${BOXES}:is(${where})`)} > :first-child { view-timeline: ${each((axis) => `--${theme}-${place}-${axis}-view ${axis}`).join(", ")}; }`).join("") : "";

  return {
    alsoWatch,
    trail,
    boxes,
    /** 페이지 전체의 막대가 움직이는 body. */
    body,
    /**
     * 읽는 곳에서만 `inherit`로 받는 값은 물려주지 않는다. 프레임마다 바뀌어 안쪽 전체가 다시 계산된다.
     * 부모가 넘기는 값은, 물려주지 않는 변수가 움직여도 WebKit이 `inherit`로 받은 자식에 알리지 않으므로 물려주고, 그 밖의 자식에서는 `initial`로 끊는다.
     */
    properties: [
      ...measuredOf(HANDED).map((name) => [name, true] as const),
      ...["scroll", "trail"].flatMap((name) => each((axis) => `${theme}-${name}-${axis}`)).map((name) => [name, false] as const),
      ...measuredOf(["page"]).map((name) => [name, false] as const),
      ...lengths.flatMap((length) => each((axis) => `${theme}-${length}-${axis}`)).map((name) => [name, false] as const),
    ].map(([name, inherits]) => `@property --${name} { syntax: "<number>"; inherits: ${inherits}; initial-value: 0; }`).join("\n"),
    keyframes: measuredOf([...HANDED, "page"]).map((name) => `@keyframes ${name} { to { --${name}: 1; } }`).join("\n"),
    /** 페이지 전체의 막대가 멈춘 모양. `scrollbar-color`가 있으면 브라우저가 막대를 직접 그리므로 끄고 다시 적는다. 다른 모양으로 그리는 테마는 쓰지 않는다. */
    page: `
  ${body} { scrollbar-color: auto; }
  ${body}::-webkit-scrollbar { width: var(--scrollbar-size); height: var(--scrollbar-size); }
  ${body}::-webkit-scrollbar-track { background: var(--scrollbar-track, transparent); }
  ${body}::-webkit-scrollbar-corner { background: transparent; }
  ${body}::-webkit-scrollbar-thumb { background: var(--scrollbar-thumb, var(--color-icon-secondary)); }
  ${body}::-webkit-scrollbar-thumb:horizontal { min-width: 24px; }`,
    /** 테마가 고른 브라우저(`@supports`) 안에 적는다. */
    rules: `
  /* 앱의 요소에 거는 전환과 애니메이션은 가장 낮은 레이어(Tailwind의 \`theme\`)에 둔다. 레이어 밖에 두면 순위가 0이어도 앱이 레이어에 적은 것을 이긴다. 앱이나 컴포넌트가 제 움직임을 적은 요소에서는 그것이 이겨 막대가 멈춰 있고, 컴포넌트의 것은 레이어 밖에서 함께 적는다. */
  @layer theme {
    /* 스크롤하는 요소가 아닌 자식과 안쪽의 다른 테마까지 물려받지 않게 끊는다. 부모에 \`:has()\`를 붙여 그 자식만 고르면, Chromium이 요소를 하나 넣을 때마다 화면 전체를 다시 계산한다. */
    :theme, :theme > :where([data-theme]) { ${measuredOf(HANDED).map((name) => `--${name}: initial;`).join(" ")} }
    ${HOLDER} { ${scope(NEAR)} }
    ${OUTER} { ${scope(["inner"])} }
    ${HOLDER}${light} { ${watch(NEAR)} }
    ${OUTER}${light} { ${watch(["inner"])} }
    ${PAGE} { ${watch(["page"])} }
    ${boxes()} { ${follow("first")} }
    ${boxes(`${BOXES} ~ *`)} { ${follow("next")} }
    ${boxes(`${BOXES} > *`)} { ${follow("inner")} }
    /* 잴 이름이 남지 않은 자리(나란한 셋째부터, 겹친 안쪽의 둘째부터). 이름이 겹쳐 다른 막대까지 멈추지 않게 재지 않는다. */
    ${boxes(`${BOXES} ~ ${BOXES} ~ *, ${BOXES} > ${BOXES} ~ *, ${BOXES} > ${BOXES} > *`)} { scroll-timeline: none; ${each((axis) => `--${theme}-scroll-${axis}: 0; --${theme}-trail-${axis}: 0;`).join(" ")} }
    ${body} { ${follow("page")} }${viewed}
    /* \`all\`은 \`transition-duration\`만 적은 앱의 것이 그대로 돌게 한다. */
    ${boxes()}, ${body} { transition: ${[...spare("all 0s"), trail].join(", ")}; }
  }
  /* 나뉜 화면의 곁 칸은 폭의 전환이, 좁은 화면의 메뉴는 여닫는 움직임이 있어 막대의 것을 함께 적는다. */
  ${PANE}[class*="transition"]:theme { transition: width var(--duration-fast) var(--ease-control), height var(--duration-fast) var(--ease-control), ${trail}; }
  ${NAVIGATION}:theme { ${alsoWatch("ui-slide-in calc(220ms * var(--motion-scale)) var(--ease-control)")} }
  ${NAVIGATION}[data-closing]:theme { ${alsoWatch("ui-slide-out calc(180ms * var(--motion-scale)) var(--ease-control) forwards")} }`,
  };
}
