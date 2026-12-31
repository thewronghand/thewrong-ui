import { entries } from "../examples";
import { buttons } from "./buttons";
import { data } from "./data";
import { dates } from "./dates";
import { getSlug, type Sheet } from "./define";
import { display } from "./display";
import { fields } from "./fields";
import { layout } from "./layout";
import { navigation, utilities } from "./navigation";
import { overlays } from "./overlays";

/** 그릴 것이 없는 컴포넌트와 까닭. */
export const UNDRAWN: Readonly<Record<string, string>> = {
  LocaleProvider: "컴포넌트가 쓰는 글만 바꾸고 요소를 그리지 않는다",
};

export const SHEETS: readonly Sheet[] = [...buttons, ...fields, ...dates, ...overlays, ...data, ...layout, ...display, ...navigation, ...utilities];

/** 그 장이 속한 문서. `Radio.Item`은 `Radio`를 내보내는 문서에 있다. */
export function getEntry({ name }: Pick<Sheet, "name">) {
  const entry = entries.find(({ exports }) => exports.includes(name.split(".")[0] ?? name));
  if (!entry) throw new Error(`${name}: docs/manifest.json에 없는 이름입니다. npm run docs를 실행하세요.`);
  return entry;
}

export interface Group {
  /** 주소에 쓰는 이름. `#states--forms`의 `forms`다. */
  id: string;
  label: string;
  sheets: Sheet[];
}

/** 문서의 분류대로 나눈 탭. */
export const GROUPS: readonly Group[] = [...new Set(entries.map(({ category }) => category))]
  .map((label) => ({ id: label.toLowerCase(), label, sheets: SHEETS.filter((sheet) => getEntry(sheet).category === label) }))
  .filter(({ sheets }) => sheets.length > 0);

/** 주소의 `#states--` 뒤를 탭과 장, 칸으로 나눈다. 모르는 이름이면 첫 탭이다. */
export function findPlace(section: string): { group: Group | undefined; slug?: string; cell?: string } {
  const [name = "", ...rest] = section.split("--");
  const byGroup = GROUPS.find(({ id }) => id === name);
  if (byGroup) return { group: byGroup };
  // 컴포넌트의 이름이 아니라 문서의 이름(`radio`)이면 그 문서의 첫 장으로 간다.
  const target = SHEETS.find((sheet) => getSlug(sheet) === name) ?? SHEETS.find((sheet) => getEntry(sheet).name === name);
  if (!target) return { group: GROUPS[0] };
  return { group: GROUPS.find(({ sheets }) => sheets.includes(target)), slug: getSlug(target), cell: rest.length > 0 ? section : undefined };
}
