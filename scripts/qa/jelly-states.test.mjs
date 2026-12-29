import { PNG } from "pngjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(mode, run, query = "") {
  const page = await fixture.browser.newPage({ viewport: { width: 2000, height: 3400 }, reducedMotion: "reduce" });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/jelly-states.html${query}`);
    await page.waitForSelector("[data-ready]");
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important }" });
    await page.evaluate((isDark) => document.documentElement.classList.toggle("dark", isDark), mode === "dark");
    await run(page);
  } finally { await page.close(); }
}

const inCase = (page, name, selector) => page.locator(`[data-case="${name}"] ${selector}`).first();
/** 링은 요소 바깥에 그려지므로 둘레까지 찍는다. */
async function shoot(page, target, margin = 6) {
  const { x, y, width, height } = await target.boundingBox();
  return PNG.sync.read(await page.screenshot({ clip: { x: Math.round(x) - margin, y: Math.round(y) - margin, width: Math.round(width) + margin * 2, height: Math.round(height) + margin * 2 } }));
}
/** 면을 한 번만 찍고 안의 요소마다 자리를 오린다. 하나씩 찍으면 WebKit에서 오래 걸린다. */
async function shootParts(page, face) {
  const photo = await shoot(page, face, 0);
  const { left, top, parts } = await face.evaluate((node) => {
    const { left, top } = node.getBoundingClientRect();
    return { left, top, parts: [...node.querySelectorAll("[data-part]")].map((part) => { const { x, y, width, height } = part.getBoundingClientRect(); return { name: part.dataset.part, box: [x, y, width, height] }; }) };
  });
  return parts.map(({ name, box }) => {
    const [x, y, width, height] = [box[0] - Math.round(left), box[1] - Math.round(top), box[2], box[3]].map(Math.round);
    const shot = new PNG({ width, height });
    PNG.bitblt(photo, shot, x, y, width, height, 0, 0);
    return { name, shot };
  });
}
const pixel = ({ data }, index) => [...data.subarray(index * 4, index * 4 + 3)];
const luminance = (color) => color.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
const contrast = (one, other) => { const [low, high] = [luminance(one), luminance(other)].sort((a, b) => a - b); return (high + 0.05) / (low + 0.05); };
/** 두 사진에서 `isChanged(전, 후)`인 픽셀의 수. */
const countChanged = (before, after, isChanged) => Array.from({ length: before.width * before.height }, (_, index) => index).filter((index) => isChanged(pixel(before, index), pixel(after, index))).length;
const isSeen = (before, after) => Math.max(...before.map((value, channel) => Math.abs(value - after[channel]))) >= 5;

const APPEARANCES = ["filled", "outlined", "transparent"];
const VARIANTS = ["primary", "secondary", "tertiary", "danger"];

/** 글자와 바탕의 대비. 가장 넓은 색을 바탕으로, 그것과 가장 뚜렷하게 갈리는 색을 글자로 본다. 둥근 모서리 밖은 재지 않도록 가운데만 읽는다. */
const readContrast = async (page, text) => contrastIn(await shoot(page, text, 0));
function contrastIn(shot) {
  const isInside = (index) => { const [x, y] = [index % shot.width, Math.floor(index / shot.width)]; return Math.min(x, shot.width - 1 - x) >= shot.width * 0.1 && Math.min(y, shot.height - 1 - y) >= shot.height * 0.1; };
  const colors = Array.from({ length: shot.width * shot.height }, (_, index) => index).filter(isInside).map((index) => pixel(shot, index));
  const counts = Map.groupBy(colors, String);
  const [face] = [...counts.values()].sort((one, other) => other.length - one.length)[0];
  return Math.max(...colors.map((color) => contrast(color, face)));
}

describe.each(["light", "dark"])("젤리의 상태 구분 (%s)", (mode) => {
  it.each([
    ["토글 버튼", "button", "button"],
    ["칩", "button", '[data-ui="chip"]'],
    ["범위", "input", '[data-ui="range-slider"]'],
    ["쪽 번호", '[aria-current="page"]', '[aria-current="page"]'],
    ["검색하는 선택칸", "input", '[data-ui="select"]'],
    ["보낸 말풍선", '[data-ui="list-item"] button', '[data-ui="list-item"]'],
    ["보낸 말풍선", '[data-ui="accordion-trigger"]', '[data-ui="accordion-trigger"]'],
    ...["primary", "tertiary"].map((variant) => ["보낸 말풍선", ...Array(2).fill(`[data-variant="${variant}"][data-appearance="transparent"]`)]),
    ...["filled tertiary 버튼", "채운 카드 안의 버튼", "고른 카드 안의 버튼"].map((name) => [name, ...Array(2).fill('[data-variant="tertiary"][data-appearance="filled"]')]),
  ])("%s: 키보드 포커스가 둘레와 3:1이 넘는 선으로 보인다", (name, target, frame) => withPage(mode, async (page) => {
    const box = inCase(page, name, frame);
    const before = await shoot(page, box);
    await page.keyboard.press("Shift");
    await inCase(page, name, target).focus();
    expect(countChanged(before, await shoot(page, box), (one, other) => contrast(one, other) > 3)).toBeGreaterThan(90);
  }));

  it.each([
    ...APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => [`${appearance} ${variant} 버튼`, "button"])),
    ["채운 카드 안의 줄", '[data-ui="list-item"]'], ["채운 카드", '[data-ui="card"]'], ["고른 카드", '[data-ui="card"]'],
  ])("%s: 움직임을 줄여도 가리킬 때와 누를 때 색이 달라진다", (name, target) => withPage(mode, async (page) => {
    const box = inCase(page, name, target);
    const { width, height } = await box.boundingBox();
    const area = width * height;
    const plain = await shoot(page, box, 0);
    await box.hover();
    const hovered = await shoot(page, box, 0);
    expect(countChanged(plain, hovered, isSeen), "호버").toBeGreaterThan(area / 2);
    await page.mouse.down();
    if (name.includes("버튼")) expect(await readContrast(page, box), "누른 글자").toBeGreaterThan(4.5);
    if (name.includes("버튼")) expect(countChanged(hovered, await shoot(page, box, 0), isSeen), "누름").toBeGreaterThan(area / 2);
    await page.mouse.up();
  }));

  it("채운 버튼은 종류마다 면의 색이 갈리고, 못 고르는 선택칸은 비어 있는 것과 면이 다르다", () => withPage(mode, async (page) => {
    const face = async (name, target) => { const shot = await shoot(page, inCase(page, name, target), 0); return pixel(shot, Math.floor(shot.height / 2) * shot.width + 6); };
    const isApart = (one, other, least) => expect(Math.max(...one.map((value, channel) => Math.abs(value - other[channel]))), `${one} / ${other}`).toBeGreaterThanOrEqual(least);
    for (const [index, one] of VARIANTS.entries())
      for (const other of VARIANTS.slice(index + 1)) isApart(await face(`filled ${one} 버튼`, "button"), await face(`filled ${other} 버튼`, "button"), 15);
    isApart(await face("빈 선택칸", '[data-ui="select"]'), await face("비활성 선택칸", '[data-ui="select"]'), 5);
  }));

  it.each(["채운 카드", "고른 카드", "팝오버"])("%s 안의 버튼은 가리킬 때와 누를 때 바탕에서 차례로 멀어지고 글자가 읽힌다", (place) => withPage(mode, async (page) => {
    if (place === "팝오버") await page.getByRole("button", { name: "팝오버" }).click();
    const box = place === "팝오버" ? page.locator('[data-ui="popover"]') : page.locator(`[data-case="${place} 안의 버튼"]`);
    for (const name of APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => `${appearance} ${variant}`))) {
      const button = box.getByRole("button", { name });
      const face = async () => { const shot = await shoot(page, button, 0); return pixel(shot, Math.floor(shot.height / 2) * shot.width + 6); };
      const far = (one, other) => Math.max(...one.map((value, channel) => Math.abs(value - other[channel])));
      const plain = await face();
      await button.hover();
      const hovered = await face();
      await page.mouse.down();
      const pressed = await face();
      const readable = await readContrast(page, button);
      await page.mouse.up();
      expect(readable, `${name} 글자`).toBeGreaterThan(4.5);
      // 다크의 채운 분홍은 가리키면 밝아지고 누르면 어두워진다.
      if (name === "filled primary") { expect(isSeen(hovered, plain) && isSeen(pressed, hovered) && isSeen(pressed, plain), name).toBe(true); continue; }
      expect(far(hovered, plain), `${name} 호버`).toBeGreaterThanOrEqual(5);
      expect(far(pressed, plain) - far(hovered, plain), `${name} 누름`).toBeGreaterThanOrEqual(5);
    }
  }));

  it("채운 카드 안에서도 비활성 입력칸의 윤곽이 보인다", () => withPage(mode, async (page) => {
    const shot = await shoot(page, inCase(page, "채운 카드 안의 입력칸", '[data-ui="input"]'));
    const middle = Math.floor(shot.height / 2) * shot.width;
    expect(isSeen(pixel(shot, middle + 1), pixel(shot, middle + 14))).toBe(true);
  }));

  it.each([
    ["채운 카드", "card"], // 같은 것끼리 겹치면 default에서도 같은 색이다.
    ["고른 카드"],
    ["중립 알림", "alert"],
    ["오류 알림"],
  ])("%s 안에서도 테두리 없는 상자들이 놓인 면과 구분된다", (place, same) => withPage(mode, async (page) => {
    for (const [slot, x, state = ""] of [["card", 6, '[data-variant="filled"]'], ["button", 6], ["chip", 6], ["chip", 6, "[data-selectable]"], ["badge", 4], ["alert", 4], ["code-block", 4], ["toggle-button", 6], ["select", 8], ["segmented-control", 3], ["slider", -12], ["progress", -8], ["level-meter", -1], ["skeleton", 8], ["stepper-marker", 4, '[data-status="pending"]']]) {
      if (slot === same) continue;
      const box = inCase(page, `${place} 안의 상자`, `[data-boxes] [data-ui="${slot}"]${state}`);
      const shot = await shoot(page, box);
      const row = Math.floor(shot.height / 2) * shot.width;
      const inside = x > 0 ? 6 + x : shot.width - 7 + x;
      const [face, card] = [pixel(shot, row + inside), pixel(shot, row + 1)];
      expect(isSeen(face, card), `${slot}${state} ${face} / ${card}`).toBe(true);
    }
    expect(await readContrast(page, inCase(page, `${place} 안의 상자`, '[data-ui="select"][data-invalid] span')), "오류인 선택칸의 글").toBeGreaterThan(4.5);
  }));

  it.each(["채운 카드", "고른 카드", "중립 알림"])("%s 안에서도 구분선이 보인다", (place) => withPage(mode, async (page) => {
    const shot = await shoot(page, inCase(page, `${place} 안의 상자`, '[data-ui="divider"]'));
    const column = Array.from({ length: shot.height }, (_, y) => pixel(shot, y * shot.width + 40));
    expect(Math.max(...column.map((color) => contrast(color, column[0])))).toBeGreaterThan(1.15);
  }));

  const FACES = [
    ["보낸 말풍선", '[data-case="보낸 말풍선"]'],
    ["툴팁", '[data-ui="tooltip"]', (page) => page.getByRole("button", { name: "도움말" }).hover()],
    ["물음표 도움말", '[data-ui="info-tooltip-content"]', (page) => page.locator('[data-ui="info-tooltip"]').hover()],
    ["토스트", '[data-ui="toast"]', (page) => page.getByRole("button", { name: "알리기" }).click()],
  ];
  const ERROR_FACE = ["오류 토스트", '[data-ui="toast"]', (page) => page.getByRole("button", { name: "망치기" }).click()];
  it.each([
    ["분홍 버튼", '[data-case="분홍 버튼"]'],
    ["분홍 토글", '[data-case="분홍 토글"]'],
    ...FACES,
    ERROR_FACE,
  ])("분홍 면에 놓은 것의 글이 읽힌다: %s", (_, target, open) => withPage(mode, async (page) => {
    await open?.(page);
    const face = page.locator(target);
    await face.waitFor();
    const parts = await face.locator("[data-part]").all();
    expect(parts.length).toBeGreaterThanOrEqual(13);
    for (const part of parts) expect(await readContrast(page, part), await part.getAttribute("data-part")).toBeGreaterThan(4.5);
  }));

  it.each([
    ...["light", "middle", "warm", "deep", "violet"].map((name) => ["강조색을 바꿔 이어받은 젤리", `?extend=${name}`]),
    // 쪽지의 색에 맞춰 안의 색을 새로 만드는 것은 다크뿐이다.
    ...["", ...(mode === "dark" ? ["&extend=deep", "&extend=neutral", "&extend=board"] : [])].map((query) => ["종이", `?theme=paper${query}`]),
  ])("%s의 글을 담는 면에서도 제 바탕이 없는 글과 배지, 단축키가 읽힌다: %s", (_, query) => withPage(mode, async (page) => {
    // 종이의 토스트는 좁아, 그냥 두면 견줄 것이 토스트 밖으로 넘친다.
    await page.addStyleTag({ content: '[data-ui="toast"] { max-width: none !important; min-width: 900px !important }' });
    for (const [name, target, open] of FACES) {
      await open?.(page);
      const face = page.locator(target);
      await face.waitFor();
      const parts = await shootParts(page, face);
      expect(parts.length).toBeGreaterThanOrEqual(13);
      for (const part of parts) expect(contrastIn(part.shot), `${name}: ${part.name}`).toBeGreaterThan(4);
    }
  }, query));

  it.each(FACES)("분홍 면에 놓은 목록과 트리의 고른 줄이 고르지 않은 줄과 구분된다: %s", (_, target, open) => withPage(mode, async (page) => {
    await open?.(page);
    const face = page.locator(target);
    await face.waitFor();
    /** 왼쪽 끝의 가운데. 글자가 없고 둥근 모서리에 걸리지 않는다. */
    const paint = async (name) => {
      const shot = await shoot(page, face.locator(`[data-part="${name}"] :is([data-ui="list-item"], [data-ui="tree-view-item"])`), -4);
      return pixel(shot, Math.floor(shot.height / 2) * shot.width);
    };
    for (const kind of ["줄", "가지"]) expect(isSeen(await paint(`고른 ${kind}`), await paint(`고르지 않은 ${kind}`)), kind).toBe(true);
  }));

  it.each([
    ...FACES,
    ERROR_FACE,
  ])("분홍 면에 놓은 표시가 바탕에 묻히지 않는다: %s", (_, target, open) => withPage(mode, async (page) => {
    await open?.(page);
    const face = page.locator(target);
    await face.waitFor();
    /** 첫 픽셀은 면의 색이다. 그 색과 뚜렷이 갈리는 픽셀을 센다. */
    const countSeen = async (name) => {
      const shot = await shoot(page, face.locator(`[data-mark="${name}"]`), 0);
      return countChanged(shot, shot, (color) => contrast(color, pixel(shot, 0)) > 1.5);
    };
    for (const kind of ["별점", "레벨", "진행률", "슬라이더", "범위"]) expect(await countSeen(`찬 ${kind}`) - await countSeen(`빈 ${kind}`), kind).toBeGreaterThan(300);
    expect(await countSeen("탭"), "탭").toBeGreaterThan(200);
    for (const kind of ["Circle", "Line", "LineTransparent", "회색 Line"]) expect(await countSeen(`끈 ${kind}`), kind).toBeGreaterThan(100);
  }));

  it.each(["light", "middle", "warm", "deep", "violet", "neutral", "both", "tooltip", "face", "text"])("이어받아 색을 바꾼 테마에서도 말풍선, 토스트, 툴팁의 글과 안의 버튼, 포커스가 보인다: %s", (name) => withPage(mode, async (page) => {
    const inBubble = (part, target = "") => inCase(page, "말풍선 버튼", `[data-part="${part}"] ${target}`);
    for (const part of ["글", "투명 버튼"]) expect(await readContrast(page, inBubble(part)), part).toBeGreaterThan(4.5);
    if (["light", "middle", "warm", "deep", "violet"].includes(name)) {
      const shot = await shoot(page, inBubble("줄"), 0);
      const [red, , blue] = pixel(shot, Math.floor(shot.height / 2) * shot.width + 40);
      expect(name === "warm" ? red - blue : blue - red, "채움의 색").toBeGreaterThan(30);
    }

    // 마우스를 쓴 뒤에는 Firefox와 WebKit이 포커스 링을 그리지 않으므로 링부터 잰다.
    await page.keyboard.press("Shift");
    for (const part of ["투명 버튼", "고른 줄"]) {
      const before = await shoot(page, inBubble(part));
      await inBubble(part, "button").focus();
      expect(countChanged(before, await shoot(page, inBubble(part)), (one, other) => contrast(one, other) > 3), `${part}의 포커스`).toBeGreaterThan(90);
    }

    const button = inBubble("버튼", "button");
    const resting = await shoot(page, button, 0);
    expect(await readContrast(page, button), "버튼").toBeGreaterThan(4.5);
    await button.hover();
    expect(await readContrast(page, button), "가리킨 버튼").toBeGreaterThan(4.5);
    await page.mouse.down();
    expect(await readContrast(page, button), "누른 버튼").toBeGreaterThan(4.5);
    // 키보드와 터치는 가리키지 않고 누르므로, 누른 색은 평소 색과도 달라야 한다.
    expect(countChanged(resting, await shoot(page, button, 0), isSeen), "평소와 누름").toBeGreaterThan(resting.width * resting.height / 2);
    await page.mouse.up();
    await page.mouse.move(1990, 2690);

    await page.getByRole("button", { name: "알리기" }).click();
    expect(await readContrast(page, page.locator('[data-ui="toast"] [data-part="primary 링크"]')), "토스트").toBeGreaterThan(4.5);
    await page.getByRole("button", { name: "도움말" }).hover();
    expect(await readContrast(page, page.locator('[data-ui="tooltip"] [data-part="primary 링크"]')), "툴팁").toBeGreaterThan(4.5);
  }, `?extend=${name}`));

  it.each(["light", "middle", "warm", "deep", "violet"])("이어받아 강조색을 바꿔도 버튼의 글이 평소, 가리킬 때, 누를 때 모두 읽힌다: %s", (name) => withPage(mode, async (page) => {
    for (const label of APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => `${appearance} ${variant} 버튼`))) {
      const button = inCase(page, label, "button");
      expect(await readContrast(page, button), label).toBeGreaterThan(4.5);
      await button.hover();
      expect(await readContrast(page, button), `${label} 가리킴`).toBeGreaterThan(4.5);
      await page.mouse.down();
      expect(await readContrast(page, button), `${label} 누름`).toBeGreaterThan(4.5);
      await page.mouse.up();
    }
  }, `?extend=${name}`));

  it("카드 안에 놓인 대화에서도 보낸 말풍선 안의 별과 투명한 버튼이 보인다", () => withPage(mode, async (page) => {
    for (const [name, least] of [["별", 1.5], ["버튼", 4.5]]) expect(await readContrast(page, inCase(page, "카드 안의 보낸 말풍선", `[data-part="${name}"]`)), name).toBeGreaterThan(least);
  }));

  it("보낸 말풍선 안의 버튼과 누르는 카드는 가리킬 때와 누를 때 색이 달라지고 글이 읽힌다", () => withPage(mode, async (page) => {
    const bubble = page.locator('[data-case="보낸 말풍선"]');
    for (const name of [...APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => `${appearance} ${variant}`)), "누르는 카드"]) {
      const target = name === "누르는 카드" ? bubble.locator(`[data-part="${name}"] [data-ui="card"]`) : bubble.getByRole("button", { name });
      const plain = await shoot(page, target, 0);
      const area = plain.width * plain.height;
      expect(await readContrast(page, target), name).toBeGreaterThan(4.5);
      await target.hover();
      const hovered = await shoot(page, target, 0);
      expect(countChanged(plain, hovered, isSeen), `${name} 호버`).toBeGreaterThan(area / 2);
      expect(await readContrast(page, target), `${name} 호버한 글`).toBeGreaterThan(4.5);
      if (name === "누르는 카드") continue;
      await page.mouse.down();
      expect(countChanged(hovered, await shoot(page, target, 0), isSeen), `${name} 누름`).toBeGreaterThan(area / 2);
      expect(await readContrast(page, target), `${name} 누른 글`).toBeGreaterThan(4.5);
      await page.mouse.up();
      await page.mouse.move(1990, 2690);
    }
  }));

  it("세로 단계 표시의 선이 아직 가지 않은 단계의 동그라미에 비치지 않는다", () => withPage(mode, async (page) => {
    for (const place of ["채운 카드", "고른 카드"]) {
      const marker = page.locator(`[data-case="${place} 안의 상자"] [data-ui="stepper-marker"]`).nth(2);
      const shot = await shoot(page, marker, 0);
      const middle = Math.floor(shot.width / 2);
      const [face, ...line] = [middle - 5, middle - 1, middle, middle + 1].map((x) => pixel(shot, 3 * shot.width + x));
      for (const color of line) expect(color).toEqual(face);
      expect(await readContrast(page, marker), "숫자").toBeGreaterThan(4.5);
    }
  }));

  it("비활성 숫자칸의 바탕은 한 겹이다", () => withPage(mode, async (page) => {
    const [outer, inner] = await Promise.all(['[data-ui="number-input"]', '[data-ui="input"]'].map((target) => inCase(page, "비활성 숫자칸", target).evaluate((node) => getComputedStyle(node).backgroundColor)));
    expect(outer).not.toBe("rgba(0, 0, 0, 0)");
    expect(inner).toBe("rgba(0, 0, 0, 0)");
  }));

  it.each([
    ["달력의 날짜", "날짜", '[data-ui="picker-day"]:not([data-selected], [data-outside])'],
    ["다음 달 단추", "날짜", '[data-ui="picker-navigation"] >> nth=1'],
    ["전체 선택", "여럿", '[data-ui="select-panel"] button'],
    ["팝오버 안의 줄", "팝오버", '[data-ui="popover"] [data-ui="list-item"]'],
    ["팝오버 안의 채운 카드", "팝오버", '[data-ui="popover"] [data-ui="card"]'],
  ])("패널 안의 %s: 가리키면 색이 달라진다", (_, opener, target) => withPage(mode, async (page) => {
    await page.locator('[data-case="여는 것"]').locator(`button:text-is("${opener}"), [aria-label="${opener}"]`).first().click();
    const row = page.locator(target).first();
    await row.waitFor();
    await page.mouse.move(1990, 2690);
    const before = await shoot(page, row, 0);
    await row.hover();
    expect(countChanged(before, await shoot(page, row, 0), isSeen)).toBeGreaterThan(before.width * before.height / 3);
  }));

  it("메뉴에서 고를 수 없는 항목에는 표시가 없고, 하위 메뉴로 옮겨 가도 그것을 연 항목은 표시된다", () => withPage(mode, async (page) => {
    await page.getByRole("button", { name: "메뉴", exact: true }).click();
    const item = (name) => page.getByRole("menuitem", { name, exact: true });
    const disabled = await shoot(page, item("못 고름"), 0);
    await item("못 고름").hover({ force: true });
    expect(countChanged(disabled, await shoot(page, item("못 고름"), 0), isSeen)).toBe(0);

    const opener = await shoot(page, item("더"), 0);
    await item("더").hover();
    await item("안쪽").hover();
    expect(countChanged(opener, await shoot(page, item("더"), 0), isSeen)).toBeGreaterThan(opener.width * opener.height / 2);
  }));

  it("선택칸에서 가리킨 옵션의 설명은 표시 위에서도 4.5:1이 넘고, 고를 수 없는 옵션에는 표시가 없다", () => withPage(mode, async (page) => {
    await page.getByRole("combobox", { name: "과일" }).click();
    const option = (name) => page.getByRole("option", { name });
    const disabled = await shoot(page, option("배"), 0);
    await option("배").hover({ force: true });
    expect(countChanged(disabled, await shoot(page, option("배"), 0), isSeen)).toBe(0);

    await option("사과").hover();
    expect(await readContrast(page, option("사과").getByText("아삭하다"))).toBeGreaterThan(4.5);
  }));

  it("메뉴에서 가리킨 링크의 글은 표시 위에서도 4.5:1이 넘고, 위험한 링크의 표시는 붉다", () => withPage(mode, async (page) => {
    await page.getByRole("button", { name: "링크", exact: true }).click();
    const faces = [];
    for (const [name, description] of [["열기", "새 창"], ["지우기", "되돌릴 수 없음"]]) {
      const item = page.getByRole("menuitem", { name });
      await item.hover();
      for (const text of [name, description]) expect(await readContrast(page, item.getByText(text, { exact: true })), text).toBeGreaterThan(4.5);
      // 라이트에서는 두 색이 가까워 픽셀이 아니라 칠하는 값으로 견준다.
      faces.push(await page.locator('[data-ui="menu"]').evaluate((menu) => getComputedStyle(menu, "::before").backgroundColor));
    }
    expect(faces[0]).not.toBe(faces[1]);
  }));

  it("고른 라디오도 가리키면 테두리가 진해진다", () => withPage(mode, async (page) => {
    const radio = inCase(page, "고른 라디오", '[data-ui="radio"]');
    const before = await shoot(page, radio, 0);
    await inCase(page, "고른 라디오", "label").hover();
    expect(countChanged(before, await shoot(page, radio, 0), isSeen)).toBeGreaterThan(before.width * 2);
  }));

  it("고른 칸만 비활성이면 표시와 글자가 흐려진다", () => withPage(mode, async (page) => {
    const [enabled, disabled] = await Promise.all(["칸 고름", "칸 고름 비활성"].map(async (name) => {
      const label = inCase(page, name, "label");
      const { width, height } = await label.boundingBox();
      return { label, width, height };
    }));
    const [one, other] = [await shoot(page, enabled.label, 0), await shoot(page, disabled.label, 0)];
    expect(countChanged(one, other, isSeen)).toBeGreaterThan(enabled.width * enabled.height / 2);
  }));
});

it("테마의 CSS가 컴포넌트보다 늦게 와도 고른 칸의 표시가 나타난다", () => withPage("light", async (page) => {
  // 탭의 표시는 글자 아래의 짧은 줄이라 차지하는 넓이가 작다.
  const boxes = [[inCase(page, "칸 고름", "label"), 0.5], [inCase(page, "탭", '[role="tab"] >> nth=1'), 0.05]];
  await page.evaluate(() => window.addTheme());
  const isPink = ([red, green]) => red - green > 15;
  for (const [box, share] of boxes) {
    await expect.poll(async () => { const shot = await shoot(page, box, 0); return countChanged(shot, shot, isPink) / (shot.width * shot.height); }).toBeGreaterThan(share);
  }
}, "?late"));
