#!/usr/bin/env node
/**
 * akira 테마의 그림을 만들어 src/themes/akira/images.ts에 적는다. 두 색이나 꼬리빛의 모양을 바꿀 때 돌린다.
 *
 *   node scripts/draw-akira.mjs
 *
 * - 꼬리빛(TAILS): 길이가 다른 가로줄. 줄의 끝은 2px 입자로 부서진다. 글자를 자르는 배경에도 쓰므로 색을 넣어 그린다.
 * - 가림막(MASKS): 색이 없는 그림. 지지직거리는 노이즈와, 노이즈의 가장자리를 갉아 내는 구멍.
 * - 구체(GLOBES): 기울어 도는 스피너. 가끔 세 토막으로 어긋난다.
 */
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const COLORS = { light: { ink: "#b01e5c", ground: "#f6f0f1" }, dark: { ink: "#e0709b", ground: "#1b181a" } };

const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** 뭉치지 않는 문턱값(void-and-cluster). 가로세로로 이어 붙는다. */
const SIZE = 48;
const blue = (() => {
  const total = SIZE * SIZE;
  const energy = new Float32Array(total);
  const rank = new Float32Array(total).fill(-1);
  const next = random(7);
  const kernel = [];
  for (let y = -6; y <= 6; y += 1) for (let x = -6; x <= 6; x += 1) kernel.push([x, y, Math.exp(-(x * x + y * y) / 4.5)]);
  for (let index = 0; index < total; index += 1) energy[index] = next() * 0.02;
  for (let step = 0; step < total; step += 1) {
    let best = -1;
    for (let index = 0; index < total; index += 1) if (rank[index] < 0 && (best < 0 || energy[index] < energy[best])) best = index;
    rank[best] = step / total;
    const [left, top] = [best % SIZE, Math.floor(best / SIZE)];
    for (const [x, y, weight] of kernel) energy[((top + y + SIZE) % SIZE) * SIZE + ((left + x + SIZE) % SIZE)] += weight;
  }
  return rank;
})();
const grain = (x, y) => blue[((y >> 1) % SIZE) * SIZE + ((x >> 1) % SIZE)];
/** `solid`까지는 꽉 차고 `end`까지는 입자로 흩어지는 한 줄. */
const streak = (x, y, solid, end, curve) => x < solid || (x < end && grain(x, y) < (1 - (x - solid) / (end - solid)) ** curve);

/** 왼쪽이 꽉 차고 오른쪽으로 갈수록 비는 꼬리빛. */
function tail(width, height, seed) {
  const next = random(seed);
  const rows = [];
  while (rows.length < height) {
    const thin = next() < 0.35;
    const thick = Math.min(height - rows.length, thin ? 1 : next() < 0.6 ? 2 : 4);
    const end = width * (0.22 + 0.78 * next() ** 1.5);
    for (let index = 0; index < thick; index += 1) rows.push({ solid: end * (0.4 + 0.2 * next()), end });
  }
  return (x, y) => streak(x, y, rows[y].solid, rows[y].end, 1.3);
}
/** 두 줄마다 길이를 정해 둔 꼬리빛. `shift`는 입자의 자리를 옮긴다. */
const steady = (width, reach, solid, shift) => (x, y) => streak(x, y + shift, width * reach[y >> 1] * solid, width * reach[y >> 1], 1.2);

/** 1비트 PNG. 끈 칸은 투명하고 켠 칸은 한 색이다. */
function png(color, width, height, isOn) {
  const stride = Math.ceil(width / 8) + 1;
  const rows = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) if (isOn(x, y)) rows[y * stride + 1 + (x >> 3)] |= 128 >> (x & 7);
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    let crc = ~0;
    for (const byte of body) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    length.writeUInt32BE(data.length);
    sum.writeUInt32BE(~crc >>> 0);
    return Buffer.concat([length, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([1, 3, 0, 0, 0], 8);
  const paint = Buffer.from(color.slice(1), "hex");
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("PLTE", Buffer.concat([paint, paint])),
    chunk("tRNS", Buffer.from([0])),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]).toString("base64");
}
/** 오른쪽으로 흩어지게 그린 것을 다른 쪽으로 돌린다. */
const TURNS = {
  right: (width, height, isOn) => [width, height, isOn],
  left: (width, height, isOn) => [width, height, (x, y) => isOn(width - 1 - x, y)],
  down: (width, height, isOn) => [height, width, (x, y) => isOn(y, x)],
  up: (width, height, isOn) => [height, width, (x, y) => isOn(width - 1 - y, x)],
};
const turned = (side, width, height, isOn) => TURNS[side](width, height, isOn);

/** 줄 무늬가 되풀이되는 높이와, 큰 꼬리빛과 작은 꼬리빛의 길이. */
const ROWS = 96;
const LONG = 150;
const SHORT = 26;
/** 진행률 막대의 끝. */
const FRAY = 48;
/** 버튼 바닥에 얕게 깔리는 꼬리빛. 맨 아랫줄이 가장 길다. */
const LOW = { long: 84, short: 26, tall: 10, reach: [0.2, 0.5, 0.34, 0.78, 1] };
/** 스크롤 막대의 풀린 끝. */
const BAR = { long: 56, wide: 12, reach: [0.6, 1, 0.42, 0.86, 0.3, 0.72] };
/** 노이즈가 상자 밖으로 번지는 폭. */
const SPILL = { x: 64, y: 10, long: 240 };

const big = tail(LONG, ROWS, 3);
const small = tail(SHORT, ROWS, 3);
const fray = tail(FRAY, ROWS, 8);
const [low, dim] = [LOW.long, LOW.short].map((width) => steady(width, LOW.reach, 0.4, 10));
const loose = steady(BAR.long, BAR.reach, 0.45, 22);
const PAINTED = {
  tail: turned("right", LONG, ROWS, big),
  back: turned("left", LONG, ROWS, big),
  small: turned("right", SHORT, ROWS, small),
  "low-right": turned("right", LOW.long, LOW.tall, low),
  "low-left": turned("left", LOW.long, LOW.tall, low),
  "dim-right": turned("right", LOW.short, LOW.tall, dim),
  "dim-left": turned("left", LOW.short, LOW.tall, dim),
  "fray-right": turned("right", FRAY, ROWS, fray),
  "fray-left": turned("left", FRAY, ROWS, fray),
  "bar-top": turned("up", BAR.long, BAR.wide, loose),
  "bar-bottom": turned("down", BAR.long, BAR.wide, loose),
  "bar-left": turned("left", BAR.long, BAR.wide, loose),
  "bar-right": turned("right", BAR.long, BAR.wide, loose),
  veil: [96, 96, (x, y) => grain(x, y) < 0.66],
};

/** 가로로 긴 얼룩이 자리는 그대로 두고 모양만 바꾼다. 한 칸이 2px이라 절반 크기로 그리고 CSS에서 두 배로 키운다. */
const STATIC = { width: 400, height: 192, frames: 12 };
const crackled = (() => {
  const [width, height, frames] = [STATIC.width / 2, STATIC.height / 2, STATIC.frames];
  const next = random(23);
  const [wide, times] = [20, 4];
  // 가로 20px, 세로 한 줄, 시간 세 장면마다 하나씩 둔 값을 부드럽게 잇는다. 셋 다 처음으로 이어진다.
  const spots = Float32Array.from({ length: wide * height * times }, next);
  const smooth = (value) => value * value * (3 - 2 * value);
  const spot = (x, y, z) => spots[(z % times) * wide * height + y * wide + (x % wide)];
  const lit = new Uint8Array(width * height * frames);
  for (let frame = 0; frame < frames; frame += 1) {
    const values = new Float32Array(width * height);
    const time = (frame / frames) * times;
    const z = Math.floor(time);
    const near = smooth(time - z);
    let slip = 0;
    for (let y = 0; y < height; y += 1) {
      if (y % 3 === 0) slip = next() < 0.12 ? Math.round((next() - 0.5) * 7) : 0;
      for (let x = 0; x < width; x += 1) {
        const at = (((x + slip + width) % width) / width) * wide;
        const left = Math.floor(at);
        const share = smooth(at - left);
        const mix = (layer) => spot(left, y, layer) * (1 - share) + spot(left + 1, y, layer) * share;
        values[y * width + x] = mix(z) * (1 - near) + mix(z + 1) * near + (next() - 0.5) * 0.42;
      }
    }
    // 장면마다 켠 칸의 수를 맞춰 전체가 깜박이지 않게 한다.
    const edge = Float32Array.from(values).sort()[Math.floor(values.length * 0.42)];
    values.forEach((value, index) => { lit[frame * width * height + index] = value > edge ? 1 : 0; });
  }
  return (x, y) => lit[y * width + x] === 1;
})();

/** 노이즈의 가장자리를 갉아 내는 구멍. 바깥일수록 많고, 자리마다 깊이가 달라 네모로 보이지 않는다. */
function bite(deep, long, lump, seed) {
  const next = random(seed);
  const count = Math.round(long / lump);
  const depth = Array.from({ length: count }, () => 0.12 + 0.88 * next());
  const chips = Float32Array.from({ length: (deep * long) / 4 }, next);
  return (along, out) => chips[(along >> 1) + (out >> 1) * (long / 2)] > (out / (deep * depth[Math.floor(along / lump) % count])) ** 1.8;
}
const sides = bite(SPILL.x, ROWS, 3, 12);
const caps = bite(SPILL.y, SPILL.long, 12, 19);
const MASKS = {
  "tail-up": turned("up", LONG, ROWS, big),
  "bite-left": [SPILL.x, ROWS, (x, y) => sides(y, x)],
  "bite-right": [SPILL.x, ROWS, (x, y) => sides(y, SPILL.x - 1 - x)],
  "bite-top": [SPILL.long, SPILL.y, caps],
  "bite-bottom": [SPILL.long, SPILL.y, (x, y) => caps((x + 90) % SPILL.long, SPILL.y - 1 - y)],
  static: [STATIC.width / 2, (STATIC.height * STATIC.frames) / 2, crackled],
};

/** 가끔 세 토막으로 어긋났다가 돌아온다. 어긋나는 때를 고르지 않게 두 번 둔다. */
const JOLTS = [0, 0.3, 0.32, 0.345, 0.37, 0.74, 0.76, 0.785, 0.81, 0.835, 0.86];
const SLIPS = [[0, -5, 3, 0, 0, 4, -3, 0, 5, -2, 0], [0, 4, -6, 5, 0, -5, 6, -4, 0, 3, 0], [0, 0, 4, -3, 0, 0, -5, 6, -4, 0, 0]];
const CUTS = [[0, 17], [17, 11], [28, 20]];
const CHIPS = [[4, 12, 9], [34, 21, 11], [10, 33, 12], [30, 39, 8]];
const BEAT = `calcMode="discrete" dur="3.1s" repeatCount="indefinite" keyTimes="${JOLTS.join(";")}"`;
function jolt(shape, stroke) {
  const clips = CUTS.map(([y, height], index) => `<clipPath id="c${index}"><path d="M0 ${y}h48v${height}H0z"/></clipPath>`).join("");
  const cuts = CUTS.map((_, index) => `<g><animateTransform attributeName="transform" type="translate" ${BEAT} values="${SLIPS[index].map((x) => `${x} 0`).join(";")}"/><use href="#g" clip-path="url(#c${index})"/></g>`).join("");
  const chips = CHIPS.map(([x, y, width], index) => {
    const values = JOLTS.map((_, at) => (SLIPS[index % 3][at] !== 0 && (at + index) % 2 === 1 ? 1 : 0)).join(";");
    return `<path d="M${x} ${y}h${width}v${stroke}h-${width}z" opacity="0"><animate attributeName="opacity" ${BEAT} values="${values}"/></path>`;
  }).join("");
  return `<defs><g id="g">${shape}</g>${clips}</defs>${cuts}<g stroke="none" fill="#000">${chips}</g>`;
}

/** 경선은 앞쪽 반만 그려 한 방향으로 지나가고, 위선은 그대로 있다. */
function globe({ circles, bands, stroke }, isStill) {
  const [radius, lean, roll, bend, steps] = [21, 0.62, 0.5, 0.5523, 10];
  const turn = ([x, y, z]) => {
    const up = y * Math.cos(lean) - z * Math.sin(lean);
    return [x * Math.cos(roll) + up * Math.sin(roll), up * Math.cos(roll) - x * Math.sin(roll), y * Math.sin(lean) + z * Math.cos(lean)];
  };
  const put = (x, y) => `${(24 + radius * x).toFixed(1)} ${(24 - radius * y).toFixed(1)}`;
  const half = (angle) => {
    const [a, b, c] = turn([Math.cos(angle), 0, Math.sin(angle)]);
    const size = Math.hypot(a, b);
    const [across, along] = [[b / size, -a / size], [(-a * c) / size, (-b * c) / size]];
    const at = (p, q) => put(p * across[0] + q * along[0], p * across[1] + q * along[1]);
    return `M${at(1, 0)}C${at(1, bend)} ${at(bend, 1)} ${at(0, 1)}C${at(-bend, 1)} ${at(-1, bend)} ${at(-1, 0)}`;
  };
  const band = (latitude) => {
    let isDown = false;
    return Array.from({ length: 73 }, (_, index) => turn([Math.cos(latitude) * Math.cos(index * 0.08727), Math.sin(latitude), Math.cos(latitude) * Math.sin(index * 0.08727)])).map(([x, y, z]) => {
      const mark = isDown ? "L" : "M";
      isDown = z >= 0;
      return isDown ? `${mark}${put(x, y)}` : "";
    }).join("");
  };
  const meridians = Array.from({ length: circles }, (_, index) => {
    const path = (step) => half(((index + step / steps) * Math.PI) / circles);
    const spin = `<animate attributeName="d" dur="${(4.8 / circles).toFixed(2)}s" repeatCount="indefinite" values="${Array.from({ length: steps + 1 }, (_, step) => path(step)).join(";")}"/>`;
    return `<path d="${path(0)}">${isStill ? "" : spin}</path>`;
  }).join("");
  const shape = `<circle cx="24" cy="24" r="21"/><path d="${bands.map(band).join("")}"/>${meridians}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#000" stroke-width="${stroke}">${isStill ? shape : jolt(shape, stroke)}</svg>`;
}
const SPHERES = {
  small: { circles: 3, bands: [0.1], stroke: 3.4 },
  large: { circles: 7, bands: [-0.7, -0.35, 0, 0.35, 0.7, 1.05], stroke: 1.3 },
};

const list = (images) => images.map(([name, image]) => `  "${name}": ${image},`).join("\n");
const paint = (mode, part) => `{\n${list(Object.entries(PAINTED).map(([name, shape]) => [name, `"${png(COLORS[mode][part], ...shape)}"`]))}\n}`;

writeFileSync("src/themes/akira/images.ts", `// scripts/draw-akira.mjs가 만든다. 직접 고치지 않는다.

/** 그림에 든 두 색. */
export const COLORS = ${JSON.stringify(COLORS)} as const;

/** 줄 무늬의 높이와 꼬리빛의 길이(px). */
export const [ROWS, LONG, SHORT, FRAY] = [${ROWS}, ${LONG}, ${SHORT}, ${FRAY}];
export const LOW = { long: ${LOW.long}, short: ${LOW.short}, tall: ${LOW.tall} } as const;
export const BAR = { long: ${BAR.long}, wide: ${BAR.wide} } as const;
export const SPILL = ${JSON.stringify(SPILL)} as const;
/** 화면에 놓는 크기. 그림은 그 절반이고, 장면을 세로로 이어 붙였다. */
export const STATIC = ${JSON.stringify(STATIC)} as const;

/** 색을 넣은 꼬리빛(PNG). 모드와 칠한 색을 이름으로 한다. */
export const TAILS = {
${Object.keys(COLORS).flatMap((mode) => ["ink", "ground"].map((part) => `"${mode}-${part}": ${paint(mode, part)},`)).join("\n")}
} as const;

/** 색이 없는 가림막(PNG). */
export const MASKS = {
${list(Object.entries(MASKS).map(([name, shape]) => [name, `"${png("#000000", ...shape)}"`]))}
} as const;

/** 도는 구체와 멈춘 구체(SVG). */
export const GLOBES = {
${list(Object.entries(SPHERES).flatMap(([name, sphere]) => [[name, `\`${globe(sphere, false)}\``], [`${name}-still`, `\`${globe(sphere, true)}\``]]))}
} as const;
`);
