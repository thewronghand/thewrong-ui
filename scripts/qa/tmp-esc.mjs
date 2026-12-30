import { startFixtureBrowser } from "./fixture-browser.mjs";
const f = await startFixtureBrowser(); const seen = {};
for (let i = 0; i < 25; i++) {
  const page = await f.browser.newPage();
  await page.goto(`${f.base}tests/fixtures/added-components.html?case=menu`);
  await page.locator("html[data-ready]").waitFor({ state: "attached" });
  await page.evaluate(() => { window.told = []; const t0 = performance.now();
    const say = (x) => window.told.push(`${Math.round(performance.now() - t0)} ${x}`);
    for (const type of ["keydown", "focusin", "focusout", "mouseover"]) document.addEventListener(type, (e) => say(`${type} ${e.key ?? ""} ${e.target.textContent?.slice(0, 8)}`), true);
    new MutationObserver(() => say(`tips ${document.querySelectorAll('[role="tooltip"]').length} menus ${document.querySelectorAll('[role="menu"]').length}`)).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["role"] }); });
  await page.getByRole("button", { name: "모달", exact: true }).click();
  await page.getByRole("button", { name: "모달 더보기" }).press("Enter");
  await page.getByRole("menu").waitFor();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  const k = [await page.getByRole("menu").count(), await page.getByRole("dialog").count(), await page.getByRole("tooltip").count()].join();
  seen[k] = (seen[k] ?? 0) + 1;
  if (k !== "0,1,0") console.log(k, JSON.stringify(await page.evaluate(() => window.told)));
  await page.close();
}
console.log(process.argv[2], JSON.stringify(seen)); await f.close(); process.exit(0);
