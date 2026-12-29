import { describe, expect, it } from "vitest";

import { APPEARANCES, contrast, contrastIn, countChanged, inCase, isSeen, pixel, readContrast, shoot, shootParts, VARIANTS, withPage } from "./jelly-page.mjs";

describe.each(["light", "dark"])("글을 담는 면 (%s)", (mode) => {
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
    const parts = await shootParts(page, face);
    expect(parts.length).toBeGreaterThanOrEqual(13);
    for (const part of parts) expect(contrastIn(part.shot), part.name).toBeGreaterThan(4.5);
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

  it("종이의 토스트에 넣은 켠 버튼은 키보드 포커스가 보인다", () => withPage(mode, async (page) => {
    await page.getByRole("button", { name: "알리기" }).click();
    const button = page.locator('[data-ui="toast"] [data-ui="toggle-button"]');
    const before = await shoot(page, button);
    await page.keyboard.press("Shift");
    await button.focus();
    expect(countChanged(before, await shoot(page, button), (one, other) => contrast(one, other) > 3)).toBeGreaterThan(90);
  }, "?theme=paper"));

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
});
