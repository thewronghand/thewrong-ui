#!/usr/bin/env node
/**
 * 기본 아이콘(lucide)의 외곽선을 잉크가 번진 듯 거칠게 해 src/themes/drawn-icons.ts를 만든다. 아이콘을 더하거나 흔드는 정도를 바꿀 때 돌린다.
 *
 *   node scripts/draw-icons.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as lucide from "lucide-react";

import { launchBrowser } from "./qa/browser.mjs";

// 앱이 칠해서 쓰는 아이콘이다. 테마의 그림은 선만 남아 칠한 것과 빈 것이 같아 보인다.
const FILLED = new Set(["star", "square"]);

const source = readFileSync("src/components/icon/Icon.tsx", "utf8");
const icons = [...source.matchAll(/^ {2}"?([\w-]+)"?: drawings\.(\w+),$/gm)]
  .filter(([, name]) => !FILLED.has(name))
  .map(([, name, component]) => [name, renderToStaticMarkup(createElement(lucide[component]))]);

/** 크게 그려 외곽선을 따라간 뒤 거칠게 흔들고, 모양이 달라지지 않는 점을 뺀다. 화면 안에서 돈다. */
async function draw([name, markup], order) {
  // 24칸짜리 아이콘에서의 길이. 그림은 GRID배로 키워 정수로 적는다.
  const [AMOUNT, WAVE, TOLERANCE, SCALE, GRID] = [0.2, 1.9, 0.045, 32, 20];
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(markup.replace("currentColor", "#000").replace(/stroke-width="[^"]*"/, 'stroke-width="1.75"').replace(/ (width|height)="24"/g, ` $1="${24 * SCALE}"`))}`;
  await image.decode();
  const side = 24 * SCALE + 2;
  const canvas = Object.assign(document.createElement("canvas"), { width: side, height: side });
  const context = canvas.getContext("2d");
  context.drawImage(image, 1, 1);
  const { data } = context.getImageData(0, 0, side, side);
  const isInk = (x, y) => x >= 0 && y >= 0 && x < side && y < side && data[(y * side + x) * 4 + 3] > 127;

  // 칠한 칸과 빈 칸의 경계를, 칠한 쪽을 오른쪽에 두고 한 바퀴씩 돈다.
  const edges = new Map();
  const add = (fromX, fromY, toX, toY) => edges.set(`${fromX},${fromY}`, [...(edges.get(`${fromX},${fromY}`) ?? []), [toX, toY]]);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    if (!isInk(x, y)) continue;
    if (!isInk(x, y - 1)) add(x, y, x + 1, y);
    if (!isInk(x + 1, y)) add(x + 1, y, x + 1, y + 1);
    if (!isInk(x, y + 1)) add(x + 1, y + 1, x, y + 1);
    if (!isInk(x - 1, y)) add(x, y + 1, x, y);
  }
  const loops = [];
  while (edges.size > 0) {
    const [start] = edges.keys();
    const loop = [];
    let key = start;
    do {
      const next = edges.get(key);
      const [x, y] = next.pop();
      if (next.length === 0) edges.delete(key);
      loop.push([(x - 1) / SCALE, (y - 1) / SCALE]);
      key = `${x},${y}`;
    } while (key !== start);
    loops.push(loop);
  }

  const seed = order * 2.3;
  const waves = [[0.9, 0.44, 1], [-0.5, 0.87, 1.27], [0.26, -0.97, 0.72], [0.98, -0.2, 1.6]];
  const shift = (x, y, phase) => (AMOUNT * waves.reduce((sum, [a, b, pace], index) => sum + Math.sin(((a * x + b * y) * 6.283 * pace) / WAVE + seed * (index + 1) + phase * (index + 2)), 0)) / 2;
  const thin = (points) => {
    if (points.length < 3) return points;
    const [[ax, ay], [bx, by]] = [points[0], points.at(-1)];
    const length = Math.hypot(bx - ax, by - ay);
    let [far, most] = [0, 0];
    for (const [index, [x, y]] of points.entries()) {
      const away = length < 0.01 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length;
      if (away > most) [far, most] = [index, away];
    }
    return most < TOLERANCE ? [points[0], points.at(-1)] : [...thin(points.slice(0, far + 1)).slice(0, -1), ...thin(points.slice(far))];
  };
  const path = loops.filter((loop) => loop.length > SCALE).map((loop) => {
    // 화소의 계단을 이웃 점과의 평균으로 편다.
    const reach = Math.round(SCALE / 8);
    const smooth = loop.map((_, index) => {
      let [x, y] = [0, 0];
      for (let step = -reach; step <= reach; step++) {
        const point = loop[(index + step + loop.length) % loop.length];
        x += point[0];
        y += point[1];
      }
      return [x / (reach * 2 + 1), y / (reach * 2 + 1)];
    });
    const rough = smooth.map(([x, y]) => [x + shift(x, y, 0), y + shift(x, y, 2)]);
    const half = Math.floor(rough.length / 2);
    const points = [...thin(rough.slice(0, half + 1)).slice(0, -1), ...thin([...rough.slice(half), rough[0]]).slice(0, -1)].map((point) => point.map((value) => Math.round(value * GRID)));
    const steps = points.slice(1).map(([x, y], index) => [x - points[index][0], y - points[index][1]]);
    return `M${points[0].join(" ")}l${steps.flat().join(" ")}z`.replace(/ -/g, "-");
  });
  return [name, path.join("")];
}

const browser = await launchBrowser();
const page = await browser.newPage();
const drawn = [];
for (const [index, icon] of icons.entries()) drawn.push(await page.evaluate(`(${draw})(${JSON.stringify(icon)}, ${index})`));
await browser.close();
writeFileSync("src/themes/drawn-icons.ts", `// scripts/draw-icons.mjs가 만든다. 직접 고치지 않는다.\n\n/** 외곽선이 거친 아이콘의 칠할 모양. 칸은 480×480이다. */\nexport const DRAWN_PATHS = {\n${drawn.map(([name, path]) => `  "${name}": "${path}",`).join("\n")}\n} as const;\n`);
