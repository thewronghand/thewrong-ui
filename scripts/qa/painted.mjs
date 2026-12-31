import { PNG } from "pngjs";

import { engine } from "./browser.mjs";

/** 화면에 칠해진 색으로 재는 도구. 그림과 반투명이 겹친 자리는 계산된 스타일로 알 수 없다. */

/** 자리(clip)를 찍는다. Firefox와 WebKit의 사진에는 방금 바꾼 상태나 처음 쓰는 그림이 아직 없을 때가 있어 두 장면을 넘긴 뒤에 찍는다. */
export async function shootClip(page, clip) {
  if (engine !== "chromium") await page.evaluate(() => new Promise((resolve) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))); }));
  return PNG.sync.read(await page.screenshot({ clip }));
}
/**
 * `selector`에 걸리는 `names`의 CSS 애니메이션을 `at`(0~1)에 세우고 `window.held`에 담는다. `speed`를 주면 세우지 않고 그 빠르기로 흐르게 한다.
 * 여는 동작보다 먼저 부르고, 다시 부르면 앞의 것은 그만둔다. 멈춘 채로 시작하게 해 두고 찾는다. 시작한 것을 보고 세우면 바쁜 기계에서는 그 사이에 끝난다.
 */
export const holdAnimation = (page, selector, names, { at = 0, speed = 0 } = {}) => page.evaluate(([selector, names, at, speed]) => {
  window.held = undefined;
  window.holding?.remove();
  const style = Object.assign(document.createElement("style"), { textContent: ["", "::before", "::after"].map((pseudo) => `:is(${selector})${pseudo} { animation-play-state: paused !important }`).join("\n") });
  window.holding = style;
  document.head.append(style);
  const look = () => {
    if (!style.isConnected) return;
    const animation = [...document.querySelectorAll(selector)].flatMap((node) => node.getAnimations({ subtree: true }).filter(({ effect }) => effect.target === node)).find(({ animationName }) => names.includes(animationName));
    if (!animation) { requestAnimationFrame(look); return; }
    const { delay, duration } = animation.effect.getComputedTiming();
    if (speed > 0) { animation.playbackRate = speed; animation.play(); }
    else animation.pause();
    animation.currentTime = delay + duration * at;
    window.held = animation;
    style.remove();
  };
  look();
}, [selector, names, at, speed]);
/** 포커스 링을 켠다. Firefox와 WebKit은 마우스를 쓴 뒤의 `focus()`를 키보드로 고른 것으로 보지 않아 링을 그리지 않으므로, 탭으로 나갔다 들어온다. */
export async function focusByKeyboard(page, target) {
  await target.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  if (!(await target.evaluate((node) => node.matches(":focus-visible")))) throw new Error("포커스 링이 켜지지 않음");
}

/** 요소가 놓인 자리를 둘레 없이, 다 그려진 뒤에 찍는다. */
export async function shootFace(page, target) {
  const { x, y, width, height } = await target.boundingBox();
  return shootClip(page, { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });
}
/** 움직임을 모두 끈 화면을 찍는다. 그려지기를 기다리지 않아 많이 찍을 때 빠르다. 링은 요소 바깥에 그려지므로 둘레까지 찍는다. */
export async function shoot(page, target, margin = 6) {
  const { x, y, width, height } = await target.boundingBox();
  return PNG.sync.read(await page.screenshot({ clip: { x: Math.round(x) - margin, y: Math.round(y) - margin, width: Math.round(width) + margin * 2, height: Math.round(height) + margin * 2 } }));
}
export const pixel = ({ data }, index) => [...data.subarray(index * 4, index * 4 + 3)];
export const luminance = (color) => color.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
export const contrast = (one, other) => { const [low, high] = [luminance(one), luminance(other)].sort((a, b) => a - b); return (high + 0.05) / (low + 0.05); };
/** 두 사진에서 `isChanged(전, 후)`인 픽셀의 수. */
export const countChanged = (before, after, isChanged) => Array.from({ length: before.width * before.height }, (_, index) => index).filter((index) => isChanged(pixel(before, index), pixel(after, index))).length;
export const isSeen = (before, after) => Math.max(...before.map((value, channel) => Math.abs(value - after[channel]))) >= 5;

/** 글자와 바탕의 대비. 가장 넓은 색을 바탕으로, 그것과 가장 뚜렷하게 갈리는 색을 글자로 본다. 둥근 모서리 밖은 재지 않도록 가운데만 읽는다. */
export const readContrast = async (page, text) => contrastIn(await shoot(page, text, 0));
export function contrastIn(shot) {
  const isInside = (index) => { const [x, y] = [index % shot.width, Math.floor(index / shot.width)]; return Math.min(x, shot.width - 1 - x) >= shot.width * 0.1 && Math.min(y, shot.height - 1 - y) >= shot.height * 0.1; };
  const colors = Array.from({ length: shot.width * shot.height }, (_, index) => index).filter(isInside).map((index) => pixel(shot, index));
  const counts = Map.groupBy(colors, String);
  const [face] = [...counts.values()].sort((one, other) => other.length - one.length)[0];
  return Math.max(...colors.map((color) => contrast(color, face)));
}

const isApart = (one, other, least) => one.some((value, channel) => Math.abs(value - other[channel]) >= least);
/** 글자만 숨긴다. 숨기기 전과 견주면 어느 픽셀이 글자이고 그 밑에 무엇이 칠해져 있는지 안다. */
export async function shootWithoutText(page, take) {
  await page.addStyleTag({ content: "[data-bare] * { transition: none !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important }" });
  await page.evaluate(() => document.documentElement.setAttribute("data-bare", ""));
  const bare = await take();
  await page.evaluate(() => document.documentElement.removeAttribute("data-bare"));
  return bare;
}
/**
 * 무늬가 깔린 면에서도 쓰는 글자의 대비. 글자 밑에 3% 넘게 깔린 색마다 재서 가장 낮은 것을 준다. 글자가 없거나 보이지 않으면 0이다.
 * 가는 글자는 흐려진 가장자리만 찍히므로, 불투명한 글자는 `ink`(칠하는 색)로 잰다.
 */
export function readWorstContrast(shot, bare, box = { x: 0, y: 0, width: shot.width, height: shot.height }, ink) {
  const [glyphs, faces] = [[], new Map()];
  for (let y = Math.floor(box.y); y < Math.min(box.y + box.height, shot.height); y++) for (let x = Math.floor(box.x); x < Math.min(box.x + box.width, shot.width); x++) {
    const [color, under] = [shot, bare].map((image) => pixel(image, y * shot.width + x));
    if (!isApart(color, under, 12)) continue;
    glyphs.push(color);
    faces.set(String(under), { color: under, count: (faces.get(String(under))?.count ?? 0) + 1 });
  }
  if (glyphs.length === 0) return 0;
  const [main] = [...faces.values()].sort((one, other) => other.count - one.count);
  const text = ink ?? glyphs.reduce((best, color) => (contrast(color, main.color) > contrast(best, main.color) ? color : best));
  return Math.min(...[...faces.values()].filter(({ count }) => count >= glyphs.length * 0.03).map(({ color }) => contrast(text, color)));
}
/** 불투명한 CSS 색을 칠해지는 값으로 바꾼다. 엔진마다 색을 적는 꼴(`oklab()` 등)이 다르다. 반투명하거나 색이 없으면 비운다. */
export const toBytes = (page, colors) => page.evaluate((list) => {
  const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  return list.map((color) => {
    if (!color) return undefined;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
    return alpha === 255 ? [red, green, blue] : undefined;
  });
}, colors);
