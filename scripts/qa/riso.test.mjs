import { PNG } from "pngjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, isSeen, pixel, readWorstContrast, shoot, shootWithoutText, toBytes } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1100, height: 1300 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/riso.html?${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const slot = (page, name) => page.locator(`[data-ui="${name}"]`);

/** 라이트의 잉크. 겹친 색은 둘을 곱한 것이다. */
const BLUE = [63, 114, 178];
const PINK = [238, 120, 172];
const OVER = [59, 54, 120];
const PALE_PINK = [244, 208, 226];
const isNear = (color, ink) => color.every((value, channel) => Math.abs(value - ink[channel]) < 14);
const indexes = (shot) => Array.from({ length: shot.width * shot.height }, (_, index) => index);
/** 그 잉크로 칠해진 픽셀의 비율. */
const share = (shot, ink) => indexes(shot).filter((index) => isNear(pixel(shot, index), ink)).length / (shot.width * shot.height);
/** 그 잉크가 모인 자리(폭의 비율). */
const middle = (shot, ink) => {
  const found = indexes(shot).filter((index) => isNear(pixel(shot, index), ink));
  expect(found.length, "찍힌 픽셀").toBeGreaterThan(40);
  return found.reduce((sum, index) => sum + (index % shot.width), 0) / found.length / shot.width;
};
/** 번지는 애니메이션을 그 시각에 세운다. */
const freeze = (target, at) => target.evaluate((node, time) => {
  const found = node.getAnimations().filter(({ animationName }) => animationName?.startsWith("riso-"));
  for (const animation of found) { animation.pause(); animation.currentTime = time; }
  return found.length;
}, at);
const isDone = (target) => target.evaluate((node) => node.getAnimations({ subtree: true }).every(({ playState, timeline }) => playState === "finished" || timeline !== document.timeline));

it.each(["light", "dark"])("안에 넣은 다른 테마에는 아무것도 새지 않는다 (%s)", (mode) => withPage(async (page) => {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
  const read = () => page.locator('[data-part="다른 테마"]').evaluate((root) => [...root.querySelectorAll("*")].flatMap((node) => [undefined, "::before", "::after"].map((pseudo) => {
    const style = getComputedStyle(node, pseudo);
    return `${node.dataset.ui}${pseudo ?? ""} ${["content", "color", "backgroundColor", "backgroundImage", "maskImage", "filter", "mixBlendMode", "isolation", "perspective", "borderColor", "borderWidth", "borderRadius", "boxShadow", "outline", "width", "height", "fontWeight", "scale"].map((name) => style[name]).join(" | ")}`;
  })));
  const inside = await read();
  expect(inside.length).toBeGreaterThan(300);
  // 리소 없이 그 테마만 있는 화면과 똑같아야 한다. 글꼴은 물려받는 것이라 폭이 달라지지 않게 바깥과 같은 것을 준다.
  const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  await page.evaluate((family) => { document.querySelector('style[data-of="riso"]').remove(); document.body.style.fontFamily = family; }, font);
  expect(await read()).toEqual(inside);
}, { query: `mode=${mode}` }));

describe("버튼", () => {
  const press = async (page, target, at, hold = 0) => {
    const { width, height } = await target.boundingBox();
    await target.hover({ position: { x: width * at, y: height / 2 } });
    await page.mouse.down();
    if (hold) await page.waitForTimeout(hold);
  };
  it.each([0.2, 0.8])("누른 자리에서 번진다: 왼쪽에서 %s", (at) => withPage(async (page) => {
    const target = button(page, "저장하기");
    await press(page, target, at);
    await page.mouse.up();
    expect(await freeze(target, 120)).toBe(2);
    // 버튼 끝에서 잘린 만큼 가운데로 치우친다. 브라우저마다 점의 가장자리도 조금 다르다.
    expect(Math.abs(middle(await shoot(page, target, 0), OVER) - at)).toBeLessThan(0.15);
  }));
  it("키보드로 누르면 마우스로 누른 적이 있어도 가운데에서 번진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await target.click({ position: { x: 30, y: 10 } });
    await page.mouse.move(1090, 1290);
    // 앞의 누름이 다 빠지고, 포인터로 누른 직후의 클릭을 라벨의 것으로 보는 시간도 지난 뒤에 누른다.
    await page.waitForTimeout(1500);
    expect(share(await shoot(page, target, 0), BLUE)).toBeGreaterThan(0.85);
    await target.focus();
    await page.keyboard.press("Space");
    expect(await freeze(target, 120)).toBe(2);
    expect(Math.abs(middle(await shoot(page, target, 0), OVER) - 0.5)).toBeLessThan(0.12);
  }));
  it("짧게 눌러도 끝까지 번졌다가 빠진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await press(page, target, 0.1);
    await page.mouse.up();
    await page.mouse.move(1090, 1290);
    await freeze(target, 339);
    // 떼는 순간부터 빠지기 시작하는 것은 다 빠졌다고 본다. 그래도 번진 채로 있어야 한다.
    await target.evaluate((node) => node.getAnimations().filter(({ transitionProperty }) => transitionProperty === "--riso-full").forEach((animation) => animation.finish()));
    expect(share(await shoot(page, target, 0), OVER)).toBeGreaterThan(0.85);
    await freeze(target, 960);
    await target.evaluate((node) => node.getAnimations().forEach((animation) => animation.finish()));
    expect(share(await shoot(page, target, 0), BLUE)).toBeGreaterThan(0.85);
  }));
  it("누르고 있는 동안에는 번진 채로 있다가 떼면 빠진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await press(page, target, 0.2, 1300);
    expect(share(await shoot(page, target, 0), OVER)).toBeGreaterThan(0.85);
    await page.mouse.up();
    await page.mouse.move(1090, 1290);
    await expect.poll(async () => share(await shoot(page, target, 0), BLUE)).toBeGreaterThan(0.85);
  }));
  it("잇달아 눌러도 처음부터 다시 번진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const name = () => target.evaluate((node) => node.getAnimations().map(({ animationName }) => animationName).find((one) => one?.startsWith("riso-spread")));
    await press(page, target, 0.2);
    await page.mouse.up();
    const first = await name();
    await page.mouse.down();
    await page.mouse.up();
    expect([first, await name()].sort()).toEqual(["riso-spread-a", "riso-spread-b"]);
  }));
  it("커서를 올리면 그 둘레에만 점이 돋고, 떠나면 사라진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const { width, height } = await target.boundingBox();
    const before = await shoot(page, target, 0);
    await target.hover({ position: { x: width * 0.8, y: height / 2 } });
    await page.waitForTimeout(500);
    const after = await shoot(page, target, 0);
    const changed = indexes(after).filter((index) => isSeen(pixel(before, index), pixel(after, index))).map((index) => (index % after.width) / after.width);
    expect(changed.length).toBeGreaterThan(80);
    expect(Math.min(...changed)).toBeGreaterThan(0.6);
    await page.mouse.move(1090, 1290);
    await expect.poll(async () => countChanged(before, await shoot(page, target, 0), isSeen)).toBe(0);
  }));
  it("카드 안의 버튼을 눌러도 카드에는 번지지 않는다", () => withPage(async (page) => {
    const card = slot(page, "card").first();
    const reach = () => card.evaluate((node) => [getComputedStyle(node).getPropertyValue("--riso-full"), getComputedStyle(node).getPropertyValue("--riso-dry")].map(Number));
    await press(page, button(page, "카드 안"), 0.5, 400);
    expect(Math.max(...await reach())).toBeLessThan(0.23);
    await page.mouse.up();
    await card.hover({ position: { x: 200, y: 20 } });
    await page.mouse.down();
    await page.waitForTimeout(100);
    expect(Math.max(...await reach())).toBeGreaterThan(0.4);
    await page.mouse.up();
  }));
});

describe("누르는 카드", () => {
  const PARTS = { query: "parts=1" };
  const part = (page, name) => page.locator(`[data-part="${name}"]`);
  const reach = (card) => card.evaluate((node) => Math.max(...["--riso-full", "--riso-dry"].map((name) => Number(getComputedStyle(node).getPropertyValue(name)))));
  const hold = async (page, target, time) => { await target.hover(); await page.mouse.down(); await page.waitForTimeout(time); };

  it("카드 안의 다른 것을 누르면 카드에는 번지지 않는다", () => withPage(async (page) => {
    const card = part(page, "누르는 카드");
    const inside = ["투명", "꺼짐", "링크", "맨 버튼"].map((name) => [name, card.getByText(name, { exact: true })]);
    for (const [name, target] of [...inside, ["체크박스", slot(card, "checkbox")], ["스위치", slot(card, "switch")], ["입력", slot(card, "input")], ["바닥글", card.getByText("바닥글")]]) {
      const { x, y, width, height } = await target.first().boundingBox();
      await page.mouse.move(x + width / 2, y + height / 2);
      await page.mouse.down();
      await page.waitForTimeout(150);
      expect(await reach(card), name).toBeLessThan(0.23);
      await page.mouse.up();
      await page.waitForTimeout(80);
      expect(await reach(card), `${name}: 뗀 뒤`).toBeLessThan(0.23);
    }
  }, PARTS));
  it.each(["누르는 카드", "링크 카드"].flatMap((name) => [undefined, "reduce"].map((reducedMotion) => [name, reducedMotion])))("%s: 누르고 있는 동안 번진 채로 있다가 떼면 빠진다 (움직임: %s)", (name, reducedMotion) => withPage(async (page) => {
    const card = part(page, name);
    await hold(page, card.locator('[data-ui="card-title"]'), 1500);
    expect(await reach(card)).toBeGreaterThan(0.4);
    await page.mouse.up();
    await expect.poll(() => reach(card)).toBeLessThan(0.23);
  }, { ...PARTS, reducedMotion }));
  it("오른쪽 버튼으로 누르거나 손가락으로 스크롤하면 번지지 않는다", () => withPage(async (page) => {
    const card = part(page, "링크 카드");
    const title = card.locator('[data-ui="card-title"]');
    await title.click({ button: "right" });
    expect(await card.getAttribute("data-press")).toBeNull();
    const fire = (type) => title.getByRole("link").evaluate((node, name) => node.dispatchEvent(new PointerEvent(name, { bubbles: true, isPrimary: true, button: 0, pointerType: "touch" })), type);
    await fire("pointerdown");
    expect(await card.getAttribute("data-press")).not.toBeNull();
    await fire("pointercancel");
    expect(await card.getAttribute("data-press")).toBeNull();
  }, PARTS));
});

describe.each(["light", "dark"])("겹쳐 놓이는 것과 갈래 (%s)", (mode) => {
  const PARTS = { query: `parts=1&mode=${mode}`, reducedMotion: "reduce" };
  const part = (page, name) => page.locator(`[data-part="${name}"]`);
  /** 가장 많이 칠해진 색. */
  const face = (shot) => [...Map.groupBy(indexes(shot).map((index) => pixel(shot, index)), String).values()].sort((one, other) => other.length - one.length)[0][0];

  it("표를 스크롤해도 고정한 머리글과 열에 뒤의 글이 비치지 않는다", () => withPage(async (page) => {
    const table = part(page, "표");
    const box = table.locator(".ui-scrollbar").first();
    await table.scrollIntoViewIfNeeded();
    // 가장자리의 줄은 소수점 자리에 걸리므로 안쪽만 견준다.
    const read = (cell) => shoot(page, cell, -2);
    const head = table.getByRole("columnheader").first();
    const before = await read(head);
    // 머리글 밑으로 줄이, 고정한 열 밑으로 옆 칸이 지나가게 한다.
    for (const [top, left] of [[33, 0], [47, 120], [58, 170]]) {
      await box.evaluate((node, [y, x]) => { node.scrollTop = y; node.scrollLeft = x; }, [top, left]);
      await page.waitForTimeout(100);
      expect(countChanged(before, await read(head), isSeen), `머리글 ${top}, ${left}`).toBe(0);
    }
    await box.evaluate((node) => { node.scrollTop = 0; node.scrollLeft = 0; });
    // 머리글 밑의 파란 선은 스크롤해도 끊기지 않고 붙어 있다. 열을 나누는 선이 지나는 자리만 뺀다.
    for (const top of [0, 7, 33, 52]) {
      await box.evaluate((node, y) => { node.scrollTop = y; }, top);
      await page.waitForTimeout(100);
      const shot = await shoot(page, head, 0);
      const line = (y) => Array.from({ length: shot.width - 8 }, (_, x) => pixel(shot, y * shot.width + x + 4)).filter((color) => isSeen(color, pixel(shot, 5 * shot.width + 5))).length;
      expect(Math.max(...[1, 2, 3].map((up) => line(shot.height - up))), `머리글 밑의 선 ${top}`).toBe(shot.width - 8);
    }
    const fixed = table.getByRole("cell", { name: "a9" });
    const row = await read(fixed);
    await box.evaluate((node) => { node.scrollLeft = 170; });
    await page.waitForTimeout(100);
    expect(countChanged(row, await read(fixed), isSeen), "고정한 열").toBe(0);
  }, PARTS));

  it("검색 칸의 떠 있는 이름표를 테두리가 가로지르지 않는다", () => withPage(async (page) => {
    for (const at of [0, 1]) {
      const field = slot(page, "search-box-field").nth(at);
      await field.click();
      await page.waitForTimeout(400);
      if (at === 1) {
        await page.getByRole("option").first().click();
        await field.click();
      }
      await page.waitForTimeout(400);
      const label = field.locator("> [aria-hidden]");
      // 이름표에서 글이 없는 왼쪽 끝을 위에서 아래로 훑는다. 테두리가 지나가면 다른 색이 나온다.
      const shot = await shoot(page, label, 0);
      const edge = Array.from({ length: shot.height - 2 }, (_, y) => pixel(shot, (y + 1) * shot.width + 2));
      expect(edge.filter((color) => isSeen(color, edge[0])), `${at + 1}째 칸`).toEqual([]);
    }
  }, PARTS));

  it("뒤가 어두워지지 않는 묻는 토스트의 닫는 단추에서 X가 보인다", () => withPage(async (page) => {
    await button(page, "알림").click();
    const icon = slot(page, "action-toast-close").locator("svg");
    await icon.waitFor();
    await page.waitForTimeout(400);
    // 채운 동그라미의 가운데에 X의 두 선이 만난다.
    const shot = await shoot(page, icon, 0);
    const at = (x, y) => pixel(shot, Math.round(shot.height * y) * shot.width + Math.round(shot.width * x));
    expect(contrast(at(0.5, 0.5), at(0.5, 0.2))).toBeGreaterThan(3);
  }, PARTS));

  it("세로 단계를 잇는 선이 번호를 가로지르지 않는다", () => withPage(async (page) => {
    for (const marker of await slot(page, "stepper-marker").all()) {
      const shot = await shoot(page, marker, 0);
      // 번호의 위와 아래, 가운데 세로줄.
      const column = [6, 7, 20, 21].map((y) => pixel(shot, y * shot.width + 14));
      expect(column.filter((color) => isSeen(color, pixel(shot, 14 * shot.width + 5))), await marker.textContent()).toEqual([]);
    }
  }, PARTS));

  it("입력 중인 점은 놓인 자리의 글자색이고, 받은 말풍선에서는 세 잉크이다", () => withPage(async (page) => {
    const read = async (name) => {
      await page.addStyleTag({ content: ".ui-typing-dot { animation: none !important; opacity: 1 !important; }" });
      return Promise.all([0, 1, 2].map(async (at) => { const dot = part(page, name).locator(".ui-typing-dot").nth(at); const { x, y, width, height } = await dot.boundingBox(); return { x: x + width / 2, y: y + height / 2 }; })).then(async (spots) => {
        const shot = PNG.sync.read(await page.screenshot());
        return { dots: spots.map(({ x, y }) => pixel(shot, Math.round(y) * shot.width + Math.round(x))), under: pixel(shot, Math.round(spots[0].y) * shot.width + Math.round((spots[0].x + spots[1].x) / 2)) };
      });
    };
    for (const name of ["종이", "primary 면", "success 면", "warning 면", "error 면", "info 면", "보낸 말풍선", "받은 말풍선"]) {
      const { dots, under } = await read(`${name}의 점`);
      const isInked = name === "받은 말풍선";
      expect(new Set(dots.map(String)).size, name).toBe(isInked ? 3 : 1);
      for (const dot of dots) expect(contrast(dot, under), name).toBeGreaterThan(isInked ? 2 : 4);
    }
  }, PARTS));

  it("색, 종류, 모양이 다른 것은 서로 다르게 보인다", () => withPage(async (page) => {
    const looks = async (kind) => Promise.all((await page.locator(`[data-part^="${kind}"]`).all()).map(async (one) => ({ name: await one.getAttribute("data-part"), shot: await shoot(page, one, 8) })));
    for (const [kind, count] of [["칩 ", 6], ["고른 칩 ", 4], ["배지 fill", 6], ["배지 weak", 6], ["버튼 filled", 4], ["버튼 outlined", 4], ["카드 ", 3]]) {
      const all = [];
      // 자리마다 배경의 소수점 위치가 달라 사진을 그대로 견줄 수 없으므로, 많이 칠해진 색의 넓이로 견준다.
      for (const { name, shot } of await looks(kind)) {
        const counts = new Map();
        for (const index of indexes(shot)) { const key = String(pixel(shot, index)); counts.set(key, (counts.get(key) ?? 0) + 1); }
        all.push({ name, counts });
      }
      expect(all.length, kind).toBe(count);
      const same = all.flatMap((one, at) => all.slice(at + 1).filter((other) => {
        const apart = [...new Set([...one.counts.keys(), ...other.counts.keys()])].reduce((sum, key) => sum + Math.abs((one.counts.get(key) ?? 0) - (other.counts.get(key) ?? 0)), 0);
        return apart < 250;
      }).map((other) => `${one.name} = ${other.name}`));
      expect(same).toEqual([]);
    }
  }, PARTS));

  it.each(["filled", "outlined"].flatMap((appearance) => ["reduce", "no-preference"].map((reducedMotion) => [appearance, reducedMotion])))("커서를 올린 %s 버튼의 글이 점에 묻히지 않는다 (움직임: %s)", (appearance, reducedMotion) => withPage(async (page) => {
    // 보지 않는 것은 숨긴다. WebKit에서는 Playwright가 한 장 찍을 때마다 화면 전체의 스타일을 다시 계산하게 한다.
    await page.addStyleTag({ content: `[data-part]:not([data-part^="버튼 ${appearance}"]) { display: none !important }` });
    for (const name of ["primary", "secondary", "tertiary", "danger"].map((variant) => `버튼 ${appearance} ${variant}`)) {
      const target = part(page, name).getByRole("button");
      await target.hover();
      await page.waitForTimeout(450);
      const take = () => shoot(page, target, 0);
      const shot = await take();
      const ink = (await toBytes(page, [await target.evaluate((node) => getComputedStyle(node).color)]))[0];
      expect(readWorstContrast(shot, await shootWithoutText(page, take), undefined, ink), name).toBeGreaterThan(3.6);
    }
  }, { ...PARTS, reducedMotion }));

  /**
   * 커서에 반응하는 것을 빠짐없이 찾아, 그 안의 글과 아이콘을 모두 잰다. 자리를 손으로 고르면 고르지 않은 데서 묻힌다.
   * 하나씩 올려 찍으면 WebKit에서 1분이 넘으므로, `:hover`를 표시로 바꿔 한꺼번에 켜고 커서 둘레의 점을 온 면에 깐다.
   * 상태를 나타내는 색(초록, 빨강)의 글은 뜻이 있어 올려도 제 색으로 두므로, 여기에 넣지 않는다.
   */
  it.each(["reduce", "no-preference"])("커서를 올린 글과 아이콘이 점에 묻히지 않는다 (움직임: %s)", (reducedMotion) => withPage(async (page) => {
    await page.evaluate(() => { for (const style of document.querySelectorAll("style")) style.textContent = style.textContent.replace(/(?<!\\|\(hover):hover/g, ":is(:hover, [data-lit])"); });
    await page.addStyleTag({ content: `*, *::before, *::after { transition: none !important; caret-color: transparent !important }
      [data-lit], [data-dragging] { --riso-lens: 9999px !important }
      [data-bare] * { -webkit-text-fill-color: transparent !important } [data-bare] svg { visibility: hidden !important }` });
    const [low, seen] = [[], new Set()];
    const check = async (where, mark = "data-lit") => {
      const spots = await page.evaluate(([where, mark]) => {
        const isReacting = (node) => { const { content, filter } = getComputedStyle(node, "::after"); return content !== "none" && filter.includes("feColorMatrix") && getComputedStyle(node).getPropertyValue("--riso-lens") !== "0px"; };
        const nodes = [...document.querySelectorAll(where)].filter((node) => isReacting(node) && !node.matches(":disabled"));
        for (const node of nodes) for (const one of [node, ...node.querySelectorAll('[data-ui="card-title"] :is(a, button)')]) one.setAttribute(mark, "");
        return nodes.flatMap((node) => [node, ...node.querySelectorAll("*")].flatMap((leaf) => {
          const text = [...leaf.childNodes].find((child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim());
          if (!text && leaf.localName !== "svg") return [];
          const range = document.createRange();
          range.selectNodeContents(text ?? leaf);
          const { x, y, width, height } = (text ? range : leaf).getBoundingClientRect();
          const top = document.elementFromPoint(x + width / 2, y + height / 2);
          if (width < 4 || !leaf.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || !top || !node.contains(top)) return [];
          const kind = [...node.attributes].filter(({ name }) => /^data-(ui|variant|appearance|color|selected|pressed|current|outside|between)$/.test(name)).map(({ value }) => value || "고름").join(" ");
          return [{ ui: node.dataset.ui, name: `${node.closest("[data-hovered]")?.dataset.hovered ?? ""} ${kind} ${text ? text.textContent.trim() : "아이콘"}`, isIcon: !text, color: getComputedStyle(leaf).color, box: { x, y, width, height } }];
        }));
      }, [where, mark]);
      // 떠 있는 것은 그 자리만 찍는다.
      const [left, top] = ["x", "y"].map((side) => Math.max(0, Math.floor(Math.min(...spots.map(({ box }) => box[side]))) - 2));
      const [right, bottom] = [["x", "width"], ["y", "height"]].map(([side, size]) => Math.ceil(Math.max(...spots.map(({ box }) => box[side] + box[size]))) + 2);
      const take = async () => PNG.sync.read(await page.screenshot({ clip: { x: left, y: top, width: right - left, height: bottom - top } }));
      const shot = await take();
      await page.evaluate(() => document.documentElement.setAttribute("data-bare", ""));
      const bare = await take();
      await page.evaluate((mark) => { document.documentElement.removeAttribute("data-bare"); for (const node of document.querySelectorAll(`[${mark}]`)) node.removeAttribute(mark); }, mark);
      const inks = await toBytes(page, spots.map(({ color }) => color));
      for (const [at, { ui, name, isIcon, box }] of spots.entries()) {
        const value = readWorstContrast(shot, bare, { ...box, x: box.x - left, y: box.y - top }, inks[at]);
        seen.add(ui);
        if (value < (isIcon ? 3 : 3.6)) low.push([name, Number(value.toFixed(2))]);
      }
      return spots.length;
    };
    expect(await check("[data-hovered] [data-ui]")).toBeGreaterThan(150);
    expect(await check('[data-ui="file-input"]', "data-dragging")).toBe(6);
    for (const [name, panel] of [["기간", '[data-ui="picker-panel"]'], ["차림", '[data-ui="menu"]'], ["과일", '[role="listbox"]'], ["도시", '[role="listbox"]'], ["종류", '[role="listbox"]'], ["명령", '[data-ui="command-palette"]'], ["더하기", '[data-ui="speed-dial"]']]) {
      await (["과일", "도시", "종류"].includes(name) ? page.getByRole("combobox", { name }) : button(page, name)).click();
      if (name === "도시") await page.keyboard.press("ArrowDown");
      await page.locator(panel).first().waitFor();
      await expect.poll(() => isDone(page.locator(panel).first())).toBe(true);
      await check(`${panel} [data-ui]`);
      await page.keyboard.press("Escape");
      if (name !== "더하기") await page.locator(panel).first().waitFor({ state: "detached" });
    }
    const reacting = await page.evaluate(() => [...document.querySelector('style[data-of="riso"]').textContent.matchAll(/([^{}]*)\{[^{}]*circle at var\(--pointer-x[^{}]*--riso-dye/g)].flatMap(([, selector]) => [...selector.matchAll(/data-ui="([^"]+)"/g)].map(([, name]) => name)));
    expect(reacting.length).toBeGreaterThan(20);
    expect(reacting.filter((name) => !seen.has(name)), "재지 못한 것").toEqual([]);
    expect(low).toEqual([]);
  }, { query: `hover=1&mode=${mode}`, reducedMotion, viewport: { width: 1100, height: 1800 } }), 40000);

  it("키보드로 누른 카드의 글이 번진 점에 묻히지 않는다", () => withPage(async (page) => {
    const card = page.locator('[data-hovered="화면"] [data-ui="card"]').first();
    await card.getByRole("button").focus();
    await page.waitForTimeout(600);
    await page.keyboard.press("Enter");
    expect(await freeze(card, 339)).toBeGreaterThan(1);
    for (const name of ["제목", "설명", "본문"]) {
      const text = card.getByText(name);
      const take = () => shoot(page, text, 0);
      const shot = await take();
      const [ink] = await toBytes(page, [await text.evaluate((node) => getComputedStyle(node).color)]);
      expect(readWorstContrast(shot, await shootWithoutText(page, take), undefined, ink), name).toBeGreaterThan(3.6);
    }
  }, { query: `hover=1&mode=${mode}` }));

  it("좁은 줄에 늘어놓은 칩이 찌그러지지 않고 줄이 스크롤된다", () => withPage(async (page) => {
    const [row, chips] = await part(page, "좁은 줄").evaluate((node) => [[node.scrollWidth, node.clientWidth], [...node.querySelectorAll('[data-ui="chip"]')].map((chip) => [chip.scrollWidth, chip.clientWidth])]);
    expect(row[0]).toBeGreaterThan(row[1] + 100);
    expect(chips.length).toBe(7);
    for (const [needed, given] of chips) expect(needed).toBeLessThanOrEqual(given + 2);
  }, { query: `hover=1&mode=${mode}` }));

  it("끈 하나 고르기에서는 고른 칸도 꺼져 보인다", () => withPage(async (page) => {
    const picked = async (name) => face(await shoot(page, part(page, name).locator('[data-ui="segmented-control-option"]').first(), -4));
    const on = await picked("켠 고르기");
    for (const name of ["끈 고르기", "묶어 끈 고르기"]) expect(isNear(await picked(name), on), name).toBe(false);
  }, PARTS));
});

it("고르면 두 잉크가 겹친 색이 된다", () => withPage(async (page) => {
  const outside = (name) => slot(page, name).first();
  const parts = [
    ["checkbox", () => page.getByRole("checkbox", { name: "체크박스" }).first().click({ force: true }), 0.25],
    ["chip", () => slot(page, "chip").first().getByRole("button").click(), 0.5],
    ["toggle-button", () => button(page, "굵게").first().click(), 0.6],
  ];
  for (const [name, pick, least] of parts) {
    expect(share(await shoot(page, outside(name), 0), OVER), `끈 ${name}`).toBeLessThan(0.1);
    await pick();
    await page.mouse.move(1090, 1290);
    await expect.poll(async () => share(await shoot(page, outside(name), 0), OVER), name).toBeGreaterThan(least);
  }
  const options = outside("segmented-control").locator('[data-ui="segmented-control-option"]');
  await options.nth(1).click();
  await page.mouse.move(1090, 1290);
  await expect.poll(async () => share(await shoot(page, options.nth(1), 0), OVER)).toBeGreaterThan(0.6);
  expect(share(await shoot(page, options.nth(0), 0), OVER)).toBeLessThan(0.1);
  // 별은 분홍이 파랑 윤곽 안을 채운다.
  const stars = outside("rating").locator('[data-ui="rating-star"]');
  const [full, empty] = [await shoot(page, stars.nth(1), 0), await shoot(page, stars.nth(4), 0)];
  expect(share(full, PINK)).toBeGreaterThan(0.15);
  expect(share(empty, PINK)).toBe(0);
}));

/** 여는 버튼, 떠 있는 것의 이름표, 닫는 법. */
const escape = (page) => page.keyboard.press("Escape");
const FLOATS = [
  ["모달", "modal", escape],
  ["드로어", "drawer", escape],
  ["시트", "bottom-sheet", escape],
  ["메뉴", "menu", escape],
  ["팝오버", "popover", escape],
  ["토스트", "toast", (page) => button(page, "토스트 닫기").click()],
  ["액션 토스트", "action-toast", escape],
  ["툴팁", "tooltip", (page) => page.mouse.move(1090, 1290)],
  ["물음표 도움말", "info-tooltip-content", (page) => page.mouse.move(1090, 1290)],
];
const openFloat = async (page, name, ui) => {
  await (name === "툴팁" ? button(page, name).hover() : name === "물음표 도움말" ? slot(page, "info-tooltip").hover() : button(page, name).click());
  await slot(page, ui).waitFor();
};

describe("떠 있는 것", () => {
  it("뒤가 어두워지지 않는 것에는 망점 그림자가 지고, 모달에는 지지 않는다", () => withPage(async (page) => {
    for (const [name, ui, close] of FLOATS.filter(([name]) => /모달|메뉴|팝오버/.test(name))) {
      await openFloat(page, name, ui);
      await expect.poll(() => isDone(slot(page, ui))).toBe(true);
      expect(await slot(page, ui).evaluate((node) => getComputedStyle(node).borderImageSource.startsWith("url(")), name).toBe(name !== "모달");
      if (name === "메뉴") {
        // 그림자는 창의 바깥, 오른쪽 아래에 찍힌다.
        const shot = await shoot(page, slot(page, ui), 20);
        const corner = indexes(shot).filter((index) => index % shot.width > shot.width - 18 && Math.floor(index / shot.width) > shot.height / 2 && Math.floor(index / shot.width) < shot.height - 20).map((index) => pixel(shot, index));
        expect(corner.filter(([red, , blue]) => blue - red > 30).length).toBeGreaterThan(30);
      }
      await close(page);
      await slot(page, ui).waitFor({ state: "detached" });
    }
    await button(page, "더하기").click();
    for (const label of await slot(page, "speed-dial-label").all()) await expect.poll(() => label.evaluate((node) => getComputedStyle(node, "::before").borderImageSource.startsWith("url("))).toBe(true);
  }));

  it.each(["모달", "드로어", "시트", "팝오버"].flatMap((name) => ["", "slow"].map((extend) => [name, extend])))("%s: 닫는 움직임이 다 끝난 뒤에 지워진다 %s", (name, extend) => withPage(async (page) => {
    const [, ui] = FLOATS.find(([one]) => one === name);
    await openFloat(page, name, ui);
    await page.waitForTimeout(1300);
    // 닫는 움직임의 길이와, 닫기 시작해 지워질 때까지 걸린 시간. 바쁜 기계에서는 뒤쪽만 길어진다.
    // 애니메이션이 따르는 시계로 잰다. `performance.now()`로 재면 애니메이션이 한 장면쯤 먼저 끝난 것으로 보일 때가 있다.
    const [length, gone] = await page.evaluate((one) => new Promise((resolve) => {
      const node = document.querySelector(`[data-ui="${one}"]`);
      let longest = 0;
      const start = document.timeline.currentTime;
      const watch = () => {
        if (!node.isConnected) { resolve([longest, document.timeline.currentTime - start]); return; }
        for (const { effect, animationName } of node.getAnimations({ subtree: true })) if (/^riso-(fade|uncast|trail|gone)$/.test(animationName)) longest = Math.max(longest, effect.getComputedTiming().endTime);
        requestAnimationFrame(watch);
      };
      (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      watch();
    }), ui);
    expect(length).toBeGreaterThan(0);
    expect(length, `${gone}ms 만에 지워짐`).toBeLessThanOrEqual(gone + 1);
  }, { query: `extend=${extend}` }));

  it.each([["토스트", 20], ["액션 토스트", 20], ["툴팁", 8], ["물음표 도움말", 8]])("%s: 두 판이 갈라지며 사라진다", (name, least) => withPage(async (page) => {
    const [, ui, close] = FLOATS.find(([one]) => one === name);
    await openFloat(page, name, ui);
    await page.waitForTimeout(700);
    // 원래의 0.16초는 바쁜 기계에서 한 장면도 보지 못하고 지날 수 있다.
    await page.addStyleTag({ content: ["", "::before", "::after"].map((pseudo) => `[data-ui="${ui}"][data-closing]${pseudo} { animation-duration: 600ms !important }`).join("\n") });
    await page.evaluate((one) => {
      window.apart = 0;
      const node = document.querySelector(`[data-ui="${one}"]`);
      const watch = () => { if (!node.isConnected) return; window.apart = Math.max(window.apart, Number.parseFloat(getComputedStyle(node, "::before").getPropertyValue("--riso-shift"))); requestAnimationFrame(watch); };
      watch();
    }, ui);
    expect(await page.evaluate(() => window.apart)).toBeLessThan(1);
    await close(page);
    await slot(page, ui).waitFor({ state: "detached" });
    expect(await page.evaluate(() => window.apart)).toBeGreaterThan(least);
  }));
});

it("보낸 말풍선이 가로로 스크롤되는 자리를 만들지 않는다", () => withPage(async (page) => {
  const width = () => page.evaluate(() => document.querySelector("#narrow").scrollWidth);
  await page.evaluate(() => {
    const box = Object.assign(document.createElement("div"), { id: "narrow", style: "width: 200px; overflow: auto; position: fixed; inset: 0 auto auto 0" });
    box.append(document.querySelector('[data-part="말풍선"] [data-ui="chat-bubble"]').cloneNode());
    document.querySelector("[data-ready]").append(box);
  });
  await expect.poll(width).toBe(200);
}));

describe.each(["light", "dark"])("겹친 면 안의 글이 읽힌다 (%s)", (mode) => {
  it.each(["", "light", "middle", "deep"])("이어받은 강조색: %s", (extend) => withPage(async (page) => {
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
    const check = async (name, face, least) => {
      await face.waitFor();
      await page.waitForTimeout(200);
      const take = async () => PNG.sync.read(await page.screenshot());
      const [shot, bare] = [await take(), await shootWithoutText(page, take)];
      const texts = await face.evaluate((root) => [...root.querySelectorAll("[data-part], button")].filter((node) => node.textContent.trim()).map((node) => { const { x, y, width, height } = node.getBoundingClientRect(); return { name: node.dataset.part ?? node.textContent, box: { x, y, width, height } }; }));
      expect(texts.length, name).toBeGreaterThanOrEqual(least);
      expect(texts.map((text) => [text.name, readWorstContrast(shot, bare, text.box)]).filter(([, value]) => value < 4), name).toEqual([]);
    };
    await check("말풍선", page.locator('[data-part="말풍선"]'), 6);
    await button(page, "툴팁").hover();
    await check("툴팁", slot(page, "tooltip"), 6);
    await slot(page, "info-tooltip").hover();
    await check("물음표 도움말", slot(page, "info-tooltip-content"), 6);
    await button(page, "토스트").click();
    await check("토스트", slot(page, "toast"), 6);
    await button(page, "액션 토스트").click();
    await check("액션 토스트", slot(page, "action-toast"), 3);
  }, { query: `mode=${mode}&extend=${extend}`, reducedMotion: "reduce" }), 60000);
});

it.each(["light", "dark"])("안쪽에 모드를 따로 정한 곳에서는 그 모드의 잉크를 쓴다 (%s)", (mode) => withPage(async (page) => {
  const over = async (name) => pixel(await shoot(page, page.locator(`[data-part="안쪽 ${name}"] [data-ui="chip"]`), -3), 0);
  expect(await over("light")).toSatisfy((color) => isNear(color, OVER));
  expect(await over("dark")).toSatisfy((color) => isNear(color, [223, 208, 239]));
}, { query: `mode=${mode}`, reducedMotion: "reduce" }));

it("움직임을 줄이면 애니메이션과 전환이 돌지 않고 끝난 모양만 보인다", () => withPage(async (page) => {
  await page.evaluate(() => {
    window.moving = new Set();
    const watch = () => { for (const animation of document.getAnimations()) { const name = animation.animationName ?? animation.transitionProperty ?? ""; if (/^(--)?riso/.test(name)) window.moving.add(name); } requestAnimationFrame(watch); };
    watch();
  });
  for (const [name, ui, close] of FLOATS) {
    await openFloat(page, name, ui);
    if (/토스트|툴팁/.test(name)) expect(await slot(page, ui).evaluate((node) => getComputedStyle(node, "::before").getPropertyValue("--riso-shift")), name).toBe("0px");
    await close(page);
    await slot(page, ui).waitFor({ state: "detached" });
  }
  const target = button(page, "저장하기");
  const { width, height } = await target.boundingBox();
  // 커서를 따라다니지 않는다. 어디에 올려도 같은 점이 온 면에 있다.
  await target.hover({ position: { x: width * 0.2, y: height / 2 } });
  await page.waitForTimeout(100);
  const hovered = await shoot(page, target, 0);
  expect(Math.abs(middle(hovered, OVER) - 0.5)).toBeLessThan(0.1);
  await target.hover({ position: { x: width * 0.8, y: height / 2 } });
  await page.waitForTimeout(100);
  expect(countChanged(hovered, await shoot(page, target, 0), isSeen)).toBe(0);
  await page.mouse.down();
  await page.waitForTimeout(100);
  expect(share(await shoot(page, target, 0), OVER)).toBeGreaterThan(0.85);
  await page.mouse.up();
  await page.getByRole("checkbox", { name: "체크박스" }).first().click({ force: true });
  await page.mouse.move(1090, 1290);
  await page.waitForTimeout(100);
  expect(share(await shoot(page, slot(page, "checkbox").first(), 0), OVER)).toBeGreaterThan(0.25);
  expect(await page.evaluate(() => [...window.moving])).toEqual([]);
}, { reducedMotion: "reduce" }));

/** 요소와 가상 요소에 걸린 점의 필터. */
const countDots = (page) => page.evaluate(() => [...document.querySelectorAll("*")].flatMap((node) => [undefined, "::before", "::after"].map((pseudo) => getComputedStyle(node, pseudo).filter)).filter((filter) => filter.includes("url(")).length);

// WebKit은 고대비를 흉내 내지 못한다.
it.skipIf(engine === "webkit")("고대비 모드에서는 점과 판이 없다", () => withPage(async (page) => {
  expect(await countDots(page)).toBe(0);
  expect(await button(page, "저장하기").evaluate((node) => ["::before", "::after"].map((pseudo) => getComputedStyle(node, pseudo).content))).toEqual(["none", "none"]);
  await openFloat(page, "메뉴", "menu");
  expect(await slot(page, "menu").evaluate((node) => getComputedStyle(node).borderImageSource)).toBe("none");
}, { forcedColors: "active" }));

it("점을 그리지 못하는 브라우저에서는 점 없이 같은 색과 모양이다", () => withPage(async (page) => {
  expect(await countDots(page)).toBe(0);
  const target = button(page, "저장하기");
  await target.hover();
  await page.mouse.down();
  await page.waitForTimeout(600);
  expect(share(await shoot(page, target, 0), OVER)).toBeGreaterThan(0.85);
  await page.mouse.up();
  const later = button(page, "미루기");
  await later.hover();
  await page.mouse.down();
  await page.waitForTimeout(600);
  expect(share(await shoot(page, later, 0), PINK)).toBeGreaterThan(0.7);
  await page.mouse.up();
  await page.mouse.move(1090, 1290);
  await expect.poll(async () => share(await shoot(page, later, 0), PALE_PINK)).toBeGreaterThan(0.7);
  expect(share(await shoot(page, slot(page, "rating-star").nth(1), 0), PINK)).toBeGreaterThan(0.15);
}, { query: "dotless=1" }));

it.each(FLOATS)("점을 그리지 못하는 브라우저에서는 %s: 옅어지며 여닫힌다", (name, ui, close) => withPage(async (page) => {
  await openFloat(page, name, ui);
  await expect.poll(() => slot(page, ui).evaluate((node) => { const { opacity, filter } = getComputedStyle(node); return [opacity, filter]; })).toEqual(["1", "none"]);
  await close(page);
  await slot(page, ui).waitFor({ state: "detached" });
}, { query: "dotless=1" }));

it("점을 그릴 수 있는 브라우저에서는 점의 필터가 걸린다", () => withPage(async (page) => {
  const canDot = await page.evaluate(() => CSS.supports("(corner-shape: round) or (app-region: drag) or (-moz-orient: inline)"));
  if (engine !== "webkit") expect(canDot).toBe(true);
  expect(await countDots(page) > 0).toBe(canDot);
}));

it("키보드 포커스가 판에 가리지 않는다", () => withPage(async (page) => {
  await page.keyboard.press("Shift");
  const targets = [button(page, "저장하기"), button(page, "미루기"), button(page, "굵게").first(), slot(page, "chip").first().getByRole("button"), button(page, "더하기"), page.getByRole("textbox", { name: "이름" }).first(), page.getByRole("textbox", { name: "줄 칸" })];
  for (const target of targets) {
    await page.evaluate(() => document.activeElement?.blur());
    const frame = target.locator("xpath=ancestor-or-self::*[@data-ui][1]");
    const before = await shoot(page, frame);
    await target.focus();
    await page.waitForTimeout(50);
    expect(countChanged(before, await shoot(page, frame), (one, other) => contrast(one, other) >= 3), await target.evaluate((node) => node.outerHTML.slice(0, 100))).toBeGreaterThan(60);
  }
}, { reducedMotion: "reduce" }));

