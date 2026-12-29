import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";

import { engine } from "./browser.mjs";
import { button, shootClip, shootFace, slot, withPage } from "./dither-page.mjs";
import { countChanged, isSeen, pixel } from "./painted.mjs";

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
  /**
   * 물결이 시작하는 순간, 전환이 100ms에서 내는 값을 버튼에 적어 그 장면에 세워 둔다. 놓은 뒤에 세우면 느린 기계에서는 이미 끝나 있다.
   * 전환을 멈추기만 하면 안 된다. WebKit 27은 사진을 찍는 순간 도는 전환의 값을 끝 값으로 바꾼다. 화면에는 정상으로 그려진다.
   */
  const holdWave = (target) => target.evaluate((node) => {
    window.held = "";
    addEventListener("transitionrun", ({ target: from, propertyName }) => {
      if (from !== node || propertyName !== "--dither-ring") return;
      for (const animation of node.getAnimations()) { animation.pause(); animation.currentTime = 100; }
      const values = ["--dither-ring", "--dither-grip", "--dither-lit"].map((name) => [name, getComputedStyle(node).getPropertyValue(name)]);
      node.style.transition = "none";
      for (const [name, value] of values) node.style.setProperty(name, value);
      window.held = values.join(" ");
    });
  });
  /** 물결의 주황과 분홍이 모인 자리(버튼 안의 비율). */
  async function findWave(page, target) {
    await page.waitForFunction(() => window.held, undefined, { timeout: 2000 }).catch(() => undefined);
    const shot = await shootFace(page, target);
    const found = Array.from({ length: shot.width * shot.height }, (_, index) => index).filter((index) => { const [red, green, blue] = pixel(shot, index); return red > 190 && red - green > 50 && red - blue > 60; });
    const state = await target.evaluate((node) => { const style = getComputedStyle(node); return JSON.stringify([window.held, style.getPropertyValue("--dither-ring"), style.backgroundPosition, style.backgroundSize]); });
    expect(found.length, `물결의 픽셀 ${state}`).toBeGreaterThan(60);
    return found.reduce((sum, index) => sum + (index % shot.width), 0) / found.length / shot.width;
  }
  it.each([0.2, 0.8])("누른 자리에서 번진다: 왼쪽에서 %s", (at) => withPage(async (page) => {
    const target = button(page, "저장하기");
    const { width, height } = await target.boundingBox();
    await target.hover({ position: { x: width * at, y: height / 2 } });
    await holdWave(target);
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
    await holdWave(target);
    await page.mouse.down();
    await page.waitForTimeout(300);
    await page.mouse.up();
    expect(Math.abs(await findWave(page, target) - 0.2)).toBeLessThan(0.1);
  }));
  // Firefox는 버튼을 스페이스로 누르는 동안 :active를 켜지 않아, 어느 테마에서나 누른 표시가 없다.
  it.skipIf(engine === "firefox")("키보드로 누르면 마우스로 누른 적이 있어도 가운데에서 번진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await target.click({ position: { x: 30, y: 10 } });
    await page.mouse.move(1190, 1090);
    await page.waitForTimeout(700);
    // Firefox와 WebKit은 마우스를 쓴 뒤의 focus()를 키보드로 고른 것으로 보지 않는다. 탭으로 나갔다 들어온다.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    expect(await target.evaluate((node) => node.matches(":focus-visible"))).toBe(true);
    await holdWave(target);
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

/** 면 밖으로 함께 찍을 그림자의 폭. WebKit은 상자 밖을 마스크로 그리지 못해 그림자가 다 켜진 뒤에 나타나므로 면만 견준다. */
const SHADE = engine === "webkit" ? 0 : 12;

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
    // 나타난 것을 알아챈 때에는 아직 첫 장면을 적지 않았을 수 있다. 다 열린 뒤에 그동안 적힌 것을 읽는다.
    await expect.poll(() => page.evaluate(() => window.masks.length)).toBeGreaterThan(0);
    await expect.poll(isStill).toBe(true);
    expect(await page.evaluate(() => window.masks), "열리는 동안").toContain(true);
    await expect.poll(() => slot(page, ui).evaluate((node) => { const style = getComputedStyle(node); return [style.maskImage, style.opacity]; })).toEqual(["none", "1"]);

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
    // 바쁜 기계에서는 찾는 사이에 다 켜지므로 시작할 때 세운다.
    await page.evaluate(() => {
      addEventListener("animationstart", ({ target, animationName }) => {
        if (target.matches('[data-ui="popover"]') && animationName === "dither-attach") target.getAnimations().find((one) => one.animationName === animationName).pause();
      });
    });
    await openFloat(page, "팝오버");
    const popover = slot(page, "popover");
    await popover.waitFor();
    await expect.poll(() => popover.evaluate((node) => node.getAnimations().some((one) => one.animationName === "dither-attach" && one.playState === "paused"))).toBe(true);
    const box = await popover.evaluate((node, side) => {
      node.dataset.side = side;
      const wipe = node.getAnimations().find(({ animationName }) => animationName === "dither-attach");
      wipe.currentTime = wipe.effect.getComputedTiming().duration * 0.99;
      const { x, y, width, height } = node.getBoundingClientRect();
      return { x, y, width, height };
    }, side);
    const shot = () => shootClip(page, { ...box, width: box.width + SHADE, height: box.height + SHADE });
    const isCut = () => popover.evaluate((node) => getComputedStyle(node).maskImage !== "none");
    expect(await isCut()).toBe(true);
    const before = await shot();
    await popover.evaluate((node) => { for (const animation of node.getAnimations()) if (animation.animationName === "dither-attach") animation.finish(); });
    expect(await isCut()).toBe(false);
    expect(countChanged(before, await shot(), isSeen)).toBe(0);
  }));

  it.each([["메뉴", "menu", (page) => button(page, "메뉴")], ["선택칸", "select-panel", (page) => page.getByRole("combobox", { name: "과일" })]])("자리가 없어 위로 뒤집혀 열려도 버튼 쪽부터 켜지고 남는 칸이 없다: %s", (name, ui, find) => withPage(async (page) => {
    const opener = find(page);
    await opener.evaluate((node) => { Object.assign(node.style, { position: "fixed", bottom: "8px", left: "200px", zIndex: 1 }); });
    await page.evaluate((selector) => {
      addEventListener("animationstart", ({ target, animationName }) => {
        if (!target.matches(selector) || animationName !== "dither-attach") return;
        window.wipe = target.getAnimations().find((one) => one.animationName === animationName);
        window.wipe.pause();
      });
    }, `[data-ui="${ui}"]`);
    await opener.click();
    const panel = slot(page, ui);
    await expect.poll(() => panel.getAttribute("data-side")).toBe("top");
    await page.waitForFunction(() => window.wipe);
    await page.waitForTimeout(100);
    const at = async (progress) => { await page.evaluate((progress) => { window.wipe.currentTime = window.wipe.effect.getComputedTiming().duration * progress; }, progress); return shootFace(page, panel); };
    const [part, before, after] = [await at(0.2), await at(0.99), await at(1)];
    const half = (image, from) => { const strip = new PNG({ width: image.width, height: Math.floor(image.height / 2) }); PNG.bitblt(image, strip, 0, from, strip.width, strip.height, 0, 0); return strip; };
    const middle = Math.floor(after.height / 2);
    expect(countChanged(half(part, 0), half(after, 0), isSeen), "버튼에서 먼 쪽이 더 늦게 켜진다").toBeGreaterThan(countChanged(half(part, middle), half(after, middle), isSeen));
    expect(countChanged(before, after, isSeen), "다 켜지기 직전에 비어 있는 픽셀").toBe(0);
  }));

  /** 다 열린 창의 쪽을 바꾸고, 그 뒤로 마스크가 걸린 장면이 있는지 본다. */
  async function expectStaysWhole(page, ui, turn) {
    const panel = slot(page, ui);
    await expect.poll(() => panel.evaluate((node) => getComputedStyle(node).maskImage)).toBe("none");
    const side = await panel.getAttribute("data-side");
    await panel.evaluate((node) => {
      window.cut = 0;
      const watch = () => { if (getComputedStyle(node).maskImage !== "none") window.cut += 1; requestAnimationFrame(watch); };
      watch();
    });
    await turn();
    await expect.poll(() => panel.getAttribute("data-side")).not.toBe(side);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.cut), "다시 켜지는 장면").toBe(0);
  }
  it.each([["메뉴", "menu", (page) => button(page, "메뉴")], ["선택칸", "select-panel", (page) => page.getByRole("combobox", { name: "과일" })], ["팝오버", "popover", (page) => button(page, "팝오버")]])("다 열린 뒤에 스크롤하다 뒤집혀도 다시 켜지지 않는다: %s", (name, ui, find) => withPage(async (page) => {
    const opener = find(page);
    await opener.evaluate((node) => { document.body.style.height = "4000px"; Object.assign(node.style, { position: "absolute", top: "2000px", left: "200px", zIndex: 1 }); scrollTo(0, 1500); });
    await opener.click();
    await slot(page, ui).waitFor();
    await expectStaysWhole(page, ui, () => page.evaluate(() => scrollTo(0, 2060 - innerHeight)));
  }));
  it("글을 쳐 목록이 짧아지며 뒤집혀도 다시 켜지지 않는다", () => withPage(async (page) => {
    const opener = page.getByRole("combobox", { name: "도시" });
    await opener.evaluate((node) => { Object.assign(node.closest('[data-ui="select"]').style, { position: "fixed", bottom: "120px", left: "300px", width: "200px", zIndex: 1 }); });
    await opener.click();
    await slot(page, "select-panel").waitFor();
    await expectStaysWhole(page, "select-panel", () => page.keyboard.insertText("도시 11"));
  }, { query: "long=1" }));

  it("로딩 덮개가 켜지고 꺼지는 동안 덮인 면의 색이 깨지지 않는다", () => withPage(async (page) => {
    // 그래픽 가속이 없는 Chrome은 뒤를 흐리는 면에 마스크가 걸리면 하늘색으로 그린다.
    const broken = async () => { const shot = await shootFace(page, slot(page, "loading-overlay")); return Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index)).filter(([red, green, blue]) => red < 20 && green > 235 && blue > 235).length; };
    await page.evaluate(() => addEventListener("animationstart", ({ target, animationName }) => {
      if (target.dataset?.ui !== "loading-overlay") return;
      const animation = target.getAnimations().find((one) => one.animationName === animationName);
      animation.pause();
      animation.currentTime = animation.effect.getComputedTiming().duration * (animationName === "dither-fade" ? 0.5 : 0.25);
      window.held = animation;
    }));
    for (const name of ["dither-fade", "dither-fade-out"]) {
      await button(page, "불러오기").click();
      await page.waitForFunction((name) => window.held?.animationName === name, name);
      expect(await broken(), name).toBe(0);
      await page.evaluate(() => window.held.finish());
    }
  }, { query: "long=1" }));

  /** 여는 법과, 온 면에서 켜지는 것. 뒤의 셋은 떠 있지 않지만 같은 움직임을 쓴다. */
  const FADING = {
    "토스트": [(page) => button(page, "토스트").click(), '[data-ui="toast"]'],
    "액션 토스트": [(page) => button(page, "액션 토스트").click(), '[data-ui="action-toast"]'],
    "툴팁": [(page) => button(page, "툴팁").hover(), '[data-ui="tooltip"]'],
    "물음표 도움말": [(page) => slot(page, "info-tooltip").hover(), '[data-ui="info-tooltip-content"]'],
    "명령 팔레트": [(page) => button(page, "명령").click(), '[data-ui="command-palette"]'],
    "스피드 다이얼": [(page) => button(page, "더하기").click(), '[data-ui="speed-dial"] .ui-motion-rise'],
    "로딩 덮개": [(page) => button(page, "불러오기").click(), '[data-ui="loading-overlay"]'],
    "차트 도움말": [(page) => slot(page, "chart-marks").hover(), '[data-ui="chart-tooltip"]'],
    "맨 아래로": [(page) => slot(page, "chat-message-list").locator(".ui-scrollbar").evaluate((node) => { node.scrollTop = 0; }), '[data-ui="chat-scroll-button"]'],
    "새 메시지": [(page) => button(page, "받기").click(), '[data-ui="chat-message"]:nth-child(2)'],
    "새 태그": [async (page) => { await page.getByRole("textbox", { name: "태그" }).fill("협재"); await page.keyboard.press("Enter"); }, '[data-ui="tag-input"] > [data-ui="chip"]:nth-of-type(2)'],
    "기간의 띠": [async (page) => {
      await button(page, "기간").click();
      for (const day of ["14", "18"]) await slot(page, "picker-day").getByText(day, { exact: true }).first().click();
    }, '[data-ui="picker-day"]:not(:has([data-selected])) > span[aria-hidden]:not([data-ui])'],
  };
  const fadingQuery = (name) => (/물음표|명령|스피드/.test(name) ? "shell=1" : /차트|맨 아래|로딩/.test(name) ? "long=1" : "");
  it.each(["스피드 다이얼", "차트 도움말", "맨 아래로"])("%s: 다 켜지기 직전에 그림자까지 모두 켜져 있다", (name) => withPage(async (page) => {
    const [show, selector] = FADING[name];
    await page.waitForTimeout(900);
    await show(page);
    const target = page.locator(selector).first();
    await target.waitFor();
    const run = (progress) => target.evaluate((node, at) => {
      const own = node.getAnimations().find(({ animationName }) => /^dither-(fade|spread)$/.test(animationName));
      own.pause();
      const { delay, duration } = own.effect.getComputedTiming();
      own.currentTime = delay + duration * at;
      // 옆에서 함께 켜지는 것이 사진에 섞이지 않게 한다.
      for (const other of document.getAnimations()) if (other !== own) other.pause();
    }, progress);
    const box = await target.boundingBox();
    const shot = async (progress) => { await run(progress); return shootClip(page, { x: box.x, y: box.y, width: box.width + SHADE, height: box.height + SHADE }); };
    const [part, before, after] = [await shot(0.5), await shot(0.91), await shot(0.99)];
    const apart = Array.from({ length: before.width * before.height }, (_, index) => index).filter((index) => isSeen(pixel(before, index), pixel(after, index))).map((index) => [index % before.width, Math.floor(index / before.width)]);
    expect(apart.length, `크기 ${[before.width, before.height]}, 달라진 자리 ${JSON.stringify(apart.slice(0, 200))}`).toBe(0);
    /** 면 아래로 비치는 그림자만 센다. 스피드 다이얼은 상자를 두 칸 넓혀 두었다. */
    const below = (image) => { const from = Math.ceil(box.height) + (name === "스피드 다이얼" ? -7 : 1); const strip = new PNG({ width: image.width, height: image.height - from }); PNG.bitblt(image, strip, 0, from, image.width, image.height - from, 0, 0); return strip; };
    if (SHADE > 0) expect(countChanged(below(part), below(after), isSeen), "그림자도 일부만 켜진 장면을 거친다").toBeGreaterThan(20);
  }, { query: fadingQuery(name) }));

  it.each(Object.keys(FADING))("%s: 한 번에 나타나지 않고 일부만 켜진 장면을 거친다", (name) => withPage(async (page) => {
    const [show, selector] = FADING[name];
    await page.waitForTimeout(900);
    // 첫 장면은 맞고 다음 장면부터 통째로 보인 적이 있다. 느리게 돌려 몇 장면 흐르게 두고 찍는다.
    await page.evaluate((selector) => {
      // 장면마다 지켜보면 느린 기계에서는 보기 전에 끝난다.
      addEventListener("animationstart", ({ target, animationName }) => {
        if (window.slowed || !/^dither-(fade|arrive|spread)$/.test(animationName) || !target.matches(selector)) return;
        const animation = target.getAnimations().find((one) => one.animationName === animationName);
        const { delay, duration } = animation.effect.getComputedTiming();
        animation.playbackRate = 0.02;
        animation.currentTime = delay + duration * 0.35;
        window.slowed = animation;
      });
    }, selector);
    await show(page);
    await page.waitForFunction(() => window.slowed);
    const target = page.locator(selector).first();
    const during = await shootFace(page, target);
    expect(await page.evaluate(() => window.slowed.effect.getComputedTiming().progress)).toBeLessThan(0.7);
    await target.evaluate((node) => { for (const animation of node.getAnimations({ subtree: true })) if (animation.effect.getComputedTiming().endTime !== Infinity) animation.finish(); });
    const missing = countChanged(during, await shootFace(page, target), isSeen) / (during.width * during.height);
    expect(missing, "아직 켜지지 않은 픽셀").toBeGreaterThan(0.1);
    expect(missing, "아직 켜지지 않은 픽셀").toBeLessThan(0.95);
  }, { query: fadingQuery(name) }));

  it("메뉴와 선택칸에서 짚은 줄은 바로 칠하고, 떠난 줄에서만 흩어진다", () => withPage(async (page) => {
    const read = (row) => row.evaluate((node) => getComputedStyle(node).getPropertyValue("--dither-lit"));
    await page.evaluate(() => { window.left = []; addEventListener("transitionrun", ({ target, propertyName }) => { if (propertyName === "--dither-lit") window.left.push(target); }); });
    /** 흩어지기 시작한 횟수. */
    const scattered = (row) => row.evaluate((node) => window.left.filter((one) => one === node).length);
    await button(page, "메뉴").click();
    for (const role of ["menuitem", "option"]) {
      const [first, second] = [page.getByRole(role).nth(0), page.getByRole(role).nth(2)];
      await expect.poll(() => first.evaluate((node) => node.parentElement.getAnimations({ subtree: true }).filter(({ timeline }) => timeline === document.timeline).length)).toBe(0);
      await first.hover();
      expect(await read(first), `${role} 짚은 줄`).toBe("1");
      await second.hover();
      expect(await read(second), `${role} 옮겨 간 줄`).toBe("1");
      await expect.poll(() => scattered(first), `${role} 떠난 줄`).toBeGreaterThan(0);
      expect([await scattered(first), await scattered(second)], `${role} 짚을 때는 흩어지지 않는다`).toEqual([1, 0]);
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
    const late = {};
    while (performance.now() - start < 1600) {
      while (performance.now() - start >= waiting[0]) { late[waiting[0]] = performance.now() - start - waiting[0]; add(waiting.shift()); }
      await new Promise(requestAnimationFrame);
      for (const chip of box.children) {
        const { maskImage, maskSize } = getComputedStyle(chip);
        frames[chip.textContent].push(maskImage !== "none" && !maskSize.endsWith("100% 100%") && !maskSize.endsWith("calc(100%) 100%"));
      }
    }
    // 장면이 밀려 늦게 들어온 것은 경계를 넘었을 수 있어 뺀다.
    return Object.entries(frames).filter(([at]) => late[at] < 50 || Number(at) > 700).map(([at, cuts]) => [Number(at), cuts.some(Boolean), cuts.some((isCut, index) => isCut && cuts[index - 1] === false)]);
  });
  expect(seen.length).toBeGreaterThan(1);
  expect(seen).toEqual(seen.map(([at]) => [at, at > 700, false]));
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

it("짧은 버튼에서도 물결이 도중에 빠져나가지 않는다", () => withPage(async (page) => {
  const short = page.locator('[data-ui="button"][data-variant="primary"]').first();
  await short.evaluate((node) => { node.textContent = ""; node.style.cssText = "width: 44px; min-width: 0; padding: 0; transition: none"; });
  const before = await shootFace(page, short);
  await short.evaluate((node) => node.style.setProperty("--dither-ring", "0.6"));
  expect(countChanged(before, await shootFace(page, short), isSeen)).toBeGreaterThan(300);
}));

it.each([["progress", "--progress-value"], ["rating", "--rating-value"]])("오른쪽에서 왼쪽으로 쓰는 화면에서는 %s가 오른쪽부터 찬다", (name, value) => withPage(async (page) => {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
  const target = slot(page, name).first();
  const face = name === "rating" ? slot(page, "rating-star-fill").first() : target;
  const shot = async (at) => { await target.evaluate((node, [key, to]) => node.style.setProperty(key, to), [value, at]); return shootFace(page, face); };
  /** 채워진 픽셀이 모인 자리(0은 왼쪽 끝, 1은 오른쪽 끝). */
  const filled = async () => {
    const [empty, part] = [await shot("0"), await shot("0.5")];
    const found = Array.from({ length: part.width * part.height }, (_, index) => index).filter((index) => isSeen(pixel(empty, index), pixel(part, index)));
    return found.reduce((sum, index) => sum + (index % part.width), 0) / found.length / part.width;
  };
  const usual = await filled();
  await target.evaluate((node) => { node.dir = "rtl"; });
  expect(await filled()).toBeGreaterThan(usual + 0.05);
}, { query: name === "rating" ? new URLSearchParams({ face: "페이지", only: "states" }) : "" }));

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
  const dyed = async (target) => { const shot = await shootFace(page, target); return countChanged(shot, shot, ([red, green, blue]) => blue - green > 40 && blue > red) / (shot.width * shot.height); };
  for (const [name, ui] of [["체크박스", "checkbox"], ["스위치", "switch"]]) {
    const target = page.getByRole("checkbox", { name, exact: true });
    const face = target.locator(`xpath=following-sibling::*[@data-ui="${ui}"]`);
    expect(await dyed(face), `끈 ${name}`).toBeLessThan(0.05);
    // 입력칸은 1px이거나 면을 덮고 있어, 보이는 면의 자리를 누른다.
    await face.click({ force: true });
    await page.mouse.move(1190, 1090);
    expect(await dyed(face), `켠 ${name}`).toBeGreaterThan(0.4);
  }
  await button(page, "접는 영역").click();
  await page.getByRole("textbox", { name: "이름" }).focus();
  expect(await page.evaluate(() => [...window.moving])).toEqual([]);
}, { reducedMotion: "reduce" }));
