#!/usr/bin/env node
/**
 * dither 테마의 그림을 만들어 src/themes/dither/images.ts에 적는다. 칸의 무늬나 색을 바꿀 때 돌린다.
 *
 *   node scripts/draw-dither.mjs
 *
 * 한 칸을 1px로 그리고 CSS에서 4px로 키운다. 칸마다 문턱값이 정해져 있어, 문턱을 넘은 칸부터 제자리에서 켜진다.
 *
 * - 경계(SVG): 한쪽 끝이 흩어진 면. 그림의 크기를 키우면 앞으로 나아간다.
 * - 장면(PNG): 제자리에서 켜지는 단계나 물결을 세로로 이어 붙인 것. 자리를 옮겨 넘긴다.
 */
import { writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const CELL = 4;
/** 경계의 무늬가 되풀이되는 폭과 높이(칸). 한 단계의 폭이 14칸 이하라 높이는 16이면 되풀이가 보이지 않는다. */
const [WIDE, TALL] = [48, 16];
/** 제자리에서 켜지는 무늬가 되풀이되는 한 변(칸). */
const TILE = 32;

/** 0~1이 고르게 들어 있는 문턱값. 이웃과 조금 비슷하게 해 얼룩처럼 뭉치게 한다. */
function thresholds(width, height, seed) {
  let state = seed;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  const raw = Array.from({ length: width * height }, random);
  const wrap = (x, y) => ((y + height) % height) * width + ((x + width) % width);
  return spread(raw.map((own, index) => {
    const [x, y] = [index % width, Math.floor(index / width)];
    return own + 0.24 * (raw[wrap(x - 1, y)] + raw[wrap(x + 1, y)] + raw[wrap(x, y - 1)] + raw[wrap(x, y + 1)]);
  }), width);
}
/** 크기 순서로 0~1에 고르게 편다. */
function spread(values, width) {
  const rank = [];
  values.map((value, index) => [value, index]).sort((a, b) => a[0] - b[0]).forEach(([, index], order) => { rank[index] = (order + 0.5) / values.length; });
  const height = values.length / width;
  return (x, y) => rank[(y % height) * width + (x % width)];
}
const edge = thresholds(WIDE, TALL, 7);
const broad = thresholds(2 * WIDE, TALL, 21);
const second = thresholds(WIDE, TALL, 99);
const tile = thresholds(TILE, TILE, 7);
/** 큰 덩어리를 조금 섞은 문턱값. 줄 맞춰 나아가는 느낌을 없앤다. 더 섞으면 불꽃처럼 보이고 되풀이가 드러난다. */
const clumpy = (() => {
  const count = WIDE / 6;
  const [lumps, fine] = [thresholds(count, count, 41), thresholds(WIDE, WIDE, 7)];
  const ease = (t) => t * t * (3 - 2 * t);
  return spread(Array.from({ length: WIDE * WIDE }, (_, index) => {
    const [x, y] = [index % WIDE, Math.floor(index / WIDE)];
    const [u, v] = [x / 6, y / 6];
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [s, t] = [ease(u - i), ease(v - j)];
    const smooth = (lumps(i, j) * (1 - s) + lumps(i + 1, j) * s) * (1 - t) + (lumps(i, j + 1) * (1 - s) + lumps(i + 1, j + 1) * s) * t;
    return smooth * 0.26 + fine(x, y) * 0.7;
  }), WIDE);
})();

/** 켜진 칸을 줄마다 한 획으로 잇는다. */
function cells(isOn, width, height) {
  let path = "";
  for (let y = 0; y < height; y++) {
    let [from, end] = [0, -1];
    for (let x = 0; x < width; x += 1) {
      if (!isOn(x, y)) continue;
      from = x;
      while (x < width && isOn(x, y)) x += 1;
      path += `${end < 0 ? `M${from} ${y}.5` : `m${from - end} 0`}h${x - from}`;
      end = x;
    }
  }
  return path;
}
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">${body}</svg>`;
const pattern = (id, path, color, width, height, dx = 0, dy = 0) =>
  `<pattern id="${id}" width="${width}" height="${height}" patternUnits="userSpaceOnUse" patternTransform="${dx || dy ? `translate(${-dx} ${-dy})` : ""}scale(${CELL})"><path d="${path}" stroke="${color}"/></pattern>`;
const SHIFTS = { right: (late) => [-late, 0], left: (late) => [late, 0], up: (late) => [0, late], down: (late) => [0, -late] };

/**
 * `way`로 커지는 쪽 끝 `band`칸이 흩어진다. 커지는 방향의 반대쪽이 기준이라 칸은 움직이지 않는다. 마지막 단계는 한 장의 면이라 반 픽셀에 걸려도 실금이 생기지 않는다.
 * `keep`단계까지만 그리면 다 채우지 않고 얼룩으로 남는다. 얼룩은 넓은 버튼에서 되풀이가 눈에 띄므로 두 배 넓은 무늬를 쓴다.
 */
function front(way, band, { color = "#000", opacity, keep = Infinity } = {}) {
  const levels = Math.min(band + 1, 16);
  const [width, at] = keep < levels ? [2 * WIDE, broad] : [WIDE, edge];
  return layers(way, band, Math.min(levels, keep), levels, color, opacity, (level) => cells((x, y) => Math.floor(at(x, y) * levels) <= level, width, TALL), width, TALL);
}
/** 드로어와 바텀시트처럼 넓은 면의 경계. 단계마다 새로 켜질 칸만 그려 겹치지 않는다. */
const drift = (way, band, levels = 12) =>
  layers(way, band, levels, levels, "#000", undefined, (level) => cells((x, y) => Math.floor(clumpy(x, y) * levels) === level, WIDE, WIDE), WIDE, WIDE);

function layers(way, band, count, levels, color, opacity, draw, width, height) {
  let [defs, rects] = ["", ""];
  for (let level = 0; level < count; level++) {
    const [dx, dy] = SHIFTS[way](Math.round((level * band) / (levels - 1)) * CELL);
    const isLast = level === levels - 1;
    if (!isLast) defs += pattern(`p${level}`, draw(level), color, width, height, dx, dy);
    rects += `<rect ${way === "left" ? 'x="-100%" ' : way === "up" ? 'y="-100%" ' : ""}width="100%" height="100%" fill="${isLast ? color : `url(#p${level})`}" transform="translate(${dx} ${dy})"/>`;
  }
  const placed = way === "up" || way === "left" ? `<svg ${way === "up" ? "y" : "x"}="100%" overflow="visible">${rects}</svg>` : rects;
  // 단계끼리 겹치므로 투명도는 다 그린 뒤 한 번에 준다.
  return svg(defs + (opacity === undefined ? placed : `<g opacity="${opacity}">${placed}</g>`));
}

/** 밑줄이 그어지는 앞머리. 줄 위로 세 칸 높이까지 흩어지고, 지나간 자리는 성겨지며 사라진다. 무늬는 왼쪽에 붙여 두고 구간만 옮긴다. */
function spray(color) {
  const [zones, rows] = [[[4, 0.4], [6, 0.9], [6, 0.65], [6, 0.35], [4, 0.15]], [0.3, 0.65, 1]];
  let [defs, rects, from] = ["", "", 0];
  zones.forEach(([width, amount], index) => {
    defs += pattern(`p${index}`, cells((x, y) => edge(x, y) < amount * rows[y], WIDE, rows.length), color, WIDE, TALL);
    defs += `<mask id="m${index}" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><svg x="100%" overflow="visible"><rect x="${-(from + width) * CELL}" width="${width * CELL}" height="${rows.length * CELL}" fill="#fff"/></svg></mask>`;
    rects += `<rect width="100%" height="100%" fill="url(#p${index})" mask="url(#m${index})"/>`;
    from += width;
  });
  return svg(`${defs}<g opacity=".6">${rects}</g>`);
}

/** 색이 16개 이하인 PNG. `pick`은 칸마다 `palette`(#rrggbbaa)의 번호를 준다. */
function encodePng(width, height, pick, palette) {
  const bits = palette.length <= 2 ? 1 : palette.length <= 4 ? 2 : 4;
  const stride = Math.ceil((width * bits) / 8);
  const pixels = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) pixels[y * (stride + 1) + 1 + ((x * bits) >> 3)] |= pick(x, y) << (8 - bits - ((x * bits) & 7));
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const number = (value) => { const bytes = Buffer.alloc(4); bytes.writeUInt32BE(value); return bytes; };
    return Buffer.concat([number(data.length), body, number(crc32(body))]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([bits, 3], 8);
  const colors = palette.map((color) => Buffer.from(color.slice(1), "hex"));
  const packed = [0, 1, 2, 3].map((strategy) => deflateSync(pixels, { level: 9, memLevel: 9, strategy })).sort((a, b) => a.length - b.length)[0];
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("PLTE", Buffer.concat(colors.map((color) => color.subarray(0, 3)))),
    chunk("tRNS", Buffer.from(colors.map((color) => color[3]))),
    chunk("IDAT", packed),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const black = (...alphas) => alphas.map((alpha) => `#000000${Math.round(alpha * 255).toString(16).padStart(2, "0")}`);
/** 세로로 이은 장면. `pick`은 칸의 색 번호를 준다. */
const scenes = (width, height, count, palette, pick) => encodePng(width, height * count, (x, y) => pick(x, y % height, Math.floor(y / height)), palette).toString("base64");

/** 켜질 때 반투명을 두 번 거치는 단계(0~3). */
const glow = (level, progress) => Math.max(0, Math.min(3, Math.ceil((progress - level * 0.72) / 0.1)));
const GLOW = [0, 0.4, 0.7, 1];
const FADE = 14;
const STILL = 10;
const fade = Array.from({ length: FADE - 1 }, (_, index) => scenes(TILE, TILE, 1, black(...GLOW), (x, y) => glow(tile(x, y), (index + 1) / FADE)));
/** 모달처럼 넓은 면은 여섯 단계로 천천히 켜 이웃 칸과의 차이를 줄인다. */
const mist = Array.from({ length: FADE - 1 }, (_, index) =>
  scenes(TILE, TILE, 1, black(0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1), (x, y) => Math.max(0, Math.min(6, Math.round((((index + 1) / FADE - tile(x, y) * 0.55) / 0.45) * 6)))));
/** 값에 따라 넘기는 단계. 첫 장은 비어 있고 마지막 장은 꽉 차 있다. 색만 다른 그림은 압축되도록 나란히 적는다. */
const still = (palette) => scenes(TILE, TILE, STILL + 1, palette, (x, y, step) => glow(tile(x, y), (step / STILL) * 1.1));
const graze = (color, strength) => still(GLOW.map((alpha) => color + Math.round(alpha * strength * 255).toString(16).padStart(2, "0")));

/** 캐러셀의 점. 가운데 네 칸에서 양옆으로 켜진다. */
const PILL = [0.8, 0.45, 0.05, 0.2, 0.6, 1, 0.95, 0.65, 0.25, 0, 0.4, 0.75];
const pill = scenes(6, 2, STILL + 1, black(...GLOW), (x, y, step) => glow(PILL[y * 6 + x], (step / STILL) * 1.1));

const WAVE = { width: 88, height: 36, frames: 18 };
const BLOB = 9;
const far = (x, y) => Math.hypot(x + 0.5 - WAVE.width / 2, y + 0.5 - WAVE.height / 2);
/** 놓은 자리에서 바깥으로 지나가는 물결. 멀어질수록 성겨진다. */
const SPARKS = ["#00000000", "#b69ae2ff", "#f2ab8cff", "#d4658cff"];
const wave = scenes(WAVE.width, WAVE.height, WAVE.frames, SPARKS, (x, y, frame) => {
  if (frame === 0 || frame === WAVE.frames - 1) return 0;
  const t = frame / (WAVE.frames - 1);
  const place = (1 + 46 * (1 - (1 - t) ** 1.7) - far(x, y)) / (5 + 9 * t) + (edge(x, y) - 0.5) * 0.7;
  if (place < 0 || place > 1 || second(x, y) > 1.15 * (1 - t) ** 0.8) return 0;
  return place < 0.42 ? 1 : place < 0.74 ? 2 : 3;
});
/** 짧은 버튼에서는 위의 물결이 두세 장 만에 빠져나가 번쩍이고 만다. 같은 시간 동안 버튼 안에서 천천히 퍼지며 흩어진다. */
const NEARBY = 26;
const waveNear = scenes(NEARBY, NEARBY, WAVE.frames, SPARKS, (x, y, frame) => {
  if (frame === 0 || frame === WAVE.frames - 1) return 0;
  const t = frame / (WAVE.frames - 1);
  const place = (1.5 + 13 * (1 - (1 - t) ** 1.4) - Math.hypot(x + 0.5 - NEARBY / 2, y + 0.5 - NEARBY / 2)) / (4 + 5 * t) + (edge(x, y) - 0.5) * 0.7;
  if (place < 0 || place > 1 || second(x, y) > 1.15 * (1 - t) ** 0.8) return 0;
  return place < 0.42 ? 1 : place < 0.74 ? 2 : 3;
});
/** 누르고 있는 동안 손끝에 모이는 칸. */
const press = (color) => scenes(WAVE.width, WAVE.height, BLOB, ["#00000000", color], (x, y, frame) => Number(frame > 0 && edge(x, y) < 1.25 * (1 - far(x, y) / (3 + 17 * (frame / (BLOB - 1))))));

const RING = 36;
/** 기울어져 도는 고리. 진하기 네 단계만 다른 마스크다. */
function ring(size) {
  const loop = [4, 4, 1, 1, 3, 2, 3];
  const [tilt, radius] = [0.98, size / 2 - 0.6];
  const frames = Array.from({ length: RING }, (_, frame) => {
    const turn = (frame / RING) * 2 * Math.PI;
    const depth = new Float32Array(size * size).fill(-9);
    const shade = new Uint8Array(size * size);
    for (let step = 0; step < 720; step++) for (let side = -6; side <= 6; side++) {
      const angle = (step / 720) * 2 * Math.PI;
      const [px, py, pz] = [Math.cos(angle) * 0.96, Math.sin(angle) * 0.96, (side / 6) * 0.26];
      const [qx, qz] = [px * Math.cos(tilt) + pz * Math.sin(tilt), pz * Math.cos(tilt) - px * Math.sin(tilt)];
      const x = Math.floor(size / 2 + (qx * Math.cos(turn) - py * Math.sin(turn)) * radius);
      const y = Math.floor(size / 2 + (qx * Math.sin(turn) + py * Math.cos(turn)) * radius);
      if (x < 0 || y < 0 || x >= size || y >= size || qz <= depth[y * size + x]) continue;
      depth[y * size + x] = qz;
      shade[y * size + x] = loop[Math.floor((step / 720) * loop.length + (edge(x, y) - 0.5) * 0.9 + loop.length) % loop.length];
    }
    return shade;
  });
  return scenes(size, size, RING, black(0, 0.3, 0.45, 0.62, 1), (x, y, frame) => frames[frame][y * size + x]);
}

/** 채워진 버튼 위의 얼룩. */
const DEEP = "#24123f";
const [LIGHT, DARK] = ["#5a4480", "#d6c6f2"];
const EDGES = {
  right: front("right", 10), down: front("down", 10), left: front("left", 10), up: front("up", 10),
  fillRight: front("right", 5), fillLeft: front("left", 5), fillUp: front("up", 5),
  driftLeft: drift("left", 56), driftUp: drift("up", 44),
  hoverLight: front("up", 6, { color: LIGHT, opacity: 0.15 }), hoverDark: front("up", 6, { color: DARK, opacity: 0.15 }), chart: front("up", 6, { color: DEEP, opacity: 0.13 }),
  restLight: front("up", 6, { color: DEEP, opacity: 0.13, keep: 3 }), restDark: front("up", 6, { color: DEEP, opacity: 0.07, keep: 3 }),
  liftLight: front("up", 6, { color: DEEP, opacity: 0.34, keep: 5 }), liftDark: front("up", 6, { color: DEEP, opacity: 0.12, keep: 5 }),
  sprayLight: spray("#5a4480"), sprayDark: spray("#b7a1de"), sprayError: spray("#c8432f"),
};
const SCENES = {
  still: still(black(...GLOW)), grazeLight: graze(LIGHT, 0.1), grazeDark: graze(DARK, 0.13), grazeDanger: graze("#d64533", 0.14),
  pill, wave, waveNear, blob: press("#0a122047"), blobSoft: press("#0a12202e"), ringSmall: ring(9), ringMedium: ring(12), ringLarge: ring(26),
  dots: scenes(TILE, TILE, 1, ["#00000000", "#000000ff"], (x, y) => Number(tile(x, y) < 0.4)),
  speckLight: scenes(WIDE, TALL, 1, ["#00000000", `${DEEP}26`], (x, y) => Number(second(x, y) < 0.32)),
  speckDark: scenes(WIDE, TALL, 1, ["#00000000", "#efe9f733"], (x, y) => Number(second(x, y) < 0.32)),
};

const list = (values) => Object.entries(values).map(([name, value]) => `  ${name}: ${JSON.stringify(value).replace(/^"|"$/g, "`").replace(/\\"/g, '"')},`).join("\n");
writeFileSync("src/themes/dither/images.ts", `// scripts/draw-dither.mjs가 만든다. 직접 고치지 않는다.

/** 한쪽 끝이 흩어진 면(SVG). */
export const EDGES = {
${list(EDGES)}
} as const;

/** 세로로 이은 장면(PNG, base64). 한 칸이 1px이다. */
export const SCENES = {
${list(SCENES)}
} as const;

/** 온 면이 제자리에서 켜지는 단계. */
export const FADE = [
${fade.map((image) => `  "${image}",`).join("\n")}
] as const;

/** FADE보다 부드럽게 켜지는 단계. */
export const MIST = [
${mist.map((image) => `  "${image}",`).join("\n")}
] as const;
`);
