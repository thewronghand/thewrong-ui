import { captureOpen, openStateCells, openStateTab, openUnits, pack, readOpenable, readOpenableStates, readSheets, readStateTabs, readThemes, shootUnits, splitSheets } from "./capture.mjs";
import { isAlike, isSame, isSlight, readPng, trim, writePng } from "./pixels.mjs";
import { STATE_PLACES } from "./report.mjs";

const MODES = ["light", "dark"];
/** 뜬 것을 잘라 낼 때 남기는 여백(그림의 픽셀). */
const TRIM_MARGIN = 24;

/** 정한 수만큼 나란히 돌리고 결과를 넣은 차례대로 돌려준다. */
async function mapPool(items, size, run) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await run(items[index]);
    }
  };
  await Promise.all(Array.from({ length: size }, worker));
  return results;
}

/**
 * 앞뒤의 칸을 이름으로 짝짓는다. 카드의 이름은 안에 적힌 글이라 글이 바뀌면 이름도 바뀐다.
 * 이름이 맞지 않는 카드가 앞뒤에 같은 수만큼 남으면 차례대로 짝짓는다.
 */
export function pairUnits(before, after) {
  const key = ({ place, name }) => `${place}/${name}`;
  const rest = new Map(before.map((unit) => [key(unit), unit]));
  const pairs = after.map((unit) => {
    const match = rest.get(key(unit));
    rest.delete(key(unit));
    return { before: match, after: unit };
  });
  const lonely = pairs.filter((pair) => !pair.before && pair.after.place === "카드");
  const left = [...rest.values()].filter(({ place }) => place === "카드");
  if (left.length === lonely.length)
    left.forEach((unit, index) => {
      lonely[index].before = unit;
      rest.delete(key(unit));
    });
  return [...pairs, ...[...rest.values()].map((unit) => ({ before: unit, after: undefined }))];
}

/** All states는 칸이 많아 찍을 때마다 조금씩 다른 픽셀이 섞인다. */
const areSame = (place, before, after) => (STATE_PLACES.includes(place) ? isAlike : isSame)(before, after);

/** 앞뒤 그림이 다르면 PNG로 담는다. 한쪽에만 있으면 그쪽만 담는다. */
const findChange = (place, name, look, before, after) =>
  before && after && areSame(place, before, after) ? [] : [{ place, name, look, before: before && writePng(before), after: after && writePng(after) }];

/** 앞뒤의 칸을 같은 자리에 놓고 찍어 다른 것을 찾는다. `split`은 칸을 여러 장으로 나누는 법이다. */
async function compareUnits(before, after, look, split = (sizes) => [sizes.map((_, index) => index)]) {
  const pairs = pairUnits(before.units, after.units);
  // 자리가 밀리면 테두리의 픽셀이 조금씩 달라진다. 큰 쪽에 맞춘 자리를 함께 써서 바뀌지 않은 칸은 앞뒤가 똑같이 그려지게 한다.
  const sizes = pairs.map((pair) => ({ width: Math.max(pair.before?.width ?? 0, pair.after?.width ?? 0), height: Math.max(pair.before?.height ?? 0, pair.after?.height ?? 0) }));
  const changes = [];
  for (const group of split(sizes)) {
    const { slots, height } = pack(group.map((index) => sizes[index]));
    const placeUnits = (side, units) => ({ height, slots: units.map((unit) => slots[group.findIndex((index) => pairs[index][side] === unit)]) });
    const [shotBefore, shotAfter] = await Promise.all([shootUnits(before, placeUnits("before", before.units)), shootUnits(after, placeUnits("after", after.units))]);
    if (shotBefore.image.equals(shotAfter.image)) continue;
    const [imagesBefore, imagesAfter] = [shotBefore.crop(), shotAfter.crop()];
    for (const index of group) {
      const pair = pairs[index];
      const { place, name } = pair.after ?? pair.before;
      const [indexBefore, indexAfter] = [before.units.indexOf(pair.before), after.units.indexOf(pair.after)];
      if (pair.before && pair.after && areSame(place, imagesBefore[indexBefore], imagesAfter[indexAfter])) continue;
      // 한 장에 함께 그리면 다른 칸의 크기나 그림자가 바뀌지 않은 칸의 픽셀까지 바꾸기도 한다. 다르게 나온 칸은 혼자 놓고 다시 찍어 확인한다.
      const [aloneBefore, aloneAfter] = await Promise.all([pair.before && shotBefore.shootAlone(indexBefore, sizes[index].height), pair.after && shotAfter.shootAlone(indexAfter, sizes[index].height)]);
      changes.push(...findChange(place, name, look, aloneBefore, aloneAfter));
    }
  }
  return changes;
}

async function compareHome(browser, sites, look) {
  const [before, after] = await Promise.all([openUnits(browser, sites.before, look), openUnits(browser, sites.after, look)]);
  const changes = await compareUnits(before, after, look);
  await Promise.all([before.page.close(), after.page.close()]);
  return changes;
}

/** 조금 다른 것은 두 번까지 `again`으로 새로 찍어 보고, 그때도 다른 것만 남긴다. 한꺼번에 여럿이 다르면 우연이 아니므로 그대로 둔다. */
async function confirmSlight(changes, again) {
  const key = ({ name, look }) => `${name} ${look.theme} ${look.mode}`;
  let left = changes;
  for (let attempt = 0; attempt < 2; attempt++) {
    const slight = left.filter(({ before, after }) => before && after && isSlight(readPng(before), readPng(after)));
    if (slight.length === 0 || slight.length > 5) break;
    const found = new Set((await again()).map(key));
    left = left.filter((change) => !slight.includes(change) || found.has(key(change)));
  }
  return left;
}

/** All states의 탭 하나를 한 테마의 모양마다 비교한다. */
async function compareStates(browser, sites, looks, tab) {
  const openPages = () => Promise.all([sites.before, sites.after].map((site) => openStateTab(browser, site, tab)));
  const comparePages = async (pages, look) => {
    const [before, after] = await Promise.all(pages.map((page) => readSheets(page, look)));
    return compareUnits(before, after, look, splitSheets);
  };
  const closePages = (pages) => Promise.all(pages.map((page) => page.close()));
  const pages = await openPages();
  const changes = [];
  for (const look of looks) {
    const again = async () => {
      const fresh = await openPages();
      const found = await comparePages(fresh, look);
      await closePages(fresh);
      return found;
    };
    changes.push(...(await confirmSlight(await comparePages(pages, look), again)));
  }
  await closePages(pages);
  return changes;
}

/** 하나를 연 모양을 비교한다. `tab`이 있으면 전체 목록이 아니라 All states의 그 탭에 있는 칸이다. */
async function compareOpen(browser, sites, looks, { name, sides, tab }) {
  const place = tab === undefined ? "열린 모양" : "상태별 열린 모양";
  const [before, after] = await Promise.all(["before", "after"].map((side) => (sides.includes(side) ? captureOpen(browser, sites[side], looks, name, tab) : undefined)));
  const unopened = [before === null && "main", after === null && "PR"].filter(Boolean);
  if (unopened.length > 0) return { changes: [], unopened: [{ name: tab === undefined ? name : `All states의 ${name}`, sides: unopened }] };
  const findOpenChange = (look, index) => {
    const [a, b] = [before?.shots[index], after?.shots[index]];
    if (a && b && a.equals(b)) return [];
    const { isCovering } = after ?? before;
    const read = (shot) => shot && (isCovering ? readPng(shot) : trim(readPng(shot), TRIM_MARGIN));
    return findChange(place, name, look, read(a), read(b));
  };
  return {
    changes: looks.flatMap(findOpenChange),
    unopened: [],
  };
}

/** 한 탭에서 이어서 여는 칸의 수. 너무 길면 나란히 도는 것 가운데 하나만 늦게 끝난다. */
const CELLS_AT_ONCE = 12;
const chunk = (items, size) => Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));

/** All states의 한 탭에서 칸들을 연 모양을 비교한다. 이어서 여느라 달라졌을 수 있는 칸은 `compareOpen`으로 새로 열어 확인한다. */
async function compareOpenStates(browser, sites, looks, { tab, items }) {
  const [before, after] = [sites.before, sites.after].map((site) => openStateCells(browser, site, looks, tab));
  const results = [];
  for (const { name, sides } of items) {
    const [a, b] = sides.length === 2 ? await Promise.all([before.capture(name), after.capture(name)]) : [];
    if (a && b && a.shots.every((shot, index) => shot.equals(b.shots[index]))) continue;
    const item = { name, sides, tab };
    const { changes, unopened } = await compareOpen(browser, sites, looks, item);
    results.push({ unopened, changes: await confirmSlight(changes, async () => (await compareOpen(browser, sites, looks, item)).changes) });
  }
  await Promise.all([before.close(), after.close()]);
  return { changes: results.flatMap(({ changes }) => changes), unopened: results.flatMap(({ unopened }) => unopened) };
}

/** 앞뒤 어느 쪽에 있는지 적은 목록. 뒤의 차례대로 두고, 앞에만 있는 것은 끝에 붙인다. */
const pairNames = (before, after) => [...new Set([...after, ...before])].map((name) => ({ name, sides: [before.includes(name) && "before", after.includes(name) && "after"].filter(Boolean) }));

/** All states에서 비교할 탭과, 한쪽에 없어 비교하지 못하는 것(`missing`). */
async function readStates(browser, sites, only) {
  const [before, after] = await Promise.all([readStateTabs(browser, sites.before), readStateTabs(browser, sites.after)]);
  if (!before || !after) return { tabs: [], openable: [], missing: before || after ? [{ name: "모든 상태", side: before ? "PR" : "main" }] : [] };
  const pairs = pairNames(before, after).filter(({ name }) => (only.tabs ?? [name]).includes(name));
  const tabs = pairs.filter(({ sides }) => sides.length === 2).map(({ name }) => name);
  const readOpenables = async (tab) => {
    const [openBefore, openAfter] = await Promise.all([readOpenableStates(browser, sites.before, tab), readOpenableStates(browser, sites.after, tab)]);
    const items = pairNames(openBefore, openAfter).filter(({ name }) => (only.openStates ?? [name]).includes(name));
    return chunk(items, CELLS_AT_ONCE).map((part) => ({ tab, items: part }));
  };
  return {
    tabs,
    openable: (await mapPool(tabs, 2, readOpenables)).flat(),
    missing: pairs.filter(({ sides }) => sides.length === 1).map(({ name, sides }) => ({ name: `모든 상태의 ${name} 탭`, side: sides[0] === "before" ? "PR" : "main" })),
  };
}

/**
 * 두 소개 사이트에서 모양이 다른 곳을 찾는다. `sites`는 앞뒤 사이트의 주소다. `hasStates`면 All states 페이지도 비교한다.
 * `only`로 테마(`themes`), 라이트와 다크(`modes`), 열어 볼 것(`open`), All states의 탭(`tabs`)과 거기서 열어 볼 칸(`openStates`)을 좁힐 수 있다. `home`이 `false`면 전체 목록과 카드는 비교하지 않는다.
 */
export async function compareSites(browser, sites, { only = {}, concurrency = 4, hasStates = false } = {}) {
  const [themesBefore, themesAfter] = await Promise.all([readThemes(browser, sites.before), readThemes(browser, sites.after)]);
  const unknown = (only.themes ?? []).filter((theme) => !themesBefore.includes(theme) && !themesAfter.includes(theme));
  if (unknown.length > 0) throw new Error(`없는 테마: ${unknown.map((theme) => JSON.stringify(theme)).join(", ")}. 쓸 수 있는 이름: ${themesAfter.join(", ")}`);
  const looks = themesAfter
    .filter((theme) => themesBefore.includes(theme) && (only.themes ?? themesAfter).includes(theme))
    .flatMap((theme) => (only.modes ?? MODES).map((mode) => ({ theme, mode })));
  if (looks.length === 0) throw new Error("고른 테마가 앞뒤 가운데 한쪽에만 있어 비교할 것이 없습니다.");
  const [openBefore, openAfter] = await Promise.all([readOpenable(browser, sites.before), readOpenable(browser, sites.after)]);
  const openable = pairNames(openBefore, openAfter).filter(({ name }) => (only.open ?? [name]).includes(name));
  const states = hasStates ? await readStates(browser, sites, only) : { tabs: [], openable: [], missing: [] };

  // 하나를 비교할 때 앞뒤를 함께 찍으므로 절반씩 돌린다.
  const size = Math.max(1, Math.floor(concurrency / 2));
  const homes = await mapPool(only.home === false ? [] : looks, size, (look) => compareHome(browser, sites, look));
  // 무거운 테마를 거친 페이지는 다음 테마로 바꿀 때 1분 넘게 멎기도 한다. 테마마다 새로 연다.
  const themes = [...new Set(looks.map(({ theme }) => theme))];
  const themedTabs = states.tabs.flatMap((tab) => themes.map((theme) => ({ tab, looks: looks.filter((look) => look.theme === theme) })));
  const sheets = await mapPool(themedTabs, size, ({ tab, looks: themed }) => compareStates(browser, sites, themed, tab));
  const opens = [
    ...(await mapPool(openable, size, (item) => compareOpen(browser, sites, looks, item))),
    ...(await mapPool(states.openable, size, (item) => compareOpenStates(browser, sites, looks, item))),
  ];
  return {
    looks,
    isEveryTheme: only.themes === undefined,
    changes: [...homes.flat(), ...sheets.flat(), ...opens.flatMap(({ changes }) => changes)],
    unopened: opens.flatMap(({ unopened }) => unopened),
    missing: states.missing,
    addedThemes: themesAfter.filter((theme) => !themesBefore.includes(theme)),
    removedThemes: themesBefore.filter((theme) => !themesAfter.includes(theme)),
  };
}
