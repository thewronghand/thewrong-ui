import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";

import { COLORED, FACES, forEngine, withFace } from "./dither-page.mjs";
import { contrast, countChanged, pixel, readWorstContrast, shoot, shootWithoutText, toBytes } from "./painted.mjs";

describe.each(["light", "dark"])("어느 면 위에서도 보인다 (%s)", (mode) => {
  it.each(forEngine([...FACES.map((face) => [face, ""]), ...["teal", "sun"].flatMap((extend) => COLORED.map((face) => [face, extend]))]))("%s에 놓은 글은 4.5:1, 상태를 나타내는 선과 면은 3:1이 넘는다 %s", (face, extend) => withFace(face, mode, async (page, kit) => {
    const take = async () => PNG.sync.read(await page.screenshot());
    const shot = await take();
    const bare = await shootWithoutText(page, take);
    const texts = await kit.evaluate((root) => {
      const isOff = (node) => node.closest(':disabled, [data-disabled], [aria-disabled="true"], [data-pending]') || node.closest("label, div").querySelector(":scope > input:disabled");
      return [...root.querySelectorAll("*")].flatMap((node) => {
        const text = [...node.childNodes].find((child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim());
        if (!text || isOff(node)) return [];
        const range = document.createRange();
        range.selectNodeContents(text);
        const { x, y, width, height } = range.getBoundingClientRect();
        let isOpaque = true;
        for (let parent = node; parent; parent = parent.parentElement) isOpaque &&= getComputedStyle(parent).opacity === "1";
        const ink = isOpaque && getComputedStyle(node).color;
        return width < 2 ? [] : [{ name: `${node.closest("[data-ui]")?.dataset.ui} ${text.textContent}`, box: { x, y, width, height }, ink: ink || undefined }];
      });
    });
    expect(texts.length).toBeGreaterThan(90);
    const bytes = await toBytes(page, texts.map(({ ink }) => ink));
    expect(texts.map(({ name, box }, index) => [name, readWorstContrast(shot, bare, box, bytes[index])]).filter(([, value]) => value < 4.5)).toEqual([]);

    const states = await kit.locator("[data-state]").evaluateAll((nodes) => nodes.map((node) => {
      const part = node.querySelector('[data-ui="radio-indicator"], [data-ui="rating-star"]') ?? node.querySelector("[data-ui]");
      const [frame, { x, y, width, height }] = [node, part].map((one) => one.getBoundingClientRect());
      return { name: node.dataset.state, ground: [frame.x + 1, frame.y + 1], box: { x, y, width, height } };
    }));
    /** 비활성과 입력칸의 평소 테두리는 상태가 아니고, 끈 칩과 토글은 글자가 있다. */
    const shown = states.filter(({ name }) => !/비활성|입력칸|끈 칩|끈 토글/.test(name));
    expect(shown.length).toBe(14);
    expect(shown.map(({ name, ground: [x, y], box }) => {
      const face = pixel(bare, Math.round(y) * bare.width + Math.round(x));
      const counts = new Map();
      for (let row = Math.floor(box.y); row < box.y + box.height; row++) for (let column = Math.floor(box.x); column < box.x + box.width; column++) {
        const color = pixel(bare, row * bare.width + column);
        counts.set(String(color), { color, count: (counts.get(String(color))?.count ?? 0) + 1 });
      }
      return [name, Math.max(...[...counts.values()].filter(({ count }) => count >= 12).map(({ color }) => contrast(color, face)))];
    }).filter(([, value]) => value < 3)).toEqual([]);

    // 별은 채운 모양 자체가 다르다. 윤곽이 3:1이 넘는 것은 위에서 쟀다.
    for (const [kind, least] of [["별점", 2], ["진행률", 3], ["슬라이더", 3], ["범위", 3]]) {
      const [full, empty] = await Promise.all(["찬", "빈"].map((word) => shoot(page, kit.locator(`[data-mark="${word} ${kind}"]`), 0)));
      expect(countChanged(full, empty, (one, other) => contrast(one, other) > least), `찬 ${kind}`).toBeGreaterThan(200);
    }
  }, extend));
});
