import type { TableColumn, TableColumnGroupMeta } from "./types";

/**
 * 슬롯(그룹 또는 단일 컬럼) 단위 표현.
 *
 * 옵션 2 정책의 핵심 — columnOrder/hiddenColumns가 다루는 단위는 슬롯이지 평면 컬럼이 아니다.
 * - 그룹: 묶음 고정. 하위 컬럼 키들은 슬롯에 속하지만 columnOrder에는 들어가지 않는다.
 * - 단일 컬럼: 슬롯과 컬럼이 1:1.
 */
export interface ColumnSlot<T> {
  kind: "group" | "column";
  /** 슬롯 키. 그룹키 또는 컬럼키. */
  key: string;
  header: TableColumn<T>["header"];
  /** 그룹이면 하위 컬럼 배열, 단일 컬럼이면 자기 자신 한 개. */
  leafColumns: TableColumn<T>[];
  /** hideOnMobile: 그룹 메타의 옵션 또는 단일 컬럼의 hideOnMobile. */
  hideOnMobile?: boolean;
  /** 그룹 메타 원본 (그룹일 때만). */
  group?: TableColumnGroupMeta;
  /** 접을 수 있는 그룹일 때만 있다. hiddenCount는 접으면 숨는 컬럼 수. */
  collapse?: { collapsed: boolean; hiddenCount: number };
}

/**
 * 평면 컬럼 배열 + 그룹 메타를 받아 슬롯 단위로 묶는다.
 *
 * 그룹에 속한 컬럼들은 그룹 슬롯 1개로 합쳐지고, 속하지 않은 컬럼은 각자 슬롯이 된다.
 * 그룹 내부 컬럼 순서는 `group.columnKeys` 순서대로 강제 — `columns` 배열 내 등장 순서와 다를 수 있다.
 *
 * 그룹 메타에 정의된 columnKey가 columns에 없으면 무시(방어).
 */
export function buildColumnSlots<T>(
  columns: TableColumn<T>[],
  groups: TableColumnGroupMeta[] = [],
): ColumnSlot<T>[] {
  if (groups.length === 0) {
    return columns.map((col) => ({
      kind: "column" as const,
      key: col.key,
      header: col.header,
      leafColumns: [col],
      hideOnMobile: col.hideOnMobile,
    }));
  }

  // 그룹키와 컬럼키가 동일 네임스페이스에 들어가므로 충돌 시 슬롯 매핑이 깨진다.
  // 정의 시점에 dev 환경에서 경고 — 디버깅 어려운 무성 버그(컬럼이 사라짐) 회피.
  if (import.meta.env.DEV) {
    const columnKeys = new Set(columns.map((c) => c.key));
    const conflicts = groups.map((g) => g.key).filter((k) => columnKeys.has(k));
    if (conflicts.length > 0) {
       
      console.warn(
        `[buildColumnSlots] 그룹키가 컬럼키와 충돌: ${conflicts.join(", ")}. 그룹키를 다른 이름으로 변경하세요.`,
      );
    }
  }

  const columnMap = new Map(columns.map((c) => [c.key, c]));

  // 컬럼키 → 자신을 포함한 그룹키 (없으면 undefined).
  const columnToGroup = new Map<string, string>();
  for (const g of groups) {
    for (const ck of g.columnKeys) {
      columnToGroup.set(ck, g.key);
    }
  }

  const slots: ColumnSlot<T>[] = [];
  const consumedGroups = new Set<string>();

  for (const col of columns) {
    const groupKey = columnToGroup.get(col.key);
    if (groupKey) {
      if (consumedGroups.has(groupKey)) continue;
      consumedGroups.add(groupKey);
      const group = groups.find((g) => g.key === groupKey);
      if (!group) continue;
      const leafColumns = group.columnKeys
        .map((ck) => columnMap.get(ck))
        .filter((c): c is TableColumn<T> => Boolean(c));
      slots.push({
        kind: "group",
        key: group.key,
        header: group.header,
        leafColumns,
        hideOnMobile: group.hideOnMobile,
        group,
      });
    } else {
      slots.push({
        kind: "column",
        key: col.key,
        header: col.header,
        leafColumns: [col],
        hideOnMobile: col.hideOnMobile,
      });
    }
  }

  return slots;
}

/**
 * 슬롯 키 배열을 columnState.columnOrder의 기본값으로 변환. (그룹키 또는 컬럼키)
 */
export function getDefaultSlotOrder<T>(slots: ColumnSlot<T>[]): string[] {
  return slots.map((s) => s.key);
}

/**
 * columnOrder(슬롯 키 배열) + hiddenSlots를 적용해 가시 슬롯만 추려낸다.
 * 정의에 `hidden: true`로 박힌 단일 컬럼도 함께 제거.
 *
 * columnOrder에 없는 신규 슬롯(저장된 프리셋 이후 추가된 컬럼/그룹)은 끝에 자동 append —
 * useColumnPresets의 mergeColumnOrders가 effect로 합쳐주기 전 첫 렌더에서 빠지는 깜빡임을 막는다.
 */
export function applyColumnState<T>(
  slots: ColumnSlot<T>[],
  columnOrder: string[],
  hiddenSlotKeys: Set<string>,
): ColumnSlot<T>[] {
  const slotMap = new Map(slots.map((s) => [s.key, s]));
  const orderedSet = new Set(columnOrder);
  const fromOrder = columnOrder
    .map((key) => slotMap.get(key))
    .filter((s): s is ColumnSlot<T> => Boolean(s));
  // columnOrder에 없는 신규 슬롯은 정의 순서대로 뒤에 붙임.
  const newcomers = slots.filter((s) => !orderedSet.has(s.key));
  return [...fromOrder, ...newcomers].filter((s) => {
    if (hiddenSlotKeys.has(s.key)) return false;
    // 단일 컬럼이 정의 시점에 hidden:true면 제거.
    if (s.kind === "column" && s.leafColumns[0].hidden) return false;
    return true;
  });
}

/** 좁은 화면에서 `hideOnMobile`인 그룹과 컬럼을 뺀다. 컬럼이 모두 빠진 그룹도 뺀다. */
export function dropMobileHidden<T>(slots: ColumnSlot<T>[]): ColumnSlot<T>[] {
  return slots
    .filter((slot) => !slot.hideOnMobile)
    .map((slot) => ({ ...slot, leafColumns: slot.leafColumns.filter((column) => !column.hideOnMobile) }))
    .filter((slot) => slot.leafColumns.length > 0);
}

/**
 * 접힌 그룹은 첫 컬럼 하나만 남긴다. `collapsible`이고 컬럼이 둘 이상인 그룹만 접을 수 있다.
 * 순서와 숨김을 적용한 뒤에 부른다. 저장된 컬럼 상태는 바꾸지 않는다.
 */
export function applyColumnGroupCollapse<T>(
  visibleSlots: ColumnSlot<T>[],
  collapsedGroupKeys: readonly string[],
): ColumnSlot<T>[] {
  return visibleSlots.map((slot) => {
    if (!slot.group?.collapsible || slot.leafColumns.length < 2) return slot;
    const collapsed = collapsedGroupKeys.includes(slot.key);
    return {
      ...slot,
      leafColumns: collapsed ? slot.leafColumns.slice(0, 1) : slot.leafColumns,
      collapse: { collapsed, hiddenCount: slot.leafColumns.length - 1 },
    };
  });
}

/**
 * 가시 슬롯 → 평면 leaf 컬럼 시퀀스 (tbody td 매핑/colgroup/너비계산에 사용).
 */
export function flattenLeafColumns<T>(
  visibleSlots: ColumnSlot<T>[],
): TableColumn<T>[] {
  return visibleSlots.flatMap((s) => s.leafColumns);
}
