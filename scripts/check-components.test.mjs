import { describe, expect, it } from "vitest";

import { compareSlots, findComponentProblems, findExampleProblems, findOldNames, findThemelessCode, flattenSlots, isBareScroll, readSource } from "./check-components.mjs";

describe("컴포넌트 필수 사항", () => {
  it("모든 컴포넌트가 지킨다 (자세한 안내는 npm run check:components)", async () => {
    expect(await findComponentProblems()).toEqual([]);
  }, 60000);

  it("테마가 닿지 않는 아이콘, 포털, 움직임을 알려 주고 감싼 파일은 넘어간다", () => {
    const find = (text, id = "button/Button.tsx") => findThemelessCode(id, text);
    expect(find('import { Check } from "lucide-react";')).toEqual([expect.stringContaining("_shared/icons")]);
    expect(find('import { Check } from "lucide-react";', "_shared/icons.tsx")).toEqual([]);
    expect(find('import { FloatingPortal, useFloating } from "@floating-ui/react";')).toEqual([expect.stringContaining("_shared/floating-portal")]);
    expect(find("return createPortal(<div />, document.body);")).toEqual([expect.stringContaining("@/lib/Portal")]);
    expect(find("return createPortal(\n  <ThemedPortalContent>{children}</ThemedPortalContent>, document.body);")).toEqual([]);
    expect(find("const isStill = useReducedMotion();")).toEqual([expect.stringContaining("useThemedMotion")]);
    expect(find('import { Check } from "@/components/_shared/icons";')).toEqual([]);
  });

  it("쓰지 않기로 한 이름을 알려 주고 네이티브 이벤트를 받는 onChange는 넘어간다", () => {
    const find = (name, type) => findOldNames({ name, type }).map(({ old }) => old);
    expect(find("isOpen", "boolean")).toEqual(["isOpen"]);
    expect(find("selectSize", '"small" | "medium"')).toEqual(["selectSize"]);
    expect(find("onChange", "(value: string) => void")).toEqual(["onChange"]);
    expect(find("onChange", "(checked: boolean) => void")).toEqual(["onChange"]);
    expect(find("onChange", "ChangeEventHandler<HTMLInputElement>")).toEqual([]);
    expect(find("size", '"small" | "sm" | "md"')).toEqual(["sm", "md"]);
    expect(find("size", '"small" | "medium"')).toEqual([]);
  });

  it("브라우저 기본 스크롤바가 나오는 자리를 알려 준다", () => {
    expect(["overflow-auto p-3", "md:overflow-y-auto", "overflow-x-scroll"].map(isBareScroll)).toEqual([true, true, true]);
    expect(["ui-scrollbar overflow-auto", "scroll-body-chrome-hidden overflow-x-auto", "overflow-hidden"].map(isBareScroll)).toEqual([false, false, false]);
  });

  it("컴포넌트에 바로 적은 한글을 찾고 주석은 넘어간다", () => {
    const korean = (text) => readSource("Button.tsx", text).korean;
    expect(korean('const a = "닫기";')).toEqual(["닫기"]);
    expect(korean("const a = <p>본문 {count}</p>;")).toEqual(["본문"]);
    expect(korean("const a = `${count}개`;")).toEqual(["개"]);
    expect(korean('/** @default "닫기" */\nconst a = messages.close; // 닫기')).toEqual([]);
  });

  it("예제에 제목이 없거나 앱에 복사하면 깨지는 것을 알려 준다", () => {
    const body = "/** 저장 */\nexport default function Example() {\n  return <Button />;\n}\n";
    const good = `import { Button } from "@thewrong/ui/button";\n\n${body}`;
    expect(findExampleProblems(good)).toEqual([]);
    expect(findExampleProblems(good.replace("/** 저장 */\n", ""))).toEqual([expect.stringContaining("JSDoc")]);
    expect(findExampleProblems(good.replace("@thewrong/ui/button", "../Button"))).toEqual([expect.stringContaining('"../Button"')]);
    expect(findExampleProblems(good.replace("@thewrong/ui/button", "@thewrong/ui"))).toEqual([expect.stringContaining('"@thewrong/ui"')]);
    expect(findExampleProblems(good.replace("<Button />", '<Button className="p-4" />'))).toEqual([expect.stringContaining("className")]);
  });

  it("이름표의 이름, 속성 값, 상태가 하나라도 사라지거나 기록되지 않으면 알려 준다", () => {
    const button = { of: "button", values: { variant: ["primary", "danger"] }, states: ["pending"] };
    const recorded = flattenSlots({ button });
    expect(recorded).toEqual(["button", "button pending", "button variant:danger", "button variant:primary"]);
    expect(compareSlots(recorded, recorded)).toEqual([]);
    expect(compareSlots(recorded, flattenSlots({ button: { ...button, states: [] } }))).toEqual([
      expect.stringContaining('이름표 "button pending"가 사라졌습니다'),
    ]);
    expect(compareSlots(recorded, flattenSlots({ button, card: { of: "card" } }))).toEqual([
      expect.stringContaining('새 이름표 "card"가 기록되지 않았습니다'),
    ]);
  });
});
