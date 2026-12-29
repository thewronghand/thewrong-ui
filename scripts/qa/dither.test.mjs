import { PNG } from "pngjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, isSeen, pixel, readWorstContrast, shoot, shootWithoutText } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1100 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/dither.html?${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const slot = (page, name) => page.locator(`[data-ui="${name}"]`);

it.each(["light", "dark"])("안에 넣은 다른 테마에는 아무것도 새지 않는다 (%s)", (mode) => withPage(async (page) => {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
  const read = () => page.locator('[data-part="다른 테마"]').evaluate((root) => [...root.querySelectorAll("*")].flatMap((node) => [undefined, "::before", "::after"].map((pseudo) => {
    const style = getComputedStyle(node, pseudo);
    return `${node.dataset.ui}${pseudo ?? ""} ${["content", "color", "backgroundColor", "backgroundImage", "backgroundSize", "maskImage", "borderColor", "borderRadius", "boxShadow", "outline", "width", "height", "fontWeight", "scale"].map((name) => style[name]).join(" | ")}`;
  })));
  const inside = await read();
  expect(inside.length).toBeGreaterThan(300);
  // 디더 없이 그 테마만 있는 화면과 똑같아야 한다. 글꼴은 물려받는 것이라 폭이 달라지지 않게 바깥과 같은 것을 준다.
  const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  await page.evaluate((family) => { document.querySelector('style[data-of="dither"]').remove(); document.body.style.fontFamily = family; }, font);
  expect(await read()).toEqual(inside);
}, { query: `mode=${mode}` }));

describe("버튼의 물결", () => {
  /** 놓은 뒤 100ms의 장면에서 물결의 주황과 분홍이 모인 자리(버튼 안의 비율). */
  async function findWave(page, target) {
    await target.evaluate((node) => { for (const animation of node.getAnimations()) { animation.pause(); animation.currentTime = 100; } });
    const shot = await shoot(page, target, 0);
    const found = Array.from({ length: shot.width * shot.height }, (_, index) => index).filter((index) => { const [red, green, blue] = pixel(shot, index); return red > 190 && red - green > 50 && red - blue > 60; });
    expect(found.length, "물결의 픽셀").toBeGreaterThan(60);
    return found.reduce((sum, index) => sum + (index % shot.width), 0) / found.length / shot.width;
  }
  it.each([0.2, 0.8])("누른 자리에서 번진다: 왼쪽에서 %s", (at) => withPage(async (page) => {
    const target = button(page, "저장하기");
    const { width, height } = await target.boundingBox();
    await target.hover({ position: { x: width * at, y: height / 2 } });
    await page.mouse.down();
    await page.waitForTimeout(300);
    await page.mouse.up();
    expect(Math.abs(await findWave(page, target) - at)).toBeLessThan(0.1);
  }));
  it("키보드로 고른 버튼도 마우스로 누르면 누른 자리에서 번진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await page.keyboard.press("Tab");
    expect(await target.evaluate((node) => node.matches(":focus-visible"))).toBe(true);
    const { width, height } = await target.boundingBox();
    await target.hover({ position: { x: width * 0.2, y: height / 2 } });
    await page.mouse.down();
    await page.waitForTimeout(300);
    await page.mouse.up();
    expect(Math.abs(await findWave(page, target) - 0.2)).toBeLessThan(0.1);
  }));
  it("키보드로 누르면 마우스로 누른 적이 있어도 가운데에서 번진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await target.click({ position: { x: 30, y: 10 } });
    await page.mouse.move(1190, 1090);
    await page.keyboard.press("Shift");
    await target.focus();
    await page.waitForTimeout(700);
    await page.keyboard.down("Space");
    await page.waitForTimeout(300);
    await page.keyboard.up("Space");
    expect(Math.abs(await findWave(page, target) - 0.5)).toBeLessThan(0.1);
  }));
});

/** 여는 버튼, 떠 있는 것의 이름표, 닫는 법. */
const FLOATS = [
  ["모달", "modal", (page) => page.keyboard.press("Escape")],
  ["드로어", "drawer", (page) => page.keyboard.press("Escape")],
  ["시트", "bottom-sheet", (page) => page.keyboard.press("Escape")],
  ["메뉴", "menu", (page) => page.keyboard.press("Escape")],
  ["팝오버", "popover", (page) => page.keyboard.press("Escape")],
  ["토스트", "toast", (page) => button(page, "토스트 닫기").click()],
  ["액션 토스트", "action-toast", (page) => page.keyboard.press("Escape")],
  ["툴팁", "tooltip", (page) => page.mouse.move(1190, 1090)],
];
const openFloat = (page, name) => (name === "툴팁" ? button(page, name).hover() : button(page, name).click());

describe("떠 있는 것", () => {
  it.each(FLOATS)("%s: 여닫히는 동안에만 칸으로 오리고, 다 열리면 온전하다", (name, ui, close) => withPage(async (page) => {
    await page.evaluate((selector) => {
      window.masks = [];
      const watch = () => { const node = document.querySelector(selector); if (node) window.masks.push(getComputedStyle(node).maskImage !== "none"); requestAnimationFrame(watch); };
      watch();
    }, `[data-ui="${ui}"]`);
    const isStill = () => slot(page, ui).evaluate((node) => node.getAnimations().every(({ playState, timeline }) => playState === "finished" || timeline !== document.timeline));
    await openFloat(page, name);
    await slot(page, ui).waitFor();
    expect(await page.evaluate(() => window.masks.some(Boolean)), "열리는 동안").toBe(true);
    await expect.poll(isStill).toBe(true);
    expect(await slot(page, ui).evaluate((node) => { const style = getComputedStyle(node); return [style.maskImage, style.opacity]; })).toEqual(["none", "1"]);

    await page.evaluate(() => { window.masks = []; });
    await close(page);
    await slot(page, ui).waitFor({ state: "detached" });
    expect(await page.evaluate(() => window.masks.some(Boolean)), "닫히는 동안").toBe(true);
  }));

  /** 여는 버튼과, 컴포넌트가 정한 시간이나 옆 패널의 끝에 맞춰 지워지는 것. */
  const TIMED = [["모달", "modal", "modal-backdrop"], ["드로어", "drawer", "drawer-backdrop"], ["시트", "bottom-sheet", "bottom-sheet-backdrop"], ["팝오버", "popover"], ["명령", "command-palette-backdrop"], ["Open 메뉴", "app-shell-backdrop"]];
  it.each(TIMED.flatMap(([name, ...parts]) => ["", "slow"].map((extend) => [name, extend, parts])))("%s: 닫는 움직임이 다 끝난 뒤에 지워진다 %s", (name, extend, parts) => withPage(async (page) => {
    await button(page, name).click();
    await slot(page, parts[0]).waitFor();
    await page.waitForTimeout(900);
    // 닫는 움직임의 길이와, 닫기 시작해 지워질 때까지 걸린 시간. 바쁜 기계에서는 뒤쪽만 길어진다.
    const times = await page.evaluate((names) => new Promise((resolve) => {
      const nodes = names.flatMap((one) => document.querySelector(`[data-ui="${one}"]`) ?? []);
      const [length, gone] = [new Map(), new Map()];
      const watch = () => {
        for (const node of nodes) {
          if (!node.isConnected) { if (!gone.has(node)) gone.set(node, performance.now() - start); continue; }
          for (const { effect, animationName } of node.getAnimations({ subtree: true })) if (/^dither-(unwipe|mist-out|undim)$/.test(animationName)) length.set(node, effect.getComputedTiming().duration);
        }
        if (gone.size < nodes.length) requestAnimationFrame(watch);
        else resolve(nodes.map((node) => [node.dataset.ui, length.get(node), gone.get(node)]));
      };
      const start = performance.now();
      (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      watch();
    }), parts);
    expect(times.length).toBe(parts.length);
    for (const [part, length, gone] of times) {
      expect(length, part).toBeGreaterThan(0);
      expect(length, `${part} ${gone}ms 만에 지워짐`).toBeLessThan(gone - 16);
    }
  }, { query: `extend=${extend}${/명령|메뉴/.test(name) ? "&shell=1" : ""}`, viewport: { width: 700, height: 900 } }));

  it.each(["bottom", "top", "left", "right"])("다 켜지기 직전에 그림자까지 모두 켜져 있다: %s", (side) => withPage(async (page) => {
    await openFloat(page, "팝오버");
    const popover = slot(page, "popover");
    await popover.waitFor();
    const box = await popover.evaluate((node, side) => {
      node.dataset.side = side;
      // 켜지는 도중에 쪽을 바꾸면 처음 그림이 남으므로 다시 시작한다.
      node.style.animation = "none";
      node.getBoundingClientRect();
      node.style.animation = "";
      const wipe = node.getAnimations().find(({ animationName }) => animationName === "dither-wipe");
      wipe.pause();
      wipe.currentTime = wipe.effect.getComputedTiming().duration * 0.99;
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width: width + 12, height: height + 12 };
    }, side);
    const shot = () => page.screenshot({ clip: box }).then((image) => PNG.sync.read(image));
    const isCut = () => popover.evaluate((node) => getComputedStyle(node).maskImage !== "none");
    expect(await isCut()).toBe(true);
    const before = await shot();
    await popover.evaluate((node) => { for (const animation of node.getAnimations()) if (animation.animationName === "dither-wipe") animation.finish(); });
    expect(await isCut()).toBe(false);
    expect(countChanged(before, await shot(), isSeen)).toBe(0);
  }));

  /** 여는 법과, 온 면에서 켜지는 것. 뒤의 셋은 떠 있지 않지만 같은 움직임을 쓴다. */
  const FADING = {
    "토스트": [(page) => button(page, "토스트").click(), '[data-ui="toast"]'],
    "액션 토스트": [(page) => button(page, "액션 토스트").click(), '[data-ui="action-toast"]'],
    "툴팁": [(page) => button(page, "툴팁").hover(), '[data-ui="tooltip"]'],
    "물음표 도움말": [(page) => slot(page, "info-tooltip").hover(), '[data-ui="info-tooltip-content"]'],
    "명령 팔레트": [(page) => button(page, "명령").click(), '[data-ui="command-palette"]'],
    "스피드 다이얼": [(page) => button(page, "더하기").click(), '[data-ui="speed-dial"] .ui-motion-rise'],
    "새 메시지": [(page) => button(page, "받기").click(), '[data-ui="chat-message"]:nth-child(2)'],
    "새 태그": [async (page) => { await page.getByRole("textbox", { name: "태그" }).fill("협재"); await page.keyboard.press("Enter"); }, '[data-ui="tag-input"] > [data-ui="chip"]:nth-of-type(2)'],
    "기간의 띠": [async (page) => {
      await button(page, "기간").click();
      for (const day of ["14", "18"]) await slot(page, "picker-day").getByText(day, { exact: true }).first().click();
    }, '[data-ui="picker-day"]:not(:has([data-selected])) > span[aria-hidden]:not([data-ui])'],
  };
  it.each(Object.keys(FADING))("%s: 한 번에 나타나지 않고 일부만 켜진 장면을 거친다", (name) => withPage(async (page) => {
    const [show, selector] = FADING[name];
    await page.waitForTimeout(900);
    // 첫 장면은 맞고 다음 장면부터 통째로 보인 적이 있다. 몇 장면 흐른 뒤에 느리게 돌리고 그대로 찍는다.
    await page.evaluate((selector) => {
      const watch = () => {
        const animation = document.querySelector(selector)?.getAnimations().find(({ animationName }) => /^dither-(fade|arrive)$/.test(animationName));
        if (!animation || animation.effect.getComputedTiming().progress < 0.3) requestAnimationFrame(watch);
        else { animation.updatePlaybackRate(0.02); window.slowed = animation; }
      };
      watch();
    }, selector);
    await show(page);
    await page.waitForFunction(() => window.slowed);
    const target = page.locator(selector).first();
    const during = await shoot(page, target, 0);
    expect(await page.evaluate(() => window.slowed.effect.getComputedTiming().progress)).toBeLessThan(0.7);
    await target.evaluate((node) => { for (const animation of node.getAnimations({ subtree: true })) if (animation.effect.getComputedTiming().endTime !== Infinity) animation.finish(); });
    const missing = countChanged(during, await shoot(page, target, 0), isSeen) / (during.width * during.height);
    expect(missing, "아직 켜지지 않은 픽셀").toBeGreaterThan(0.1);
    expect(missing, "아직 켜지지 않은 픽셀").toBeLessThan(0.95);
  }, { query: /물음표|명령|스피드/.test(name) ? "shell=1" : "" }));

  it("메뉴와 선택칸에서 짚은 줄은 바로 칠하고, 떠난 줄에서만 흩어진다", () => withPage(async (page) => {
    const read = (row) => row.evaluate((node) => [getComputedStyle(node).getPropertyValue("--dither-lit"), node.getAnimations().some((animation) => animation.transitionProperty === "--dither-lit")]);
    await button(page, "메뉴").click();
    for (const role of ["menuitem", "option"]) {
      const [first, second] = [page.getByRole(role).nth(0), page.getByRole(role).nth(2)];
      await expect.poll(() => first.evaluate((node) => node.parentElement.getAnimations({ subtree: true }).filter(({ timeline }) => timeline === document.timeline).length)).toBe(0);
      await first.hover();
      expect(await read(first), `${role} 짚은 줄`).toEqual(["1", false]);
      await second.hover();
      expect(await read(second), `${role} 옮겨 간 줄`).toEqual(["1", false]);
      expect((await read(first))[1], `${role} 떠난 줄`).toBe(true);
      await page.keyboard.press("Escape");
      if (role === "menuitem") await page.getByRole("combobox", { name: "과일" }).click();
    }
  }));
});

it("쓰는 동안 새로 들어온 태그와 메시지만 제자리에서 칸으로 켜진다", () => withPage(async (page) => {
  // 그리기 직전마다 오려진 것의 이름과, 컴포넌트가 키우거나 옮긴 흔적을 적는다.
  await page.evaluate(() => {
    window.cut = new Set();
    window.bent = new Set();
    const watch = () => {
      for (const node of document.querySelectorAll('[data-ui="tag-input"] > [data-ui="chip"], [data-ui="chat-message"]')) {
        const { maskImage, scale, opacity, translate } = getComputedStyle(node);
        if (maskImage !== "none") window.cut.add(node.textContent);
        if (node.matches(":last-of-type") && (!["none", "1"].includes(scale) || opacity !== "1" || (node.matches("li") && translate !== "none"))) window.bent.add(`${node.textContent} ${scale} ${opacity} ${translate}`);
      }
      requestAnimationFrame(watch);
    };
    watch();
  });
  const cut = () => page.evaluate(() => [...window.cut].sort());
  await page.waitForTimeout(900);
  expect(await cut(), "처음부터 있던 것").toEqual([]);
  await page.getByRole("textbox", { name: "태그" }).fill("협재");
  await page.keyboard.press("Enter");
  await expect.poll(cut).toEqual(["협재"]);
  await button(page, "받기").click();
  await expect.poll(cut).toEqual(["새로 온 것", "협재"]);
  await button(page, "이전 대화").click();
  await page.getByText("예전 것").waitFor();
  await page.waitForTimeout(600);
  expect(await cut(), "불러온 이전 대화").toEqual(["새로 온 것", "협재"]);
  expect(await page.evaluate(() => [...window.bent])).toEqual([]);
  expect(await page.locator('[data-ui="tag-input"] > [data-ui="chip"]').last().evaluate((node) => getComputedStyle(node).maskImage)).toBe("none");
}));

it("상자가 그려진 뒤 언제 들어와도 한 번 다 보인 것은 다시 잘리지 않는다", () => withPage(async (page) => {
  const seen = await page.evaluate(async () => {
    const box = document.createElement("div");
    box.dataset.ui = "tag-input";
    const add = (name) => { const chip = document.createElement("span"); chip.dataset.ui = "chip"; chip.textContent = name; box.append(chip); };
    document.querySelector("[data-ready]").append(box);
    const start = performance.now();
    const waiting = [0, 350, 450, 550, 650, 900];
    const frames = Object.fromEntries(waiting.map((at) => [at, []]));
    while (performance.now() - start < 1600) {
      while (performance.now() - start >= waiting[0]) add(waiting.shift());
      await new Promise(requestAnimationFrame);
      for (const chip of box.children) {
        const { maskImage, maskSize } = getComputedStyle(chip);
        frames[chip.textContent].push(maskImage !== "none" && !maskSize.endsWith("100% 100%") && !maskSize.endsWith("calc(100%) 100%"));
      }
    }
    return Object.entries(frames).map(([at, cuts]) => [Number(at), cuts.some(Boolean), cuts.some((isCut, index) => isCut && cuts[index - 1] === false)]);
  });
  expect(seen).toEqual([0, 350, 450, 550, 650, 900].map((at) => [at, at > 700, false]));
}));

it("한꺼번에 온 메시지도, 잇달아 온 메시지도 모두 칸으로 켜지고 도중에 끊기지 않는다", () => withPage(async (page) => {
  await page.waitForTimeout(900);
  const frames = await page.evaluate(async () => {
    const seen = {};
    [...document.querySelectorAll("button")].find((node) => node.textContent === "주고받기").click();
    const start = performance.now();
    while (performance.now() - start < 900) {
      await new Promise(requestAnimationFrame);
      for (const node of document.querySelectorAll('[data-ui="chat-message"]')) {
        const fade = node.getAnimations().find(({ animationName }) => animationName === "dither-fade");
        (seen[node.textContent] ??= []).push([getComputedStyle(node).maskImage !== "none", fade?.effect.getComputedTiming().progress ?? null]);
      }
    }
    return seen;
  });
  expect(Object.keys(frames)).toEqual(["처음", "나", "답", "덧붙임"]);
  expect(frames["처음"].some(([isCut]) => isCut), "먼저 있던 것").toBe(false);
  for (const name of ["나", "답", "덧붙임"]) {
    expect(frames[name][0][0], `${name}의 첫 장면`).toBe(true);
    const whole = frames[name].findIndex(([isCut]) => !isCut);
    expect(frames[name].slice(whole).some(([isCut]) => isCut), `${name}이 다시 잘림`).toBe(false);
    // 마지막 8%는 이미 온전하다. 그 앞에서 온전해졌으면 도중에 끊긴 것이다.
    expect(frames[name][whole][1] ?? 1, name).toBeGreaterThanOrEqual(0.9);
  }
}));

it("도착하는 움직임이 끝난 메시지는 숨겼다 다시 보여도 켜지지 않고, 앱이 준 투명도를 따른다", () => withPage(async (page) => {
  await button(page, "주고받기").click();
  const list = slot(page, "chat-message-list");
  await list.getByText("덧붙임").waitFor();
  expect(await list.locator("[data-new]").count()).toBeGreaterThan(0);
  await expect.poll(() => list.locator("[data-new]").count()).toBe(0);
  const cut = await list.evaluate(async (node) => {
    let count = 0;
    node.style.display = "none";
    await new Promise(requestAnimationFrame);
    node.style.display = "";
    for (const start = performance.now(); performance.now() - start < 600;) {
      count += [...node.querySelectorAll('[data-ui="chat-message"]')].filter((message) => getComputedStyle(message).maskImage !== "none").length;
      await new Promise(requestAnimationFrame);
    }
    return count;
  });
  expect(cut).toBe(0);
  expect(await slot(page, "chat-message").last().evaluate((node) => { node.style.opacity = "0.5"; return getComputedStyle(node).opacity; })).toBe("0.5");
}));

it("새 메시지에 앱이 건 끝나지 않는 움직임은 기다리지 않는다", () => withPage(async (page) => {
  await page.addStyleTag({ content: '@keyframes app-pulse { 50% { opacity: 0.5; } } [data-ui="chat-message"] { animation: app-pulse 2s infinite !important; }' });
  await button(page, "받기").click();
  await slot(page, "chat-message-list").getByText("새로 온 것").waitFor();
  await expect.poll(() => slot(page, "chat-message-list").locator("[data-new]").count()).toBe(0);
}));

it("표의 필터 행은 칸으로 켜지며 펼쳐지고, 닫으면 접힌 뒤에 지워진다", () => withPage(async (page) => {
  const row = page.locator("[data-header-filter-row]");
  const box = row.locator(".ui-motion-reveal");
  const mask = () => box.evaluate((node) => getComputedStyle(node).maskImage);
  await button(page, "필터 행").click();
  await expect.poll(mask).not.toBe("none");
  await expect.poll(mask).toBe("none");
  const [names, heights] = await page.evaluate(async () => {
    const node = document.querySelector("[data-header-filter-row] .ui-motion-reveal");
    const [names, heights] = [new Set(), []];
    [...document.querySelectorAll("button")].find((one) => one.textContent === "필터 행").click();
    while (node.isConnected) {
      for (const { animationName } of node.getAnimations()) names.add(animationName);
      heights.push(node.getBoundingClientRect().height);
      await new Promise(requestAnimationFrame);
    }
    return [[...names], heights];
  });
  expect(names).toContain("ui-reveal-out");
  expect(heights.some((height) => height > 1 && height < heights[0] - 1), heights.join(" ")).toBe(true);
}));

it("펼친 아코디언 안에 겹친 아코디언도 펼칠 때 칸으로 켜진다", () => withPage(async (page) => {
  await page.waitForTimeout(700);
  const inner = page.locator('[data-ui="accordion-content"] [data-ui="accordion-content"]');
  const mask = () => inner.evaluate((node) => getComputedStyle(node).maskImage);
  expect(await mask()).toBe("none");
  await button(page, "겹친 것").click();
  await expect.poll(mask).not.toBe("none");
  await expect.poll(mask).toBe("none");
}));

it("접는 영역을 펼치면 칸으로 켜지고, 다 열리면 온전하다", () => withPage(async (page) => {
  const content = slot(page, "collapsible-content");
  const mask = () => content.evaluate((node) => getComputedStyle(node).maskImage);
  expect(await mask()).toBe("none");
  await button(page, "접는 영역").click();
  await expect.poll(mask).not.toBe("none");
  await expect.poll(mask).toBe("none");
}));

it("화면 밖의 진행률은 안쪽까지 모두 멈춘다", () => withPage(async (page) => {
  const states = () => slot(page, "progress").first().evaluate((node) => [...new Set(node.getAnimations({ subtree: true }).filter(({ animationName }) => animationName).map(({ playState }) => playState))]);
  await expect.poll(states).toEqual(["running"]);
  await slot(page, "progress").first().evaluate((node) => { node.style.cssText = "position: absolute; top: 5000px"; });
  await expect.poll(states).toEqual(["paused"]);
}));

it("달력을 열어 포커스가 옮겨 가도 날짜 칸의 밑줄이 남는다", () => withPage(async (page) => {
  const field = slot(page, "date-input");
  const line = () => field.evaluate((node) => getComputedStyle(node).getPropertyValue("--dither-fill"));
  await field.getByRole("button").click();
  await page.getByRole("dialog").waitFor();
  expect(await field.evaluate((node) => node.contains(document.activeElement))).toBe(false);
  await expect.poll(line).toBe("1");
  await page.keyboard.press("Escape");
  await page.getByRole("textbox", { name: "이름" }).focus();
  await expect.poll(line).toBe("0");
}));

it("스크롤한 자리를 잴 수 없는 브라우저에서도 스크롤 막대는 각지다", () => withPage(async (page) => {
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--scrollbar-radius"))).toBe("0");
}));

/** Firefox는 스크롤 타임라인을 아직 켜지 않아 막대가 네모로만 있다. */
describe.skipIf(engine === "firefox")("스크롤 막대", () => {
  /** 지나온 자리와 뒤따르는 값의 차이. 0이면 막대가 꽉 차 있다. */
  const lag = (page, selector) => page.evaluate((name) => {
    const style = getComputedStyle(document.querySelector(name));
    return Math.abs(style.getPropertyValue("--dither-scrolled") - style.getPropertyValue("--dither-lagged"));
  }, selector);
  const addBox = (page, holder = "") => page.evaluate((style) => {
    document.querySelector("[data-ready]").insertAdjacentHTML("beforeend", `<div style="${style}"><div id="box" class="ui-scrollbar" style="height: 200px; width: 100px; overflow: auto"><div style="height: 2000px"></div></div></div>`);
  }, holder);

  it("스크롤하는 동안에만 끝이 흩어지고 멈추면 다시 찬다", () => withPage(async (page) => {
    await addBox(page);
    await page.waitForTimeout(500);
    expect(await lag(page, "#box"), "가만히 있을 때").toBe(0);
    await page.evaluate(() => { document.querySelector("#box").scrollTop = 900; });
    await expect.poll(() => lag(page, "#box")).toBeGreaterThan(100);
    await expect.poll(() => lag(page, "#box")).toBe(0);
  }));

  it.each(["chat-message-list", "command-palette", "accordion-content", "popover", "select-panel"])("여는 움직임이나 다른 연출이 있는 %s 안에서도 같다", (name) => withPage(async (page) => {
    await addBox(page);
    await page.evaluate((ui) => {
      const holder = document.querySelector("#box").parentElement;
      if (ui === "accordion-content") holder.outerHTML = `<div data-ui="accordion-item" data-expanded><div><div><div data-ui="accordion-content">${holder.innerHTML}</div></div></div></div>`;
      else holder.dataset.ui = ui;
    }, name);
    await page.waitForTimeout(900);
    expect(await lag(page, "#box"), "가만히 있을 때").toBe(0);
    await page.evaluate(() => { document.querySelector("#box").scrollTop = 900; });
    await expect.poll(() => lag(page, "#box")).toBeGreaterThan(100);
    await expect.poll(() => lag(page, "#box")).toBe(0);
  }));

  it("줄이 바로 들어 있는 긴 목록에서는 줄마다 다시 계산하지 않게 흩지 않는다", () => withPage(async (page) => {
    await addBox(page);
    await page.evaluate(() => { document.querySelector("#box").innerHTML = "<p>줄</p>".repeat(200); });
    await page.waitForTimeout(500);
    await page.evaluate(() => { document.querySelector("#box").scrollTop = 900; });
    await page.waitForTimeout(100);
    expect(await lag(page, "#box")).toBe(0);
  }));

  it("감싼 창이 여는 움직임을 덮지 않는다", () => withPage(async (page) => {
    const names = await page.evaluate(() => ["modal", "drawer", "popover", "tooltip", "toast"].map((name) => {
      const panel = Object.assign(document.createElement("div"), { innerHTML: '<div class="ui-scrollbar"></div>' });
      panel.dataset.ui = name;
      document.querySelector("[data-ready]").append(panel);
      const withBox = getComputedStyle(panel).animationName;
      panel.replaceChildren();
      return [withBox, getComputedStyle(panel).animationName];
    }));
    for (const [withBox, own] of names) if (own !== "none") expect(withBox).toBe(own);
    expect(names.some(([, own]) => own !== "none")).toBe(true);
  }));

  it("앱이 적은 전환과 애니메이션을 덮지 않는다", () => withPage(async (page) => {
    await addBox(page);
    const read = () => page.evaluate(() => {
      const box = getComputedStyle(document.querySelector("#box"));
      return [box.transitionProperty, getComputedStyle(document.querySelector("#box").parentElement).animationName, getComputedStyle(document.body).transitionProperty];
    });
    await page.evaluate(() => { document.documentElement.classList.add("ui-scrollbar"); document.querySelector("#box").classList.add("mine"); document.querySelector("#box").parentElement.classList.add("holder"); });
    expect(await read()).toEqual(["--dither-lagged", "dither-scrolled", "--dither-lagged"]);
    await page.evaluate(() => document.head.insertAdjacentHTML("afterbegin", "<style>@keyframes blink { to { opacity: 0; } } .mine { transition: opacity 1s; } .holder { animation: blink 1s; } body { transition: color 1s; }</style>"));
    expect(await read()).toEqual(["opacity", "blink", "color"]);
  }));

  it("페이지 전체의 막대도 같다", () => withPage(async (page) => {
    await page.evaluate(() => { document.documentElement.classList.add("ui-scrollbar"); document.body.style.minHeight = "4000px"; });
    await page.waitForTimeout(500);
    expect(await lag(page, "body")).toBe(0);
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: "instant" }));
    await expect.poll(() => lag(page, "body")).toBeGreaterThan(50);
    await expect.poll(() => lag(page, "body")).toBe(0);
  }));
});

it("짧은 버튼에서도 물결이 도중에 빠져나가지 않는다", () => withPage(async (page) => {
  const short = page.locator('[data-ui="button"][data-variant="primary"]').first();
  await short.evaluate((node) => { node.textContent = ""; node.style.cssText = "width: 44px; min-width: 0; padding: 0; transition: none"; });
  const before = await shoot(page, short, 0);
  await short.evaluate((node) => node.style.setProperty("--dither-ring", "0.6"));
  expect(countChanged(before, await shoot(page, short, 0), isSeen)).toBeGreaterThan(300);
}));

it("움직임을 줄이면 애니메이션과 전환이 돌지 않고 상태는 바로 바뀐다", () => withPage(async (page) => {
  await page.evaluate(() => {
    window.moving = new Set();
    const watch = () => { for (const animation of document.getAnimations()) { const name = animation.animationName ?? animation.transitionProperty ?? ""; if (/^(--)?dither/.test(name)) window.moving.add(name); } requestAnimationFrame(watch); };
    watch();
  });
  for (const [name, ui, close] of FLOATS) {
    await openFloat(page, name);
    await slot(page, ui).waitFor();
    expect(await slot(page, ui).evaluate((node) => getComputedStyle(node).maskImage), name).toBe("none");
    await close(page);
    await slot(page, ui).waitFor({ state: "detached" });
  }
  const dyed = async (target) => { const shot = await shoot(page, target, 0); return countChanged(shot, shot, ([red, green, blue]) => blue - green > 40 && blue > red) / (shot.width * shot.height); };
  for (const [name, ui] of [["체크박스", "checkbox"], ["스위치", "switch"]]) {
    const target = page.getByRole("checkbox", { name, exact: true });
    const face = target.locator(`xpath=following-sibling::*[@data-ui="${ui}"]`);
    expect(await dyed(face), `끈 ${name}`).toBeLessThan(0.05);
    await target.click({ force: true });
    await page.mouse.move(1190, 1090);
    expect(await dyed(face), `켠 ${name}`).toBeGreaterThan(0.4);
  }
  await button(page, "접는 영역").click();
  await page.getByRole("textbox", { name: "이름" }).focus();
  expect(await page.evaluate(() => [...window.moving])).toEqual([]);
}, { reducedMotion: "reduce" }));

/** 여는 버튼을 눌러야 나오는 면. */
const OPENED = { "팝오버": "click", "토스트": "click", "액션 토스트": "click", "툴팁": "hover" };
async function withFace(face, mode, run, extend = "", more = {}) {
  await withPage(async (page) => {
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important }" });
    if (OPENED[face]) await button(page, "열기")[OPENED[face]]();
    if (face === "물음표 도움말") await slot(page, "info-tooltip").hover();
    await page.locator("[data-kit]").last().waitFor();
    await run(page, page.locator("[data-kit]").last());
  }, { query: new URLSearchParams({ face, mode, extend, ...more }), viewport: { width: 1000, height: 4600 }, reducedMotion: "reduce" });
}
const FACES = ["페이지", "외곽선 카드", "띄운 카드", "채운 카드", "고른 카드", "정보 알림", "오류 알림", "보낸 말풍선", "받은 말풍선", "모달", "드로어", "시트", "팝오버", "툴팁", "물음표 도움말", "토스트", "액션 토스트"];
const COLORED = ["페이지", "정보 알림", "보낸 말풍선", "툴팁", "토스트", "액션 토스트"];

/** 면의 바로 안쪽에 놓은 다른 테마와 모드에서 읽은 색. 툴팁과 액션 토스트의 안쪽에는 포인터가 닿지 않으므로 나머지에서만 올리고 누른 색을 읽는다. */
const readScopes = async (page, canHover) => {
  const scopes = page.locator("[data-kit]");
  // 스크린리더에 읽어 줄 사본을 따로 두는 것은 화면에 보이는 뒤쪽만 읽는다.
  const colors = await scopes.evaluateAll((roots) => roots.slice(-7).map((root) => [root.dataset.kit, [...root.querySelectorAll("*")].flatMap((node) => [undefined, "::before", "::after"].map((pseudo) => {
    const style = getComputedStyle(node, pseudo);
    return `${node.dataset.ui}${pseudo ?? ""} ${["color", "backgroundColor", "backgroundImage", "borderColor", "boxShadow", "outlineColor"].map((name) => style[name]).join(" | ")}`;
  }))]));
  if (canHover) for (const scope of await scopes.all()) for (const name of ["filled secondary", "filled primary", "outlined tertiary"]) {
    const target = button(scope, name);
    const read = () => target.evaluate((node) => { const { color, backgroundColor } = getComputedStyle(node); return `${color} ${backgroundColor}`; });
    await target.hover();
    const hovered = await read();
    await page.mouse.down();
    colors.push([await scope.getAttribute("data-kit"), name, hovered, await read()]);
    await page.mouse.up();
  }
  return colors;
};
describe.each(["light", "dark"])("면의 바로 안쪽에 놓은 다른 테마와 모드에는 면의 색이 새지 않는다 (%s)", (mode) => {
  it.each([["보낸 말풍선", "dither"], ["받은 말풍선", "dither"], ["툴팁", "dither"], ["물음표 도움말", "dither"], ["액션 토스트", "dither"], ["중립 알림", "dither"], ["보낸 말풍선", "paper"]])("%s (바깥 테마 %s)", async (face, root) => {
    const canHover = /말풍선|알림/.test(face);
    let outside;
    // 액션 토스트는 늘 다크라 안쪽도 다크를 물려받는다.
    await withFace("페이지", face === "액션 토스트" ? "dark" : mode, async (page) => { outside = await readScopes(page, canHover); }, "", { scoped: "1", root });
    expect(outside.length).toBe(canHover ? 28 : 7);
    await withFace(face, mode, async (page) => { expect(await readScopes(page, canHover)).toEqual(outside); }, "", { scoped: "1", root });
  }, 60000);
});

it("슬라이더는 값만큼 채워져 있다", () => withFace("페이지", "light", async (page, kit) => {
  const middle = async (name) => {
    const shot = await shoot(page, kit.getByRole("slider", { name, exact: true }), 0);
    return pixel(shot, Math.floor(shot.height / 2) * shot.width + Math.floor(shot.width / 2));
  };
  expect(contrast(await middle("참"), await middle("빔"))).toBeGreaterThan(3);
}));

describe.each(["light", "dark"])("어느 면 위에서도 보인다 (%s)", (mode) => {
  it.each([...FACES.map((face) => [face, ""]), ...["teal", "sun"].flatMap((extend) => COLORED.map((face) => [face, extend]))])("%s에 놓은 글은 4.5:1, 상태를 나타내는 선과 면은 3:1이 넘는다 %s", (face, extend) => withFace(face, mode, async (page, kit) => {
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
        const ink = isOpaque && getComputedStyle(node).color.match(/^rgb\((\d+), (\d+), (\d+)\)$/)?.slice(1).map(Number);
        return width < 2 ? [] : [{ name: `${node.closest("[data-ui]")?.dataset.ui} ${text.textContent}`, box: { x, y, width, height }, ink: ink || undefined }];
      });
    });
    expect(texts.length).toBeGreaterThan(90);
    expect(texts.map(({ name, box, ink }) => [name, readWorstContrast(shot, bare, box, ink)]).filter(([, value]) => value < 4.5)).toEqual([]);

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

  it.each([["페이지", ""], ["고른 카드", ""], ["보낸 말풍선", ""], ["토스트", ""], ["액션 토스트", ""], ["페이지", "teal"], ["보낸 말풍선", "teal"], ["페이지", "sun"]])("%s에 놓은 버튼은 올릴 때와 누를 때 달라지고 글이 읽힌다 %s", (face, extend) => withFace(face, mode, async (page, kit) => {
    for (const target of await kit.locator('[data-group="buttons"] [data-ui="button"]').all()) {
      const name = await target.textContent();
      const read = async () => { const shot = await shoot(page, target, 0); return readWorstContrast(shot, await shootWithoutText(page, () => shoot(page, target, 0))); };
      const plain = await shoot(page, target, 0);
      const least = plain.width * plain.height * 0.12;
      await target.hover();
      const hovered = await shoot(page, target, 0);
      expect(countChanged(plain, hovered, isSeen), `${name} 호버`).toBeGreaterThan(least);
      expect(await read(), `${name} 호버한 글`).toBeGreaterThan(4.5);
      await page.mouse.down();
      const pressed = await shoot(page, target, 0);
      expect(countChanged(hovered, pressed, isSeen), `${name} 누름`).toBeGreaterThan(least);
      expect(countChanged(plain, pressed, isSeen), `${name} 평소와 누름`).toBeGreaterThan(least);
      expect(await read(), `${name} 누른 글`).toBeGreaterThan(4.5);
      await page.mouse.move(995, 4595);
      await page.mouse.up();
    }
  }, extend), 60000);

  it.each(["페이지", "고른 카드", "보낸 말풍선", "토스트", "액션 토스트"])("%s에 놓은 것의 키보드 포커스가 3:1이 넘는 선으로 보인다", (face) => withFace(face, mode, async (page, kit) => {
    await page.keyboard.press("Shift");
    await page.evaluate(() => document.activeElement?.blur());
    const parts = [
      ...(await kit.locator('[data-group="buttons"] button').all()).map((node) => [node, node]),
      ...["켠 선 체크박스", "끈 라디오", "켠 라디오", "켠 스위치", "켠 칩", "켠 토글", "끈 토글", "켠 별점", "슬라이더", "입력칸", "오류 입력칸"].map((name) => [kit.locator(`[data-state="${name}"]`), kit.locator(`[data-state="${name}"] :is(input:checked, button, input)`).first()]),
      ...["고른 줄", "접는 줄"].map((name) => [kit.locator(`[data-part="${name}"]`), kit.locator(`[data-part="${name}"] button`).first()]),
    ];
    for (const [frame, target] of parts) {
      const before = await shoot(page, frame);
      await target.focus();
      expect(countChanged(before, await shoot(page, frame), (one, other) => contrast(one, other) >= 3), await target.evaluate((node) => node.outerHTML.slice(0, 160))).toBeGreaterThan(60);
      await target.evaluate((node) => node.blur());
    }
  }), 60000);

  it.each(["페이지", "중립 알림", "받은 말풍선", "보낸 말풍선"])("%s의 색이나 강조색과 겹치는 것도 묻히지 않는다", (face) => withFace(face, mode, async (page, kit) => {
    const part = (name) => kit.locator(`[data-part="${name}"]`);
    const ground = (shot) => pixel(shot, 0);
    /** 면과 갈리는 픽셀의 비율. 둘레 6px은 면이다. */
    const share = async (target, isApart) => {
      const shot = await shoot(page, target);
      const flat = { ...shot, data: Buffer.concat(Array.from({ length: shot.width * shot.height }, () => Buffer.from([...ground(shot), 255]))) };
      return countChanged(flat, shot, isApart) / ((shot.width - 12) * (shot.height - 12));
    };
    for (const name of ["아바타", "고른 가지"]) expect(await share(part(name).locator("[data-ui]").first(), isSeen), name).toBeGreaterThan(0.6);
    expect(await share(part("막대").locator('[data-ui="chart-bar"]').first(), (one, other) => contrast(one, other) >= 3), "막대").toBeGreaterThan(0.9);
    for (const name of ["주의 글", "오류 칸의 안내 글"]) {
      const take = () => shoot(page, part(name), 0);
      await page.addStyleTag({ content: "[data-bare] ::placeholder { color: transparent !important }" });
      const shot = await take();
      const ink = await part(name).evaluate((node) => { const field = node.querySelector("input"); return (field ? getComputedStyle(field, "::placeholder") : getComputedStyle(node.querySelector("[data-ui]"))).color; });
      const rgb = ink.match(/^rgb\((\d+), (\d+), (\d+)\)$/)?.slice(1).map(Number);
      expect(readWorstContrast(shot, await shootWithoutText(page, take), undefined, rgb), `${name} ${ink}`).toBeGreaterThan(4.5);
    }
    const card = part("고른 카드");
    const before = await shoot(page, card, 8);
    await page.keyboard.press("Shift");
    await card.getByRole("button").focus();
    expect(countChanged(before, await shoot(page, card, 8), (one, other) => contrast(one, other) >= 3), "고른 카드의 포커스").toBeGreaterThan(200);
    const [ring, block] = await kit.evaluate((root) => {
      const spinner = root.querySelector('[data-ui="spinner"]');
      spinner.style.width = "100%";
      return [spinner.getBoundingClientRect().width / spinner.getBoundingClientRect().height, getComputedStyle(root.querySelector('[data-ui="skeleton"]')).borderRadius];
    });
    expect([ring, block]).toEqual([1, "0px"]);
  }, "", { tinted: "1" }));
});
