#!/usr/bin/env node
/**
 * 기본 아이콘(lucide)의 획을 손으로 그은 듯 흔들어 src/themes/drawn-icons.ts를 만든다. 아이콘을 더하거나 흔드는 정도를 바꿀 때 돌린다.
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

/** 획을 잘게 나눠 흔든 뒤 모양이 달라지지 않는 점을 뺀다. 화면 안에서 돈다. */
function draw([name, markup], order) {
  const AMOUNT = 0.36;
  const WAVE = 10;
  const TOLERANCE = 0.05;
  document.body.innerHTML = markup;
  const thin = (points) => {
    if (points.length < 3) return points;
    const [[ax, ay], [bx, by]] = [points[0], points.at(-1)];
    const length = Math.hypot(bx - ax, by - ay);
    const away = points.map(([x, y]) => (length < 0.01 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length));
    const far = away.indexOf(Math.max(...away));
    return away[far] < TOLERANCE ? [points[0], points.at(-1)] : [...thin(points.slice(0, far + 1)).slice(0, -1), ...thin(points.slice(far))];
  };
  const paths = [...document.querySelectorAll("path, line, polyline, polygon, circle, rect, ellipse")].map((shape, index) => {
    const seed = order * 2.3 + index * 1.7;
    const shift = (x, y, phase) => AMOUNT * (Math.sin(((x * 0.8 + y * 0.5) * 6.283) / WAVE + seed + phase) + Math.sin(((y * 0.9 - x * 0.4) * 7.854) / WAVE + seed * 2 + phase)) / 1.7;
    const total = shape.getTotalLength();
    const count = Math.max(2, Math.ceil(total / 0.1));
    const strokes = [[]];
    for (let step = 0, last; step <= count; step++) {
      const point = shape.getPointAtLength((total * step) / count);
      if (last && Math.hypot(point.x - last.x, point.y - last.y) > 0.3) strokes.push([]);
      strokes.at(-1).push([point.x + shift(point.x, point.y, 0), point.y + shift(point.x, point.y, 2)]);
      last = point;
    }
    return strokes.filter((stroke) => stroke.length > 1).map((stroke) => `M${thin(stroke).map((point) => point.map((value) => +value.toFixed(2)).join(" ")).join("L")}`).join("");
  });
  return [name, paths.join("")];
}

const browser = await launchBrowser();
const page = await browser.newPage();
const drawn = [];
for (const [index, icon] of icons.entries()) drawn.push(await page.evaluate(`(${draw})(${JSON.stringify(icon)}, ${index})`));
await browser.close();
writeFileSync("src/themes/drawn-icons.ts", `// scripts/draw-icons.mjs가 만든다. 직접 고치지 않는다.\n\n/** 손으로 그은 듯 흔들린 획. 칸은 24×24다. */\nexport const DRAWN_PATHS = {\n${drawn.map(([name, path]) => `  "${name}": "${path}",`).join("\n")}\n} as const;\n`);
