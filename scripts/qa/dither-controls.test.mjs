import { describe, expect, it } from "vitest";

import { button, forEngine, withFace } from "./dither-page.mjs";
import { contrast, countChanged, isSeen, pixel, readWorstContrast, shoot, shootWithoutText, toBytes } from "./painted.mjs";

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
  it.each(forEngine([["페이지", ""], ["고른 카드", ""], ["보낸 말풍선", ""], ["토스트", ""], ["액션 토스트", ""], ["페이지", "teal"], ["보낸 말풍선", "teal"], ["페이지", "sun"]]))("%s에 놓은 버튼은 올릴 때와 누를 때 달라지고 글이 읽힌다 %s", (face, extend) => withFace(face, mode, async (page, kit) => {
    for (const target of await kit.locator('[data-group="buttons"] [data-ui="button"]').all()) {
      // 누른 채 옮기면 WebKit은 링크를 끌기 시작하고 Firefox는 글을 고르기 시작한다. 제자리에서 놓되 링크를 따라가지 않게 한다.
      await target.evaluate((node) => node.addEventListener("click", (event) => { event.preventDefault(); event.stopPropagation(); }));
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
      await page.mouse.up();
      await page.mouse.move(995, 995);
    }
  }, extend, { only: "buttons", height: 1000 }), 60000);

  it.each(forEngine(["페이지", "고른 카드", "보낸 말풍선", "토스트", "액션 토스트"]))("%s에 놓은 것의 키보드 포커스가 3:1이 넘는 선으로 보인다", (face) => withFace(face, mode, async (page, kit) => {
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
  }, "", { only: "buttons states fields small large", height: 4000 }), 60000);

  it.each(forEngine(["페이지", "중립 알림", "받은 말풍선", "보낸 말풍선"]))("%s의 색이나 강조색과 겹치는 것도 묻히지 않는다", (face) => withFace(face, mode, async (page, kit) => {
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
      const [rgb] = await toBytes(page, [ink]);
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
