import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LevelMeter } from "./LevelMeter";

const render = (value: number, segments?: number) =>
  renderToStaticMarkup(
    createElement(LevelMeter, { value, segments, "aria-label": "입력" }),
  );
const lit = (markup: string) => markup.match(/data-lit/g)?.length ?? 0;

describe("LevelMeter", () => {
  it("크기만큼 칸을 켜고 범위를 넘으면 자른다", () => {
    expect(
      [-10, 0, 50, 100, 130].map((value) => lit(render(value, 20))),
    ).toEqual([0, 0, 10, 20, 20]);
  });
  it("큰 소리 구간의 칸만 주의·위험색으로 켠다", () => {
    const count = (markup: string, tone: string) =>
      markup.match(new RegExp(`${tone}(?=[ "])`, "g"))?.length ?? 0;
    const full = render(100, 20);
    expect(
      ["bg-success", "bg-warning", "bg-error"].map((tone) => count(full, tone)),
    ).toEqual([16, 3, 1]);
    expect(count(render(80, 20), "bg-warning")).toBe(0);
  });
  it("칸 모서리는 미터용 토큰을 따른다", () => {
    const markup = render(50, 20);
    expect(markup.match(/rounded-level-meter/g)).toHaveLength(20);
    expect(markup).not.toContain("rounded-full");
  });
  it("미터 역할로 보정된 값과 범위를 알린다", () => {
    const markup = render(130);
    expect(markup).toContain('role="meter"');
    expect(markup).toContain('aria-label="입력"');
    expect(markup).toContain('aria-valuenow="100"');
    expect(markup).toContain('aria-valuemin="0"');
    expect(markup).toContain('aria-valuemax="100"');
  });
});
