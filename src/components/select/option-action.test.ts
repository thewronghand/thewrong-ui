// 보조 테스트 — 주 회귀 테스트는 실제 브라우저의 scripts/qa/consumer-interaction.test.mjs
// ("Select 목록 축소 후 키보드 탐색"). 여기서는 peer 하한(@floating-ui/react 0.26~0.27.8)에서
// 깨지는 함수형 disabledIndices를 다시 넘기지 않도록 "배열 전달"만 고정한다.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const listNavigationProps: Array<{ disabledIndices?: unknown }> = [];
vi.mock("@floating-ui/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@floating-ui/react")>();
  return {
    ...actual,
    useListNavigation: (
      ...args: Parameters<typeof actual.useListNavigation>
    ) => {
      listNavigationProps.push(args[1]);
      return actual.useListNavigation(...args);
    },
  };
});

import { Select } from "./Select";
import { getNavDisabledIndices } from "./option-action";
import type { SelectOption } from "./types";

const action = (disabled?: boolean) => ({
  label: "설치",
  icon: "+",
  onAction: () => {},
  disabled,
});
const options: SelectOption[] = [
  { value: "a", label: "기본" },
  { value: "b", label: "미설치", disabled: true, action: action() },
  { value: "c", label: "막힘", disabled: true },
  { value: "d", label: "액션만 막힘", action: action(true) },
  { value: "e", label: "모두 막힘", disabled: true, action: action(true) },
];

describe("Select 항목 액션 키보드 탐색", () => {
  it("비활성이면서 실행 가능한 액션이 없는 옵션만 건너뛴다", () => {
    expect(getNavDisabledIndices(options)).toEqual([2, 4]);
    expect(getNavDisabledIndices([])).toEqual([]);
  });

  it("useListNavigation에 disabledIndices를 배열로 넘긴다(함수형은 @floating-ui/react 0.27.9+ 전용)", () => {
    listNavigationProps.length = 0;
    renderToStaticMarkup(
      createElement(Select, {
        variant: "box",
        options,
        value: "",
        onValueChange: () => {},
        "aria-label": "모델",
      }),
    );
    const props = listNavigationProps[listNavigationProps.length - 1];
    expect(Array.isArray(props?.disabledIndices)).toBe(true);
    expect(props?.disabledIndices).toEqual([2, 4]);
  });
});
