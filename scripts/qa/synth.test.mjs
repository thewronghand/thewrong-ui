import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, focusByKeyboard, holdAnimation, isSeen, pixel, readWorstContrast, shoot, shootClip, shootFace, shootWithoutText, toBytes } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1100, height: 1300 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/synth.html?${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const STILL = { reducedMotion: "reduce" };
const MODES = ["light", "dark"];
const button = (page, name) => page.getByRole("button", { name, exact: true });
const slot = (page, name) => page.locator(`[data-ui="${name}"]`);
const part = (page, name) => page.locator(`[data-part="${name}"]`);
const read = (target, name) => target.evaluate((node, key) => getComputedStyle(node).getPropertyValue(key), name);
const indexes = (shot) => Array.from({ length: shot.width * shot.height }, (_, index) => index);

it.each(MODES)("안에 넣은 다른 테마에는 아무것도 새지 않는다 (%s)", (mode) => withPage(async (page) => {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
  const look = () => part(page, "다른 테마").evaluate((root) => [...root.querySelectorAll("*")].flatMap((node) => [undefined, "::before", "::after"].map((pseudo) => {
    const style = getComputedStyle(node, pseudo);
    return `${node.dataset.ui}${pseudo ?? ""} ${["content", "color", "backgroundColor", "backgroundImage", "maskImage", "clipPath", "borderColor", "borderWidth", "borderRadius", "boxShadow", "outline", "width", "height", "fontWeight", "scale", "translate"].map((name) => style[name]).join(" | ")}`;
  })));
  const inside = await look();
  expect(inside.length).toBeGreaterThan(300);
  // 글꼴은 물려받는 것이라 폭이 달라지지 않게 바깥과 같은 것을 준다.
  const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  await page.evaluate((family) => { document.querySelector('style[data-of="synth"]').remove(); document.body.style.fontFamily = family; }, font);
  expect(await look()).toEqual(inside);
}, { query: `mode=${mode}` }));

describe("버튼", () => {
  it("누르면 하늘이 한 바퀴 넘어가고, 잇달아 눌러도 처음부터 다시 넘어간다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const running = () => target.evaluate((node) => node.getAnimations().map(({ animationName }) => animationName).find((name) => name?.startsWith("synth-day")));
    const rest = Number.parseFloat(await read(target, "--synth-y"));
    await holdAnimation(page, '[data-ui="button"]', ["synth-day-a", "synth-day-b"], { at: 0.9 });
    await target.click();
    await page.waitForFunction(() => window.held);
    expect(Number.parseFloat(await read(target, "--synth-y"))).toBeGreaterThan(rest + 150);
    const first = await running();
    await target.click();
    expect([first, await running()].sort()).toEqual(["synth-day-a", "synth-day-b"]);
  }));
  it("움직임을 줄이면 하늘이 넘어가지 않지만, 올린 것은 드러난다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const before = await shootFace(page, target);
    await target.hover();
    expect(countChanged(before, await shootFace(page, target), isSeen)).toBeGreaterThan(300);
    await page.mouse.down();
    expect(await target.evaluate((node) => node.getAnimations().filter(({ animationName }) => animationName?.startsWith("synth-")).length)).toBe(0);
    await page.mouse.up();
  }, STILL));
});

it.each(MODES)("하늘이 어디까지 넘어가도 버튼의 글이 읽힌다 (%s)", (mode) => withPage(async (page) => {
  for (const name of ["저장하기", "미루기"]) {
    await button(page, name).hover();
    const [text, ...sky] = await button(page, name).evaluate((node) => {
      const { color, backgroundImage } = getComputedStyle(node);
      return [color, ...new Set(backgroundImage.match(/rgb\([^)]+\)/g))].map((value) => value.match(/[\d.]+/g).map(Number));
    });
    expect(sky.length, name).toBeGreaterThan(3);
    for (const color of sky) expect(contrast(text, color), `${name} ${color}`).toBeGreaterThanOrEqual(4.5);
  }
}, { query: `mode=${mode}`, ...STILL }));

describe.each(MODES)("갈래와 상태 (%s)", (mode) => {
  it("저마다 다르게 보인다", () => withPage(async (page) => {
    const kinds = await page.locator("[data-kind]").evaluateAll((nodes) => nodes.map((node) => [node.dataset.kind, node.dataset.of]));
    const groups = Map.groupBy(kinds, ([name]) => name);
    expect(groups.size).toBeGreaterThan(8);
    for (const [name, list] of groups) {
      const shots = [];
      for (const [, of] of list) shots.push([of, await shoot(page, page.locator(`[data-kind="${name}"][data-of="${of}"] > *`).first(), 0)]);
      for (const [index, [one, shot]] of shots.entries()) for (const [other, against] of shots.slice(index + 1)) {
        if (shot.width !== against.width || shot.height !== against.height) continue;
        expect(countChanged(shot, against, isSeen), `${name}: ${one}과 ${other}`).toBeGreaterThan(20);
      }
    }
  }, { query: `kinds=1&mode=${mode}`, ...STILL }));

  it("고른 칩의 글이 읽히고, 올려도 종류가 갈린다", () => withPage(async (page) => {
    const borders = [];
    for (const of of ["neutral", "success", "warning", "error", "info"]) {
      const chip = page.locator(`[data-kind="고른 칩"][data-of="${of}"] [data-ui="chip"]`);
      await chip.hover();
      const shot = await shootFace(page, chip);
      expect(readWorstContrast(shot, await shootWithoutText(page, () => shootFace(page, chip))), of).toBeGreaterThan(4.4);
      borders.push(await read(chip, "border-top-color"));
    }
    expect(new Set(borders).size).toBe(5);
  }, { query: `kinds=1&mode=${mode}`, ...STILL }));

  it("읽기 전용인 날짜와 시각 칸은 쓰는 칸과 바탕이 다르다", () => withPage(async (page) => {
    for (const [name, field] of [["날짜 칸", "date-input"], ["시각 칸", "time-input"]]) {
      const faces = [];
      for (const of of ["평소", "읽기 전용", "비활성"]) faces.push(await read(page.locator(`[data-kind="${name}"][data-of="${of}"] [data-ui="${field}"]`), "background-color"));
      expect(new Set(faces).size, name).toBe(3);
    }
  }, { query: `kinds=1&mode=${mode}`, ...STILL }));

  it("켜진 채 비활성인 표 체크와 스위치에는 해가 없고 회색 바탕이 깔린다", () => withPage(async (page) => {
    for (const [name, part] of [["표 체크", "table-checkbox"], ["스위치", "switch"]]) {
      const look = await page.locator(`[data-kind="${name}"][data-of="켜진 채 비활성"] [data-ui="${part}"]`).evaluate((node) => {
        const probe = node.appendChild(Object.assign(document.createElement("i"), { style: "color: var(--color-bg-disabled)" }));
        const gray = getComputedStyle(probe).color;
        probe.remove();
        return { isGray: getComputedStyle(node).backgroundColor === gray, opacity: getComputedStyle(node).opacity, drawn: getComputedStyle(node, "::before").content };
      });
      expect(look, name).toEqual({ isGray: true, opacity: "1", drawn: "none" });
    }
  }, { query: `kinds=1&mode=${mode}`, ...STILL }));
});

describe.each(MODES)("포커스 (%s)", (mode) => {
  it.each([["스위치", '[data-ui="switch"]', 'input[aria-label="스위치"]'], ["오류인 고르기", '[data-ui="select"][data-invalid]'], ["입력칸", ':is([data-ui="input"]:has(input[aria-label="이름"]), input[data-ui="input"][aria-label="이름"])', 'input[aria-label="이름"]'], ["버튼", 'button:text-is("미루기")']])("%s에 키보드로 들어가면 보인다", (_, face, control = face) => withPage(async (page) => {
    const target = page.locator(face).first();
    await target.scrollIntoViewIfNeeded();
    const before = await shoot(page, target);
    await focusByKeyboard(page, page.locator(control).first());
    const after = await shoot(page, target);
    const seen = indexes(after).filter((index) => contrast(pixel(before, index), pixel(after, index)) > 1.5).length;
    expect(seen).toBeGreaterThan(after.width);
  }, { query: `mode=${mode}`, ...STILL }));
});

describe.each(MODES)("색으로 채운 면 (%s)", (mode) => {
  it.each(["", "#8ecae6", "#2563eb"])("보낸 말풍선 안의 글이 읽힌다 (강조색 %s)", (accent) => withPage(async (page) => {
    const bubble = part(page, "말풍선");
    await bubble.scrollIntoViewIfNeeded();
    const shot = await shoot(page, bubble, 0);
    const bare = await shootWithoutText(page, () => shoot(page, bubble, 0));
    const origin = await bubble.boundingBox();
    const parts = await bubble.locator("[data-part]").evaluateAll((nodes) => nodes.map((node) => { const { x, y, width, height } = node.getBoundingClientRect(); return { name: node.dataset.part, x, y, width, height, ink: getComputedStyle(node.querySelector("a, button, p, span") ?? node).color }; }));
    expect(parts.length).toBeGreaterThan(10);
    const inks = await toBytes(page, parts.map(({ ink }) => ink));
    for (const [index, { name, x, y, width, height }] of parts.entries()) expect(readWorstContrast(shot, bare, { x: x - origin.x, y: y - origin.y, width, height }, inks[index]), name).toBeGreaterThan(4.4);
  }, { query: `mode=${mode}${accent && `&accent=${encodeURIComponent(accent)}`}`, ...STILL }));
});

describe("떠서 열리는 것", () => {
  it.each([["모달", "modal"], ["팝오버", "popover"], ["메뉴", "menu"]])("%s: 가로살이 굵어지며 드러난다", (name, ui) => withPage(async (page) => {
    await holdAnimation(page, `[data-ui="${ui}"]`, ["synth-open"], { at: 0.4 });
    await button(page, name).click();
    await page.waitForFunction(() => window.held);
    await page.waitForTimeout(400);
    const panel = slot(page, ui);
    const half = await shootFace(page, panel);
    await page.evaluate(() => window.held.finish());
    await page.waitForTimeout(100);
    const whole = await shootFace(page, panel);
    const changed = countChanged(half, whole, isSeen) / (whole.width * whole.height);
    expect(changed).toBeGreaterThan(0.1);
    expect(changed).toBeLessThan(0.95);
    // 다 열린 창에는 마스크를 남기지 않는다. Safari가 창 둘레의 네온 선을 지운다.
    expect(await panel.evaluate((node) => getComputedStyle(node).maskImage)).toBe("none");
  }));
  it.each(["모달", "팝오버", "토스트"])("%s 둘레에 네온 선이 있다", (name) => withPage(async (page) => {
    await button(page, name).click();
    await page.waitForTimeout(900);
    const { x, y, height } = await slot(page, { 모달: "modal", 팝오버: "popover", 토스트: "toast" }[name]).boundingBox();
    const clip = { x: Math.round(x) - 10, y: Math.round(y + height / 2), width: 9, height: 1 };
    const shot = await shootClip(page, clip);
    expect(new Set(indexes(shot).map((index) => String(pixel(shot, index)))).size).toBeGreaterThan(1);
  }));
  it("닫힌 토스트는 지워지기 전에도 뒤의 버튼을 가리지 않는다", () => withPage(async (page) => {
    await button(page, "토스트").click();
    const toast = slot(page, "toast");
    await page.waitForTimeout(800);
    await page.evaluate("import('/src/components/toast/index.ts').then(({ toast }) => toast.dismiss())");
    await expect.poll(() => read(toast, "opacity"), { interval: 20 }).toBe("0");
    expect(await read(toast, "pointer-events")).toBe("none");
  }, { viewport: { width: 390, height: 900 } }));
  it("움직임을 줄이면 살 없이 바로 열린다", () => withPage(async (page) => {
    await button(page, "모달").click();
    const panel = slot(page, "modal");
    await panel.waitFor();
    expect(await panel.evaluate((node) => [getComputedStyle(node).maskImage, node.getAnimations().filter(({ animationName }) => animationName?.startsWith("synth-") && !animationName.includes("-y")).length])).toEqual(["none", 0]);
  }, STILL));
});

describe("닫히는 시트와 드로어", () => {
  it.each([["드로어", "drawer"], ["시트", "bottom-sheet"]])("%s: 앞장서는 네온 선이 창보다 먼저 숨는다", (name, ui) => withPage(async (page) => {
    await button(page, name).click();
    const panel = slot(page, ui);
    await page.waitForTimeout(1200);
    const { x, y, width, height } = await panel.boundingBox();
    const outside = ui === "drawer" ? { x: x - 72, y: y + 100, width: 72, height: 100 } : { x: x + 100, y: y - 72, width: Math.min(100, width), height: 72 };
    const clip = Object.fromEntries(Object.entries(outside).map(([key, value]) => [key, Math.round(value)]));
    expect(height).toBeGreaterThan(50);
    // 창을 제자리에 두고 닫는 움직임만 걸어 선을 본다.
    const leave = (at) => panel.evaluate((node, share) => {
      node.dataset.closing = "";
      const leaving = node.getAnimations().find(({ animationName }) => animationName === "synth-leave");
      leaving.pause();
      leaving.currentTime = leaving.effect.getComputedTiming().duration * share;
    }, at);
    const line = async (at) => {
      await leave(at);
      const drawn = await shootClip(page, clip);
      await panel.evaluate((node) => node.style.setProperty("border-image", "none", "important"));
      const bare = await shootClip(page, clip);
      await panel.evaluate((node) => node.style.removeProperty("border-image"));
      return countChanged(bare, drawn, isSeen);
    };
    expect(await line(0.4)).toBeGreaterThan(300);
    expect(await line(0.999)).toBe(0);
  }));
});

describe("값", () => {
  it("숫자를 더하면 아래에서, 빼면 위에서 들어온다", () => withPage(async (page) => {
    const input = slot(page, "number-input").locator("input");
    for (const [index, sign] of [[1, 1], [0, -1]]) {
      await holdAnimation(page, '[data-ui="number-input"] input', ["synth-step-a", "synth-step-b"], { at: 0.02 });
      await slot(page, "number-input-button").nth(index).click();
      await page.waitForFunction(() => window.held);
      expect(Math.sign(Number.parseFloat((await read(input, "translate")).split(" ")[1]))).toBe(sign);
      await page.evaluate(() => window.held.finish());
    }
  }));
  it.each(MODES)("진행률은 값만큼 차고 앞 끝이 바탕과 뚜렷이 갈린다 (%s)", (mode) => withPage(async (page) => {
    const shot = await shootFace(page, part(page, "값 막대").locator('[data-ui="progress"]'));
    const at = (share) => pixel(shot, Math.floor(shot.height / 2) * shot.width + Math.round(shot.width * share));
    const rest = at(0.8);
    expect(contrast(pixel(shot, Math.floor(shot.height / 2) * shot.width + Math.round(shot.width * 0.5) - 2), rest)).toBeGreaterThan(2.5);
    expect(isSeen(at(0.52), rest)).toBe(false);
  }, { query: `mode=${mode}`, ...STILL }));
});

describe.each(MODES)("면과 방향 (%s)", (mode) => {
  const look = (run) => withPage(run, { query: `marks=1&mode=${mode}`, ...STILL });
  it("진행률은 글을 시작하는 쪽부터 찬다", () => look(async (page) => {
    for (const [dir, filled] of [["ltr", 0.1], ["rtl", 0.9]]) {
      const shot = await shootFace(page, part(page, `진행률 ${dir}`).locator('[data-ui="progress"]'));
      const at = (share) => pixel(shot, Math.floor(shot.height / 2) * shot.width + Math.round(shot.width * share));
      expect(isSeen(at(filled), at(0.5)), dir).toBe(true);
      expect(isSeen(at(1 - filled), at(0.5)), dir).toBe(false);
    }
  }));
  it("보낸 말풍선 안의 채운 별이 보인다", () => look(async (page) => {
    const star = part(page, "별점").locator('[data-ui="rating-star-fill"]').first();
    const [ink] = await toBytes(page, [await read(star, "color")]);
    const { x, y } = await part(page, "별점").locator('[data-ui="rating"]').boundingBox();
    const face = pixel(await shootClip(page, { x: Math.round(x) - 3, y: Math.round(y) + 8, width: 1, height: 1 }), 0);
    expect(contrast(ink, face)).toBeGreaterThan(3);
  }));
  it.each(["chat-bubble", "toast"])("색으로 채운 면(%s) 안에서도 쓰는 칸, 포커스한 칸, 읽기 전용, 비활성의 바탕이 모두 다르고 꺼진 아이콘이 보인다", (face) => look(async (page) => {
    const box = part(page, "말풍선의 칸");
    await box.locator('[data-ui="chat-bubble"]').evaluate((node, name) => { node.dataset.ui = name; }, face);
    const at = (state) => box.locator(`[data-state="${state}"]`);
    const fill = async (state, index, isFocused) => {
      const field = at(state).locator("> *").nth(index);
      if (isFocused) await field.locator("input, textarea").first().focus();
      else await page.evaluate(() => document.activeElement.blur());
      return (await toBytes(page, [await field.evaluate((node) => getComputedStyle(node.matches("[data-ui]") ? node : node.querySelector("[data-ui]")).backgroundColor)]))[0];
    };
    for (const index of [0, 1, 2, 3, 4]) {
      const looks = { 쓰는: await fill("쓰는 칸", index, false), 포커스: await fill("쓰는 칸", index, true), 잠긴: await fill("읽기 전용", index, false), 꺼진: await fill("비활성", index, false) };
      expect(await fill("읽기 전용", index, true), "포커스한 읽기 전용").toEqual(looks.잠긴);
      for (const [one, other] of [["쓰는", "잠긴"], ["포커스", "잠긴"], ["잠긴", "꺼진"], ["쓰는", "꺼진"]]) {
        expect(Math.max(...looks[one].map((value, channel) => Math.abs(value - looks[other][channel]))), `${index}번째 칸의 ${one} 칸과 ${other} 칸`).toBeGreaterThan(8);
      }
      const [ink] = await toBytes(page, [await read(at("읽기 전용").locator("input, textarea").nth(index), "color")]);
      expect(contrast(ink, looks.잠긴), `${index}번째 칸의 글`).toBeGreaterThan(4.5);
    }
    for (const state of ["읽기 전용", "비활성"]) {
      const [icon] = await toBytes(page, [await read(at(state).locator("button:has(svg)").last(), "color")]);
      expect(contrast(icon, await fill(state, 4, false)), `${state}의 단추`).toBeGreaterThan(1.7);
    }
  }));
  it.each(["", "#8ecae6", "#2563eb"])("해 위의 글자와 체크가 해와 갈린다 (강조색 %s)", (accent) => withPage(async (page) => {
    await button(page, "달").click();
    const sun = async (name, target, ink) => {
      const { x, y, width, height } = await target.boundingBox();
      // 글자를 비켜 왼쪽 끝 가까이의, 글자 높이인 자리를 본다.
      const face = pixel(await shootClip(page, { x: Math.round(x + width * 0.16), y: Math.round(y + height * 0.42), width: 1, height: 1 }), 0);
      const [color] = await toBytes(page, [await read(ink, "color")]);
      expect(contrast(color, face), name).toBeGreaterThan(4.5);
    };
    for (const kind of ["day", "month"]) {
      const cell = page.locator(`[data-ui="picker-${kind}"][data-selected]`).first();
      await sun(kind, cell.locator(`[data-ui="picker-${kind}-marker"]`), cell.locator("> :last-child"));
    }
    const boxes = part(page, "표 체크").locator('[data-ui="table-checkbox"]');
    expect(await boxes.count()).toBe(3);
    for (let index = 0; index < 3; index += 1) await sun(`표 체크 ${index}`, boxes.nth(index), boxes.nth(index).locator("svg"));
  }, { query: `marks=1&mode=${mode}${accent && `&accent=${encodeURIComponent(accent)}`}`, ...STILL }));
  it("표의 고른 줄이 줄무늬와 다르다", () => look(async (page) => {
    const [odd, selected] = await toBytes(page, [await read(part(page, "줄 odd"), "background-color"), await read(part(page, "줄 selected"), "background-color")]);
    expect(Math.max(...odd.map((value, channel) => Math.abs(value - selected[channel])))).toBeGreaterThanOrEqual(6);
  }));
  it("계열이 하나인 가로 막대는 노을을 가로로 쓴다", () => look(async (page) => {
    const shot = await shootFace(page, slot(page, "chart-bar").first());
    const at = (share) => pixel(shot, Math.floor(shot.height / 2) * shot.width + Math.round(shot.width * share));
    const [start, end] = [at(0.02), at(0.95)];
    expect(start[2]).toBeGreaterThan(start[1]);
    expect(end[0] - end[2]).toBeGreaterThan(start[0] - start[2] + 40);
  }));
  it("쌓인 토스트의 선이 이웃 토스트를 지나지 않는다", () => look(async (page) => {
    await button(page, "첫 토스트").click();
    await button(page, "둘째 토스트").click();
    await expect.poll(() => slot(page, "toast").count()).toBe(2);
    await page.waitForTimeout(600);
    const faces = slot(page, "toast");
    const drawn = [await shootFace(page, faces.nth(0)), await shootFace(page, faces.nth(1))];
    const rings = await faces.nth(0).evaluate((node) => getComputedStyle(node).borderImageSource);
    expect(rings).toContain("svg");
    await page.addStyleTag({ content: '[data-ui="toast"] { border-image: none !important; border-color: transparent !important }' });
    for (const [index, shot] of drawn.entries()) expect(countChanged(await shootFace(page, faces.nth(index)), shot, isSeen), `${index}`).toBe(0);
  }));
});

describe.each(MODES)("차트 (%s)", (mode) => {
  const look = (accent, run) => withPage(run, { query: `charts=1&mode=${mode}${accent && `&accent=${encodeURIComponent(accent)}`}`, viewport: { width: 1100, height: 2200 }, ...STILL });
  const at = async (page, target, x, y) => {
    const box = await target.boundingBox();
    return pixel(await shootClip(page, { x: Math.round(box.x + box.width * x), y: Math.round(box.y + box.height * y), width: 1, height: 1 }), 0);
  };
  const seriesOf = (marks) => marks.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node.appendChild(Object.assign(document.createElement("i"), { style: "color: var(--chart-series)" }))).color));
  it.each(["", "#8ecae6", "#2563eb"])("막대, 선, 도움말이 범례와 같은 색이고 놓인 면과 갈린다 (강조색 %s)", (accent) => look(accent, async (page) => {
    await button(page, "차트 토스트").click();
    await page.waitForTimeout(600);
    for (const [name, place] of [["페이지", part(page, "페이지")], ["보낸 말", part(page, "보낸 말").locator('[data-ui="chat-bubble"]')], ["토스트", slot(page, "toast")]]) {
      const charts = place.locator('[data-ui="chart"]');
      expect(await charts.count(), name).toBe(3);
      for (const [index, count] of [6, 6, 4].entries()) {
        const chart = charts.nth(index);
        const face = await at(page, chart.locator('[data-ui="chart-legend"]'), 0.98, 0.5);
        const legend = await toBytes(page, await seriesOf(chart.locator('[data-ui="chart-swatch"]')));
        expect(legend.length, `${name} ${index}`).toBe(count);
        for (const [one, color] of legend.entries()) {
          expect(contrast(color, face), `${name} ${index} 계열 ${one}과 면`).toBeGreaterThan(2.4);
          for (const other of legend.slice(one + 1)) expect(Math.max(...color.map((value, channel) => Math.abs(value - other[channel]))), `${name} ${index} 계열끼리`).toBeGreaterThan(30);
          if (index !== 1) expect(isSeen(await at(page, chart.locator('[data-ui="chart-bar"]').nth(one), 0.5, 0.96), color), `${name} 막대 ${one}`).toBe(false);
        }
        if (index === 1) expect(await toBytes(page, await chart.locator('[data-ui="chart-line"]').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).stroke))), `${name} 선`).toEqual(legend);
        await chart.getByRole("img").hover({ position: { x: 60, y: 40 } });
        const tooltip = slot(page, "chart-tooltip");
        await tooltip.waitFor();
        expect(await toBytes(page, await seriesOf(tooltip.locator('[data-ui="chart-swatch"]'))), `${name} ${index} 도움말`).toEqual(legend);
        const panel = await toBytes(page, [await read(tooltip, "background-color")]);
        for (const color of legend) expect(contrast(color, panel[0]), `${name} ${index} 도움말의 바탕`).toBeGreaterThan(2.4);
        // 다음 차트로 곧바로 옮기면, 아직 닫히지 않은 이 도움말을 다음 것으로 읽는다.
        await page.mouse.move(0, 0);
        await tooltip.waitFor({ state: "detached" });
      }
    }
  }), 60000);
  it.each(["", "#2563eb"])("색으로 채운 면 안의 차트에 넣은 글과 버튼도 읽힌다 (강조색 %s)", (accent) => look(accent, async (page) => {
    await button(page, "내용 토스트").click();
    await page.waitForTimeout(600);
    // 테마가 정하는 색과 그림을 모두 모아, 면 안의 차트에서도 화면의 값인지 본다. 하나라도 빠지면 그것을 쓰는 내용이 묻힌다.
    const values = (place) => place.locator('[data-ui="chart"]').first().evaluate((node) => {
      const names = new Set([...document.querySelector('style[data-of="synth"]').textContent.matchAll(/(--(?:color|synth|slider)-[\w-]+):/g)].map(([, name]) => name));
      const own = [...names].filter((name) => !/^--synth-(page-|face$|ink$|away$)/.test(name));
      return Object.fromEntries(own.map((name) => [name, getComputedStyle(node).getPropertyValue(name)]));
    });
    const plain = await values(part(page, "내용 페이지"));
    expect(Object.keys(plain).length).toBeGreaterThan(80);
    for (const [name, place] of [["보낸 말", part(page, "내용 보낸 말")], ["토스트", slot(page, "toast")]]) {
      expect(await values(place), name).toEqual(plain);
      const words = [place.getByText("합계"), place.getByText("아홉"), place.getByText("다시")];
      const shots = [];
      for (const word of words) shots.push(await shootFace(page, word));
      for (const [index, word] of words.entries()) expect(readWorstContrast(shots[index], await shootWithoutText(page, () => shootFace(page, word))), `${name} ${index}`).toBeGreaterThan(4.4);
    }
  }));
  it("계열이 하나면 도움말에도 노을을 찍고, 긴 막대의 위쪽도 노을에 이어진다", () => look("#2563eb", async (page) => {
    const chart = part(page, "하나").locator('[data-ui="chart"]');
    const bar = chart.locator('[data-ui="chart-bar"]').first();
    await bar.hover();
    expect(await read(slot(page, "chart-tooltip").locator('[data-ui="chart-swatch"]'), "background-image")).toBe(await read(chart, "--synth-across").then((value) => page.evaluate((image) => { const probe = document.body.appendChild(Object.assign(document.createElement("i"), { style: `background: ${image}` })); return getComputedStyle(probe).backgroundImage; }, value)));
    const { height } = await bar.boundingBox();
    expect(height).toBeGreaterThan(200);
    const [above, below] = [await at(page, bar, 0.5, 1 - 200 / height), await at(page, bar, 0.5, 1 - 190 / height)];
    expect(isSeen(above, below)).toBe(false);
  }));
});

it("탭을 바꾸면 칸이 가로살로 드러나고, 바로 넣은 내용의 움직임은 그대로다", () => withPage(async (page) => {
  await holdAnimation(page, '[data-ui="tabs-panel"]', ["synth-open"], { at: 0.5 });
  await page.getByRole("tablist", { name: "탭" }).getByRole("tab", { name: "둘" }).click();
  await page.waitForFunction(() => window.held);
  const content = page.locator('[data-ui="tabs-panel"] > [data-ui="skeleton"]');
  expect(await read(content.locator(".."), "mask-image")).toContain("linear-gradient");
  expect(await read(content, "animation-name")).toBe("synth-dusk");
  expect(await read(content, "mask-image")).toBe("none");
}));

it("화면 밖의 기다리는 막대는 멈춘다", () => withPage(async (page) => {
  const bar = part(page, "기다리는 막대").locator('[data-ui="progress"]');
  const state = () => bar.evaluate((node) => getComputedStyle(node, "::after").animationPlayState);
  await bar.scrollIntoViewIfNeeded();
  await expect.poll(state).toBe("running");
  await bar.evaluate((node) => { node.dataset.offscreen = ""; });
  expect(await state()).toBe("paused");
}));

/** 고대비는 Chromium에서만 흉내 낼 수 있다. */
it.skipIf(engine !== "chromium").each(MODES)("고대비에서는 그림을 그리지 않는다 (%s)", (mode) => withPage(async (page) => {
  expect(await read(button(page, "저장하기"), "background-image")).toBe("none");
  expect(await read(slot(page, "tabs-list").first(), "--synth-sky")).toBe("");
}, { query: `mode=${mode}`, forcedColors: "active", ...STILL }));
