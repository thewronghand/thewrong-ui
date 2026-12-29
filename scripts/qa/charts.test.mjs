import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;

beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 30000);

afterAll(() => fixture?.close());

/** 이름이 같은 구역을 새 페이지에서 연다. */
async function withSection(name, run, options = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 700, height: 2600 }, reducedMotion: "reduce", ...options });
  try {
    await page.goto(`${fixture.base}tests/fixtures/charts.html`);
    const section = page.getByRole("region", { name, exact: true });
    await section.waitFor();
    await run(section, page);
  } finally {
    await page.close();
  }
}
/** 툴팁은 차트 밖(document.body)에 그린다. */
const tooltip = (page) => page.locator("[data-ui=chart-tooltip]");

describe("값 읽기", () => {
  it("짚은 칸의 모든 계열을 보이고 벗어나면 닫는다", () => withSection("막대", async (section, page) => {
    const box = await section.getByRole("img").boundingBox();
    await page.mouse.move(box.x + box.width * 0.3, box.y + 50);
    await expect.poll(() => tooltip(page).innerText()).toMatch(/2월\s+매출\s+1,380\s+비용\s+940/);
    await page.mouse.move(box.x + box.width * 0.99, box.y + 50);
    await expect.poll(() => tooltip(page).innerText()).toMatch(/4월\s+매출\s+1,590\s+비용\s+–/);
    await page.mouse.move(5, 5);
    await expect.poll(() => tooltip(page).count()).toBe(0);
  }));

  it("방향키, Home, End로 옮기고 스크린리더에 읽어 준다", () => withSection("선", async (section, page) => {
    await section.getByRole("img").focus();
    const live = section.locator("[aria-live]");
    const steps = [["ArrowRight", "1월: 매출 1,240, 비용 890"], ["ArrowRight", "2월: 매출 1,380, 비용 940"], ["End", "4월: 매출 1,590, 비용 –"], ["ArrowRight", "4월: 매출 1,590, 비용 –"], ["ArrowLeft", "3월: 매출 1,120, 비용 1,210"], ["Home", "1월: 매출 1,240, 비용 890"]];
    for (const [key, text] of steps) {
      await page.keyboard.press(key);
      await expect.poll(() => live.textContent()).toBe(text);
    }
    await page.keyboard.press("Escape");
    await expect.poll(() => tooltip(page).count()).toBe(0);
  }));

  it("같은 값을 표로도 담는다", () => withSection("막대", async (section) => {
    const table = section.getByRole("table", { name: "월별 매출과 비용" });
    expect(await table.getByRole("row").allInnerTexts()).toEqual(expect.arrayContaining([expect.stringMatching(/3월\s+1,120\s+1,210/)]));
    expect(await table.getByRole("columnheader").allInnerTexts()).toEqual(["매출", "비용"]);
  }));

  it("대화상자 안에서 ESC를 누르면 값만 닫히고 한 번 더 누르면 대화상자가 닫힌다", () => withSection("대화상자", async (section, page) => {
    await section.getByRole("button", { name: "열기" }).click();
    const chart = page.getByRole("dialog").getByRole("img", { name: "대화상자 안 매출" });
    await chart.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => tooltip(page).count()).toBe(1);
    await page.keyboard.press("Escape");
    await expect.poll(() => tooltip(page).count()).toBe(0);
    expect(await page.getByRole("dialog").count()).toBe(1);
    await page.keyboard.press("Escape");
    await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
  }));

  it("손가락으로 누른 값은 손을 떼도 남고 바깥을 누르면 닫힌다", () => withSection("막대", async (section, page) => {
    const box = await section.getByRole("img").boundingBox();
    await page.touchscreen.tap(box.x + box.width * 0.6, box.y + 60);
    await page.waitForTimeout(100);
    expect(await tooltip(page).innerText()).toContain("3월");
    await page.touchscreen.tap(5, 5);
    await expect.poll(() => tooltip(page).count()).toBe(0);
  }, { hasTouch: true }));
});

describe("툴팁의 자리", () => {
  /** 짚은 툴팁이 화면 안에 있고, 자르는 상자에 가리지 않는다. */
  const expectVisible = async (page) => {
    await tooltip(page).waitFor();
    await expect.poll(() => tooltip(page).evaluate((element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      element.style.pointerEvents = "auto";
      const corners = [[left + 6, top + 6], [right - 6, top + 6], [left + 6, bottom - 6], [right - 6, bottom - 6]];
      const isOnTop = corners.every(([x, y]) => element.contains(document.elementFromPoint(x, y)));
      element.style.pointerEvents = "";
      return isOnTop && left >= 0 && top >= 0 && right <= window.innerWidth && bottom <= window.innerHeight;
    })).toBe(true);
  };

  it.each(["한 칸", "세 칸", "한 줄", "긴 이름"])("%s인 차트가 좁은 화면에 있어도 모두 보인다", (name) => withSection(name, async (section, page) => {
    await section.scrollIntoViewIfNeeded();
    const plot = await section.getByRole("img").boundingBox();
    for (const at of [0.1, 0.5, 0.9]) {
      await page.mouse.move(plot.x + plot.width * at, plot.y + plot.height * at);
      await expectVisible(page);
    }
  }, { viewport: { width: 300, height: 400 } }));

  it("넘친 것을 자르는 대화상자 안에서도 모든 줄의 값이 보인다", () => withSection("대화상자", async (section, page) => {
    await section.getByRole("button", { name: "열기" }).click();
    const chart = page.getByRole("dialog").getByRole("img", { name: "대화상자 안 구성" });
    await chart.scrollIntoViewIfNeeded();
    for (const at of [0.25, 0.75]) {
      const plot = await chart.boundingBox();
      await page.mouse.move(plot.x + 40, plot.y + plot.height * at);
      await expect.poll(() => tooltip(page).innerText()).toContain(at < 0.5 ? "1번째" : "2번째");
      await expectVisible(page);
    }
  }, { viewport: { width: 700, height: 700 } }));

  it("자리가 있으면 짚은 막대를 가리지 않는다", () => withSection("막대", async (section, page) => {
    const plot = await section.getByRole("img").boundingBox();
    for (const at of [0.1, 0.4, 0.6, 0.9]) {
      await page.mouse.move(plot.x + plot.width * at, plot.y + 50);
      await tooltip(page).waitFor();
      const [box, band] = await Promise.all([tooltip(page).boundingBox(), section.locator("[data-ui=chart-cursor]").boundingBox()]);
      expect(box.x >= band.x + band.width || box.x + box.width <= band.x).toBe(true);
    }
  }));

  it("마우스로 연 값은 포커스가 다른 곳에 있어도 ESC로 닫힌다", () => withSection("막대", async (section, page) => {
    await section.getByRole("img").hover();
    await tooltip(page).waitFor();
    await page.keyboard.press("Escape");
    await expect.poll(() => tooltip(page).count()).toBe(0);
  }));
});

describe("그림", () => {
  it("가로 막대는 어떤 폭에서도 떨리지 않고, 값을 적은 글자가 차트 안에 있다", () => withSection("폭이 바뀌는 가로 막대", async (section, page) => {
    const results = [];
    for (const width of [200, 248, 288, 328, 360, 400, 480]) {
      await section.evaluate((element, size) => { element.style.width = `${size}px`; }, width);
      await page.waitForTimeout(100);
      results.push(await section.evaluate(async (element, size) => {
        const plot = element.querySelector("[role=img]");
        const chart = element.querySelector("[data-ui=chart]").getBoundingClientRect();
        const widths = new Set();
        for (let frame = 0; frame < 20; frame += 1) {
          await new Promise(requestAnimationFrame);
          widths.add(plot.offsetWidth);
        }
        const values = [...element.querySelectorAll("[data-ui=chart-value]")].map((value) => value.getBoundingClientRect());
        return { size, widths: widths.size, isWide: plot.offsetWidth >= 60, values: values.length, isInside: values.every(({ left, right }) => left >= chart.left - 0.5 && right <= chart.right + 0.5) };
      }, width));
    }
    for (const result of results) expect(result).toMatchObject({ widths: 1, isWide: true, isInside: true });
    expect(results[0].values).toBe(0);
    expect(results.at(-1).values).toBe(4);
  }));

  it("소수를 쌓은 합에 꼬리가 없다", () => withSection("소수의 합", async (section) => {
    expect(await section.locator("[data-ui=chart-value]").allInnerTexts()).toEqual(["0.3", "3.3"]);
  }));

  it("13자리 정수도 막대 위에 그대로 적고, 합이 0이면 0을 적는다", () => withSection("큰 수", async (section) => {
    expect(await section.locator("[data-ui=chart-value]").allInnerTexts()).toEqual(["1,234,567,890,123", "2,345,678,901,240", "0"]);
  }));

  it("계산 오차만큼만 다른 값도 선으로 그린다", () => withSection("거의 같은 값", async (section) => {
    expect(await section.locator("[data-ui=chart-line]").getAttribute("d")).toMatch(/^M[\d.]+ [\d.]+(L[\d.]+ [\d.]+){2}$/);
    expect(await section.locator("[data-ui=chart-grid]").count()).toBeGreaterThan(2);
  }));

  it("범례가 여러 줄로 접혀도 가로 막대의 높이가 줄지 않는다", () => withSection("접힌 범례", async (section) => {
    expect((await section.locator("[data-ui=chart-legend]").boundingBox()).height).toBeGreaterThan(40);
    expect((await section.getByRole("img").boundingBox()).height).toBeGreaterThanOrEqual(32);
    const [chart, area] = await Promise.all([section.locator("[data-ui=chart]").boundingBox(), section.boundingBox()]);
    expect(chart.height).toBeCloseTo(area.height, 0);
  }));

  it("줄보다 낮은 가로 막대에서 이름이 겹치지 않는다", () => withSection("낮은 가로 막대", async (section) => {
    const names = await section.locator("[data-ui=chart-axis]").first().locator("span.absolute").evaluateAll((spans) => spans.map((span) => span.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })));
    expect(names.length).toBeGreaterThan(4);
    names.slice(1).forEach(({ top }, index) => expect(top).toBeGreaterThanOrEqual(names[index].bottom - 0.5));
  }));

  const boxes = (section) => section.locator("[data-ui=chart-bar]").evaluateAll((bars) => bars.map((bar) => {
    const { top, bottom, left, right, height, width } = bar.getBoundingClientRect();
    return { top, bottom, left, right, height, width };
  }));
  const zero = (section) => section.locator("[data-ui=chart-grid][data-zero]").evaluate((line) => {
    const { top, left, height, width } = line.getBoundingClientRect();
    return { y: top + height / 2, x: left + width / 2 };
  });

  it("막대의 길이가 값에 비례하고 음수는 0 아래로 뻗는다", () => withSection("음수", async (section) => {
    const bars = await boxes(section);
    const { y } = await zero(section);
    expect(bars[3].height / bars[0].height).toBeCloseTo(510 / 350, 1);
    expect(bars[0].bottom).toBeCloseTo(y, 0);
    expect(bars[2].top).toBeCloseTo(y, 0);
    expect(bars[2].bottom).toBeGreaterThan(y + 5);
  }));

  it("가로 막대의 음수는 0 왼쪽으로 뻗고, 값 글자가 차트 밖으로 나가지 않는다", () => withSection("가로 막대", async (section) => {
    const bars = await boxes(section);
    const { x } = await zero(section);
    expect(bars[0].left).toBeCloseTo(x, 0);
    expect(bars[2].right).toBeCloseTo(x, 0);
    const chart = await section.locator("[data-ui=chart]").boundingBox();
    for (const value of await section.locator("[data-ui=chart-value]").all()) {
      const box = await value.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(chart.x);
      expect(box.x + box.width).toBeLessThanOrEqual(chart.x + chart.width);
    }
  }));

  it("쌓은 막대는 합을 적고 조각 사이를 2px 띄운다", () => withSection("쌓은 막대", async (section) => {
    expect(await section.locator("[data-ui=chart-value]").allInnerTexts()).toEqual(["2,130", "2,320", "2,330", "1,590"]);
    const [lower, upper] = await boxes(section);
    expect(lower.top - upper.bottom).toBeCloseTo(2, 0);
  }));

  it("값을 적을 자리가 모자라면 적지 않는다", () => withSection("좁은 막대", async (section) => {
    expect(await section.locator("[data-ui=chart-bar]").count()).toBe(4);
    expect(await section.locator("[data-ui=chart-value]").count()).toBe(0);
  }));

  it("값이 없으면 안내를 보이고, 값이 오면 그리고, 줄어도 짚은 자리가 남지 않는다", () => withSection("늦게 오는 값", async (section, page) => {
    expect(await section.innerText()).toContain("No data");
    await section.getByRole("button").click();
    await section.getByRole("img").focus();
    await page.keyboard.press("End");
    await expect.poll(() => tooltip(page).innerText()).toContain("4월");
    await section.getByRole("button").evaluate((button) => button.click());
    await expect.poll(() => tooltip(page).count()).toBe(0);
    expect(await section.getByRole("table").getByRole("row").count()).toBe(3);
  }));

  it("0인 조각은 그리지 않고 목록에는 남긴다", () => withSection("원", async (section) => {
    expect(await section.locator("[data-ui=chart-slice]").count()).toBe(2);
    expect(await section.getByRole("listitem").allInnerTexts()).toEqual([expect.stringMatching(/검색\s*3\s*75%/), expect.stringMatching(/직접\s*1\s*25%/), expect.stringMatching(/없음\s*0\s*0%/)]);
  }));
});

it("도트 크기를 정한 테마에서는 선을 네모로 찍고, 테마를 바꾸면 되돌아온다", () => withSection("선", async (section, page) => {
  const path = () => section.locator("[data-ui=chart-line]").first().getAttribute("d");
  expect(await path()).toMatch(/L/);
  await page.evaluate(() => { document.documentElement.dataset.theme = "terminal"; });
  await expect.poll(path).toMatch(/h3v/);
  await page.evaluate(() => { delete document.documentElement.dataset.theme; });
  await expect.poll(path).toMatch(/L/);
}));

// WebKit에는 고대비 모드가 없다.
it.skipIf(engine === "webkit").each(["default", "terminal", "paper"])("고대비 모드에서 %s 테마의 계열이 무늬 없이 서로 다른 색으로 남는다", (theme) => withSection("막대", async (section, page) => {
  await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
  const marks = await section.locator("[data-ui=chart-bar]").evaluateAll((bars) => bars.map((bar) => {
    const { backgroundColor, backgroundImage, maskImage } = getComputedStyle(bar);
    return `${backgroundColor} ${backgroundImage} ${maskImage}`;
  }));
  expect([...new Set(marks)].sort()).toEqual(["rgb(138, 92, 240) none none", "rgb(208, 96, 0) none none"]);
}, { forcedColors: "active" }));

it("처음 나타날 때 막대는 자라고 원은 돌며 찬다. 움직임을 줄이면 바로 보인다", async () => {
  const halfway = (section) => section.locator("[data-ui=chart-marks]").evaluate((marks) => {
    // 느린 기계에서는 보기 전에 끝나 있으므로 처음부터 다시 돌린다.
    marks.style.animation = "none";
    marks.getAnimations();
    marks.style.animation = "";
    const [animation] = marks.getAnimations();
    if (!animation) return null;
    animation.pause();
    animation.currentTime = animation.effect.getTiming().duration * 0.3;
    const { clipPath, maskImage } = getComputedStyle(marks);
    return `${clipPath} ${maskImage}`;
  });
  await withSection("막대", async (section) => expect(await halfway(section)).toMatch(/inset\(.*%/), { reducedMotion: "no-preference" });
  await withSection("원", async (section) => {
    const angle = Number(/([\d.]+)deg/.exec(await halfway(section))?.[1]);
    expect(angle).toBeGreaterThan(20);
    expect(angle).toBeLessThan(359);
  }, { reducedMotion: "no-preference" });
  await withSection("원", async (section) => expect(await halfway(section)).toBe(null));
});
