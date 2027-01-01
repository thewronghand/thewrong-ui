import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, focusByKeyboard, holdAnimation, isSeen, pixel, readWorstContrast, shoot, shootClip, shootWithoutText, toBytes } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1100, height: 1300 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/resol.html?${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const STILL = { reducedMotion: "reduce" };
const MODES = ["light", "dark"];
const button = (page, name) => page.getByRole("button", { name, exact: true });
const slot = (page, name) => page.locator(`[data-ui="${name}"]`);
const part = (page, name) => page.locator(`[data-part="${name}"]`);
const read = (target, name, pseudo) => target.evaluate((node, [key, of]) => getComputedStyle(node, of).getPropertyValue(key), [name, pseudo]);
/** 끝이 있는 움직임이 모두 끝날 때까지 기다린다. 느린 기계에서는 정해진 시간으로 모자란다. */
const settle = (page) => page.evaluate(async () => {
  const isMoving = ({ timeline, playState, effect }) => timeline === document.timeline && playState === "running" && effect.getComputedTiming().endTime !== Infinity;
  do for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
  while (document.getAnimations().some(isMoving));
});
/** 나는 틀(`body::after`)이나 모달의 틀(`html::after`)이 놓인 자리. 보이지 않으면 비운다. */
const frame = (page, owner = "body") => page.evaluate((name) => {
  const { opacity, left, top, width, height } = getComputedStyle(document.querySelector(name), "::after");
  return Number(opacity) < 0.05 || width === "auto" || Number.parseFloat(width) === 0 ? null : [left, top, width, height].map(Number.parseFloat);
}, owner);
const around = async (target, gap) => { const { x, y, width, height } = await target.boundingBox(); return [x - gap, y - gap, width + 2 * gap, height + 2 * gap]; };
const expectFrame = async (page, target, gap = 7) => {
  await expect.poll(async () => {
    const [drawn, wanted] = [await frame(page), await around(target, gap)];
    return drawn && Math.max(...drawn.map((value, index) => Math.abs(value - wanted[index])));
  }).toBeLessThan(1);
};
/**
 * `press`(누름이나 올림의 이벤트 이름)가 일어나고 `ms`가 지날 때까지 장면마다 `look`이 돌려준 값을 적는다. 비어 있으면(null) 적지 않는다.
 * 누르기 전에 기다려야 한다. 기다리지 않으면 누른 것이 먼저 닿아 재기가 끝나지 않는다. 적은 것은 `readRecord`로 받는다.
 */
const record = (page, press, ms, look) => page.evaluate(([source, limit, name]) => {
  const read = new Function(`return (${source})()`);
  let start = Infinity;
  addEventListener(name, () => { start = performance.now(); }, { capture: true, once: true });
  window.recorded = new Promise((resolve) => {
    const seen = [];
    const next = () => {
      const value = read();
      if (value !== null) seen.push(value);
      if (performance.now() - start > limit) resolve(seen); else requestAnimationFrame(next);
    };
    next();
  });
}, [String(look), ms, press]);
const readRecord = (page) => page.evaluate(() => window.recorded);
/**
 * 모달과 그 틀이 움직이는 도중을 잰다. 느린 기계에서는 0.3초 동안 장면이 하나도 그려지지 않을 수 있어, 흐르는 것을 지켜보지 않고 세워 둔 채 시각을 옮긴다.
 * 여닫기 전에 `pauseModals`로 세우고, `seekModals`로 모두 같은 시각(ms)에 놓는다. 틀이 옅어지는 것(`html`)은 `fadeTime`으로 따로 놓을 수 있다. `resumeModals`는 놓아준다.
 */
const pauseModals = (page) => page.evaluate(() => {
  window.pausing = Object.assign(document.createElement("style"), { textContent: '[data-ui="modal"], [data-ui="modal"]::before, html::after { animation-play-state: paused !important }' });
  document.head.append(window.pausing);
});
const seekModals = (page, time, fadeTime = time) => page.evaluate(([at, fadeAt]) => {
  for (const animation of document.getAnimations()) if (animation.timeline === document.timeline && animation.playState === "paused" && animation.effect.target.matches('html, [data-ui="modal"]')) animation.currentTime = animation.effect.target === document.documentElement ? fadeAt : at;
}, [time, fadeTime]);
const resumeModals = (page) => page.evaluate(() => { window.pausing.remove(); dispatchEvent(new Event("resume")); });
/** 모달이 `count`개이고 틀이 모두 다 펴질 때까지 기다린다. 느린 기계에서는 정해진 시간으로 모자란다. */
const settleModals = (page, count) => page.waitForFunction((wanted) => {
  const modals = [...document.querySelectorAll('[data-ui="modal"]')];
  return modals.length === wanted && modals.every((modal) => modal.getAnimations({ subtree: true }).every(({ animationName, playState }) => animationName !== "resol-edge-box" || playState === "finished"));
}, count);
const HAS_FRAME = 'CSS.supports("anchor-name: --a") && CSS.supports("transition-behavior: allow-discrete")';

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
  await page.evaluate((family) => { document.querySelector('style[data-of="resol"]').remove(); document.body.style.fontFamily = family; }, font);
  expect(await look()).toEqual(inside);
}, { query: `mode=${mode}` }));

describe("틀", () => {
  it("올린 버튼에서 옆 버튼으로 날아가고, 떠나면 사라진다", ({ skip }) => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) skip("CSS 앵커를 모르는 브라우저");
    expect(await frame(page)).toBeNull();
    const [one, other] = [button(page, "저장하기"), button(page, "미루기")];
    await one.hover();
    await expectFrame(page, one);
    const [from, to] = [await around(one, 7), await around(other, 7)];
    await record(page, "pointerover", 600, () => {
      const { left, top } = getComputedStyle(document.body, "::after");
      return [left, top].map(Number.parseFloat);
    });
    await other.hover();
    const seen = await readRecord(page);
    // 앵커가 옮겨 갈 때 자리를 전환하는 것은 Chromium뿐이다. 다른 브라우저에서는 곧바로 옮겨 앉는다.
    if (engine === "chromium") expect(seen.some(([x]) => x > from[0] + 5 && x < to[0] - 5), "사이를 지난다").toBe(true);
    for (const [, y] of seen) expect(Math.abs(y - from[1]), "위아래로 벗어나지 않는다").toBeLessThan(1);
    await expectFrame(page, other);
    await page.mouse.move(2, 2);
    await expect.poll(() => frame(page)).toBeNull();
  }));

  it("키보드 초점을 따라가고, 꺼진 버튼에는 나오지 않는다", ({ skip }) => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) skip("CSS 앵커를 모르는 브라우저");
    await focusByKeyboard(page, button(page, "미루기"));
    await expectFrame(page, button(page, "미루기"));
    const field = page.getByRole("textbox", { name: "이름", exact: true });
    await field.focus();
    await expectFrame(page, page.locator('[data-ui="input"]').filter({ has: field }).or(page.locator('input[data-ui="input"][aria-label="이름"]')).first());
    await field.blur();
    await button(page, "끈 버튼").hover({ force: true });
    await settle(page);
    expect(await frame(page)).toBeNull();
  }));

  it("모달과 함께 펼쳐지고 함께 사라진다", ({ skip }) => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) skip("CSS 앵커를 모르는 브라우저");
    /** 모달과 틀의 네 변이 어긋난 만큼. */
    const gap = () => page.evaluate(() => {
      const modal = document.querySelector('[data-ui="modal"]');
      const line = getComputedStyle(document.documentElement, "::after");
      const [down = 0, side = 0] = (getComputedStyle(modal).clipPath.match(/[\d.]+(?=%)/g) ?? []).map(Number);
      const { x, y, width, height } = modal.getBoundingClientRect();
      const [left, top, wide, tall] = [line.left, line.top, line.width, line.height].map(Number.parseFloat);
      const [moveX, moveY = 0] = line.translate.split(" ").map((value) => Number.parseFloat(value) / 100);
      const drawn = [left + wide * moveX + 3, top + tall * moveY + 3, wide - 6, tall - 6];
      const wanted = [x + width * side / 100, y + height * down / 100, width * (1 - side / 50), height * (1 - down / 50)];
      return Number(line.opacity) < 1 ? "옅음" : Math.max(...drawn.map((value, index) => Math.abs(value - wanted[index])));
    });
    await pauseModals(page);
    await button(page, "모달").click();
    await slot(page, "modal").waitFor();
    for (const time of [20, 60, 120, 180, 240]) {
      await seekModals(page, time);
      expect(await gap(), `열고 ${time}ms`).toBeLessThan(6);
    }
    await resumeModals(page);
    await settleModals(page, 1);
    await pauseModals(page);
    await page.keyboard.press("Escape");
    await page.locator('[data-ui="modal"][data-closing]').waitFor({ state: "attached" });
    for (const time of [20, 60, 120, 180, 220]) {
      await seekModals(page, time);
      expect(await gap(), `닫고 ${time}ms`).toBeLessThan(6);
    }
    await resumeModals(page);
    await slot(page, "modal").waitFor({ state: "detached" });
    expect(await frame(page, "html")).toBeNull();
  }));

  it("겹친 모달을 닫아도 남은 모달에는 다시 펼쳐지지 않는다", ({ skip }) => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) skip("CSS 앵커를 모르는 브라우저");
    await button(page, "겹친 모달").click();
    await settleModals(page, 1);
    await button(page, "하나 더").click();
    await settleModals(page, 2);
    await expect.poll(() => frame(page, "html")).toBeNull();
    await pauseModals(page);
    await page.keyboard.press("Escape");
    await page.locator('[data-ui="modal"][data-closing]').waitFor({ state: "attached" });
    await seekModals(page, 120);
    expect(await frame(page, "html"), "닫히는 동안").not.toBeNull();
    await record(page, "resume", 1200, () => {
      const { opacity, width } = getComputedStyle(document.documentElement, "::after");
      const isShown = Number(opacity) > 0.05 && Number.parseFloat(width) > 0;
      return isShown && document.querySelectorAll('[data-ui="modal"]').length === 1 ? width : null;
    });
    await resumeModals(page);
    expect(await readRecord(page), "닫힌 뒤").toEqual([]);
    expect(await slot(page, "modal").count()).toBe(1);
  }, { query: "more=1" }));

  it.for([60, 140, 260])("모달이 열리는 도중(%ims)에 닫아도 틀이 옅어졌다 돌아오지 않는다", (time, { skip }) => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) skip("CSS 앵커를 모르는 브라우저");
    await pauseModals(page);
    await button(page, "모달").click();
    await slot(page, "modal").waitFor();
    await seekModals(page, time);
    await page.keyboard.press("Escape");
    await page.locator('[data-ui="modal"][data-closing]').waitFor({ state: "attached" });
    for (const after of [20, 120, 220]) {
      // 닫지 않았다면 옅어지고 있을 시각에 놓는다.
      await seekModals(page, after, time + after);
      expect(await frame(page, "html"), `닫고 ${after}ms`).not.toBeNull();
      expect(await read(page.locator("html"), "opacity", "::after")).toBe("1");
    }
  }));
  it("모달 위에 연 모달에도 틀이 둘러진다", ({ skip }) => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) skip("CSS 앵커를 모르는 브라우저");
    await button(page, "겹친 모달").click();
    await settleModals(page, 1);
    await pauseModals(page);
    await button(page, "하나 더").click();
    await expect.poll(() => slot(page, "modal").count()).toBe(2);
    // 다 펴져 모달을 둘러쌌고 아직 옅어지지 않은 때다.
    await seekModals(page, 230);
    const { width, height } = await slot(page, "modal").last().evaluate((modal) => modal.getBoundingClientRect().toJSON());
    const [, , wide, tall] = await frame(page, "html");
    expect(width).toBe(340);
    expect(Math.abs(wide - 6 - width)).toBeLessThan(1);
    expect(Math.abs(tall - 6 - height)).toBeLessThan(1);
  }, { query: "more=1" }));
  it("모달 위에 연 모달의 틀도 다 펴진 뒤 옅어지며 사라진다", ({ skip }) => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) skip("CSS 앵커를 모르는 브라우저");
    await button(page, "겹친 모달").click();
    await settleModals(page, 1);
    // 옅어지는 동안은 0.08초라 느린 기계에서는 장면이 하나도 없을 수 있다. 가운데에 세워 놓고 읽는다.
    await holdAnimation(page, "html", ["resol-edge-fade", "resol-edge-fade-again"], { at: 0.88 });
    await button(page, "하나 더").click();
    await page.waitForFunction(() => window.held);
    expect(Math.abs(Number(await read(page.locator("html"), "opacity", "::after")) - 0.5)).toBeLessThan(0.1);
  }, { query: "more=1" }));
  it("SpeedDial의 단추를 키보드로 옮기면 따라간다", ({ skip }) => withPage(async (page) => {
    if (!(await page.evaluate(HAS_FRAME))) skip("CSS 앵커를 모르는 브라우저");
    await slot(page, "speed-dial-trigger").focus();
    await page.keyboard.press("Enter");
    for (const name of ["사진", "글"]) {
      await expect.poll(() => page.evaluate(() => document.activeElement?.textContent)).toBe(name);
      await expectFrame(page, page.getByRole("menuitem", { name }).locator('[data-ui="speed-dial-action"]'));
      await page.keyboard.press("ArrowUp");
    }
  }));

  it("화면의 일부에만 입히면 날지 않고 제 테두리와 링이 알린다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const rest = await shoot(page, target);
    await target.hover();
    await settle(page);
    expect(await frame(page)).toBeNull();
    expect(countChanged(rest, await shoot(page, target), isSeen), "올림").toBeGreaterThan(200);
    await page.mouse.move(2, 2);
    await focusByKeyboard(page, target);
    await settle(page);
    expect(await frame(page)).toBeNull();
    expect(countChanged(rest, await shoot(page, target), isSeen), "초점").toBeGreaterThan(200);
  }, { query: "part=1" }));

  /** Firefox에서는 Playwright가 손가락만 있는 기기를 흉내 내지 못한다. */
  it.skipIf(engine === "firefox")("터치로 누른 뒤에는 남지 않는다", () => withPage(async (page) => {
    await button(page, "저장하기").tap();
    await settle(page);
    expect(await frame(page)).toBeNull();
  }, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 900 } }));
});

describe("누름", () => {
  it("버튼과 글이 점으로 흩어졌다 돌아오고, 잇달아 눌러도 처음부터 다시 흩어진다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    const running = () => target.evaluate((node) => node.getAnimations().map(({ animationName }) => animationName).find((name) => name?.startsWith("resol-tap")));
    await holdAnimation(page, '[data-ui="button"]', ["resol-tap-a", "resol-tap-b"], { at: 0.3 });
    await target.click();
    await page.waitForFunction(() => window.held);
    expect(await read(target, "mask-image")).toContain("radial-gradient");
    const first = await running();
    await target.click();
    expect([first, await running()].sort()).toEqual(["resol-tap-a", "resol-tap-b"]);
  }));
  it("꺼진 버튼은 눌러도 점 무늬를 얹지 않는다", () => withPage(async (page) => {
    const target = button(page, "끈 버튼");
    const { x, y, width, height } = await target.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    expect(await read(target, "content", "::after")).toBe("none");
    expect(await target.getAttribute("data-press")).toBeNull();
    await page.mouse.up();
  }));

  it("움직임을 줄이면 흩어지지 않는다", () => withPage(async (page) => {
    const target = button(page, "저장하기");
    await target.hover();
    await page.mouse.down();
    expect(await read(target, "mask-image")).toBe("none");
    expect(await target.evaluate((node) => node.getAnimations().filter(({ animationName }) => animationName?.startsWith("resol-")).length)).toBe(0);
    await page.mouse.up();
  }, STILL));
});

const TABBED = [["버튼", 'button:text-is("미루기")'], ["입력칸", '[data-ui="input"]:has(> input[aria-label="이름"])', 'input[aria-label="이름"]'], ["스위치", '[data-ui="switch"]', 'input[aria-label="스위치"]']];
const IN_FACE = [["버튼", '[data-part="채운 면"] [data-ui="button"]'], ["체크박스", '[data-part="채운 면"] [data-ui="checkbox"]', 'input[aria-label="면 안의 체크"]'], ["스위치", '[data-part="채운 면"] [data-ui="switch"]', 'input[aria-label="면 안의 스위치"]']];
const IN_OTHER_MODE = [["버튼", '[data-part="반대 구역"] [data-ui="button"]'], ["체크박스", '[data-part="반대 구역"] [data-ui="checkbox"]', 'input[aria-label="구역의 체크"]'], ["스위치", '[data-part="반대 구역"] [data-ui="switch"]', 'input[aria-label="구역의 스위치"]'], ["오류인 입력칸", '[data-part="반대 구역"] [data-ui="input"]', 'input[aria-label="구역의 이름"]']];
/** `act`를 한 뒤에 요소의 네 변 모두, 변의 대부분에 걸쳐 바깥 8px부터 안쪽 4px 사이의 색이 대비 3:1을 넘게 바뀌는지 본다. */
async function expectMarked(page, target, act, message = "") {
  await target.scrollIntoViewIfNeeded();
  await settle(page);
  const before = await shoot(page, target, 8);
  await act();
  await settle(page);
  const after = await shoot(page, target, 8);
  const { width, height } = after;
  const isMarked = (x, y) => contrast(pixel(before, y * width + x), pixel(after, y * width + x)) > 3;
  const strip = Array.from({ length: 12 }, (_, index) => index);
  const share = (length, at) => { const inside = Array.from({ length: length - 16 }, (_, index) => index + 8); return inside.filter((along) => strip.some((away) => isMarked(...at(along, away)))).length / inside.length; };
  const sides = { 위: share(width, (along, away) => [along, away]), 아래: share(width, (along, away) => [along, height - 1 - away]), 왼쪽: share(height, (along, away) => [away, along]), 오른쪽: share(height, (along, away) => [width - 1 - away, along]) };
  for (const [side, marked] of Object.entries(sides)) expect(marked, `${message} ${side}`).toBeGreaterThan(0.9);
}
describe.each(MODES)("틀이 닿지 않는 곳 (%s)", (mode) => {
  it.each(TABBED)("다른 버튼에 커서를 둔 채 %s에 키보드로 들어가도 보인다", (_, face, control = face) => withPage(async (page) => {
    await button(page, "저장하기").hover();
    await expectMarked(page, page.locator(face).first(), () => focusByKeyboard(page, page.locator(control).first()));
  }, { query: `mode=${mode}` }));

  it.each(IN_FACE)("보낸 말풍선 안의 %s에 키보드로 들어가면 보인다", (_, face, control = face) => withPage(async (page) => {
    await expectMarked(page, page.locator(face).first(), () => focusByKeyboard(page, page.locator(control).first()));
  }, { query: `more=1&mode=${mode}` }));

  it.each(IN_OTHER_MODE)("페이지와 밝기가 반대인 구역 안의 %s에 키보드로 들어가면 보인다", (_, face, control = face) => withPage(async (page) => {
    await expectMarked(page, page.locator(face).first(), () => focusByKeyboard(page, page.locator(control).first()));
  }, { query: `more=1&mode=${mode}` }));

  it("페이지와 밝기가 반대인 구역 안의 버튼은 올려도 보인다", () => withPage(async (page) => {
    const target = page.locator(IN_OTHER_MODE[0][1]);
    await expectMarked(page, target, () => target.hover());
  }, { query: `more=1&mode=${mode}` }));

  it("보낸 말풍선과 토스트 안의 버튼은 올려도 보인다", () => withPage(async (page) => {
    const inBubble = page.locator(IN_FACE[0][1]);
    await expectMarked(page, inBubble, () => inBubble.hover(), "말풍선");
    await button(page, "info 물음").click();
    const inToast = slot(page, "action-toast").getByRole("button", { name: "답하기" });
    await page.mouse.move(2, 2);
    await expectMarked(page, inToast, () => inToast.hover(), "토스트, 올림");
    await page.mouse.move(2, 2);
    await expectMarked(page, inToast, () => focusByKeyboard(page, inToast), "토스트, 초점");
  }, { query: `more=1&mode=${mode}` }));

  it.each([["토스트", "toast"], ["새 알림", "toast"], ["실패", "toast"], ["info 물음", "action-toast"], ["warning 물음", "action-toast"], ["danger 물음", "action-toast"]])("%s의 아이콘이 면에서 보인다", (name, ui) => withPage(async (page) => {
    await button(page, name).click();
    await settle(page);
    const [ink, face] = await toBytes(page, await slot(page, ui).evaluate((node) => [getComputedStyle(node.querySelector("svg")).color, getComputedStyle(node).backgroundColor]));
    expect(contrast(ink, face)).toBeGreaterThan(4.5);
  }, { query: `more=1&mode=${mode}` }));
});

describe.each([["왼쪽에서 오른쪽", ""], ["오른쪽에서 왼쪽", "&rtl=1"]])("%s 화면", (_, query) => {
  it("넘기는 장은 어느 장에 멈춰도 또렷하다", () => withPage(async (page) => {
    await slot(page, "carousel").scrollIntoViewIfNeeded();
    for (const name of ["하나", "둘", "셋", "둘", "하나"]) {
      const at = page.locator(`[data-slide="${name}"]`);
      await at.evaluate((node) => node.scrollIntoView({ behavior: "instant", block: "nearest", inline: "center" }));
      await expect.poll(() => at.evaluate((node) => [node.parentElement, node].flatMap((one) => { const { maskImage, filter } = getComputedStyle(one); return [maskImage, filter]; })), { message: name }).toEqual(["none", "none", "none", "none"]);
    }
  }, { query: `more=1${query}` }));

  it("드로어는 화면 안쪽 끝에 선이 있다", () => withPage(async (page) => {
    await button(page, "드로어").click();
    await slot(page, "drawer").waitFor();
    expect([await read(slot(page, "drawer"), "border-left-width"), await read(slot(page, "drawer"), "border-right-width")]).toEqual([expect.stringMatching(/^[1-9]/), "0px"]);
  }, { query }));
});

/** 멈춰 있을 때 막대의 가로줄에 칠해진 색. */
async function readBar(page, name, ui) {
  const box = await part(page, name).locator(`[data-ui="${ui}"]`).first().boundingBox();
  const shot = await shootClip(page, { x: Math.round(box.x), y: Math.round(box.y + box.height / 2), width: Math.round(box.width), height: 1 });
  return (share) => pixel(shot, Math.round((shot.width - 1) * share));
}
describe.each(MODES)("멈춘 값 (%s)", (mode) => {
  it.each([["처음", false], ["늘린 뒤", true]])("%s: 채움이 값까지 한 면이고 점이 남지 않는다", (_, isMoved) => withPage(async (page) => {
    if (isMoved) { await button(page, "늘리기").click(); await page.mouse.move(2, 2); }
    await settle(page);
    const [solid, track] = await toBytes(page, await page.evaluate(() => { const style = getComputedStyle(document.documentElement); return ["--resol-solid", "--resol-track"].map((name) => style.getPropertyValue(name).trim()); }));
    const near = (one, other) => one.every((value, channel) => Math.abs(value - other[channel]) <= 3);
    for (const [name, ui, filled, empty] of [["진행률", "progress", isMoved ? [0.03, 0.4, 0.77] : [0.03, 0.2, 0.37], isMoved ? [0.83] : [0.43, 0.9]], ["슬라이더", "slider", isMoved ? [0.03, 0.4, 0.7] : [0.03, 0.2, 0.33], isMoved ? [0.9] : [0.5, 0.9]], ["범위", "range-slider", isMoved ? [0.2, 0.5, 0.8] : [0.4, 0.5, 0.6], isMoved ? [0.03, 0.97] : [0.1, 0.9]]]) {
      const at = await readBar(page, name, ui);
      for (const share of filled) expect(near(at(share), solid), `${name} ${share} 채움 ${at(share)}`).toBe(true);
      for (const share of empty) expect(near(at(share), track), `${name} ${share} 빈 곳 ${at(share)}`).toBe(true);
    }
    const stars = await part(page, "별점").locator('[data-ui="rating-star-fill"]').evaluateAll((nodes) => nodes.map((node) => Number(getComputedStyle(node).getPropertyValue("--resol-lit"))));
    expect(stars).toEqual(isMoved ? [1, 1, 1, 1, 1] : [1, 1, 1, 0, 0]);
  }, { query: `mode=${mode}` }));
});

describe.each(MODES)("색 (%s)", (mode) => {
  it.each([["스위치", '[data-ui="switch"]', 'input[aria-label="스위치"]'], ["오류인 고르기", '[data-ui="select"][data-invalid]'], ["버튼", 'button:text-is("미루기")']])("%s에 키보드로 들어가면 보인다", (_, face, control = face) => withPage(async (page) => {
    const target = page.locator(face).first();
    await target.scrollIntoViewIfNeeded();
    const before = await shoot(page, target, 8);
    await focusByKeyboard(page, page.locator(control).first());
    await settle(page);
    const after = await shoot(page, target, 8);
    expect(countChanged(before, after, (one, other) => contrast(one, other) > 3)).toBeGreaterThan(after.width);
  }, { query: `mode=${mode}`, ...STILL }));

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
  it.each([["모달", "modal"], ["팝오버", "popover"], ["메뉴", "menu"], ["드로어", "drawer"], ["시트", "bottom-sheet"]])("%s: 다 열리면 점과 흐림이 남지 않는다", (name, ui) => withPage(async (page) => {
    await button(page, name).click();
    const panel = slot(page, ui);
    await panel.waitFor();
    await settle(page);
    expect(await panel.evaluate((node) => [node, ...node.children].flatMap((one) => { const { maskImage, filter } = getComputedStyle(one); return [maskImage, filter]; }).filter((value) => value !== "none"))).toEqual([]);
    expect(await read(panel, "opacity", "::after")).toBe("0");
  }));
  it("모달의 본문은 접히지 않고 화면 가운데에 놓인다", () => withPage(async (page) => {
    await button(page, "모달").click();
    const [modal, header] = [await slot(page, "modal").boundingBox(), await slot(page, "modal-header").boundingBox()];
    expect(modal.height - header.height).toBeGreaterThan(40);
    expect(Math.abs(modal.x + modal.width / 2 - 550)).toBeLessThan(1);
    expect(Math.abs(modal.y + modal.height / 2 - 650)).toBeLessThan(1);
  }, STILL));

  it("닫힌 토스트는 지워지기 전에도 보이지 않고 뒤를 가리지 않는다", () => withPage(async (page) => {
    await button(page, "토스트").click();
    const toast = slot(page, "toast");
    await settle(page);
    await page.evaluate("import('/src/components/toast/index.ts').then(({ toast }) => toast.dismiss())");
    await expect.poll(() => read(toast, "opacity"), { interval: 20 }).toBe("0");
    expect(await read(toast, "pointer-events")).toBe("none");
  }, { viewport: { width: 390, height: 900 } }));
  it("움직임을 줄이면 바로 열린다", () => withPage(async (page) => {
    await button(page, "모달").click();
    const panel = slot(page, "modal");
    await panel.waitFor();
    expect(await panel.evaluate((node) => [getComputedStyle(node).maskImage, getComputedStyle(node).clipPath])).toEqual(["none", "none"]);
    expect(await frame(page, "html")).toBeNull();
  }, STILL));
});

/** 고대비는 Chromium에서만 흉내 낼 수 있다. */
it.skipIf(engine !== "chromium").each(MODES)("고대비에서는 그림과 틀을 그리지 않는다 (%s)", (mode) => withPage(async (page) => {
  await button(page, "저장하기").hover();
  expect(await read(button(page, "저장하기"), "background-image")).toBe("none");
  expect(await read(page.locator("body"), "content", "::after")).toBe("none");
  expect(await read(slot(page, "tabs-list").first(), "--resol-solid")).toBe("");
}, { query: `mode=${mode}`, forcedColors: "active", ...STILL }));
