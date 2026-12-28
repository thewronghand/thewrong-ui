/** 젤리의 색과, 가장자리에서 튀는 방울. */

/** 몸통과 방울의 색. 한 부분만 다르게 할 때 `--jelly-tint`를 적는다. */
export const TINT = "var(--jelly-tint, var(--color-primary))";
/** 젤리가 지나갈 빈 자리. */
export const REST = "color-mix(in oklab, var(--color-fg-default) 10%, var(--color-bg-surface))";
/** 안쪽에 떠다니는 방울. */
export const FIZZ = `color-mix(in srgb, #fff 58%, ${TINT})`;
/** 비활성인 젤리. */
export const FADED = "filter: saturate(0.2) opacity(0.5);";

const FEW = "clamp(0, var(--splash-drops), 1)";
const MANY = "clamp(0, var(--splash-drops) - 1, 1)";
export const amount = (isMany?: boolean) => (isMany ? MANY : FEW);

export const ui = (...names: string[]) => (names.length === 1 ? `[data-ui="${names[0]}"]` : `:is(${names.map((name) => `[data-ui="${name}"]`).join(", ")})`);

/** 반지름이 0에 가까우면 가장자리의 부드러운 선만 남아 점으로 보이므로 0 아래로 내린다. */
export const dot = (x: string, y: string, radius: string, color = TINT) =>
  `radial-gradient(circle at calc(${x}) calc(${y}), ${color} calc(${radius} - 0.6px), #0000 calc(${radius}))`;

/** 요소의 폭이나 높이에서의 비율. 뒤의 수는 거기서 더 옮기는 px이다. */
type Spot = number | [ratio: number, px: number];
/** 태어나는 자리, 날아가는 거리(px), 가장 클 때의 반지름(px). `isMany`는 `--splash-drops`가 2일 때만 보인다. */
export type Drop = [x: Spot, y: Spot, dx: number, dy: number, radius: number, isMany?: true];

const spot = (value: Spot): [number, number] => (typeof value === "number" ? [value, 0] : value);
const plus = (px: number, unit = "px") => (px < 0 ? ` - ${-px}${unit}` : ` + ${px}${unit}`);

/** 한 점에서 잰 px로 적는 방울. y에는 `edge()`로 위아래 끝에서 잰 자리도 적는다. */
export type Fleck = [x: number, y: number | string, dx: number, dy: number, radius: number, isMany?: true];
/** 요소의 가운데에서 잰, 위(-1)나 아래(1) 끝에서 `px`만큼 옮긴 자리. 높이는 `--jelly-tall`이다. */
export const edge = (side: 1 | -1, px: number) => `var(--jelly-tall) * ${side / 2}${plus(px)}`;

/**
 * 요소 안쪽의 한 점에 모아 튀기는 방울. 지름 10px인 투명한 원을 두고 그 그림자를 작게 줄여 그린다. 그림자는 원 위에는 그려지지 않으므로 점은 요소에 가려지는 자리나 방울이 지나지 않는 자리에 둔다.
 * 그림자는 넘침에 들지 않아, 스크롤되는 영역의 끝에 있어도 스크롤이 생기지 않는다. 그림자의 자리에는 %를 쓸 수 없어 폭에 따라 달라지는 자리는 점 두 개로 나눠 맞춘다.
 */
export function flecks(list: readonly Fleck[], { travel, x, y = "50%", direction = "1" }: { travel: string; x: string; y?: string; direction?: string }): string {
  const shadows = list.map(([left, top, dx, dy, radius, isMany]) =>
    `calc((${left}px * var(--jelly-spread, 1)${plus(dx)} * ${travel}) * ${direction}) calc(${typeof top === "number" ? `${top}px` : top}${plus(dy)} * ${travel}) 0 calc(${radius}px * var(--jelly-${isMany ? "many" : "few"}) - 5px) ${TINT}`);
  return `content: ""; position: absolute; pointer-events: none; ${sizes(travel)}
  left: clamp(0px, ${x} - 5px, 100% - 10px); top: calc(${y} - 5px); width: 10px; height: 10px; border-radius: 50%; box-shadow: ${shadows.join(", ")};`;
}

interface Flight {
  /** 날아간 정도(0~1). */
  travel: string;
  /** 크기를 정하는 진행(0~1). 0과 1에서 크기가 0이다. 생략하면 travel과 같다. */
  swell?: string;
  /** 적으면 x를 이 자리(비율, 더 옮기는 거리)에서 잰다. 방울이 요소 밖으로 나가지 않을 만큼 안쪽이어야 한다. */
  origin?: [ratio: string, px: string];
}

/**
 * 가장자리에서 튀는 방울을 그리는 가상 요소의 선언. 방울이 없는 동안에는 요소보다 커지지 않아 스크롤을 만들지 않는다.
 * 튀는 동안에도 방울이 닿는 데까지만 넓히고, 많이 튀는 방울의 자리는 `--splash-drops`가 2일 때만 잡는다.
 */
export function drops(list: readonly Drop[], { travel, swell = travel, origin }: Flight): string {
  const reach = (side: "left" | "right" | "top" | "bottom", isMany: boolean) =>
    Math.max(0, ...list.filter((drop) => isMany || !drop[5]).map(([x, y, dx, dy, radius]) => {
      const [ratio, px] = spot(side === "left" || side === "right" ? x : y);
      const go = side === "left" || side === "right" ? dx : dy;
      const isFar = side === "right" || side === "bottom";
      if (origin && (side === "left" || side === "right")) return 0;
      // 반대쪽 끝에서 태어난 방울은 이쪽으로 넘치지 않는다.
      if (isFar ? ratio < 0.5 : ratio > 0.5) return 0;
      return Math.ceil((isFar ? px + Math.max(0, go) : -px + Math.max(0, -go)) + radius);
    }));
  const sides = (["left", "right", "top", "bottom"] as const).map((side) => {
    const [few, many] = [reach(side, false), reach(side, true)];
    return [side, few === many ? `${few}px` : `(${few}px${plus(many - few)} * ${MANY})`] as const;
  });
  const [left, right, top] = sides.map(([, size]) => size) as [string, string, string];
  const [width, height] = [`(100% - ${left} - ${right})`, `(100% - ${top} - ${sides[3]![1]})`];
  const images = list.map(([x, y, dx, dy, radius, isMany]) => {
    const [[rx, px], [ry, py]] = [spot(x), spot(y)];
    const fromTop = `${top} + ${height} * ${ry}${plus(py)}${plus(dy)} * ${travel}`;
    const across = `${left} + ${width} * ${origin ? `${origin[0]} + ${origin[1]}` : rx}${plus(px)}${plus(dx)} * ${travel}`;
    return dot(across, fromTop, `${radius}px * var(--jelly-${isMany ? "many" : "few"})`);
  });
  return `content: ""; position: absolute; pointer-events: none; ${sizes(swell)}
  --jelly-reach: min(1, var(--jelly-size) * 1000); ${sides.map(([side, size]) => `${side}: calc(-1 * var(--jelly-reach) * ${size});`).join(" ")}
  background: ${images.join(",\n    ")};`;
}

/** 진행에 따라 0에서 커졌다가 0으로 작아지는 크기와, 방울의 양을 곱한 크기. */
export const sizes = (progress: string) =>
  `--jelly-size: calc(4 * ${progress} * (1 - ${progress})); --jelly-few: calc(var(--jelly-size) * ${FEW}); --jelly-many: calc(var(--jelly-size) * ${MANY});`;

/** 지름 30px인 손잡이의 그림자를 작게 줄여 그리는 방울. 브라우저가 그리는 손잡이에는 가상 요소를 붙일 수 없다. */
export const thumbDrops = (list: readonly [x: number, y: number, dx: number, dy: number, radius: number, isMany?: true][], travel: string) =>
  list.map(([x, y, dx, dy, radius, isMany]) =>
    `calc(${x}px${plus(dx)} * ${travel}) calc(${y}px${plus(dy)} * ${travel}) 0 calc(${radius}px * var(--jelly-${isMany ? "many" : "few"}) - 15px) ${TINT}`).join(", ");
