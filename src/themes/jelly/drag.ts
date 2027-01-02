import { amount, dot, drops, FADED, FIZZ, REST, sizes, thumbDrops, TINT, type Drop } from "./drops";
import { DRIFT, eased, FLY, JIGGLE, SPRING } from "./motion";

/** 끌고 차오르는 것: Slider, RangeSlider, Progress, LevelMeter, SplitPane, NumberInput. */

const SLIDER = `[data-ui="slider"]`;
const RANGE = `[data-ui="range-slider"]`;
const PROGRESS = `[data-ui="progress"]`;
const KNOWN = `${PROGRESS}:not([data-indeterminate])`;
const UNKNOWN = `${PROGRESS}[data-indeterminate]`;
const HANDLE = `[data-ui="split-pane-handle"]`;
const NUMBER = `[data-ui="number-input"]`;
const STEPPER = `[data-ui="number-input-button"]`;

const THUMB_DROPS = thumbDrops([
  [6, -13, 7, -17, 4.2],
  [12, -12, 14, -10, 2.5],
  [-8, -12, -10, -13, 3.1],
  [-1, -14, 1, -22, 2.4, true],
  [-6, 13, -9, 14, 2.8, true],
  [8, 13, 7, 17, 3.4, true],
  [-13, 11, -14, 8, 2.1, true],
], "var(--jelly-burst)");
const DONE_DROPS: Drop[] = [
  [[1, -8], [0.5, -7], 6, -22, 4.2],
  [[1, -4], [0.5, -5], 22, -13, 2.5],
  [[1, -16], [0.5, -7], -13, -16, 3.1],
  [[1, -4], [0.5, 6], 15, 14, 3, true],
  [[1, -18], [0.5, 6], -8, 19, 2.4, true],
];
const GRIP_DROPS: Drop[] = [
  [[0.5, 6], [0.5, -12], 9, -20, 3.8],
  [[0.5, 10], [0.5, -6], 20, -8, 2.3],
  [[0.5, -8], [0.5, -10], -15, -13, 3],
];

/** 두 손잡이의 가운데에 흰 막대만 그린다. 상자는 지름 30px인 원이라 그림자를 줄이면 방울이 된다. */
const THUMB = `border: 0; border-radius: 50%; box-shadow: none;
  background: radial-gradient(circle at 50% 10px, #fff 2.6px, #0000 3.1px), radial-gradient(circle at 50% 20px, #fff 2.6px, #0000 3.1px), linear-gradient(#fff 0 0) 50% 50% / 6px 10px no-repeat;`;
/** 막대의 크기와, 놓은 뒤의 출렁임. `value`는 지금 값이다. 많이 옮겼을수록 크게 출렁이고 저절로 잦아든다. */
const bar = (value: string) => `--slider-track-height: 34px; --slider-track-radius: 13px; --slider-thumb-width: 30px; --slider-thumb-height: 30px; height: 36px; container-type: inline-size;
  --jelly-burst: 1; ${sizes("var(--jelly-burst)")} --jelly-slosh: 1; --jelly-from: ${value}; --jelly-place: ${value};
  --jelly-hit: min(1, max(${value} - var(--jelly-from), var(--jelly-from) - ${value}) * 5); --jelly-calm: calc(var(--jelly-hit) * pow(1 - var(--jelly-slosh), 2));
  --jelly-lean: calc(var(--jelly-calm) * sin(var(--jelly-slosh) * 25)); --jelly-push: calc(var(--jelly-calm) * sin(var(--jelly-slosh) * 17));
  /* 안쪽 방울 둘은 한 점을 사이에 두고 마주 돌고, 값이 바뀌면 배치가 바뀐다. */
  --jelly-turn: calc(var(--jelly-place) * 15 + 0.7);`;
const SWAY = "max(var(--jelly-lean), -1 * var(--jelly-lean))";

/** 반지름에는 %를 섞을 수 없어 컨테이너 폭(cqw)을 쓰고, 자리는 어느 브라우저나 맞는 %로 적는다. */
const TRACK = (() => {
  const x = (at: string) => `15px + (100% - 30px) * ${at}`;
  const near = "min(var(--jelly-s), var(--jelly-s2))";
  const [ax, bx] = [
    "- 25px + 10px * cos(var(--jelly-turn)) + 3.5px * var(--jelly-w1) + 9px * var(--jelly-lean)",
    "- 25px - 11px * cos(var(--jelly-turn)) - 4px * var(--jelly-w2) + 6px * var(--jelly-push)",
  ];
  // 왼쪽 끝에 가까우면 작아진다.
  const small = (offset: string, limit: number) => `max(0px, min(${limit}px, (12px + (100cqw - 30px) * ${near} ${offset}) / 3))`;
  // 배경 그림의 자리에서 %는 (막대 폭 - 그림 폭)의 비율이라, 그림 폭만큼을 더해 되돌린다.
  const nose = (y: string, height: string) => `calc(var(--jelly-s) * 100% + (var(--jelly-nose) + 2px - 30px) * var(--jelly-s) + 15px + 4px * var(--jelly-push)) ${y} / calc(var(--jelly-nose) + 2px) ${height} no-repeat`;
  const half = (radius: string, at: string) => `radial-gradient(ellipse var(--jelly-nose) calc(${radius}) at 2px ${at}, ${TINT} calc(100% - 0.6px), #0000 100%)`;
  return `background:
    ${dot(`${x(near)} ${ax}`, "50% + 5px * sin(var(--jelly-turn)) + 2.5px * var(--jelly-w2) - 5px * var(--jelly-push) - 14px * var(--jelly-lag)", small(ax, 3.9), FIZZ)},
    ${dot(`${x(near)} ${bx}`, "50% - 7px * sin(var(--jelly-turn)) + 3px * var(--jelly-w1) + 5px * var(--jelly-lean) + 14px * var(--jelly-lag)", small(bx, 2.4), FIZZ)},
    ${half("var(--jelly-tip) + 0.5px", "var(--jelly-tip)")} ${nose("0", "calc(var(--jelly-tip) + 1px)")},
    ${half("34.5px - var(--jelly-tip)", "1px")} ${nose("calc(var(--jelly-tip) - 1px)", "calc(35px - var(--jelly-tip))")},
    linear-gradient(${TINT} 0 0) 0 / calc(${x("var(--jelly-s)")} + 2px + 4px * var(--jelly-push)) 100% no-repeat;
  height: 34px; border-radius: 13px;`;
})();

/** 끝을 모르는 막대의 자세: 진행(%), 위아래로 눌린 정도, 왼쪽 끝과 오른쪽 끝(%), 앞뒤 모서리(px), 안쪽 방울 둘의 자리, 다음까지의 곡선. */
const SHUTTLE = ([
  [0, -0.18, 0, 89, 11, 11, "4% 42%", "7.5% 58%", "cubic-bezier(0.5, 0, 0.8, 0.7)"],
  [5, 0.08, 0, 79, 10, 17, "6% 58%", "11% 42%"],
  [12, 0.18, 14, 60, 11, 22, "22% 42%", "30% 58%"],
  [24, -0.06, 42, 38, 13, 12, "50% 42%", "55% 58%"],
  [36, 0.1, 64, 14, 11, 16, "72% 42%", "79% 58%"],
  [44, 0.02, 81, 0, 12, 11, "89% 42%", "94% 58%", "cubic-bezier(0.2, 0.5, 0.5, 1)"],
] as const).flatMap(([at, squash, left, right, back, front, first, second, curve = "linear"]) => {
  const flip = (place: string) => place.replace(/^[\d.]+/, (x) => String(100 - Number(x)));
  const pose = (start: number, end: number, from: number, to: number) =>
    `clip-path: inset(calc(4px + ${squash} * var(--jelly-h)) ${end}% calc(4px + ${squash} * var(--jelly-h)) ${start}% round ${from}px ${to}px ${to}px ${from}px / calc(var(--jelly-h) * 0.5));`;
  return [
    `${at}%${at === 0 ? ", to" : ""} { ${pose(left, right, back, front)} background-position: ${first}, ${second}, 0 0; animation-timing-function: ${curve}; }`,
    `${at + 50}% { ${pose(right, left, front, back)} background-position: ${flip(first)}, ${flip(second)}, 0 0; animation-timing-function: ${curve}; }`,
  ];
}).join(" ");

/** 정한 때에만 0에서 1로 흐르고 나머지 시간에는 멈춰 있는 키프레임. 멈춘 동안에는 다시 그리지 않는다. */
const window = (name: string, from: number, to: number) => `@keyframes jelly-${name} { 0%, ${from}% { --jelly-${name}: 0; } ${to}%, to { --jelly-${name}: 1; } }`;
const FALLS = [[20 / 4, 0.35, 3.2], [172 / 4, 0.62, 2.3], [333 / 4, 0.6, 3]] as const;

export const DRAG_KEYFRAMES = [
  `@keyframes jelly-shuttle { ${SHUTTLE} }`,
  window("right", 46.5, 68.5),
  // 왼쪽 벽에 닿는 때는 되풀이의 처음에 걸쳐 있어 0.035만큼 앞당겨 센다.
  window("left", 0, 22),
  ...FALLS.map(([from], index) => window(`fall-${index + 1}`, from, from + 10)),
].join("\n");

/** 벽에 부딪혀 튀는 방울(벽에서 안쪽으로 잰 x, y, 날아가는 거리, 반지름). */
const WALL_DROPS = [[9, -8, 12, -15, 3.4], [1, -6, -9, -12, 2.3], [5, 8, 9, 13, 2.6], [16, -8, 19, -9, 2, true], [0, 5, -12, 8, 2.2, true]] as const;
const TRAVELING = (() => {
  const wall = (side: "right" | "left") => WALL_DROPS.map(([x, y, dx, dy, radius, isMany]) => {
    const out = `(1 - pow(1 - var(--jelly-${side}), 2))`;
    const inward = side === "right" ? -1 : 1;
    return dot(`${side === "right" ? "100% - 26px" : "26px"} + ${inward} * (${x}px + ${dx}px * ${out})`, `50% + ${y}px + ${dy}px * ${out}`, `${radius * 4}px * ${out} * (1 - ${out}) * ${amount(isMany)}`);
  });
  const falls = FALLS.map(([, x, radius], index) => {
    const fall = `var(--jelly-fall-${index + 1})`;
    return dot(`26px + (100% - 52px) * ${x}`, `50% + 2px + 5px * ${fall} + 21px * ${fall} * ${fall}`, `${radius}px * min(1, ${fall} * 7) * (1 - pow(${fall}, 3)) * ${amount()}`);
  });
  return [...wall("right"), ...wall("left"), ...falls].join(",\n    ");
})();

/** 멈췄던 자리에서 흘리는 방울: x, 옆으로 밀리는 거리, 떨어지는 거리, 반지름, 늦게 나오는 정도. */
const SPILLS = [[-5, -5, 4, 19, 3.9, 0], [4, 3, 3, 16, 2.7, 0.2], [-13, -9, 4, 15, 2, 0.1, true], [10, 7, 3, 18, 2.6, 0.3, true]] as const;
const SPILLED = SPILLS.map(([x, dx, dy, drop, radius, late, isMany]) => {
  const fall = `clamp(0, (var(--jelly-spill) - ${late}) / 0.7, 1)`;
  return dot(`26px + (100% - 52px) * var(--progress-resumed-from) + ${x}px + ${dx}px * ${fall}`, `50% + 9px + ${dy}px * ${fall} + ${drop}px * pow(${fall}, 2)`, `${radius}px * min(1, ${fall} * 6) * (1 - pow(${fall}, 3)) * ${amount(isMany)}`);
}).join(",\n    ");

/** 끄는 동안 지나온 쪽으로 올라오는 방울: 나오는 빠르기, 처음 자리, 멀어지는 거리, 옆 자리, 반지름. */
const BUBBLES = [[1.5, 0, 20, -10, 4.4], [1.9, 0.45, 27, 6, 2.8], [1.3, 0.72, 14, 14, 3.5], [1.7, 0.2, 34, 0, 3.2, true], [1.45, 0.6, 24, -16, 2.4, true]] as const;
const bubbles = (isRow: boolean) => BUBBLES.map(([speed, start, far, along, radius, isMany], index) => {
  const rise = `mod(var(--jelly-time) * ${speed} + ${start}, 1)`;
  const behind = `50% - var(--jelly-way) * (9px + ${far}px * ${rise}) + 3px * sin(${rise} * 9 + ${index})`;
  const up = `50% + ${along}px - 26px * ${rise}`;
  const size = `${radius}px * var(--jelly-stir) * min(1, 5 * ${rise}) * (1 - pow(${rise}, 2)) * ${amount(isMany)}`;
  return isRow ? dot(behind, up, size) : dot(up, behind, size);
}).join(",\n    ");

const DRAG_FLOW = `--jelly-burst 620ms ${FLY}, --jelly-slosh 1700ms linear, --jelly-from 1700ms step-end, --jelly-place 1500ms cubic-bezier(0.25, 0.9, 0.3, 1)`;
/** 늦게 따라오는 젤리. 앱이 값을 이어서 바꾸는 동안에는 바로 간다(`use-streaming`). */
const FOLLOW = "calc(850ms * var(--slider-chase, 1)) cubic-bezier(0.18, 1.25, 0.3, 1)";
const FOLLOW_INSIDE = "calc(1500ms * var(--slider-chase, 1)) cubic-bezier(0.2, 1.3, 0.35, 1)";
/** 누르는 동안 from과 place는 붙잡아 둔다. 놓을 때 목표가 달라져야 전환이 새로 시작되므로 아주 작은 차이를 둔다. */
const held = (value: string) => `--jelly-burst: 0; --jelly-slosh: 0; --jelly-from: calc(${value} + 0.0001); --jelly-place: calc(${value} + 0.0001);`;
const HOLD = "--jelly-from 9999s step-end, --jelly-place 9999s step-end";
const SUM = "calc(var(--range-start) + var(--range-end))";

export const DRAG = `
/* Slider: 막대 전체가 젤리다. s는 값을 늦게 따라오는 젤리, s2는 더 늦게 따라오는 안쪽 방울이다. 끌면 앞머리가 뾰족하게 끌려오고 멈추면 찰랑인다. */
${SLIDER}:theme {
  ${bar("var(--slider-value)")}
  /* 빈 자리는 입력이 칠한다. 트랙이 칠하면 입력의 배경인 snapPoints 눈금을 덮는다. */
  border-block: 1px solid transparent; border-radius: 13px / 14px; background-color: ${REST}; background-clip: padding-box;
  --jelly-s: var(--slider-value); --jelly-s2: var(--slider-value); --jelly-lag: calc(var(--slider-value) - var(--jelly-s));
  --jelly-nose: max(4px, 13px + 95cqw * var(--jelly-lag) + 7px * ${SWAY}); --jelly-tip: calc(17px + 11px * var(--jelly-lean));
}
${SLIDER}:theme::-webkit-slider-runnable-track { ${TRACK} }
${SLIDER}:theme::-moz-range-track { ${TRACK} }
:is(${SLIDER}, ${RANGE} > .ui-slider):theme::-webkit-slider-thumb { ${THUMB} }
:is(${SLIDER}, ${RANGE} > .ui-slider):theme::-moz-range-thumb { ${THUMB} }
${SLIDER}:focus-visible:theme { outline: 2px solid var(--color-focus-primary); outline-offset: 1px; border-radius: 14px; }
:is(${SLIDER}:disabled, ${RANGE}[data-disabled]):theme { ${FADED} }

/* RangeSlider: 양 끝이 모두 앞머리인 젤리 한 덩이. 놓으면 두 끝이 서로 반대로 출렁인다. */
${RANGE}:theme {
  ${bar(SUM)}
  --jelly-e1: var(--range-start); --jelly-e2: var(--range-end);
}
${RANGE}:theme::before { top: 1px; background: ${REST}; }
${RANGE}:theme::after {
  --jelly-n1: max(9px, 13px + 95cqw * (var(--jelly-e1) - var(--range-start)) + 6px * ${SWAY}); --jelly-n2: max(9px, 13px + 95cqw * (var(--range-end) - var(--jelly-e2)) + 6px * ${SWAY});
  --jelly-x1: max(0px, 13px + (100cqw - 30px) * var(--jelly-e1) - var(--jelly-n1) + 4px * var(--jelly-push)); --jelly-x2: max(0px, 13px + (100cqw - 30px) * (1 - var(--jelly-e2)) - var(--jelly-n2) - 4px * var(--jelly-push));
  /* 앞머리가 튀어나온 높이. 막대의 끝에 닿으면 막대의 모서리에 맞춰 둥글기를 줄인다. */
  --jelly-t1: calc(17px - 9px * var(--jelly-lean)); --jelly-t2: calc(17px + 9px * var(--jelly-lean));
  --jelly-edge1: calc(13px + var(--jelly-x1)); --jelly-edge2: calc(13px + var(--jelly-x2));
  /* 방울은 손잡이 곁에 산다. 두 손잡이가 가까우면 작아진다. */
  --jelly-room: clamp(0px, ((100cqw - 30px) * (var(--jelly-e2) - var(--jelly-e1)) - 34px) / 40, 1px);
  top: 1px; left: 0; right: 0; border-radius: 0;
  clip-path: inset(0 var(--jelly-x2) 0 var(--jelly-x1) round var(--jelly-n1) var(--jelly-n2) var(--jelly-n2) var(--jelly-n1) / min(var(--jelly-t1), var(--jelly-edge1)) min(var(--jelly-t2), var(--jelly-edge2)) min(34px - var(--jelly-t2), var(--jelly-edge2)) min(34px - var(--jelly-t1), var(--jelly-edge1)));
  background:
    ${dot("100% - var(--jelly-x2) - var(--jelly-n2) - 28px + 10px * cos(var(--jelly-turn)) + 3.5px * var(--jelly-w1) + 9px * var(--jelly-lean)", "50% + 5px * sin(var(--jelly-turn)) + 2.5px * var(--jelly-w2) - 5px * var(--jelly-push)", "3.9 * var(--jelly-room)", FIZZ)},
    ${dot("100% - var(--jelly-x2) - var(--jelly-n2) - 28px - 11px * cos(var(--jelly-turn)) - 4px * var(--jelly-w2) + 6px * var(--jelly-push)", "50% - 7px * sin(var(--jelly-turn)) + 3px * var(--jelly-w1) + 5px * var(--jelly-lean)", "2.4 * var(--jelly-room)", FIZZ)},
    ${dot("var(--jelly-x1) + var(--jelly-n1) + 28px + 7px * sin(var(--jelly-turn)) - 4px * var(--jelly-w1) - 8px * var(--jelly-lean)", "50% + 6px * cos(var(--jelly-turn)) - 3px * var(--jelly-w2) + 5px * var(--jelly-push)", "3.2 * var(--jelly-room)", FIZZ)},
    ${TINT};
}
${RANGE}:theme > .ui-slider { height: 36px; }
${RANGE}:not([data-by-pointer]):theme > .ui-slider:focus-visible::-webkit-slider-thumb { outline: 2px solid var(--color-fg-on-primary); outline-offset: -1px; }
${RANGE}:not([data-by-pointer]):theme > .ui-slider:focus-visible::-moz-range-thumb { outline: 2px solid var(--color-fg-on-primary); outline-offset: -1px; }

/* Progress: s는 값을 따라가는 몸통, osc는 훨씬 느슨하게 흔들리는 속살이다. 둘의 차이가 출렁임이라 많이 움직였을수록 크게 출렁인다. */
${PROGRESS}:theme {
  --jelly-h: 22px; height: var(--jelly-h); border-radius: calc(var(--jelly-h) * 0.4); contain: layout; container-type: inline-size; overflow: visible; background: ${REST};
}
${PROGRESS}[data-size="small"]:theme { --jelly-h: 14px; }
${KNOWN}:theme {
  --jelly-s: var(--progress-value); --jelly-osc: var(--progress-value); --jelly-place: var(--progress-value); --jelly-pop: 0;
  --jelly-lag: calc(var(--progress-value) - var(--jelly-s)); --jelly-lean: clamp(-1, (var(--jelly-osc) - var(--jelly-s)) * 7, 1); --jelly-turn: calc(var(--jelly-place) * 15 + 0.7);
}
/* 다 차면 막대 전체가 통통거린다. 자주 바뀌는 값이라 중간에는 튀기지 않는다. */
${KNOWN}[aria-valuenow="100"]:theme { --jelly-pop: 1; }
${KNOWN}:theme > [data-ui="progress-bar"] {
  --jelly-edge: calc(100cqw * clamp(0, var(--jelly-s), 1)); --jelly-rim: calc(var(--jelly-h) * 0.4);
  /* 앞머리: 가장 튀어나온 높이가 위아래로 출렁인다. 막대의 끝에 닿으면 막대의 모서리에 맞춘다. */
  --jelly-nose: min(var(--jelly-edge), max(8px, var(--jelly-rim) + 90cqw * var(--jelly-lag) + 6px * ${SWAY}));
  --jelly-tip: calc(var(--jelly-h) * (0.5 + 0.3 * var(--jelly-lean))); --jelly-gap: calc(var(--jelly-rim) + 100cqw - var(--jelly-edge));
  --jelly-wobble: calc(sin(var(--jelly-pop) * 24) * pow(1 - var(--jelly-pop), 2) * min(1, var(--jelly-pop) * 6));
  /* 막대가 짧으면 방울이 삐져나오지 않게 줄인다. */
  --jelly-room: clamp(0px, (var(--jelly-edge) - 30px) / 20, 1px);
  position: relative; transition: none; width: var(--jelly-edge) !important; transform-origin: 0 50%;
  border-radius: var(--jelly-rim) var(--jelly-nose) var(--jelly-nose) var(--jelly-rim) / var(--jelly-rim) min(var(--jelly-tip), var(--jelly-gap)) min(var(--jelly-h) - var(--jelly-tip), var(--jelly-gap)) var(--jelly-rim);
  scale: calc(1 - 0.012 * var(--jelly-wobble)) calc(1 - min(0.2, max(0, var(--jelly-lag)) * 1.1) + 0.1 * var(--jelly-lean) + 0.34 * var(--jelly-wobble));
  background:
    ${dot("100% - var(--jelly-rim) - 16px + 8px * cos(var(--jelly-turn)) + 3px * var(--jelly-w1) + 8px * var(--jelly-lean)", "50% + 0.13 * var(--jelly-h) * sin(var(--jelly-turn)) + 1.6px * var(--jelly-w2) - 0.09 * var(--jelly-h) * var(--jelly-lean)", "var(--jelly-room) * var(--jelly-ball)", FIZZ)},
    ${dot("100% - var(--jelly-rim) - 18px - 10px * cos(var(--jelly-turn)) - 3.5px * var(--jelly-w2) + 5px * var(--jelly-lean)", "50% - 0.2 * var(--jelly-h) * sin(var(--jelly-turn)) + 2px * var(--jelly-w1) + 0.07 * var(--jelly-h) * var(--jelly-lean)", "var(--jelly-room) * var(--jelly-ball) * 0.65", FIZZ)}, ${TINT};
}
${PROGRESS}:theme { --jelly-ball: 2.86; }
${PROGRESS}[data-size="small"]:theme { --jelly-ball: 1.82; }

/*
 * LevelMeter: 모든 칸의 모양을 이어서 움직이는 값 하나(s)에서 계산한다. 칸이 저마다 켜지고 꺼지면 여러 칸이 한꺼번에 움찔거린다.
 * 소리를 바로 따라가야 하므로 s는 받은 값 사이를 잇기만 하고, 늦게 따라오는 osc가 솟는 높이와 지나간 자리의 분홍을 맡는다.
 */
[data-ui="level-meter"]:theme {
  align-items: center; --jelly-s: var(--level-value); --jelly-osc: var(--level-value);
  --jelly-bump: clamp(0.15, 0.45 + (var(--jelly-s) - var(--jelly-osc)) * 2.2, 1.15);
}
[data-ui="level-meter-segment"]:theme {
  --jelly-d: calc(var(--jelly-s) * (var(--segment-count) + 0.7) - var(--segment-index));
  --jelly-near: clamp(0, var(--jelly-d) / 1.7, 1); --jelly-lit: calc(var(--jelly-near) * var(--jelly-near) * (3 - 2 * var(--jelly-near)));
  --jelly-trail: clamp(0, (var(--jelly-osc) * (var(--segment-count) + 0.7) - var(--segment-index)) / 3, 1);
  --jelly-tall: calc(6px + 3px * var(--jelly-trail) * (1 - var(--jelly-lit)) + var(--jelly-lit) * (12px + 12px * var(--jelly-bump) * exp(-0.16 * pow(var(--jelly-d) - 2.1, 2))));
  height: 30px; transition: none; clip-path: inset(calc((30px - var(--jelly-tall)) / 2) calc((50% - 3px - 1.5px * var(--jelly-trail)) * (1 - var(--jelly-lit))) round 6px);
  background: color-mix(in oklab, var(--jelly-tone, ${TINT}) calc(100% * max(var(--jelly-lit), 0.75 * var(--jelly-trail))), color-mix(in oklab, var(--color-fg-default) 18%, transparent));
}
[data-ui="level-meter-segment"][data-tone="warning"]:theme { --jelly-tone: color-mix(in oklab, var(--color-warning) 62%, ${TINT}); }
[data-ui="level-meter-segment"][data-tone="danger"]:theme { --jelly-tone: color-mix(in oklab, var(--color-error) 72%, ${TINT}); }

/* SplitPane: 경계에 붙은 젤리 손잡이. 잡으면 꾹 눌려 납작해지고 놓으면 되돌아온다. */
${HANDLE}:theme { --jelly-grip: 0; --jelly-swell: 0; background: color-mix(in oklab, var(--color-fg-default) 9%, transparent); }
${HANDLE}[data-dragging]:theme { --jelly-swell: 1; }
@media (hover: hover) { ${HANDLE}:hover:theme { --jelly-swell: 1; } }
${HANDLE}[data-dragging]:theme { --jelly-grip: 1; }
${HANDLE}:theme::after {
  --jelly-half: calc(-4px - var(--jelly-swell) * 1px - 4.5px * var(--jelly-grip)); --jelly-long: calc(38px + 4px * var(--jelly-swell) - 17px * var(--jelly-grip));
  opacity: 1; transition: none; border-radius: 99px; background: color-mix(in oklab, oklch(from ${TINT} calc(l - 0.13) calc(c * 1.25) h) calc(45% * clamp(0, var(--jelly-grip), 1)), ${TINT});
}
${HANDLE}[data-orientation="horizontal"]:theme::after { inset: calc(50% - var(--jelly-long) / 2) var(--jelly-half); }
${HANDLE}[data-orientation="vertical"]:theme::after { inset: var(--jelly-half) calc(50% - var(--jelly-long) / 2); }
${HANDLE}:focus-visible:theme::after { outline: 2px solid var(--color-focus-primary); outline-offset: 2px; }

/* NumberInput: 누른 쪽 단추가 눌리고, 숫자가 바뀐 방향으로 폴짝 뛴다. */
${NUMBER}:theme input { font-weight: 600; }
/* 안쪽 요소라 앱이 자리를 정할 수 없어 기준으로 삼아도 된다. */
${STEPPER}:theme { position: relative; isolation: isolate; background: none; }
${STEPPER}:theme::before { content: ""; position: absolute; inset: 5px; z-index: -1; border-radius: 11px; background: color-mix(in oklab, ${TINT} 34%, transparent); }
[data-ui="number-input"][data-size="mini"]:theme > ${STEPPER}::before { inset: 2px; border-radius: 7px; }
[data-ui="number-input"][data-size="small"]:theme > ${STEPPER}::before { inset: 4px; border-radius: 9px; }
@media (hover: hover) { ${STEPPER}:enabled:hover:theme::before { background: color-mix(in oklab, ${TINT} 46%, transparent); } }
${STEPPER}:enabled:active:theme::before { background: ${TINT}; }
${STEPPER}:disabled:theme::before { background: color-mix(in oklab, var(--color-fg-default) 5%, transparent); }`;

const NUMBER_DROPS = [[7, 9, 9, 9, 3.2], [-7, -13, 8, 7, 2.4], [12, 15, 4, 2, 1.8], [-3, -3, 11, 10, 2, true], [-12, -16, 3, -1, 2.4, true]] as const;

export const DRAG_MOTION = `
${SLIDER}:theme {
  scale: 1 calc(1 - min(0.16, max(var(--jelly-lag), -1 * var(--jelly-lag)) * 0.5)); animation: ${DRIFT};
  transition: --jelly-s ${FOLLOW}, --jelly-s2 ${FOLLOW_INSIDE}, scale ${SPRING}, ${DRAG_FLOW};
}
${SLIDER}:active:not(:disabled):theme {
  ${held("var(--slider-value)")} scale: 1.012 calc(0.93 - min(0.12, max(var(--jelly-lag), -1 * var(--jelly-lag)) * 0.4));
  transition: --jelly-s ${FOLLOW}, --jelly-s2 ${FOLLOW_INSIDE}, scale ${SPRING}, ${HOLD};
}
${RANGE}:theme { scale: 1; animation: ${DRIFT}; transition: --jelly-e1 ${FOLLOW}, --jelly-e2 ${FOLLOW}, scale ${SPRING}, ${DRAG_FLOW}; }
${RANGE}[data-dragging]:theme { ${held(SUM)} scale: 1.012 0.93; transition: --jelly-e1 ${FOLLOW}, --jelly-e2 ${FOLLOW}, scale ${SPRING}, ${HOLD}; }
/* RangeSlider에서는 옮긴 손잡이에서만 튄다. */
:is(${SLIDER}, ${RANGE} > .ui-slider:focus):theme::-webkit-slider-thumb { box-shadow: ${THUMB_DROPS}; }
:is(${SLIDER}, ${RANGE} > .ui-slider:focus):theme::-moz-range-thumb { box-shadow: ${THUMB_DROPS}; }

${KNOWN}:theme { transition: --jelly-s 900ms cubic-bezier(0.18, 1.25, 0.3, 1), --jelly-osc ${JIGGLE}, --jelly-place 1500ms cubic-bezier(0.25, 0.9, 0.3, 1); }
${KNOWN}[aria-valuenow="100"]:theme { transition: --jelly-s 900ms cubic-bezier(0.18, 1.25, 0.3, 1), --jelly-osc ${JIGGLE}, --jelly-place 1500ms cubic-bezier(0.25, 0.9, 0.3, 1), --jelly-pop 1100ms 170ms linear; }
${KNOWN}:not(:where([aria-valuenow="0"], [aria-valuenow="100"])):theme { animation: ${DRIFT}; }
${KNOWN}:theme > [data-ui="progress-bar"]::after { --jelly-b: calc(${eased("var(--jelly-pop)")}); ${drops(DONE_DROPS, { travel: "var(--jelly-b)" })} }
/* 멈췄다가 다시 차오르면 멈춰 있던 자리에 방울을 살짝 흘린다. */
${KNOWN}[data-resumed]:theme::before { content: ""; position: absolute; z-index: 1; inset: -26px; pointer-events: none; animation: jelly-spill-a 950ms linear; background: ${SPILLED}; }
${KNOWN}[data-resumed="b"]:theme::before { animation-name: jelly-spill-b; }
/* 끝을 모를 때는 덩어리 하나가 두 벽 사이를 튕겨 다닌다. 벽에 닿으면 납작하게 부풀므로 막대보다 큰 상자를 잘라 그린다. */
${UNKNOWN}:theme > [data-ui="progress-bar"] {
  width: 100%; height: calc(var(--jelly-h) + 8px); margin-top: -4px; border-radius: 0; animation: jelly-shuttle 2.5s linear infinite;
  background: radial-gradient(circle, ${FIZZ} 2.5px, #0000 3px) 0 0 / 10px 10px no-repeat, radial-gradient(circle, ${FIZZ} 1.4px, #0000 1.9px) 0 0 / 10px 10px no-repeat, ${TINT};
}
/* 벽에 부딪히면 튀고, 건너가는 길에는 가끔 하나를 흘린다. 덩어리가 네 번 오가는 동안 세 번 흘린다. */
${UNKNOWN}:theme::after {
  content: ""; position: absolute; inset: -26px; pointer-events: none;
  animation: jelly-right 2.5s linear infinite, jelly-left 2.5s -0.0875s linear infinite, ${FALLS.map((_, index) => `jelly-fall-${index + 1} 10s linear infinite`).join(", ")};
  background: ${TRAVELING};
}

[data-ui="level-meter"]:theme { transition: --jelly-s 50ms linear, --jelly-osc 620ms linear; }

/* late는 경계를 늦게 따라오는 자리라 경계와의 차이가 곧 빠르기다. 끄는 동안 지나온 쪽으로 방울이 올라오고 멈추면 잦아든다. time은 끄는 동안만 1초에 1씩 는다. */
${HANDLE}:theme {
  --jelly-late: var(--split-pane-size, 0px); --jelly-time: 0; --jelly-burst: 1; --jelly-side: 1; contain: layout;
  --jelly-speed: calc((var(--split-pane-size, 0px) - var(--jelly-late)) * var(--jelly-side));
  --jelly-stir: calc(clamp(0px, max(var(--jelly-speed), -1 * var(--jelly-speed)), 18px) / 18px); --jelly-way: clamp(-1, var(--jelly-speed) / 10px, 1);
  transition: --jelly-late 700ms cubic-bezier(0.2, 0.7, 0.3, 1), --jelly-grip ${SPRING}, --jelly-swell 260ms ease-out, --jelly-time 0s 700ms, --jelly-burst 620ms ${FLY};
}
/* 칸이 오른쪽에 있거나 오른쪽부터 읽는 화면이면 커지는 쪽이 반대다. */
[data-ui="split-pane-main"] + ${HANDLE}:theme { --jelly-side: -1; }
${HANDLE}[data-orientation="horizontal"]:dir(rtl):theme { --jelly-side: -1; }
[data-ui="split-pane-main"] + ${HANDLE}[data-orientation="horizontal"]:dir(rtl):theme { --jelly-side: 1; }
${HANDLE}[data-dragging]:theme { --jelly-time: 3600; --jelly-burst: 0; transition: --jelly-late 700ms cubic-bezier(0.2, 0.7, 0.3, 1), --jelly-grip 110ms cubic-bezier(0.3, 0, 0.3, 1), --jelly-swell 110ms, --jelly-time 3600s linear; }
${(["horizontal", "vertical"] as const).map((orientation) => `/* 방울은 잡는 자리를 끄는 동안과 놓은 직후에만 넓혀 그린다. */
${HANDLE}[data-orientation="${orientation}"]:theme::before { transition: inset 0s 700ms; background: ${bubbles(orientation === "horizontal")},
    ${GRIP_DROPS.map(([x, y, dx, dy, radius]) => dot(`50% + ${(x as [number, number])[1]}px + ${dx}px * var(--jelly-burst)`, `50% + ${(y as [number, number])[1]}px + ${dy}px * var(--jelly-burst)`, `${radius * 4}px * var(--jelly-burst) * (1 - var(--jelly-burst)) * ${amount()}`)).join(",\n    ")}; }
${HANDLE}[data-orientation="${orientation}"][data-dragging]:theme::before { inset: ${orientation === "horizontal" ? "0 -46px" : "-46px 0"}; transition: none; }`).join("\n")}

${NUMBER}:theme { --jelly-step: 1; --jelly-up: calc(-1 * var(--step-direction, 1)); scale: 1; }
${NUMBER}[data-stepped="a"]:theme { animation: jelly-step-a 620ms linear; }
${NUMBER}[data-stepped="b"]:theme { animation: jelly-step-b 620ms linear; }
${NUMBER}[data-stepped]:theme input {
  --jelly-hop: clamp(0, var(--jelly-step) * 2.4, 1); --jelly-land: clamp(0, (var(--jelly-step) - 0.4) / 0.6, 1); --jelly-flat: calc(sin(var(--jelly-land) * 13) * pow(1 - var(--jelly-land), 2));
  translate: 0 calc(var(--jelly-up) * 34px * var(--jelly-hop) * (1 - var(--jelly-hop))); scale: calc(1 + 0.16 * var(--jelly-flat)) calc(1 - 0.2 * var(--jelly-flat));
}
/* 바뀐 것이 숫자라 눈이 그리로 가게 숫자에서 튄다. */
${NUMBER}[data-stepped]:theme::after {
  --jelly-b: calc(${eased("var(--jelly-step)")}); ${sizes("var(--jelly-b)")} content: ""; position: absolute; inset: 0; pointer-events: none;
  background: ${NUMBER_DROPS.map(([x, dx, y, dy, radius, isMany]) => dot(`50% + ${x}px + ${dx}px * var(--jelly-b)`, `50% + var(--jelly-up) * (${y}px + ${dy}px * var(--jelly-b))`, `${radius}px * var(--jelly-${isMany ? "many" : "few"})`)).join(",\n    ")};
}
${STEPPER}:theme > svg { transition: scale ${SPRING}; }
${STEPPER}:theme::before { transition: scale ${SPRING}, background-color 160ms; }
${STEPPER}:enabled:active:theme::before { scale: 1.12 0.76; transition: scale 80ms, background-color 80ms; }
${STEPPER}:enabled:active:theme > svg { scale: 1.1 0.8; transition: scale 80ms; }

/* 화면 밖에서는 끝없이 도는 것을 멈추고, 비활성은 아예 움직이지 않는다. */
:is(${SLIDER}, ${RANGE}, ${PROGRESS})[data-offscreen]:theme, ${PROGRESS}[data-offscreen]:theme > [data-ui="progress-bar"] { animation-play-state: paused; }
${PROGRESS}[data-offscreen]:theme::after { animation-play-state: paused; }
:is(${SLIDER}:disabled, ${RANGE}[data-disabled]):theme { animation: none; }`;
