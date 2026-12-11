import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { UnstyledButton } from "./UnstyledButton";

function classes(className?: string): string[] {
  const markup = renderToStaticMarkup(createElement(UnstyledButton, { className }));
  return markup.match(/class="([^"]+)"/)![1].split(" ");
}

describe("UnstyledButton className 병합", () => {
  it("배치·크기·커서를 더해도 포커스 링과 비활성 커서가 남는다", () => {
    expect(classes("absolute inset-y-0 w-3 cursor-ew-resize")).toEqual(
      expect.arrayContaining([
        "absolute",
        "inset-y-0",
        "w-3",
        "cursor-ew-resize",
        "focus-visible:ring-button",
        "focus-visible:ring-focus-primary",
        "disabled:cursor-not-allowed",
      ]),
    );
  });

  it("호출부의 비활성 커서가 기본값을 대신한다", () => {
    const merged = classes("disabled:cursor-default");
    expect(merged).toContain("disabled:cursor-default");
    expect(merged).not.toContain("disabled:cursor-not-allowed");
  });
});
