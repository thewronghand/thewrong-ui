import { captureOpen, openUnits, pack, readOpenable, readThemes, shootUnits } from "./capture.mjs";
import { isSame, readPng, trim, writePng } from "./pixels.mjs";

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

/** 앞뒤 그림이 다르면 PNG로 담는다. 한쪽에만 있으면 그쪽만 담는다. */
const findChange = (place, name, look, before, after) =>
  before && after && isSame(before, after) ? [] : [{ place, name, look, before: before && writePng(before), after: after && writePng(after) }];

async function compareHome(browser, sites, look) {
  const [before, after] = await Promise.all([openUnits(browser, sites.before, look), openUnits(browser, sites.after, look)]);
  const pairs = pairUnits(before.units, after.units);
  // 자리가 밀리면 테두리의 픽셀이 조금씩 달라진다. 큰 쪽에 맞춘 자리를 함께 써서 바뀌지 않은 칸은 앞뒤가 똑같이 그려지게 한다.
  const { slots, height } = pack(pairs.map((pair) => ({ width: Math.max(pair.before?.width ?? 0, pair.after?.width ?? 0), height: Math.max(pair.before?.height ?? 0, pair.after?.height ?? 0) })));
  const placeUnits = (side, units) => ({ height, slots: units.map((unit) => slots[pairs.findIndex((pair) => pair[side] === unit)]) });
  const [shotBefore, shotAfter] = await Promise.all([shootUnits(before, placeUnits("before", before.units)), shootUnits(after, placeUnits("after", after.units))]);
  const changes = [];
  if (!shotBefore.image.equals(shotAfter.image)) {
    const [imagesBefore, imagesAfter] = [shotBefore.crop(), shotAfter.crop()];
    for (const pair of pairs) {
      const { place, name } = pair.after ?? pair.before;
      const [indexBefore, indexAfter] = [before.units.indexOf(pair.before), after.units.indexOf(pair.after)];
      if (pair.before && pair.after && isSame(imagesBefore[indexBefore], imagesAfter[indexAfter])) continue;
      // 한 장에 함께 그리면 다른 칸의 크기나 그림자가 바뀌지 않은 칸의 픽셀까지 바꾸기도 한다. 다르게 나온 칸은 혼자 놓고 다시 찍어 확인한다.
      const [aloneBefore, aloneAfter] = await Promise.all([pair.before && shotBefore.shootAlone(indexBefore), pair.after && shotAfter.shootAlone(indexAfter)]);
      changes.push(...findChange(place, name, look, aloneBefore, aloneAfter));
    }
  }
  await Promise.all([shotBefore.close(), shotAfter.close()]);
  return changes;
}

async function compareOpen(browser, sites, looks, { name, sides }) {
  const [before, after] = await Promise.all(["before", "after"].map((side) => (sides.includes(side) ? captureOpen(browser, sites[side], looks, name) : undefined)));
  const unopened = [before === null && "main", after === null && "PR"].filter(Boolean);
  if (unopened.length > 0) return { changes: [], unopened: [{ name, sides: unopened }] };
  const findOpenChange = (look, index) => {
    const [a, b] = [before?.shots[index], after?.shots[index]];
    if (a && b && a.equals(b)) return [];
    if ((after ?? before).isCovering) return [{ place: "열린 모양", name, look, before: a, after: b }];
    const read = (shot) => shot && trim(readPng(shot), TRIM_MARGIN);
    return findChange("열린 모양", name, look, read(a), read(b));
  };
  return {
    changes: looks.flatMap(findOpenChange),
    unopened: [],
  };
}

/**
 * 두 소개 사이트에서 모양이 다른 곳을 찾는다. `sites`는 앞뒤 사이트의 주소다.
 * `only`로 테마(`themes`), 라이트와 다크(`modes`), 열어 볼 것(`open`)을 좁힐 수 있다.
 */
export async function compareSites(browser, sites, { only = {}, concurrency = 4 } = {}) {
  const [themesBefore, themesAfter] = await Promise.all([readThemes(browser, sites.before), readThemes(browser, sites.after)]);
  const unknown = (only.themes ?? []).filter((theme) => !themesBefore.includes(theme) && !themesAfter.includes(theme));
  if (unknown.length > 0) throw new Error(`없는 테마: ${unknown.map((theme) => JSON.stringify(theme)).join(", ")}. 쓸 수 있는 이름: ${themesAfter.join(", ")}`);
  const looks = themesAfter
    .filter((theme) => themesBefore.includes(theme) && (only.themes ?? themesAfter).includes(theme))
    .flatMap((theme) => (only.modes ?? MODES).map((mode) => ({ theme, mode })));
  if (looks.length === 0) throw new Error("고른 테마가 앞뒤 가운데 한쪽에만 있어 비교할 것이 없습니다.");
  const [openBefore, openAfter] = await Promise.all([readOpenable(browser, sites.before), readOpenable(browser, sites.after)]);
  const openable = [...new Set([...openAfter, ...openBefore])]
    .filter((name) => (only.open ?? [name]).includes(name))
    .map((name) => ({ name, sides: [openBefore.includes(name) && "before", openAfter.includes(name) && "after"].filter(Boolean) }));

  // 하나를 비교할 때 앞뒤를 함께 찍으므로 절반씩 돌린다.
  const size = Math.max(1, Math.floor(concurrency / 2));
  const homes = await mapPool(looks, size, (look) => compareHome(browser, sites, look));
  const opens = await mapPool(openable, size, (item) => compareOpen(browser, sites, looks, item));
  return {
    looks,
    isEveryTheme: only.themes === undefined,
    changes: [...homes.flat(), ...opens.flatMap(({ changes }) => changes)],
    unopened: opens.flatMap(({ unopened }) => unopened),
    addedThemes: themesAfter.filter((theme) => !themesBefore.includes(theme)),
    removedThemes: themesBefore.filter((theme) => !themesAfter.includes(theme)),
  };
}
