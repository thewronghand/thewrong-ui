import { PNG } from "pngjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  // 헤드리스는 스크롤바를 숨긴 채 뜬다.
  fixture = await startFixtureBrowser({ ignoreDefaultArgs: ["--hide-scrollbars"] });
}, 60000);
afterAll(() => fixture?.close());

/** 겹친 테마를 그리고 끝난 화면을 돌려준다. */
async function open(options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 800 }, ...options });
  await page.goto(`${fixture.base}tests/fixtures/theme-scope.html`);
  await page.waitForSelector("[data-ready]");
  return page;
}
const styleOf = (page, id, property) => page.locator(`#${id}`).evaluate((node, name) => getComputedStyle(node).getPropertyValue(name).trim(), property);

describe("겹친 테마", () => {
  it("가장 가까운 테마와 모드만 적용하고 바깥 테마의 값은 새지 않는다", async () => {
    const page = await open();
    const read = async (id) => ({
      primary: await styleOf(page, id, "--color-primary"),
      page: await styleOf(page, id, "--color-bg-page"),
      radius: await styleOf(page, id, "--radius-surface"),
      spacing: await styleOf(page, id, "letter-spacing"),
    });
    const base = { primary: "#7e43e4", page: "#ffffff", radius: "5px", spacing: "normal" };
    const dark = { ...base, page: "#111827" };
    const a = { primary: "#ff0000", page: "#fff0f0", radius: "20px", spacing: "3px" };
    const b = { primary: "#0000ff", page: "#ffffff", radius: "5px", spacing: "normal" };
    expect(await read("plain")).toEqual(base);
    expect(await read("dark")).toEqual(dark);
    expect(await read("dark-light")).toEqual(base);
    expect(await read("dark-light-dark")).toEqual(dark);
    expect(await read("a")).toEqual(a);
    expect(await read("a-dark")).toEqual({ ...a, page: "#200000" });
    expect(await read("a-dark-light")).toEqual(a);
    expect(await read("a-b")).toEqual(b);
    expect(await read("a-b-dark")).toEqual({ ...b, page: "#111827" });
    expect(await read("a-b-a")).toEqual(a);
    expect(await read("a-default")).toEqual(base);
    expect(await read("dark-a")).toEqual({ ...a, page: "#200000" });
    await page.close();
  });

  it("body로 나가는 모달과 메뉴도 감싼 테마를 쓰고, 테마가 없으면 요소를 더하지 않는다", async () => {
    const page = await open();
    await page.click("#open-menu");
    const menu = page.getByRole("menu");
    await menu.waitFor();
    expect(await menu.evaluate((node) => getComputedStyle(node).getPropertyValue("--color-primary").trim())).toBe("#ff0000");
    await page.keyboard.press("Escape");
    await page.click("#open-modal");
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    expect(await dialog.evaluate((node) => getComputedStyle(node).getPropertyValue("--color-bg-page").trim())).toBe("#200000");
    // 감싼 요소가 끼어도 포커스가 모달 안을 돈다.
    for (let count = 0; count < 4; count += 1) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest("[role=dialog]")))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    await page.click("#open-plain");
    await dialog.waitFor();
    expect(await dialog.evaluate((node) => node.closest("[data-theme]"))).toBeNull();
    await page.close();
  });
});

describe("테마가 바꾸는 모양", () => {
  it("새 variant는 테마의 색을 쓰고 비활성일 때는 흐린 색을 지킨다", async () => {
    const page = await open();
    expect(await styleOf(page, "brand", "background-color")).toBe("rgb(17, 34, 51)");
    expect(await styleOf(page, "brand", "height")).toBe("44px");
    expect(await styleOf(page, "brand-off", "background-color")).toBe(await styleOf(page, "primary-off", "background-color"));
    await page.hover("#brand");
    await expect.poll(() => styleOf(page, "brand", "background-color")).toBe("rgb(68, 85, 102)");
    await page.close();
  });

  it("아이콘은 글자색과 크기를 지키며 그림만 바뀐다", async () => {
    const page = await open();
    const icon = page.locator("#remove svg");
    const style = await icon.evaluate((node) => {
      const { width, color, backgroundColor, maskImage } = getComputedStyle(node);
      return { width, isPainted: color === backgroundColor, maskImage, line: getComputedStyle(node.firstElementChild).display };
    });
    expect(style).toMatchObject({ isPainted: true, line: "none" });
    expect(parseFloat(style.width)).toBeGreaterThan(8);
    expect(style.maskImage).toMatch(/^url\("data:image\/svg/);
    await page.close();
  });

  it("움직임을 끈 테마에서는 닫자마자 사라지고 화면 폭 조건은 그 폭에서만 맞는다", async () => {
    const page = await open();
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "still"));
    expect(await styleOf(page, "plain", "--text-base")).toBe("16px");
    await page.click("#open-plain");
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    // 라이브러리의 닫는 움직임은 200ms다.
    await page.getByRole("dialog").waitFor({ state: "detached", timeout: 150 });
    await page.setViewportSize({ width: 500, height: 800 });
    expect(await styleOf(page, "plain", "--text-base")).toBe("20px");
    await page.close();
  });

  it("앱이 등록한 아이콘은 그 그림이 있는 테마에서만 바뀐다", async () => {
    const page = await open();
    const look = (id) => page.locator(`#${id} svg`).evaluate((node) => ({ mask: getComputedStyle(node).maskImage.slice(0, 10), line: getComputedStyle(node.firstElementChild).display }));
    expect(await look("app-icon")).toEqual({ mask: "none", line: "inline" });
    expect(await look("app-icon-themed")).toEqual({ mask: 'url("data:', line: "none" });
    await page.close();
  });
});

describe("테마가 바꾸는 슬라이더", () => {
  const COLORS = { "255,0,0": "thumb", "0,255,0": "filled", "0,136,0": "filled-off", "0,0,255": "rest", "255,0,255": "mark" };
  /** 슬라이더의 한 줄에서 부품마다 시작과 끝 x를 읽는다. y는 위에서 잰 px다. */
  const parts = async (page, id, y = 12) => {
    const { data, width } = PNG.sync.read(await page.locator(`#${id}`).screenshot());
    const found = {};
    for (let x = 0; x < width; x += 1) {
      const start = (y * width + x) * 4;
      const name = COLORS[[...data.subarray(start, start + 3)].join()];
      if (name) found[name] = [found[name]?.[0] ?? x, x + 1];
    }
    return found;
  };

  it("폭 48px에서도 채움, 손잡이, 남은 트랙이 틈 없이 이어진다", async () => {
    const page = await open();
    expect(await parts(page, "slim")).toEqual({ filled: [0, 19], thumb: [19, 29], rest: [29, 48] });
    await page.focus("#slim");
    await page.keyboard.press("End");
    expect((await parts(page, "slim")).thumb).toEqual([38, 48]);
    await page.keyboard.press("Home");
    await page.locator("#slim").blur(); // 포커스 링이 옆의 트랙을 가린다.
    expect(await parts(page, "slim")).toEqual({ thumb: [0, 10], rest: [10, 48] });
    await page.close();
  });

  it("눈금과 값 툴팁은 손잡이의 가운데를 가리킨다", async () => {
    const page = await open();
    const center = ([start, end]) => (start + end) / 2;
    const mark = center((await parts(page, "slim", 0)).mark);
    const box = await page.locator("#slim").boundingBox();
    await page.mouse.move(box.x + mark, box.y + 12);
    await page.mouse.down();
    await page.mouse.up();
    // 1px이 2.6이라 브라우저마다 반올림이 1쯤 다르다.
    expect(Math.abs(Number(await page.locator("#slim").inputValue()) - 25)).toBeLessThanOrEqual(1);
    const tooltip = await page.locator('[data-ui="slider-tooltip"]').evaluate((node) => {
      const { left, width } = node.getBoundingClientRect();
      return left + width / 2;
    });
    await page.mouse.move(0, 0);
    expect(Math.abs(center((await parts(page, "slim")).thumb) - mark)).toBeLessThanOrEqual(1);
    expect(Math.abs(tooltip - box.x - mark)).toBeLessThanOrEqual(1);
    await page.close();
  });

  it("구간 슬라이더와 비활성도 같은 토큰을 쓰고, 안쪽 기본 테마에는 새지 않는다", async () => {
    const page = await open();
    expect(await parts(page, "slim-range")).toEqual({ rest: [0, 112], thumb: [20, 92], filled: [30, 82] });
    expect(await parts(page, "slim-range-off")).toMatchObject({ "filled-off": [30, 82] });
    expect(await parts(page, "slim-off")).toMatchObject({ "filled-off": [0, 19] });
    expect(await parts(page, "slim-default")).toEqual({});
    expect(await styleOf(page, "slim-default", "--slider-thumb-width")).toBe("16px");
    await page.close();
  });
});

// Firefox는 색과 얇기만 바꿀 수 있고, 헤드리스에서는 스크롤바가 자리를 차지하지 않는다.
describe.skipIf(engine === "firefox")("테마가 바꾸는 스크롤바", () => {
  /** 스크롤바의 굵기와, 가운데 세로줄에서 읽은 위아래 색. */
  const bar = async (page, id) => {
    const size = await page.locator(`#${id}`).evaluate((node) => node.offsetWidth - node.clientWidth);
    const { data, width } = PNG.sync.read(await page.locator(`#${id}`).screenshot());
    const at = (x, y) => [...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 3)].join();
    return { size, thumb: at(100 - size / 2, 12), corner: at(100 - size, 0), track: at(100 - size / 2, 80) };
  };

  it("굵기, 모서리, 색이 토큰을 따르고 안쪽 기본 테마에는 새지 않는다", async () => {
    const page = await open();
    expect(await bar(page, "slim-scroll")).toEqual({ size: 12, thumb: "255,0,0", corner: "255,0,0", track: "0,0,255" });
    expect(await bar(page, "slim-default-scroll")).toEqual({ size: 8, thumb: "107,114,128", corner: "255,255,255", track: "255,255,255" });
    await page.close();
  });

  it("고대비 모드에서도 막대가 보인다", async () => {
    const page = await open({ forcedColors: "active" });
    for (const id of ["slim-scroll", "slim-default-scroll"]) {
      const { thumb, track } = await bar(page, id);
      expect(thumb, id).not.toBe(track);
    }
    await page.close();
  });
});

describe("테마가 바꾸는 움직임과 상태 표시", () => {
  /** 다음 버튼을 누르고 멈출 때까지 지나간 스크롤 위치. */
  async function slide(page, name) {
    const carousel = page.getByRole("region", { name });
    const track = carousel.locator('[role="group"][tabindex="0"]');
    await track.evaluate((node) => {
      window.positions = [];
      node.addEventListener("scroll", () => window.positions.push(Math.round(node.scrollLeft)));
    });
    await carousel.getByRole("button", { name: "다음" }).click();
    await expect.poll(() => track.evaluate((node) => Math.round(node.scrollLeft))).toBe(216);
    // 넘어간 뒤에 스냅이 돌아오고, 멈춘 자리를 다른 슬라이드로 잘못 읽지 않는다.
    await page.waitForTimeout(250);
    expect(await track.evaluate((node) => [Math.round(node.scrollLeft), node.style.scrollSnapType])).toEqual([216, ""]);
    expect(await carousel.getByRole("button", { name: "다음" }).isDisabled()).toBe(true);
    return page.evaluate(() => window.positions);
  }

  it("--motion-steps를 정하면 그 횟수로 끊어 넘긴다", async () => {
    const page = await open();
    const positions = await slide(page, "끊어 넘기기");
    expect(positions.length).toBeGreaterThan(1);
    for (const position of positions) expect([54, 108, 162, 216]).toContain(position);
    await page.close();
  });

  it("움직임을 끈 테마와 움직임 감소 설정에서는 바로 넘긴다", async () => {
    const page = await open();
    expect(await slide(page, "바로 넘기기")).toEqual([216]);
    await page.close();
    const reduced = await open({ reducedMotion: "reduce" });
    expect(await slide(reduced, "끊어 넘기기")).toEqual([216]);
    await reduced.click("#open-toast");
    const place = reduced.locator("[data-rht-toaster] > div");
    await place.waitFor();
    expect(await place.evaluate((node) => getComputedStyle(node).transitionDuration)).toBe("0s");
    await reduced.close();
  });

  it("아이콘을 바꾼 테마에서도 체크를 풀면 표시가 사라진다", async () => {
    const page = await open();
    const checkbox = page.getByRole("checkbox", { name: "아이콘 테마 체크" });
    const mark = page.locator('[data-ui="checkbox"] [data-icon="check"]');
    const width = () => mark.evaluate((node) => Math.round(node.getBoundingClientRect().width));
    await expect.poll(width).toBe(0);
    await checkbox.check();
    await expect.poll(width).toBe(20);
    await checkbox.uncheck();
    await expect.poll(width).toBe(0);
    await page.close();
  });

  it("토스트는 종류별로 고를 수 있고 호출할 때 준 style을 지킨다", async () => {
    const page = await open();
    await page.click("#open-toast");
    const toast = page.locator('[data-ui="toast"][data-type="error"]');
    await toast.waitFor();
    expect(await toast.getByRole("status").textContent()).toBe("저장 실패");
    expect(await toast.evaluate((node) => [getComputedStyle(node).letterSpacing, node.style.opacity])).toEqual(["2px", "0.9"]);
    await toast.getByRole("button", { name: "닫기" }).click();
    await page.locator('[data-ui="toast"][data-closing]').waitFor({ state: "attached" });
    await toast.waitFor({ state: "detached" });
    await page.close();
  });
});
