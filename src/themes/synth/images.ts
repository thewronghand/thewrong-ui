import { svgUrl } from "@/themes/svg-url";

/** 노을을 풀어 그리는 그림. 매끈하게 번지는 대신 가로살로 끊어, 다음 색으로 갈수록 살이 굵어진다. */

type Color = string | undefined;

/** 살 하나의 높이(px). */
const SLAT = 8;
/** 되풀이되는 하늘의 길이(px). */
export const LOOP = 240;
/** 색 하나가 고르게 깔리는 몫. 글자가 살 위에 놓이지 않게 한다. */
const PLAIN = 0.5;

const threshold = (at: number) => 1 - ((at % SLAT) + 0.5) / SLAT;
const round = (value: number) => Number(value.toFixed(2));

/** 줄마다 정한 색을 이어지는 것끼리 묶는다. */
function bandsOf(length: number, colorAt: (at: number) => Color, step = 1) {
  const bands: { from: number; to: number; color: Color }[] = [];
  for (let at = 0; at < length; at += step) {
    const color = colorAt(at);
    const last = bands[bands.length - 1];
    if (last && last.color === color) last.to = at + step;
    else bands.push({ from: at, to: at + step, color });
  }
  return bands;
}
const gradient = (way: string, length: number, colorAt: (at: number) => Color, place = (at: number) => `${at}px`) =>
  `linear-gradient(${way}, ${bandsOf(length, colorAt).map(({ from, to, color }) => `${color ?? "#0000"} ${from === 0 ? "" : "0 "}${place(to)}`).join(", ")})`;

/** 되풀이되는 하늘. 아래로 갈수록 다음 색의 살이 굵어진다. */
export const sky = (stops: readonly string[]) =>
  gradient("to bottom", LOOP, (at) => {
    const value = (at / LOOP) * stops.length;
    const index = Math.floor(value);
    const isNext = threshold(at) < (value - index - PLAIN / 2) / (1 - PLAIN);
    return stops[(index + (isNext ? 1 : 0)) % stops.length];
  });
const once = (stops: readonly string[], length: number) => (at: number) => {
  const value = (at / length) * (stops.length - 1);
  const index = Math.floor(value);
  return stops[index + (threshold(at) < value - index ? 1 : 0)];
};
/** 한 번만 지나가는 노을. */
export const ramp = (stops: readonly string[], length: number) => gradient("to bottom", length, once(stops, length));
/** 가로로 누운 노을. 막대의 폭에 맞춰 늘어난다. */
export const across = (stops: readonly string[], length = 360) => gradient("to right", length, once(stops, length), (at) => `${round((at / length) * 100)}%`);
/** 아래로 갈수록 살이 굵어지는 빛. 번지는 네온 대신 쓴다. */
export const glow = (color: string, length: number, most: number, power: number) =>
  gradient("to bottom", length, (at) => (threshold(at) < most * ((at + 1) / length) ** power ? color : undefined));

const rect = (x: number, y: number, width: number, height: number) => `M${round(x)} ${round(y)}h${round(width)}v${round(height)}h${round(-width)}z`;
const stretched = (width: number, height: number, inside: string) =>
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${inside}</svg>`);

interface Sun {
  size: number;
  frames: number;
  /** 가로살의 수. */
  bars: number;
  /** 장면마다 살이 내려간 정도와, 살이 시작하는 높이(0~1). */
  look: (frame: number) => { move: number; from: number };
}
const DISC = ["#ffe27a", "#ffc24a", "#ff8f52", "#ff4f8b", "#e0398f"] as const;
/** 가로살이 잘라 낸 해. 살은 아래로 갈수록 굵다. 장면을 세로로 쌓고, 둥근 것은 요소의 모서리가 자른다. */
export function sun({ size, frames, bars, look }: Sun) {
  const paths = new Map<string, string>();
  for (let frame = 0; frame < frames; frame++) {
    const { move, from } = look(frame);
    const colorAt = (at: number): Color => {
      const height = (at + 0.25) / size;
      const low = (height - from) / (1 - from);
      const slat = low * bars - move;
      const isGap = low > 0.04 && slat - Math.floor(slat) > 0.84 - 0.5 * low;
      if (isGap) return undefined;
      const value = Math.min(DISC.length - 1.001, height * (DISC.length - 1));
      const index = Math.floor(value);
      return DISC[index + (value - index > 0.5 ? 1 : 0)];
    };
    for (const { from: top, to, color } of bandsOf(size, colorAt, 0.5))
      if (color) paths.set(color, (paths.get(color) ?? "") + rect(0, frame * size + top, size, to - top));
  }
  return stretched(size, size * frames, [...paths].map(([color, path]) => `<path fill="${color}" d="${path}"/>`).join(""));
}

/** 창에서 선이 시작하고 끝나는 거리(px). */
type Line = [from: number, to: number];
const HALO_PITCH = 6;
const haloLines = (reach: number) =>
  Array.from({ length: Math.ceil(reach / HALO_PITCH) }, (_, index): Line => [(2.5 + HALO_PITCH * index) / (1 - 3 / reach), 5.6 + HALO_PITCH * index]);
/** 떠 있는 창 둘레를 도는 네온 선. 멀수록 가늘다. 아홉 조각으로 잘라 쓴다. */
export function halo(near: string, far: string, reach: number, lines = haloLines(reach)) {
  const size = reach * 2 + SLAT;
  const rects = lines.map(([from, to], index) => {
    const radius = (from + to) / 2;
    const box = SLAT + radius * 2;
    return `<rect x="${round(reach - radius)}" y="${round(reach - radius)}" width="${round(box)}" height="${round(box)}" rx="${round(radius)}" stroke="${index === 0 ? near : far}" stroke-width="${round(to - from)}"/>`;
  });
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" fill="none">${rects.join("")}</svg>`);
}

/** 기다리는 막대의 살. 제자리에 있고 굵기만 물결처럼 지나간다. 장면을 세로로 쌓은 마스크다. */
export const WAVE = { width: 208, frames: 104 };
export function wave() {
  const { width, frames } = WAVE;
  const slats = width / SLAT;
  const reach = 0.36 * frames;
  const edge = Array.from({ length: 13 }, (_, index) => {
    const far = (index / 6 - 1) * reach;
    return `${round(8 * Math.cos((far / reach) * (Math.PI / 2)) ** 1.6)} ${round(far)}`;
  });
  const swells = Array.from({ length: slats }, (_, index) => {
    const middle = ((index + 0.5) / slats) * frames;
    const again = middle > frames / 2 ? middle - frames : middle + frames;
    return [middle, again].map((y) => `<use href="#a" x="${index * SLAT}" y="${y}"/>`).join("");
  });
  const thin = Array.from({ length: slats }, (_, index) => rect(index * SLAT, 0, 1.5, frames)).join("");
  return stretched(width, frames, `<defs><path id="a" d="M0 ${-reach}L${edge.join("L")}L0 ${reach}z"/></defs><path d="${thin}"/>${swells.join("")}`);
}

/** 늘 같은 값이 나오는 흔들림(0~1). */
const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};
/** 덮개의 문구 뒤에 까는 물비늘. 줄마다 길이가 다르고 위아래로 갈수록 가늘고 짧다. 장면을 세로로 쌓은 마스크다. */
export const RIPPLE = { width: 320, height: 108, frames: 8 };
export function ripple() {
  const { width, height, frames } = RIPPLE;
  const pitch = 6;
  const rows = height / pitch;
  let path = "";
  for (let frame = 0; frame < frames; frame++)
    for (let row = 0; row < rows; row++) {
      const far = Math.abs((row + 0.5) / rows - 0.5) * 2;
      const thick = far < 0.62 ? pitch : pitch * (1 - (far - 0.62) / 0.42);
      const top = frame * height + row * pitch + (pitch - thick) / 2;
      // 처음과 끝 장면이 이어지게 사인으로 흔든다.
      const [left, right] = [row * 2, row * 2 + 1].map((seed) => {
        const sway = Math.sin((frame / frames) * Math.PI * 2 + noise(seed + 40) * 6.28);
        return (width / 2) * (Math.sqrt(1 - (far * 0.9) ** 2) * (0.76 + 0.2 * noise(seed)) + 0.035 * sway);
      }) as [number, number];
      path += rect(width / 2 - left, top, left + right, thick);
      // 끝에서 떨어져 나온 짧은 조각.
      const thin = Math.min(2, thick);
      const gap = 5 + 7 * noise(row + 80);
      if (noise(row + 7) > 0.35) path += rect(width / 2 + right + gap, top + (thick - thin) / 2, 6 + 12 * noise(row + 9), thin);
      const long = 6 + 12 * noise(row + 19);
      if (noise(row + 17) > 0.35) path += rect(width / 2 - left - gap - long, top + (thick - thin) / 2, long, thin);
    }
  return stretched(width, height * frames, `<path d="${path}"/>`);
}
