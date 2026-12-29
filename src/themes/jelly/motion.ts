/** 젤리의 용수철. 식으로 계산한 자세를 `linear()`와 키프레임으로 적어, 앱에서는 CSS만으로 움직인다. */

const round = (value: number, digits = 3) => +value.toFixed(digits);

function wave(damping: number, hertz: number) {
  const omega = 2 * Math.PI * hertz;
  const ring = omega * Math.sqrt(1 - damping ** 2);
  return {
    /** 당겼다 놓은 용수철. 1에서 0으로 지나치며 돌아온다. */
    settle: (t: number) => Math.exp(-damping * omega * t) * (Math.cos(ring * t) + ((damping * omega) / ring) * Math.sin(ring * t)),
    /** 가만히 있다 한 번 맞은 용수철. 0에서 솟았다가 잦아든다. */
    hit: (t: number) => (t < 0 ? 0 : Math.exp(-damping * omega * t) * Math.sin(ring * t)),
    /** 흔들림이 0.4% 아래로 잦아드는 시간(초). */
    seconds: Math.log(250) / (damping * omega),
  };
}

function spring(damping: number, hertz: number, count: number) {
  const { settle, seconds } = wave(damping, hertz);
  const steps = Array.from({ length: count }, (_, index) => round(1 - settle((index / count) * seconds)));
  return { ms: `${Math.round(seconds * 1000)}ms`, curve: `linear(${[...steps, 1].join(", ")})` };
}

/** 놓으면 한두 번 출렁이다 멈춘다. glide는 조금 덜, sway는 조금 더, jiggle은 훨씬 오래 흔들린다. */
const SPRINGS = { spring: spring(0.42, 3.4, 40), glide: spring(0.52, 3, 40), jiggle: spring(0.17, 2.3, 90), sway: spring(0.26, 2.9, 60) };

/** `transition`에 쓰는 시간과 곡선. 곡선은 길어서 테마를 켠 요소에 변수로 한 번만 적는다. */
export const SPRING = `${SPRINGS.spring.ms} var(--jelly-spring)`;
export const GLIDE = `${SPRINGS.glide.ms} var(--jelly-glide)`;
export const JIGGLE = `${SPRINGS.jiggle.ms} var(--jelly-jiggle)`;
export const SWAY = `${SPRINGS.sway.ms} var(--jelly-sway)`;
/** 누르는 순간. 놓으면 용수철로 돌아온다. */
export const PRESS = "90ms cubic-bezier(0.3, 0, 0.3, 1)";
/** 놓은 방울이 날아가는 곡선. */
export const FLY = "cubic-bezier(0.12, 0.7, 0.35, 1)";
/** 등록한 숫자 하나로 세제곱 감속을 만든다. */
export const eased = (progress: string) => `1 - pow(1 - ${progress}, 3)`;

export const CURVES = `:theme:where(:root, [data-theme]) {
${Object.entries(SPRINGS).map(([name, { curve }]) => `  --jelly-${name}: ${curve};`).join("\n")}
}`;

/** 전환과 애니메이션으로 움직이는 값. 등록해야 사이 값을 그린다. 이름은 앱 전체에서 하나라 `jelly-`를 붙인다. */
const NUMBERS = {
  pop: 0, fill: 0, press: 0, burst: 1, tap: 0, step: 1, level: 0, p: 0, q: 0,
  s: 0, s2: 0, osc: 0, e1: 0, e2: 0, slosh: 1, from: 0, place: 0, w1: 0, w2: 0,
  spill: 1, right: 0, left: 0, "fall-1": 0, "fall-2": 0, "fall-3": 0,
  grip: 0, swell: 0, time: 0, on: 0, bulge: 0,
  focus: 0, live: 0, show: 0,
};
const LENGTHS = ["la", "lb", "ra", "rb", "late"];
/**
 * 스크롤한 자리를 재는 이름. 한 부모 안에서 이름이 겹치면 브라우저가 둘 다 재지 않으므로, 나란한 둘째(`next`), 스크롤 영역 바로 안의 것(`inner`), 페이지 전체(`page`)를 따로 둔다.
 */
export const PLACES = ["first", "next", "inner", "page"] as const;
export type Place = (typeof PLACES)[number];
const watches = (place: Place) => [`jelly-${place}-y`, `jelly-${place}-x`];
/** 읽는 곳에서만 `inherit`로 받는 값. 프레임마다 바뀌므로 안쪽 전체로 물려주면 모두 다시 계산된다. */
const OWN = ["scroll-y", "scroll-x", "trail-y", "trail-x", "page-y", "page-x"];
/** 부모가 재서 스크롤하는 요소에 넘기는 값. WebKit은 물려주지 않는 변수가 움직이면 `inherit`로 받은 자식에 알리지 않으므로 물려주고, 그 밖의 자식에서는 `initial`로 끊는다(scroll.ts). */
const HANDED = (["first", "next", "inner"] as const).flatMap((place) => [`${place}-y`, `${place}-x`]);
export const PROPERTIES = [
  ...Object.entries(NUMBERS).map(([name, initial]) => [name, "number", initial] as const),
  ...LENGTHS.map((name) => [name, "length", "0px"] as const),
  ...HANDED.map((name) => [name, "number", 0] as const),
  ...OWN.map((name) => [name, "number", 0, false] as const),
].map(([name, syntax, initial, inherits = true]) => `@property --jelly-${name} { syntax: "<${syntax}>"; inherits: ${inherits}; initial-value: ${initial}; }`).join("\n");

/**
 * 스크롤한 자리를 재는 애니메이션. `animations`가 있으면 그 뒤에 잇는다.
 * 끝을 1px 넘겨 두어, 바닥에 닿을 때마다 애니메이션이 끝났다는 이벤트가 앱으로 올라가지 않게 한다. 시간(1s)은 스크롤한 길이에 맞춰 늘어나므로 뜻이 없지만, 없으면 WebKit이 재는 이름을 찾지 못한 동안 끝난 것으로 보아 1을 남긴다.
 */
function watch(places: readonly Place[], animations: readonly string[] = []) {
  const names = places.flatMap(watches);
  const timelines = places.includes("page") ? ["scroll(root)", "scroll(root x)"] : names.map((name) => `--${name}`);
  return `animation: ${[...animations, ...names.map((name) => `${name} 1s linear both`)].join(", ")}; animation-timeline: ${[...animations.map(() => "auto"), ...timelines].join(", ")}; animation-range: 0% calc(100% + 1px);${
    places.includes("page") ? "" : ` ${scope(places)}`
  }`;
}
/** 안쪽 상자가 내놓은 이름을 이 요소에 가둔다. 재지 않는 부모에도 적어야 이름이 바깥으로 올라가 바깥 막대를 멈추지 않는다. */
export const scope = (places: readonly Place[]) => `timeline-scope: ${places.flatMap(watches).map((name) => `--${name}`).join(", ")};`;
/** 안쪽 `.ui-scrollbar`가 스크롤한 자리를 잰다. 여는 움직임이 있는 창은 그 움직임을 넘겨 함께 적는다(scroll.ts). */
export const alsoWatch = (...animations: string[]) => watch(["first", "next"], animations);
/** 앱의 요소에 거는 것은 앞의 여덟 칸을 비운다. 앱이 `animation-name`이나 `transition-property`처럼 낱개로 적으면 앞 칸부터 바뀌므로, 막대의 타임라인과 용수철이 앱의 것에 붙지 않는다. */
const spare = (empty: string) => Array.from({ length: 8 }, () => empty);
export const WATCH = watch(["first", "next"], spare("none"));
export const WATCH_INNER = watch(["inner"], spare("none"));
export const WATCH_PAGE = watch(["page"], spare("none"));

/** 스크롤하는 요소가 그 자리를 늦게 따라가는 전환. 다른 전환이 있는 목록은 그 뒤에 이것을 잇는다. */
export const TRAIL = `--jelly-trail-y ${SWAY}, --jelly-trail-x ${SWAY}`;
/** 앱의 요소에 거는 전환. `all`은 `transition-duration`만 적은 앱의 것이 그대로 돌게 한다. */
export const APP_TRAIL = [...spare("all 0s"), TRAIL].join(", ");

function keyframes(name: string, seconds: number, pose: (time: number) => string, rest: string, count: number) {
  const steps = Array.from({ length: count }, (_, index) => `${round((index / count) * 100, 1)}% { ${pose((index / count) * seconds)} }`);
  return `@keyframes jelly-${name} { ${steps.join(" ")} to { ${rest} } }`;
}
const count = (name: string, property = name) => `@keyframes jelly-${name} { from { --jelly-${property}: 0; } to { --jelly-${property}: 1; } }`;

const popping = wave(0.42, 3.3);
const bubble = wave(0.36, 3.6);
const thud = wave(0.26, 3.4);
const slide = wave(0.3, 2.9);
const hop = wave(0.4, 3);

/** 한쪽으로 늘어난 만큼 다른 쪽이 좁아진다. */
function popPose(time: number) {
  const swing = popping.settle(time);
  const start = Math.exp(-time / 0.05);
  return [round(1 - 0.24 * start + 0.22 * swing * (1 - start)), round(1 - 0.48 * swing)] as const;
}

/** 옆이나 아래에서 밀려 들어온다. 앞선 가장자리가 볼록하게 나오고, 다 들어오면 몸이 늘었다 줄며 출렁인다. */
const slideIn = (axis: "x" | "y") =>
  keyframes(`slide-${axis}`, 1.05, (time) => {
    const progress = Math.min(1, time / 0.3);
    const hit = slide.hit(time - 0.2);
    const stretch = round(1 + 0.055 * hit);
    const left = `${round(100 * (1 - progress) ** 1.7, 2)}%`;
    const bulge = round(Math.min(1, (1 - progress) * 0.9 + Math.max(0, hit) * 0.75));
    return `transform: ${axis === "x" ? `translateX(${left}) scale(${stretch}, 1)` : `translateY(${left}) scale(1, ${stretch})`}; --jelly-bulge: ${bulge};`;
  }, "transform: none; --jelly-bulge: 0;", 60);

/** 1초에 12번만 바뀌는 느린 흔들림. 폭이 몇 px이라 매 프레임 그리지 않아도 이어져 보인다. */
function drift(name: string, frames: number, from: 1 | -1) {
  const steps = Array.from({ length: frames }, (_, index) => `${round((index / frames) * 100, 4)}% { --jelly-${name}: ${round(from * Math.cos((Math.PI * index) / (frames - 1)), 2)}; }`);
  return `@keyframes jelly-drift-${name} { ${steps.join(" ")} }`;
}
/** 안쪽 방울 둘이 떠다니는 박자. 바뀌는 순간이 서로 맞아야 다시 그리는 횟수가 늘지 않는다. */
const DRIFTS = { w1: 28, w2: 37 };
export const DRIFT = Object.entries(DRIFTS).map(([name, frames]) => `jelly-drift-${name} calc(${frames}s / 12) step-end infinite alternate`).join(", ");

export const TIMES = { popY: "jelly-pop-y 620ms linear", popX: "jelly-pop-x 620ms linear", puff: "jelly-puff 620ms linear", row: "jelly-row 620ms linear", unfold: "jelly-unfold 620ms linear", bubble: "jelly-bubble 600ms linear", land: "jelly-land 950ms linear", slideX: "jelly-slide-x 1050ms linear", slideY: "jelly-slide-y 1050ms linear", toast: "jelly-toast 800ms linear", sheet: "jelly-sheet 800ms linear" };

export const KEYFRAMES = [
  keyframes("pop-y", 0.62, (time) => { const [cross, along] = popPose(time); return `scale: ${cross} ${along};`; }, "scale: 1;", 44),
  keyframes("pop-x", 0.62, (time) => { const [cross, along] = popPose(time); return `scale: ${along} ${cross};`; }, "scale: 1;", 44),
  // 컴포넌트가 `scale`을 움직이는 요소에 겹쳐 쓰도록 `transform`으로 적는다.
  keyframes("puff", 0.62, (time) => { const [cross, along] = popPose(time); return `transform: scale(${along}, ${cross});`; }, "transform: none;", 44),
  // 인라인 `transform`으로 자리를 잡는 패널은 `scale`을 쓰면 옮긴 거리까지 줄어 딴 곳에서 날아온다. 자리 뒤에 더하도록(`animation-composition: add`) 적는다.
  keyframes("unfold", 0.62, (time) => { const [cross, along] = popPose(time); return `transform: scale(${cross}, ${along});`; }, "transform: none;", 44),
  // 폭이 넓은 줄은 옆으로 늘리면 상자를 넘으므로 높이만 출렁인다.
  keyframes("row", 0.62, (time) => `transform: scale(1, ${popPose(time)[1]});`, "transform: none;", 30),
  keyframes("bubble", 0.6, (time) => {
    const swing = bubble.settle(time);
    const start = Math.exp(-time / 0.045);
    return `scale: ${round(1 - 0.75 * start + 0.3 * swing * (1 - start))} ${round(1 - 0.75 * swing)};`;
  }, "scale: 1;", 44),
  // 떨어지는 0.19초 동안은 길쭉하고, 바닥에 닿으면 납작해졌다가 통통거린다.
  keyframes("land", 0.95, (time) => {
    const fall = Math.min(1, time / 0.19);
    const squash = thud.hit(time - 0.19);
    const stretch = fall < 1 ? 0.05 * fall : 0.05 * Math.exp(-(time - 0.19) / 0.03);
    return `transform: translate(-50%, calc(-50% - ${round(64 * (1 - fall * fall), 1)}px)) scale(${round(1 - 0.6 * stretch + 0.055 * squash)}, ${round(1 + stretch - 0.11 * squash)});`;
  }, "transform: translate(-50%, -50%);", 56),
  slideIn("x"),
  slideIn("y"),
  keyframes("toast", 0.8, (time) => {
    const swing = hop.settle(time);
    const start = Math.exp(-time / 0.07);
    return `transform: translateY(calc(var(--jelly-below) * ${round(150 * swing, 1)}%)) scale(${round(1 - 0.45 * start + 0.3 * swing * (1 - start))}, ${round(1 - 0.4 * swing)});`;
  }, "transform: none;", 50),
  // `transform`은 motion이 쓰는 자리라 `translate`와 `scale`로 움직인다. 폭이 넓어 옆으로는 조금만 늘어난다.
  keyframes("sheet", 0.8, (time) => {
    const swing = hop.settle(time);
    const start = Math.exp(-time / 0.07);
    return `translate: 0 calc(var(--jelly-below) * ${round(56 * swing, 1)}px); scale: ${round(1 - 0.12 * start + 0.06 * swing * (1 - start))} ${round(1 - 0.3 * swing)};`;
  }, "translate: none; scale: 1;", 50),
  drift("w1", DRIFTS.w1, -1),
  drift("w2", DRIFTS.w2, 1),
  ...PLACES.flatMap(watches).map((name) => `@keyframes ${name} { to { --${name}: 1; } }`),
  count("burst"),
  count("pop"),
  // 이름이 달라야 값이 다시 바뀔 때 처음부터 돈다.
  count("spill-a", "spill"),
  count("spill-b", "spill"),
  count("step-a", "step"),
  count("step-b", "step"),
].join("\n");
