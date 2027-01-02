import { afterAll, beforeAll, describe, expect, it } from "vitest";

import * as themes from "@/themes";

import { startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, holdAnimation, pixel, shootClip } from "./painted.mjs";

const THEMES = ["", ...Object.values(themes).map(({ name }) => name)];
/** 테두리가 대상 밖으로 나가는 거리. */
const OUTSET = 6;

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

const withPage = (query, run, options = {}) => async () => {
  const page = await fixture.browser.newPage({ reducedMotion: "reduce", viewport: { width: 900, height: 700 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/coach-mark.html?${query}`);
    await page.waitForSelector("html[data-ready]", { state: "attached" });
    await run(page);
  } finally { await page.close(); }
};

const bubble = (page) => page.locator('[data-ui="coach-mark"]');
const panel = (page) => page.locator('[data-ui="coach-mark"] > [data-ui="popover"]');
const ring = (page) => page.locator('[data-ui="coach-mark-ring"]');
const arrow = (page) => page.locator('[data-ui="coach-mark-arrow"]');
const target = (page, name) => page.locator(`[data-target="${name}"]`);
const inBubble = (page, name) => bubble(page).getByRole("button", { name, exact: true });
const calls = (page) => page.getByLabel("불린 값").textContent();
const isFocused = (locator) => locator.evaluate((node) => node === document.activeElement);
const isFocusInside = (page) => bubble(page).evaluate((node) => node.contains(document.activeElement));
const focusedName = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent);

/** 자리가 정해져 보일 때까지 기다린다. */
async function waitForBubble(page) {
  await page.locator('[data-ui="coach-mark-ring"]:not([data-placing])').waitFor();
  await bubble(page).waitFor();
}
/** 강조 테두리가 대상과 떨어진 거리. 네 변 모두 OUTSET이면 0이다. */
const ringGap = (page, name) => page.evaluate(([name, outset]) => {
  const [box, around] = [`[data-target="${name}"]`, '[data-ui="coach-mark-ring"]'].map((selector) => document.querySelector(selector).getBoundingClientRect());
  return Math.round(Math.max(Math.abs(box.left - outset - around.left), Math.abs(box.top - outset - around.top), Math.abs(around.right - outset - box.right), Math.abs(around.bottom - outset - box.bottom)));
}, [name, OUTSET]);
const expectOnTarget = async (page, name) => expect.poll(() => ringGap(page, name)).toBeLessThanOrEqual(1);
const overlap = (one, other) => Math.max(0, Math.min(one.x + one.width, other.x + other.width) - Math.max(one.x, other.x)) * Math.max(0, Math.min(one.y + one.height, other.y + other.height) - Math.max(one.y, other.y));
/** 상자가 화면 안에 있는지. */
const isOnScreen = (page) => panel(page).evaluate((node) => { const { left, top, right, bottom } = node.getBoundingClientRect(); return left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight; });
/** 가운데에 놓인 것이 말풍선 안의 것인지. */
const isOnTop = (locator) => locator.evaluate((node) => { const { left, top, width, height } = node.getBoundingClientRect(); return node.contains(document.elementFromPoint(left + width / 2, top + height / 2)); });

describe("모달 안", () => {
  it("모달과 함께 열려도 포커스는 모달이 갖고, 테두리가 대상에 맞는다", withPage("scene=modal", async (page) => {
    await page.getByRole("button", { name: "모달 열기" }).click();
    await waitForBubble(page);
    await expectOnTarget(page, "1");
    await expect.poll(() => page.evaluate(() => document.activeElement?.closest('[aria-modal="true"]') !== null)).toBe(true);
    expect(await isFocusInside(page)).toBe(false);
  }, { reducedMotion: "no-preference" }), 30000);

  it("대상을 누르고 입력해도, 바깥을 눌러도 닫히지 않는다", withPage("scene=modal&open&step=3", async (page) => {
    await waitForBubble(page);
    await page.getByRole("textbox", { name: "가사" }).fill("첫 줄");
    await page.getByRole("checkbox", { name: "영상" }).check();
    await page.getByText("내보내기", { exact: true }).click();
    // 눌러서 닫혔다면 사라지고도 남을 만큼 기다린다.
    await page.waitForTimeout(300);
    expect(await page.getByRole("textbox", { name: "가사" }).inputValue()).toBe("첫 줄");
    expect(await bubble(page).isVisible()).toBe(true);
    expect(await calls(page)).toBe("");
  }), 30000);

  it("안의 ESC는 말풍선만 닫고, 밖의 ESC는 모달을 닫는다", withPage("scene=modal&open", async (page) => {
    await waitForBubble(page);
    await inBubble(page, "다음").focus();
    await page.keyboard.press("Escape");
    await bubble(page).waitFor({ state: "detached" });
    expect(await calls(page)).toBe("false");
    await page.waitForTimeout(300);
    expect(await page.getByRole("dialog", { name: "내보내기" }).isVisible()).toBe(true);
  }), 30000);

  it("밖의 ESC는 가져가지 않아 모달이 닫힌다", withPage("scene=modal&open", async (page) => {
    await waitForBubble(page);
    await page.getByRole("checkbox", { name: "영상" }).focus();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "내보내기" }).waitFor({ state: "detached" });
    await bubble(page).waitFor({ state: "detached" });
    expect(await calls(page)).toBe("");
  }), 30000);

  it("모달의 Tab 고리에 들어 마지막 요소 다음에 들어가고, 나오면 모달의 처음으로 간다", withPage("scene=modal&open", async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name: "저장", exact: true }).focus();
    await page.keyboard.press("Tab");
    await expect.poll(() => focusedName(page)).toBe("안내 닫기");
    await page.keyboard.press("Tab");
    await expect.poll(() => focusedName(page)).toBe("다음");
    await page.keyboard.press("Tab");
    await expect.poll(() => focusedName(page)).toBe("닫기");
    await page.keyboard.press("Shift+Tab");
    await expect.poll(() => focusedName(page)).toBe("다음");
  }), 30000);

  it("단계가 바뀌면 새 대상으로 옮겨 가고, 포커스하던 버튼이 사라지면 말풍선이 받는다", withPage("scene=modal&open&step=2", async (page) => {
    await waitForBubble(page);
    await inBubble(page, "계속").press("Enter");
    await expectOnTarget(page, "3");
    await expect.poll(() => isFocused(bubble(page))).toBe(true);
    await page.keyboard.press("Tab");
    await expect.poll(() => focusedName(page)).toBe("안내 닫기");
  }), 30000);

  it("밖에 있는 포커스는 단계가 바뀌어도 그대로다", withPage("scene=modal&open&step=1", async (page) => {
    await waitForBubble(page);
    const box = page.getByRole("checkbox", { name: "영상" });
    await box.focus();
    await inBubble(page, "다음").evaluate((node) => node.click());
    await expectOnTarget(page, "2");
    expect(await isFocused(box)).toBe(true);
  }), 30000);

  it("X로 닫으면 들어오기 전 요소로 포커스가 돌아간다", withPage("scene=modal&open", async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name: "저장", exact: true }).focus();
    await page.keyboard.press("Tab");
    await expect.poll(() => focusedName(page)).toBe("안내 닫기");
    await page.keyboard.press("Enter");
    await bubble(page).waitFor({ state: "detached" });
    await expect.poll(() => focusedName(page)).toBe("저장");
    expect(await calls(page)).toBe("false");
  }), 30000);

  it("다른 모달이 위에 뜨면 숨고, 닫히면 돌아온다", withPage("scene=modal&open&step=4", async (page) => {
    await waitForBubble(page);
    await inBubble(page, "물어보기").click();
    await page.getByRole("dialog", { name: "위에 뜬 모달" }).waitFor();
    await bubble(page).waitFor({ state: "hidden" });
    // 숨은 말풍선은 위 모달의 Tab 고리에 들지 않는다.
    for (let count = 0; count < 4; count += 1) {
      await page.keyboard.press("Tab");
      await expect.poll(() => page.evaluate(() => document.activeElement?.closest('[aria-modal="true"]')?.textContent)).toContain("위에 뜬 모달");
    }
    await page.getByRole("button", { name: "알겠어요" }).click();
    await bubble(page).waitFor();
    await ring(page).waitFor();
    expect(await calls(page)).toBe("");
  }), 30000);

  it("모달 밖으로 나가는 말풍선도 잘리지 않고 누를 수 있다", withPage("scene=modal&open&step=4", async (page) => {
    await waitForBubble(page);
    await expect.poll(async () => {
      const [box, modal] = [await panel(page).boundingBox(), await page.getByRole("dialog", { name: "내보내기" }).boundingBox()];
      return box.x + box.width > modal.x + modal.width || box.y + box.height > modal.y + modal.height;
    }).toBe(true);
    await expect.poll(() => isOnTop(inBubble(page, "안내 닫기"))).toBe(true);
  }), 30000);

  it("모달의 본문을 스크롤하면 따라가고, 대상이 가려지면 숨었다 돌아온다", withPage("scene=modal&open&step=2&tall", async (page) => {
    await waitForBubble(page);
    const body = page.locator('[data-ui="modal-body"]');
    const before = await panel(page).boundingBox();
    await body.evaluate((node) => node.scrollTo(0, 20));
    await expect.poll(async () => Math.round(before.y - (await panel(page).boundingBox()).y)).toBe(20);
    await expectOnTarget(page, "2");
    await body.evaluate((node) => node.scrollTo(0, 400));
    await bubble(page).waitFor({ state: "hidden" });
    await ring(page).waitFor({ state: "hidden" });
    await body.evaluate((node) => node.scrollTo(0, 0));
    await bubble(page).waitFor();
    await expectOnTarget(page, "2");
    expect(await calls(page)).toBe("");
  }), 30000);
});

describe("스크린 리더", () => {
  const announcer = (page) => page.locator('span[role="status"]');
  /** 알림 영역의 글이 바뀔 때마다 `window.spoken`에 남긴다. */
  const record = (page) => announcer(page).evaluate((region) => {
    window.spoken = [];
    new MutationObserver(() => window.spoken.push(region.textContent)).observe(region, { childList: true, characterData: true, subtree: true });
  });
  const spoken = (page) => page.evaluate(() => window.spoken);

  it("단계마다 제목과 글과 단계를 한 번 읽고, 진행률이 올라도 다시 읽지 않는다", withPage("scene=modal&open&step=2", async (page) => {
    await waitForBubble(page);
    const region = announcer(page);
    await expect.poll(() => region.textContent()).toBe("먼저 언어를 골라 주세요. 7단계 중 2단계.");
    expect(await region.evaluate((node) => node.closest('[aria-modal="true"]') !== null && node.closest("[data-focus-trap-layer]") === null)).toBe(true);
    await record(page);
    await inBubble(page, "계속").click();
    await expect.poll(() => spoken(page)).toEqual(["파일을 만드는 중. 20%. 7단계 중 3단계."]);
    for (let count = 0; count < 3; count += 1) await page.getByRole("button", { name: "진행" }).evaluate((node) => node.click());
    await expect.poll(() => bubble(page).textContent()).toContain("50%");
    await page.waitForTimeout(400);
    expect(await spoken(page)).toHaveLength(1);
  }), 30000);

  it("영역은 열기 전부터 있고, 열면 글이 들어온다", withPage("scene=page&closed", async (page) => {
    await announcer(page).waitFor({ state: "attached" });
    await record(page);
    await page.getByRole("button", { name: "안내 열기" }).click();
    await expect.poll(() => spoken(page)).toEqual(["여기예요. 눌러 보세요."]);
  }), 30000);

  it("이름은 제목이고, 제목이 없으면 정해 둔 문구다. 단계는 말로 읽는다", withPage("scene=modal&open&step=1", async (page) => {
    await page.getByRole("dialog", { name: "파일 형식" }).waitFor();
    expect(await bubble(page).getAttribute("aria-modal")).toBe(null);
    expect(await page.locator('[data-ui="coach-mark-step"] [aria-hidden]').textContent()).toBe("1/7");
    expect(await page.locator('[data-ui="coach-mark-step"] .sr-only').textContent()).toBe("7단계 중 1단계");
    await inBubble(page, "다음").click();
    await page.getByRole("dialog", { name: "안내", exact: true }).waitFor();
  }), 30000);
});

describe("페이지", () => {
  it("보이지 않는 대상은 열릴 때 스크롤해 보인다", withPage("scene=page&below", async (page) => {
    await waitForBubble(page);
    await expectOnTarget(page, "page");
    expect(await page.locator("[data-scroller]").evaluate((node) => node.scrollTop)).toBeGreaterThan(600);
  }), 30000);

  it("대상의 크기가 바뀌면 테두리도 바뀐다", withPage("scene=page", async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name: "넓히기" }).click();
    await expect.poll(async () => Math.round((await ring(page).boundingBox()).width)).toBe(300 + OUTSET * 2);
    await expectOnTarget(page, "page");
  }), 30000);

  it("대상이 transform으로 움직이는 동안에도 테두리가 따라간다", withPage("scene=page", async (page) => {
    await waitForBubble(page);
    // 시각에 맡기면 WebKit에서는 한 장면 안에서도 읽을 때마다 자리가 달라진다. 멈춰 두고 장면마다 맨 먼저 10px씩 옮긴다.
    const farthest = await page.evaluate(() => new Promise((resolve) => {
      const [target, ring] = ['[data-target="page"]', '[data-ui="coach-mark-ring"]'].map((selector) => document.querySelector(selector));
      const moving = document.querySelector("[data-scroller]").animate([{ transform: "none" }, { transform: "translateX(600px)" }], { duration: 60 });
      moving.pause();
      const request = window.requestAnimationFrame;
      let [last, step, most] = [0, 0, 0];
      window.requestAnimationFrame = (run) => request((now) => {
        if (now !== last) {
          [last, step] = [now, step + 1];
          moving.currentTime = Math.min(step, 59);
        }
        run(now);
      });
      const look = () => {
        // 말풍선이 먼저 부탁해 둔 첫 장면은 옮기기 전이라 빼고 잰다.
        if (step > 2) most = Math.max(most, Math.abs(target.getBoundingClientRect().left - ring.getBoundingClientRect().left));
        if (step < 59) window.requestAnimationFrame(look);
        else resolve(most);
      };
      window.requestAnimationFrame(look);
    }));
    expect(farthest - OUTSET).toBeLessThan(4);
  }), 30000);

  it.each(["감추기", "지우기"])("대상이 없어지면 숨고, 돌아오면 다시 뜬다 (%s)", (name) => withPage("scene=page", async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name }).click();
    await expect.poll(() => bubble(page).isVisible()).toBe(false);
    await expect.poll(() => ring(page).isVisible()).toBe(false);
    await page.getByRole("button", { name: "되돌리기" }).click();
    await waitForBubble(page);
    await expectOnTarget(page, "page");
    expect(await calls(page)).toBe("");
  })(), 30000);

  it("스크롤해 가려진 동안에는 Tab으로 들어가지 않는다", withPage("scene=page", async (page) => {
    await waitForBubble(page);
    await page.locator("[data-scroller]").evaluate((node) => node.scrollTo(0, 500));
    await bubble(page).waitFor({ state: "hidden" });
    expect(await page.getByRole("dialog").count()).toBe(0);
    await page.getByRole("textbox", { name: "뒤 칸" }).focus();
    await page.keyboard.press("Tab");
    expect(await isFocusInside(page)).toBe(false);
    await page.locator("[data-scroller]").evaluate((node) => node.scrollTo(0, 0));
    await bubble(page).waitFor();
    await page.getByRole("textbox", { name: "뒤 칸" }).focus();
    await page.keyboard.press("Tab");
    await expect.poll(() => isFocusInside(page)).toBe(true);
  }), 30000);

  it("대상과 테두리 위의 누름이 그대로 닿는다", withPage("scene=page", async (page) => {
    await waitForBubble(page);
    const { x, y } = await target(page, "page").boundingBox();
    await page.mouse.click(x + 1, y + 1);
    await expect.poll(() => calls(page)).toBe("true");
    const edge = await ring(page).boundingBox();
    expect(await page.evaluate(([left, top]) => document.elementFromPoint(left, top)?.closest("[data-ui='coach-mark-ring']") === null, [edge.x + 1, edge.y + 1])).toBe(true);
  }), 30000);

  it("모달에 덮인 대상의 안내는 모달 위에 뜨지 않는다", withPage("scene=page", async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name: "덮기" }).click();
    await bubble(page).waitFor({ state: "hidden" });
    await page.keyboard.press("Escape");
    await bubble(page).waitFor();
  }), 30000);

  it("들어오기 전 요소가 없으면 대상으로 포커스가 간다", withPage("scene=page", async (page) => {
    await waitForBubble(page);
    await page.evaluate(() => document.activeElement?.blur());
    await inBubble(page, "끝내기").focus();
    await page.keyboard.press("Enter");
    await bubble(page).waitFor({ state: "detached" });
    await expect.poll(() => isFocused(target(page, "page"))).toBe(true);
  }), 30000);
});

describe("단계를 넘길 때", () => {
  it.each(["", "&object"])("켤 때 대상이 이미 있었어도 바꾼 대상으로 옮겨 간다 (%s)", (kind) => withPage(`scene=swap${kind}`, async (page) => {
    await page.getByRole("button", { name: "켜기" }).click();
    await waitForBubble(page);
    await expectOnTarget(page, "a");
    await page.getByRole("button", { name: "바꾸기" }).click();
    await expectOnTarget(page, "b");
    expect(await bubble(page).isVisible()).toBe(true);
  })(), 30000);

  it("ref 객체의 요소가 새로 그려지면 부모를 다시 그릴 때 새 요소로 옮겨 간다", withPage("scene=renew", async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name: "새로 그리기" }).click();
    await page.getByRole("button", { name: "부모 그리기" }).click();
    await waitForBubble(page);
    await expectOnTarget(page, "renewed");
  }), 30000);

  it.each(["scroll", "popover"])("Enter를 이어서 누르면 다음 단계로 간다 (%s)", (kind) => withPage(`scene=walk&${kind}`, async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name: "처음부터" }).focus();
    await inBubble(page, "다음").focus();
    await page.keyboard.press("Enter");
    // 새 대상이 스크롤해 오거나 말풍선이 다른 층에 새로 그려지는 동안에도 포커스는 밖으로 나가지 않는다.
    for (let count = 0; count < 20; count += 1) {
      expect(await isFocusInside(page)).toBe(true);
      await page.waitForTimeout(25);
    }
    await page.getByRole("dialog", { name: "2단계" }).waitFor();
    await expectOnTarget(page, "2");
    // 말풍선이 다른 층에 새로 그려지면 포커스는 말풍선 자체가 받는다.
    if (kind === "popover") await inBubble(page, "다음").focus();
    await page.keyboard.press("Enter");
    await expectOnTarget(page, "3");
    await expect.poll(() => isFocusInside(page)).toBe(true);
  }, { reducedMotion: "no-preference" })(), 30000);

  it("오는 중이라 보이지 않는 동안 포커스가 안에 없으면 Tab으로도 들어가지 않는다", withPage("scene=walk&scroll", async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name: "처음부터" }).focus();
    const states = await inBubble(page, "다음").evaluate((node) => new Promise((resolve) => {
      const seen = [];
      const root = document.querySelector('[data-ui="coach-mark"]');
      node.click();
      const look = () => {
        const { visibility, opacity } = getComputedStyle(root);
        seen.push(`${visibility} ${opacity}`);
        if (seen.length < 40) requestAnimationFrame(look);
        else resolve([...new Set(seen)]);
      };
      look();
    }));
    expect(states).toContain("hidden 1");
    expect(states).not.toContain("visible 0");
  }, { reducedMotion: "no-preference" }), 30000);
});

describe("가려질 때", () => {
  const back = { 토스트: "그만두기", 서브뷰: "뒤로 가기", 접기: "되돌리기", 안보이기: "되돌리기" };
  it.each([["토스트", ""], ["서브뷰", ""], ["서브뷰", "&drawer"], ["접기", ""], ["안보이기", ""]])("숨고 Tab으로 들어가지 않으며, 돌아오면 다시 뜬다 (%s%s)", (name, query) => withPage(`scene=covers${query}`, async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name, exact: true }).click();
    await bubble(page).waitFor({ state: "hidden" });
    await ring(page).waitFor({ state: "hidden" });
    for (let count = 0; count < 8; count += 1) {
      await page.keyboard.press("Tab");
      expect(await isFocusInside(page)).toBe(false);
    }
    await page.getByRole("button", { name: back[name], exact: true }).click();
    await waitForBubble(page);
    await expectOnTarget(page, "covered");
  })(), 30000);

  it("감싼 영역만 접히는 동안에도 테두리가 잘린 대상에 맞는다", withPage("scene=covers", async (page) => {
    await waitForBubble(page);
    const farthest = await page.getByRole("button", { name: "접기" }).evaluate((node, outset) => new Promise((resolve) => {
      const target = document.querySelector('[data-target="covered"]');
      const clip = target.closest('[data-ui="collapsible-content"]');
      const ring = document.querySelector('[data-ui="coach-mark-ring"]');
      let most = 0;
      const look = () => {
        const [edge, box] = [clip.getBoundingClientRect().bottom, target.getBoundingClientRect()];
        if (edge <= box.top) {
          resolve(most);
          return;
        }
        most = Math.max(most, Math.abs(ring.getBoundingClientRect().bottom - Math.min(edge, box.bottom) - outset));
        requestAnimationFrame(look);
      };
      // 한 장면에 조금씩 움직이게 늦춘다.
      clip.parentElement.style.transitionDuration = "2s";
      node.click();
      look();
    }), OUTSET);
    expect(farthest).toBeLessThanOrEqual(3);
    await ring(page).waitFor({ state: "hidden" });
  }, { reducedMotion: "no-preference" }), 30000);
});

describe("팝오버의 content 안", () => {
  const openGuide = async (page) => {
    await page.getByRole("button", { name: "설정" }).click();
    await waitForBubble(page);
  };
  const inner = (page) => page.getByRole("button", { name: "안쪽 대상" });

  it("다음을 눌러도 팝오버가 닫히지 않고, 안의 ESC는 말풍선만 닫는다", withPage("scene=inPopover", async (page) => {
    await openGuide(page);
    await inBubble(page, "다음").click();
    await page.getByRole("dialog", { name: "2단계" }).waitFor();
    await inBubble(page, "다음").press("Escape");
    await bubble(page).waitFor({ state: "detached" });
    await page.waitForTimeout(300);
    expect(await inner(page).isVisible()).toBe(true);
  }), 30000);
});

describe("자리", () => {
  const box = (...values) => values.map((value) => `${value}px`).join();

  it.each(["top", "bottom", "left", "right"])("고른 쪽에 뜨고 꼬리가 대상을 가리킨다 (%s)", (side) => withPage(`scene=sized&box=${box(400, 300, 100, 60)}&side=${side}`, async (page) => {
    await waitForBubble(page);
    await expect.poll(() => bubble(page).getAttribute("data-side")).toBe(side);
    const [tail, inside, goal] = [await arrow(page).boundingBox(), await panel(page).boundingBox(), await target(page, "sized").boundingBox()];
    expect(overlap(inside, goal)).toBe(0);
    const isVertical = ["top", "bottom"].includes(side);
    const center = isVertical ? [tail.x + tail.width / 2, goal.x + goal.width / 2] : [tail.y + tail.height / 2, goal.y + goal.height / 2];
    expect(Math.abs(center[0] - center[1])).toBeLessThanOrEqual(1);
  })(), 30000);

  it.each([
    ["반대쪽", box(400, 620, 100, 60), "top"],
    ["옆쪽", box(100, 10, 100, 680), "right"],
  ])("자리가 없으면 %s에 뜬다", (_, place, side) => withPage(`scene=sized&box=${place}`, async (page) => {
    await waitForBubble(page);
    await expect.poll(() => bubble(page).getAttribute("data-side")).toBe(side);
    await expect.poll(() => isOnScreen(page)).toBe(true);
  })(), 30000);

  it("어느 쪽에도 자리가 없는 큰 대상에서는 그 안에 꼬리 없이 뜬다", withPage(`scene=sized&box=${box(10, 10, 880, 680)}`, async (page) => {
    await waitForBubble(page);
    const [inside, goal] = [await panel(page).boundingBox(), await target(page, "sized").boundingBox()];
    expect(Math.round(overlap(inside, goal))).toBe(Math.round(inside.width * inside.height));
    expect(await arrow(page).count()).toBe(0);
    // 대상이 화면에 꽉 차도 테두리의 네 변이 화면 안에 있다.
    expect(await ring(page).evaluate((node) => { const { left, top, right, bottom } = node.getBoundingClientRect(); return left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight; })).toBe(true);
  }), 30000);

  it.each([
    ["가운데의 작은 대상", box(100, 240, 120, 40)],
    ["모서리의 버튼", box(280, 8, 32, 32)],
  ])("320px 화면에서 글이 길면 대상을 덮지 않고 안에서 스크롤한다 (%s)", (_, place) => withPage(`scene=sized&long&box=${place}`, async (page) => {
    await waitForBubble(page);
    await expect.poll(() => isOnScreen(page)).toBe(true);
    expect(overlap(await panel(page).boundingBox(), await target(page, "sized").boundingBox())).toBe(0);
    const body = page.locator('[data-ui="coach-mark-body"]');
    await expect.poll(() => body.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
    await expect.poll(() => isOnTop(inBubble(page, "다음"))).toBe(true);
    await body.focus();
    await page.keyboard.press("End");
    await expect.poll(() => body.evaluate((node) => node.scrollTop)).toBeGreaterThan(100);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }, { viewport: { width: 320, height: 568 } })(), 30000);

  it("낮췄던 상자는 화면이 커지면 제 높이로 돌아온다", withPage(`scene=sized&long&box=${box(300, 200, 100, 40)}`, async (page) => {
    await waitForBubble(page);
    const height = async () => Math.round((await panel(page).boundingBox()).height);
    const full = await height();
    await page.setViewportSize({ width: 900, height: 420 });
    await expect.poll(height).toBeLessThan(full);
    await page.setViewportSize({ width: 900, height: 1200 });
    await expect.poll(() => page.locator('[data-ui="coach-mark-body"]').evaluate((node) => node.scrollHeight - node.clientHeight)).toBe(0);
  }), 30000);
});

describe("대상이 여는 것", () => {
  it.each([
    ["select", "언어", "option"],
    ["menu", "더보기", "menuitem"],
  ])("목록이 말풍선 위에 온다 (%s)", (opener, name, role) => withPage(`scene=openers&opener=${opener}`, async (page) => {
    await waitForBubble(page);
    await page.getByRole(role === "option" ? "combobox" : "button", { name }).click();
    const last = page.getByRole(role).last();
    await last.waitFor();
    // 겹치지 않으면 층을 잴 수 없다.
    await expect.poll(async () => overlap(await last.boundingBox(), await panel(page).boundingBox())).toBeGreaterThan(0);
    await expect.poll(() => isOnTop(last)).toBe(true);
    expect(await bubble(page).isVisible()).toBe(true);
  })(), 30000);

  it("미리 만들어 둔 포털에 열리는 팝오버도 위에 오고, 팝오버 안의 대상은 팝오버 위에서 강조한다", withPage("scene=openers&opener=popover", async (page) => {
    await waitForBubble(page);
    await page.getByRole("button", { name: "설정" }).click();
    const inner = page.getByRole("button", { name: "안쪽 버튼" });
    await expect.poll(() => isOnTop(inner)).toBe(true);
    await page.goto(`${page.url()}&inner`);
    await page.getByRole("button", { name: "설정" }).click();
    await waitForBubble(page);
    await expect.poll(() => isOnTop(inBubble(page, "안내 닫기"))).toBe(true);
    const layers = await page.evaluate(() => ["coach-mark-ring", "coach-mark"].map((name) => getComputedStyle(document.querySelector(`[data-ui="${name}"]`)).zIndex));
    expect(layers).toEqual(["100", "100"]);
  }), 30000);

  it("대상을 담은 팝오버가 닫히기 시작하면 바로 숨는다", withPage("scene=openers&opener=popover&inner", async (page) => {
    await page.getByRole("button", { name: "설정" }).click();
    await waitForBubble(page);
    const seen = page.evaluate(() => new Promise((resolve) => {
      let hidden = 0;
      const look = () => {
        const isClosing = document.querySelector('[data-closing] [data-ui="button"], [data-closing] button') !== null;
        const ring = document.querySelector('[data-ui="coach-mark-ring"]');
        if (isClosing && ring && getComputedStyle(ring).visibility === "hidden") hidden += 1;
        if (!ring) resolve(hidden);
        else requestAnimationFrame(look);
      };
      look();
    }));
    await page.keyboard.press("Escape");
    expect(await seen).toBeGreaterThan(0);
  }, { reducedMotion: "no-preference" }), 30000);

  it("말풍선 안에서 연 목록의 ESC는 목록만 닫는다", withPage("scene=small", async (page) => {
    await waitForBubble(page);
    await bubble(page).getByRole("combobox", { name: "안쪽 언어" }).press("Enter");
    await page.getByRole("option").first().waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("option").first().waitFor({ state: "detached" });
    expect(await calls(page)).toBe("");
    await inBubble(page, "끝").press("Escape");
    await expect.poll(() => calls(page)).toBe("false");
  }), 30000);

  it("앱이 만들어 document에서 ESC를 듣는 목록도 먼저 닫힌다", withPage("scene=small", async (page) => {
    await waitForBubble(page);
    const list = inBubble(page, "직접 만든 목록");
    await list.click();
    await expect.poll(() => list.getAttribute("aria-expanded")).toBe("true");
    await list.press("Escape");
    await expect.poll(() => list.getAttribute("aria-expanded")).toBe("false");
    expect(await calls(page)).toBe("");
    await list.press("Escape");
    await expect.poll(() => calls(page)).toBe("false");
  }), 30000);

  it("제자리에서 펼친 버튼에 포커스가 있어도 ESC로 닫힌다", withPage("scene=small", async (page) => {
    await waitForBubble(page);
    await inBubble(page, "펼친 버튼").press("Escape");
    await expect.poll(() => calls(page)).toBe("false");
  }), 30000);

  it("onOpenChange가 없으면 X를 그리지 않는다", withPage("scene=small&forced&bare", async (page) => {
    await waitForBubble(page);
    expect(await bubble(page).getByRole("button").allTextContents()).toEqual(["끝"]);
  }), 30000);
});

describe("모양", () => {
  const withTheme = (theme, dark, step) => `scene=modal&open&step=${step}&theme=${theme}${dark ? "&dark" : ""}`;
  const look = (page, { x, y, width, height }) => shootClip(page, { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });

  it.each(THEMES.flatMap((theme) => [[theme, false], [theme, true]]))("테두리가 바탕과 3:1을 넘고 꼬리가 상자에 이어진다 (%s, 다크 %s)", (theme, dark) => withPage(withTheme(theme, dark, 1), async (page) => {
    await waitForBubble(page);
    await expectOnTarget(page, "1");
    await page.evaluate(() => document.fonts.ready);
    // 대상의 왼쪽은 모달의 바탕이다. 안쪽 바탕, 선, 번짐이 차례로 지나간다.
    const around = await ring(page).boundingBox();
    const strip = await look(page, { x: around.x - 12, y: around.y + around.height / 2, width: 18, height: 1 });
    const [ground, line, inner] = [pixel(strip, 1), pixel(strip, 13), pixel(strip, 16)];
    expect(Math.min(contrast(line, ground), contrast(line, inner)), `${line} / ${ground} / ${inner}`).toBeGreaterThanOrEqual(3);

    // 꼬리의 가운데를 위에서 아래로 지나면 꼬리 안에서 상자 안까지 같은 바탕이 이어진다. 상자의 테두리가 가로지르지 않는다.
    const [tail, box] = [await arrow(page).boundingBox(), await panel(page).boundingBox()];
    const column = await look(page, { x: tail.x + tail.width / 2, y: box.y - 3, width: 1, height: theme === "rpg" ? 6 : 10 });
    const colors = Array.from({ length: column.height }, (_, index) => pixel(column, index));
    for (const color of colors) expect(contrast(color, colors[0]), colors.join(" | ")).toBeLessThan(1.15);
  })(), 30000);

  it("고대비 모드에서 테두리와 꼬리를 시스템 색으로 그린다", withPage(withTheme("jelly", false, 1), async (page) => {
    await waitForBubble(page);
    const read = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("i"));
      const system = (name) => { probe.style.cssText = `forced-color-adjust: none; color: ${name}`; return getComputedStyle(probe).color; };
      const tail = getComputedStyle(document.querySelector('[data-ui="coach-mark-arrow"]'));
      return { ring: getComputedStyle(document.querySelector('[data-ui="coach-mark-ring"]')).borderTopColor, tail: [tail.color, tail.fill], highlight: system("Highlight"), colors: [system("CanvasText"), system("Canvas")] };
    });
    expect(read.ring).toBe(read.highlight);
    expect(read.tail).toEqual(read.colors);
  }, { forcedColors: "active" }), 30000);

  it("열린 채 테마를 바꾸면 꼬리의 선도 상자를 따라간다", withPage(withTheme("", false, 1), async (page) => {
    await waitForBubble(page);
    const before = await arrow(page).evaluate((node) => getComputedStyle(node).color);
    await page.evaluate(() => { document.documentElement.dataset.theme = "akira"; });
    await expect.poll(() => arrow(page).evaluate((node) => getComputedStyle(node).color)).not.toBe(before);
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('[data-ui="coach-mark-arrow"]')).color === getComputedStyle(document.querySelector('[data-ui="coach-mark"] > [data-ui="popover"]')).borderTopColor)).toBe(true);
  }), 30000);

  it("닫을 때 상자와 테두리와 꼬리가 함께 사라진다", withPage("scene=page", async (page) => {
    await waitForBubble(page);
    await holdAnimation(page, '[data-ui="coach-mark"] > [data-ui="popover"]', ["ui-pop-out"]);
    await inBubble(page, "안내 닫기").click();
    await page.waitForFunction(() => window.held);
    const parts = '[data-ui="coach-mark-ring"], [data-ui="coach-mark-arrow"], [data-ui="coach-mark"] > [data-ui="popover"]';
    expect(await page.evaluate((selector) => [...document.querySelectorAll(selector)].map((node) => node.getAnimations().map(({ animationName, effect }) => `${animationName} ${effect.getComputedTiming().duration}`).join()), parts)).toEqual(["ui-fade-out 100", "ui-pop-out 100", "ui-fade-out 100"]);
    await page.evaluate(() => window.held.play());
    await page.waitForFunction(() => !document.querySelector('[data-ui^="coach-mark"]'));
  }, { reducedMotion: "no-preference" }), 30000);
});
