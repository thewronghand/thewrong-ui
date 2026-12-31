import { LONG, LOW, ROWS, SHORT } from "./images";

/** 여러 파일이 함께 쓰는 선택자, 시간, 무늬. */

export const ui = (...names: string[]) => (names.length === 1 ? `[data-ui="${names[0]}"]` : `:is(${names.map((name) => `[data-ui="${name}"]`).join(", ")})`);
/** 테마의 빠르기(`--motion-scale`)를 따르는 시간. 움직임을 줄이는 설정은 따르지 않으므로 index.ts가 따로 끈다. */
export const t = (ms: number) => `calc(${ms}ms * var(--motion-scale))`;
export const OUT = "cubic-bezier(.16, .84, .3, 1)";
/** 쓸 수 있는 것. */
export const ON = ':not(:disabled, [aria-disabled="true"], [data-pending], [data-loading], [data-disabled])';

/** 두 색. 잉크로 채운 면 안에서는 토큰이 서로 바뀌므로(ink.ts) 어디서나 이 둘로만 그린다. */
export const INK = "var(--color-primary-fg)";
export const GROUND = "var(--color-bg-surface)";
export const FAINT = "var(--color-fg-disabled)";
/** 채운 배지(`fill`)여도 속을 비우는 색. 비운 것 안에서는 두 색을 바꾸지 않는다. */
export const HOLLOW_BADGES = ["neutral", "secondary"] as const;
/** 색을 넣은 그림. */
export const image = (name: string, color: "ink" | "ground" = "ink") => `var(--akira-${name}-${color})`;
/** 색이 없는 가림막. */
export const mask = (name: string) => `var(--akira-${name})`;
export const [ROW, TAIL, NUB] = [`${ROWS}px`, `${LONG}px`, `${SHORT}px`];

export const flat = (color: string) => `linear-gradient(${color} 0 0)`;
/** 상태는 색 대신 채운 정도로 가른다. 성공은 꽉 차게, 위험은 빗금, 주의는 가로줄, 안내는 빈칸이다. */
export const stripes = (size = 5, one = INK, other = GROUND) => `repeating-linear-gradient(-45deg, ${one} 0 ${size}px, ${other} ${size}px ${size * 2}px)`;
/** 위아래에 빈 자리를 두고 정수 번 되풀이한다. 끝줄이 테두리에 붙으면 테두리가 두꺼워 보인다. */
export const ruled = (on: number, off: number) => `linear-gradient(transparent ${off / 2}px, ${INK} 0 ${off / 2 + on}px, transparent 0) 0 0 / 100% ${on + off}px repeat round`;

/** n이 0에서 1로 갈 때 꼬리빛이 왼쪽 밖에서 들어와 오른쪽 밖으로 나간다. `solid`는 그 뒤를 채우는 면이다. */
export const passing = (n: string, tail: string) => `calc(${n} * 100% + (2 * ${n} - 1) * ${tail})`;
export const solid = (n: string, tail: string, color: string) => `linear-gradient(90deg, ${color} calc(${n} * 100% + (${n} - 1) * ${tail} + ${n} * 1px), transparent 0)`;
/** 작은 것이 왼쪽에서부터 차오르는 배경. */
export const FILLING = `${image("small")} ${passing("var(--akira-n)", NUB)} 0 / ${NUB} ${ROW} repeat-y border-box, ${solid("var(--akira-n)", NUB, INK)} border-box`;

/** 올리면 바닥에만 얕게 깔려, 커서 밑에서 양쪽으로 뻗은 채 커서를 따라오는 꼬리빛. `--akira-sink`만큼 아래로 내린다. */
export function glow(color: "ink" | "ground", size: "low" | "dim" = "low") {
  const [width, x, y] = [`${size === "low" ? LOW.long : LOW.short}px * var(--akira-h)`, "var(--pointer-x, 50%)", "calc(100% + var(--akira-sink, 0px))"];
  return [
    { image: image(`${size}-right`, color), size: `calc(${width}) ${LOW.tall}px`, position: `${x} ${y}` },
    { image: image(`${size}-left`, color), size: `calc(${width}) ${LOW.tall}px`, position: `calc(${x} - ${width}) ${y}` },
  ];
}
export const shine = (...from: Parameters<typeof glow>) => glow(...from).map((layer) => `${layer.image} ${layer.position} / ${layer.size} no-repeat border-box`).join(", ");
export const SHINE_EASE = `--akira-h ${t(260)} ${OUT}`;

export interface Layer { image: string; size: string; position: string; repeat?: string; clip?: "text" }
/** 배경 층. 글자를 자르는 층이 섞여 있어 줄임꼴로 적지 못한다. */
export const layers = (list: Layer[]) => {
  const all = (read: (layer: Layer) => string) => list.map(read).join(", ");
  return `background-image: ${all(({ image: value }) => value)}; background-size: ${all(({ size }) => size)}; background-position: ${all(({ position }) => position)};
  background-repeat: ${all(({ repeat = "no-repeat" }) => repeat)}; background-clip: ${all(({ clip = "border-box" }) => clip)}; background-origin: border-box; image-rendering: pixelated;`;
};

/** 나타나는 면을 꼬리빛 모양으로 자른다. 움직이는 동안에만 `--akira-busy`가 있어, 다 나타나면 바깥선과 안쪽의 포커스가 잘리지 않는다. */
type Side = "right" | "left" | "up";
const M = "var(--akira-m)";
const BACKWARD = `calc((1 - ${M}) * 100% + (1 - 2 * ${M}) * ${TAIL})`;
const reached = (angle: number) => `linear-gradient(${angle}deg, #000 calc(${M} * 100% + (${M} - 1) * ${TAIL}), transparent 0)`;
const WIPES: Record<Side, { image: string; size: string; position: string; repeat: string }> = {
  right: { image: `${image("tail")}, ${reached(90)}`, size: `${TAIL} ${ROW}`, position: `${passing(M, TAIL)} 0`, repeat: "repeat-y" },
  left: { image: `${image("back")}, ${reached(270)}`, size: `${TAIL} ${ROW}`, position: `${BACKWARD} 0`, repeat: "repeat-y" },
  up: { image: `${mask("tail-up")}, ${reached(0)}`, size: `${ROW} ${TAIL}`, position: `0 ${BACKWARD}`, repeat: "repeat-x" },
};
export const wiped = (side: Side = "right") => {
  const wipe = WIPES[side];
  return `--akira-wipe: var(--akira-busy) ${wipe.image}; mask-image: var(--akira-wipe, none); mask-size: ${wipe.size}, 100% 100%; mask-position: ${wipe.position}, 0 0; mask-repeat: ${wipe.repeat}, no-repeat;`;
};
/** 덮은 잉크가 왼쪽부터 걷힌다. */
export const UNCOVER = `mask: ${image("back")} ${passing(M, TAIL)} 0 / ${TAIL} ${ROW} repeat-y, linear-gradient(270deg, #000 calc((1 - ${M}) * 100% - ${M} * ${TAIL}), transparent 0);`;
export const enter = (ms: number) => `akira-in ${t(ms)} ${OUT}`;
export const leave = (ms: number) => `akira-out ${t(ms)} ease-in forwards`;

/** 전환과 애니메이션으로 움직이는 값. 등록해야 사이 값을 그린다. 이름은 앱 전체에서 하나라 `akira-`를 붙인다. */
export const PROPERTIES = [
  ...[["n", 0], ["m", 1], ["h", 0], ["lag", 0]].map(([name, initial]) => `@property --akira-${name} { syntax: "<number>"; inherits: false; initial-value: ${initial}; }`),
  // 가상 요소가 읽는다.
  ...["late-start", "late-end"].map((name) => `@property --akira-${name} { syntax: "<number>"; inherits: true; initial-value: 0; }`),
  ...["from", "to"].map((name) => `@property --akira-${name} { syntax: "<length>"; inherits: true; initial-value: 0px; }`),
  '@property --akira-belt { syntax: "<length>"; inherits: false; initial-value: 0px; }',
  // 움직이는 동안에만 빈 값이 있다. 값이 없으면 이것을 쓴 변수도 없는 것이 되어 대신 쓸 값으로 넘어간다.
  '@property --akira-busy { syntax: "*"; inherits: false; }',
].join("\n");

export const KEYFRAMES = `
@keyframes akira-in { from { --akira-m: 0; --akira-busy: ; } 99.9% { --akira-busy: ; } to { --akira-m: 1; } }
@keyframes akira-out { from { --akira-m: 1; --akira-busy: ; } to { --akira-m: 0; --akira-busy: ; } }`;
