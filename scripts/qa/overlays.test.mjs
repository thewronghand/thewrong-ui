import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

const MOBILE = { width: 390, height: 800 };
const DESKTOP = { width: 1000, height: 800 };

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());
// 실패한 테스트가 남긴 페이지가 화면을 계속 그려 다음 테스트를 늦추지 않게 한다.
afterEach(() => Promise.all(fixture.browser.contexts().map((context) => context.close())));

async function open(viewport, options) {
  const page = await fixture.browser.newPage({ viewport, ...options });
  // 멈춘 곳이 어디인지 오류에 남도록 테스트 제한 시간보다 짧게 기다린다.
  page.setDefaultTimeout(8000);
  await page.goto(`${fixture.base}tests/fixtures/overlays.html`);
  await page.waitForSelector("[data-ready]");
  // 화면을 그릴 때마다 대화상자의 자리를 적는다. 같은 자리는 한 번만 적는다.
  await page.evaluate(() => {
    window.places = [];
    const read = () => {
      const panel = document.querySelector('[role="dialog"]');
      if (panel) {
        const { left, top } = panel.getBoundingClientRect();
        const place = `${Math.round(left)},${Math.round(top)}`;
        if (window.places.at(-1) !== place) window.places.push(place);
      }
      requestAnimationFrame(read);
    };
    read();
  });
  return page;
}
const click = (page, name) => page.getByRole("button", { name, exact: true }).click();
/** 움직임이 멈출 때까지 기다렸다가 지나온 자리를 돌려주고 비운다. */
async function settle(page) {
  let last = -1;
  await expect.poll(async () => {
    const { length } = await page.evaluate(() => window.places);
    const isStill = length === last;
    last = length;
    return isStill;
  }, { interval: 200 }).toBe(true);
  return page.evaluate(() => window.places.splice(0).map((place) => place.split(",").map(Number)));
}
const boxOf = async (page) => {
  const { x, y, width, height } = await page.getByRole("dialog").boundingBox();
  return { x, y, right: x + width, bottom: y + height };
};
const root = (page) => page.getByRole("dialog").getAttribute("data-ui");

describe("모양", () => {
  it("Modal과 Drawer는 모바일 폭에서도 바텀시트로 바뀌지 않는다", async () => {
    const page = await open(MOBILE);
    await click(page, "멈춘 모달");
    // 움직이지 않는 테마에서도 처음 한 프레임은 시작 자리에 있다.
    await expect.poll(() => boxOf(page)).toMatchObject({ x: 16, right: 374 });
    const modal = await boxOf(page);
    expect(Math.round(modal.y)).toBe(Math.round(800 - modal.bottom));
    await page.keyboard.press("Escape");
    await click(page, "멈춘 드로어");
    await expect.poll(() => boxOf(page)).toEqual({ x: 90, y: 0, right: 390, bottom: 800 });
    await page.close();
  });

  it("BottomSheet는 넓은 화면에서도 시트이고 가운데에 놓인다", async () => {
    const page = await open(DESKTOP);
    await click(page, "멈춘 시트");
    await expect.poll(() => boxOf(page)).toMatchObject({ x: 180, right: 820, bottom: 832 });
    await page.close();
  });

  for (const [variant, name] of [["modal", "modal"], ["standard-modal", "modal"], ["drawer", "drawer"]])
    it(`ResponsiveOverlay ${variant}: 폭에 따라 바뀌고 입력하던 값과 포커스가 남는다`, async () => {
      const page = await open(DESKTOP);
      await click(page, `반응형 ${variant}`);
      expect(await root(page)).toBe(name);
      await page.getByLabel("메모").fill("남는 값");
      await page.setViewportSize(MOBILE);
      await expect.poll(() => root(page)).toBe("bottom-sheet");
      await expect.poll(() => boxOf(page)).toMatchObject({ x: 0, right: 390, bottom: 832 });
      await expect.poll(() => page.getByRole("dialog").evaluate((node) => getComputedStyle(node).opacity)).toBe("1");
      expect(await page.getByLabel("메모").inputValue()).toBe("남는 값");
      expect(await page.getByLabel("메모").evaluate((node) => node === document.activeElement)).toBe(true);
      await page.setViewportSize(DESKTOP);
      await expect.poll(() => root(page)).toBe(name);
      expect(await page.getByLabel("메모").inputValue()).toBe("남는 값");
      await page.close();
    });

  it("subView는 본문을 내려 읽은 뒤에도 본문 전체를 덮는다", async () => {
    const page = await open(DESKTOP);
    await click(page, "서브뷰 드로어");
    await click(page, "서브뷰 열기");
    const body = await page.locator('[data-ui="drawer-body"]').boundingBox();
    await expect.poll(() => page.locator('[data-ui="modal-sub-view"]').boundingBox()).toEqual(body);
    await page.keyboard.press("Escape");
    await page.locator('[data-ui="modal-sub-view"]').waitFor({ state: "detached" });
    expect(await page.getByRole("dialog").count()).toBe(1);
    await page.close();
  });
});

describe("모달 위의 확인", () => {
  // Safari는 버튼을 눌러도 포커스하지 않으므로 키보드로 누른다.
  const press = async (page, name) => {
    await page.getByRole("button", { name, exact: true }).focus();
    await page.keyboard.press("Enter");
  };
  const focused = (page) => page.evaluate(() => document.activeElement?.textContent);

  for (const place of ["앞", "뒤", "안"])
    it(`확인이 폼의 ${place}에 있어도 취소는 폼으로, 한꺼번에 닫으면 처음 버튼으로 포커스가 돌아간다`, async () => {
      const page = await open(DESKTOP);
      const opener = `확인이 ${place}에 있는 폼`;
      // 두 번째는 닫힌 기록이 남아 있어도 다시 연 폼으로 돌아가는지 본다.
      for (let round = 0; round < 2; round += 1) {
        await press(page, opener);
        await press(page, "그만두기");
        await expect.poll(() => focused(page)).toBe("계속 편집");
        await page.keyboard.press("Escape");
        await expect.poll(() => page.getByRole("dialog").count()).toBe(1);
        expect(await focused(page)).toBe("그만두기");
        await page.keyboard.press("Enter");
        await expect.poll(() => focused(page)).toBe("계속 편집");
        // 확인이 폼에 가려졌으면 누르지 못한다.
        await click(page, "버리기");
        await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
        expect(await focused(page)).toBe(opener);
      }
      await page.close();
    });

  for (const place of ["앞", "뒤"])
    for (const variant of ["full", "drawer"])
      it(`확인이 ${place}에 있는 ${variant} 서브뷰를 확인과 함께 닫으면 서브뷰를 연 버튼으로 포커스가 돌아간다`, async () => {
        const page = await open(DESKTOP);
        await press(page, `확인이 ${place}에 있는 ${variant} 서브뷰`);
        await press(page, "편집하기");
        await press(page, "그만두기");
        await click(page, "버리기");
        await page.locator('[data-ui="modal-sub-view"]').waitFor({ state: "detached" });
        await expect.poll(() => page.getByRole("dialog").count()).toBe(1);
        expect(await focused(page)).toBe("편집하기");
        await page.close();
      });
});

describe("움직임", () => {
  // 다섯 칸으로 나눈다. 여는 첫 칸은 누르자마자 옮긴다.
  it("--motion-steps를 정한 테마에서는 시트, 드로어, 날짜 시트가 끊어져 여닫힌다", async () => {
    const page = await open(MOBILE);
    for (const [name, axis] of [["끊는 시트", 1], ["끊는 드로어", 0], ["끊는 날짜", 1]]) {
      await click(page, name);
      const opened = (await settle(page)).map((place) => place[axis]);
      const size = await page.getByRole("dialog").evaluate((node, index) => [node.offsetWidth, node.offsetHeight][index], axis);
      const end = opened.at(-1);
      const steps = [0, 1, 2, 3, 4, 5].map((step) => end + (size * step) / 5);
      for (const place of opened) expect(steps.some((step) => Math.abs(step - place) <= 1), `${name} ${place}`).toBe(true);
      expect(opened.length, name).toBeGreaterThan(2);
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "detached" });
      const closed = (await settle(page)).map((place) => place[axis]);
      for (const place of closed) expect(steps.some((step) => Math.abs(step - place) <= 1), `${name} 닫기 ${place}`).toBe(true);
      expect(closed.length, name).toBeGreaterThan(1);
    }
    await page.close();
  });

  it("감싼 테마의 움직임을 따르고 바깥 페이지는 그대로다", async () => {
    const page = await open(MOBILE);
    await click(page, "멈춘 시트");
    expect((await settle(page)).length).toBeLessThanOrEqual(2);
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await click(page, "기본 시트");
    expect((await settle(page)).length).toBeGreaterThan(6);
    await page.close();
  });

  it("움직임 감소를 켜면 끊는 테마도 바로 바뀐다", async () => {
    const page = await open(MOBILE, { reducedMotion: "reduce" });
    for (const name of ["끊는 시트", "끊는 드로어"]) {
      await click(page, name);
      // 화면 밖에서 한 번 그린 뒤 제자리로 온다. 중간에 멈추는 칸은 없다.
      expect((await settle(page)).length, name).toBeLessThanOrEqual(2);
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "detached" });
      await settle(page);
    }
    await page.close();
  });

  /**
   * 닫은 순간부터 지워질 때까지 부품마다 닫는 움직임이 어디까지 갔는지(0~1), 되감긴 적이 있는지, 언제 지워졌는지 잰다.
   * `redraws`는 닫는 도중에 페이지를 다시 그릴 시각(ms)이다. 앱의 상태는 닫는 도중에도 바뀐다.
   */
  const closeAndTrace = (page, redraws = []) =>
    page.evaluate(async (times) => {
      const parts = [...document.querySelectorAll('[data-ui]:is([data-ui$="-backdrop"], [role="dialog"], [data-ui="modal-sub-view"])')];
      // 서브뷰가 열려 있으면 Escape는 서브뷰만 닫는다.
      const inner = parts.filter((part) => part.dataset.ui.startsWith("modal-sub-view"));
      const leaving = inner.length > 0 ? inner : parts;
      const seen = Object.fromEntries(leaving.map((part) => [part.dataset.ui, { reached: null, rewound: [], gone: null }]));
      document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      const start = performance.now();
      while (leaving.some((part) => part.isConnected) && performance.now() - start < 5000) {
        await new Promise(requestAnimationFrame);
        const now = performance.now() - start;
        if (now > times[0]) { times.shift(); window.redraw(); }
        for (const part of leaving) {
          const one = seen[part.dataset.ui];
          if (!part.isConnected) { one.gone ??= now; continue; }
          const move = part.getAnimations().find(({ animationName }) => animationName?.endsWith("-out"));
          if (!move) continue;
          const at = move.currentTime / move.effect.getTiming().duration;
          if (at < one.reached) one.rewound.push(`${Math.round(now)}ms에 ${one.reached}에서 ${at}`);
          one.reached = at;
        }
      }
      return seen;
    }, redraws);
  const LINGERING = [["오래 모달", ["modal-backdrop", "modal"]], ["오래 드로어", ["drawer-backdrop", "drawer"]], ["오래 시트", ["bottom-sheet-backdrop", "bottom-sheet"]], ["오래 full", ["modal-sub-view"]], ["오래 drawer", ["modal-sub-view-backdrop", "modal-sub-view"]]];
  const openLingering = async (page, name, parts) => {
    await click(page, name);
    if (parts.includes("modal-sub-view")) await click(page, "편집하기");
    for (const part of parts) await page.locator(`[data-ui="${part}"]`).waitFor();
    await settle(page);
  };

  it.each(LINGERING)("%s: 테마의 닫는 움직임이 더 길면, 도중에 다시 그려도 되감기지 않고 끝까지 보인 뒤에 지워진다", async (name, parts) => {
    const page = await open(DESKTOP);
    await openLingering(page, name, parts);
    const seen = await closeAndTrace(page, [100, 300, 500]);
    expect(Object.keys(seen)).toEqual(parts);
    for (const part of parts) {
      expect(seen[part].rewound, part).toEqual([]);
      // 마지막 화면과 지워지는 화면 사이의 몇 장면은 세지 못한다.
      expect(seen[part].reached, part).toBeGreaterThan(0.85);
      expect(seen[part].gone, part).not.toBe(null);
    }
    await page.close();
  });

  it("기본 테마의 모달은 백드롭이 먼저 지워져도 되감기지 않고 한 번에 닫힌다", async () => {
    const page = await open(DESKTOP);
    await openLingering(page, "기본 모달", ["modal-backdrop", "modal"]);
    const { modal } = await closeAndTrace(page);
    expect(modal.rewound).toEqual([]);
    expect(modal.reached).toBeGreaterThan(0);
    expect(modal.gone).not.toBe(null);
    await page.close();
  });

  it.each([["짧은 드로어", "drawer"], ["짧은 시트", "bottom-sheet"]])("%s: 테마의 닫는 움직임이 더 짧고 끝난 모습을 붙들지 않아도 다시 보이지 않는다", async (name, part) => {
    const page = await open(DESKTOP);
    await openLingering(page, name, [part]);
    const opacities = await page.evaluate(async (selector) => {
      const panel = document.querySelector(selector);
      const seen = [];
      document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      while (panel.isConnected) {
        await new Promise(requestAnimationFrame);
        if (panel.isConnected) seen.push(Number(getComputedStyle(panel).opacity));
      }
      return seen;
    }, `[data-ui="${part}"]`);
    expect(opacities.at(-1)).toBe(0);
    expect(opacities.every((opacity, index) => index === 0 || opacity <= opacities[index - 1])).toBe(true);
    await page.close();
  });

  it.each(LINGERING)("%s: 움직임 감소를 켜면 테마가 요소와 가상 요소에 넣은 닫는 움직임을 기다리지 않는다", async (name, parts) => {
    const page = await open(DESKTOP, { reducedMotion: "reduce" });
    await openLingering(page, name, parts);
    const seen = await closeAndTrace(page);
    expect(Object.keys(seen)).toEqual(parts);
    for (const part of parts) {
      expect(seen[part].gone, part).not.toBe(null);
      expect(seen[part].gone, part).toBeLessThan(600);
    }
    await page.close();
  });

  it("닫히는 동안 다시 열면 되살아나 누를 수 있고, 다시 닫을 수 있다", async () => {
    const page = await open(DESKTOP);
    for (const [name, parts] of LINGERING.slice(0, 3)) {
      await openLingering(page, name, parts);
      const isSame = await page.evaluate(async ([opener, part]) => {
        const panel = document.querySelector(`[data-ui="${part}"]`);
        document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await new Promise((done) => setTimeout(done, 100));
        [...document.querySelectorAll("button")].find((button) => button.textContent === opener).click();
        await new Promise((done) => setTimeout(done, 1200));
        return panel.isConnected && !panel.inert && !panel.hasAttribute("data-closing") && getComputedStyle(panel).opacity === "1";
      }, [name, parts[1]]);
      expect(isSame, name).toBe(true);
      await page.keyboard.press("Escape");
      for (const part of parts) await page.locator(`[data-ui="${part}"]`).waitFor({ state: "detached" });
    }
    await page.close();
  });

  it("닫는 전환이 끝난 뒤 닫히는 도중에 다시 열어도 닫힌 모습이 남지 않는다", async () => {
    const page = await open(DESKTOP);
    await openLingering(page, "흐려지는 드로어", ["drawer"]);
    const seen = await page.evaluate(async () => {
      const panel = document.querySelector('[data-ui="drawer"]');
      document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      while (!panel.getAnimations().some((animation) => animation.transitionProperty === "filter")) await new Promise(requestAnimationFrame);
      await panel.getAnimations().find((animation) => animation.transitionProperty === "filter").finished;
      const wasLeaving = panel.isConnected && panel.hasAttribute("data-closing");
      [...document.querySelectorAll("button")].find((button) => button.textContent === "흐려지는 드로어").click();
      await new Promise((done) => setTimeout(done, 800));
      return { wasLeaving, isSame: panel.isConnected, filter: getComputedStyle(panel).filter };
    });
    expect(seen).toEqual({ wasLeaving: true, isSame: true, filter: "none" });
    await page.close();
  });

  it("덜 끌고 놓으면 테마에 맞게 돌아가고, 끝까지 끌면 닫힌다", async () => {
    const page = await open(MOBILE);
    const drag = async (distance) => {
      const handle = await page.locator('[data-ui="bottom-sheet-handle"]').boundingBox();
      await page.mouse.move(195, handle.y + 2);
      await page.mouse.down();
      await page.mouse.move(195, handle.y + 2 + distance, { steps: 8 });
      // 화면이 느리게 그려져도 시트가 손을 따라온 뒤에 놓는다.
      await expect.poll(async () => (await page.locator('[data-ui="bottom-sheet-handle"]').boundingBox()).y).toBeGreaterThan(handle.y + distance / 4);
      await page.waitForTimeout(150); // 튕긴 것으로 보지 않게 멈춘 뒤에 놓는다.
      await page.evaluate(() => window.places.splice(0));
      await page.mouse.up();
    };
    for (const [name, isExpected] of [["끊는 시트", (count) => count > 2 && count <= 6], ["멈춘 시트", (count) => count <= 2], ["기본 시트", (count) => count > 6]]) {
      await click(page, name);
      const home = (await settle(page)).at(-1);
      await drag(90);
      const back = await settle(page);
      expect(back.at(-1), name).toEqual(home);
      expect(isExpected(back.length), `${name} ${back.length}`).toBe(true);
      // 본문이 선택되면 Safari에서 다음에는 시트 대신 선택한 글자가 끌린다.
      expect(await page.evaluate(() => String(getSelection())), name).toBe("");
      await drag(140);
      await page.getByRole("dialog").waitFor({ state: "detached" });
      await settle(page);
    }
    await page.close();
  });

  it("대화의 맨 아래로도 끊어 내려가고, 버튼의 로딩은 감싼 테마의 곡선으로 돈다", async () => {
    const page = await open(DESKTOP);
    const log = page.getByRole("log");
    // 처음 그린 뒤 바닥으로 내려가기 전에 올리면 다시 끌려 내려간다.
    await expect.poll(() => log.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await log.evaluate((node) => { node.scrollTop = 0; });
    await page.getByRole("button", { name: "맨 아래로" }).waitFor();
    await log.evaluate((node) => {
      window.tops = [];
      node.addEventListener("scroll", () => window.tops.push(Math.round((node.scrollTop / (node.scrollHeight - node.clientHeight)) * 100)));
    });
    await click(page, "맨 아래로");
    await expect.poll(() => page.evaluate(() => window.tops.at(-1))).toBe(100);
    expect(await page.evaluate(() => window.tops)).toEqual([20, 40, 60, 80, 100]);
    const easing = (name) => page.getByRole("button", { name }).locator("svg").evaluate((node) => getComputedStyle(node).animationTimingFunction);
    expect(await easing("끊는 로딩")).toBe("steps(8)");
    expect(await easing("기본 로딩")).toBe("linear");
    await page.close();
  });

  // 화면 배율은 Chromium만 띄울 때 정할 수 있다. 페이지의 deviceScaleFactor로는 스크롤 자리가 소수점이 되지 않는다.
  it.runIf(engine === "chromium")("높이가 소수점으로 떨어지는 화면 배율에서도 끊어 내려가면 바닥에 닿는다", async ({ onTestFinished }) => {
    const scaled = await startFixtureBrowser({ args: ["--force-device-scale-factor=1.75"] });
    onTestFinished(() => scaled.close());
    const page = await scaled.browser.newPage({ viewport: null });
    page.setDefaultTimeout(8000);
    await page.goto(`${scaled.base}tests/fixtures/overlays.html`);
    await page.waitForSelector("[data-ready]");
    // 배율과 높이는 반올림한 두 높이의 차이가 실제 바닥보다 작아지는 짝이다. 내용이 더 바뀌면 다른 코드가 바닥을 맞추므로 그대로 둔다.
    const log = page.getByRole("log");
    await expect.poll(() => log.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await log.evaluate((node) => {
      node.querySelector("ul").append(Object.assign(document.createElement("li"), { textContent: "마지막 답변", style: "height: 80.9px" }));
      node.scrollTop = 0;
    });
    const button = page.getByRole("button", { name: "맨 아래로" });
    await button.click();
    await button.waitFor({ state: "detached" });
    await page.waitForTimeout(400);
    expect(await log.evaluate((node) => { const before = node.scrollTop; node.scrollTop = node.scrollHeight; return node.scrollTop - before; })).toBe(0);
  });

  it("끊어 내려가는 동안 답변이 길어져도 바닥까지 가고 계속 따라간다", async () => {
    const page = await open(DESKTOP);
    const log = page.getByRole("log");
    await expect.poll(() => log.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await log.evaluate((node) => { node.scrollTop = 0; });
    const button = page.getByRole("button", { name: "맨 아래로" });
    await button.waitFor();
    await button.evaluate((node) => {
      const list = document.querySelector('[role="log"] ul');
      const grow = () => { list.append(Object.assign(document.createElement("li"), { textContent: "이어지는 답변", style: "height: 80px" })); };
      node.click();
      let count = 0;
      const timer = setInterval(() => { grow(); if ((count += 1) === 20) { clearInterval(timer); window.isGrown = true; } }, 30);
    });
    await page.waitForFunction(() => window.isGrown);
    await expect.poll(() => log.evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop)).toBeLessThanOrEqual(1);
    // 높이는 반올림한 값이라 엔진에 따라 1px까지 어긋난다. 더 내려갈 곳이 없는지는 직접 내려 본다.
    expect(await log.evaluate((node) => { const before = node.scrollTop; node.scrollTop = node.scrollHeight; return node.scrollTop - before; })).toBe(0);
    expect(await button.count()).toBe(0);
    await page.close();
  });
});
