/** All states의 칸(`[data-opens]`)을 여는 법. 이름표 검사(`scripts/qa/all-states.test.mjs`)와 사진 비교가 함께 쓴다. */
const OPENERS = {
  click: ["[aria-haspopup]:enabled", "button:enabled", "input:enabled"],
  hover: ["button"],
  contextmenu: ["*"],
};

/** 여는 버튼을 누르거나 가리킨다. 칸이 무엇을 눌러야 하는지 적었으면(`data-opens-on`) 그것이다. */
export async function openCell(cell, options = { timeout: 5000 }) {
  const by = await cell.getAttribute("data-opens");
  const on = await cell.getAttribute("data-opens-on");
  const demo = cell.locator("> div");
  let target = demo.locator(on ?? OPENERS[by][0]).first();
  for (const selector of on ? [] : OPENERS[by]) {
    target = demo.locator(selector).first();
    if ((await target.count()) > 0) break;
  }
  if (by === "hover") await target.hover(options);
  else await target.click({ button: by === "contextmenu" ? "right" : "left", ...options });
}

/** 페이지 안에서 돌려, 그려진 것과 그 상태를 읽는다. 열면 달라지고, 닫으면 처음으로 돌아온다. `data-offscreen`은 스크롤만 해도 바뀌어 뺀다. */
export const readParts = () =>
  [...document.querySelectorAll("[data-ui]")]
    .map(({ attributes }) => [...attributes].filter(({ name }) => /^(data-(?!offscreen)|aria-expanded)/.test(name)).map(({ name, value }) => `${name}=${value}`).join(" "))
    .join("\n");
