import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Input } from "@/components/input";

import { MultiSelect } from "./MultiSelect";
import { Select } from "./Select";

const options = [{ value: "a", label: "항목" }];
const single = (extra: Record<string, unknown> = {}) =>
  renderToStaticMarkup(
    createElement(Select, {
      variant: "box",
      options,
      value: "",
      onValueChange: () => {},
      label: "모델",
      id: "t",
      ...extra,
    }),
  );

// 클래스 문자열 전체가 아니라 구조(프레임 표식·노치·라벨 for·순서)만 본다.
const FRAME = /<div[^>]* class="[^"]*\bgroup\/floating\b[^"]*"[^>]*data-floating-label="true"/;
const order = (markup: string) => ({
  label: markup.indexOf("<label"),
  trigger: markup.indexOf('id="t"'),
});
const noUnnamedGroup = (markup: string) => {
  // 이름 없는 group은 소비자 조상 .group에 반응하므로 쓰지 않는다.
  expect(markup).not.toMatch(/class="(?:[^"]*\s)?group(?:\s[^"]*)?"/);
  expect(markup).not.toMatch(/(?:^|[\s"])group-focus-within:/);
};

describe("플로팅 라벨(labelMode) 마크업", () => {
  it("테마가 윗선을 끊을 수 있도록 플로팅일 때만 data-floating을 붙인다", () => {
    const noop = () => {};
    const fields = (labelMode?: "floating") => [
      single({ labelMode }),
      renderToStaticMarkup(createElement(MultiSelect, { variant: "box", options, value: [], onValueChange: noop, label: "모델", labelMode })),
      renderToStaticMarkup(createElement(Input, { variant: "box", value: "", onChange: noop, label: "모델", labelMode })),
    ];
    for (const markup of fields("floating")) expect(markup).toMatch(/data-ui="(input|select)"[^>]* data-floating=""/);
    for (const markup of fields()) expect(markup).not.toContain("data-floating=");
  });

  it("Select floating은 노치 프레임 안에서 라벨을 트리거 앞에 for로 연결하고 노치 legend를 aria-hidden으로 둔다", () => {
    for (const searchable of [false, true]) {
      const markup = single({ labelMode: "floating", searchable });
      expect(markup).toMatch(FRAME);
      expect(markup).toMatch(/<fieldset aria-hidden="true"[^>]*><legend aria-hidden="true"/);
      expect(markup).toMatch(/<label[^>]*for="t"[^>]*>모델<\/label>/);
      // 필드 위 라벨 1개 + legend 안 보이지 않는 사본 — 사본은 label 요소가 아니다.
      expect(markup.match(/<label/g)).toHaveLength(1);
      const { label, trigger } = order(markup);
      expect(label).toBeGreaterThan(-1);
      expect(label).toBeLessThan(trigger);
      expect(markup).toContain('data-floated="false"');
      noUnnamedGroup(markup);
    }
  });

  it("labelMode가 있으면 labelOption을 보지 않고 필드 위 라벨을 따로 그리지 않는다", () => {
    const markup = single({ labelMode: "floating", labelOption: "sustain" });
    expect(markup.match(/<label/g)).toHaveLength(1);
    expect(markup).toMatch(FRAME);
  });

  it("값이 있으면 처음부터 떠오른 상태로 그린다", () => {
    expect(single({ labelMode: "floating", value: "a" })).toContain(
      'data-floated="true"',
    );
  });

  it("labelMode가 없으면 기존처럼 프레임 없이 labelOption대로 라벨이 트리거 앞에 온다", () => {
    const sustain = single({ labelOption: "sustain" });
    expect(sustain).not.toContain("data-floating-label");
    expect(sustain).toMatch(/<label[^>]*for="t"[^>]*>모델<\/label>/);
    const { label, trigger } = order(sustain);
    expect(label).toBeGreaterThan(-1);
    expect(label).toBeLessThan(trigger);
    expect(single()).not.toContain("<label");
  });

  it("box 외 variant는 labelMode를 무시하고 labelOption대로 그린다", () => {
    const line = single({ variant: "line", labelMode: "floating", labelOption: "sustain" });
    expect(line).not.toContain("data-floating-label");
    const { label, trigger } = order(line);
    expect(label).toBeGreaterThan(-1);
    expect(label).toBeLessThan(trigger);
  });

  it("MultiSelect도 같은 노치 프레임을 쓴다", () => {
    const multi = renderToStaticMarkup(
      createElement(MultiSelect, {
        variant: "box",
        options,
        value: [],
        onValueChange: () => {},
        label: "다중",
        labelMode: "floating",
        placeholder: "고르기",
        id: "m",
      }),
    );
    expect(multi).toMatch(FRAME);
    expect(multi).toMatch(/<label[^>]*for="m"[^>]*>다중<\/label>/);
    expect(multi.match(/<label/g)).toHaveLength(1);
    // 쉬는 동안 placeholder는 그리지 않는다.
    expect(multi).not.toContain("고르기");
    noUnnamedGroup(multi);
  });

  it("Input floating은 id가 없어도 라벨을 input에 연결하고 placeholder는 쉬는 동안 그리지 않는다", () => {
    const markup = renderToStaticMarkup(
      createElement(Input, {
        variant: "box",
        label: "이름",
        labelMode: "floating",
        placeholder: "입력",
      }),
    );
    expect(markup).toMatch(FRAME);
    const forId = markup.match(/<label[^>]*for="([^"]+)"[^>]*>이름<\/label>/)?.[1];
    expect(forId).toBeTruthy();
    expect(markup).toMatch(new RegExp(`<input[^>]*\\bid="${forId}"`));
    expect(markup).not.toContain('placeholder="입력"');
    noUnnamedGroup(markup);
  });

  it("Input floating은 소비자가 넘긴 id를 그대로 쓰고 라벨 for가 그 id를 가리킨다", () => {
    const markup = renderToStaticMarkup(
      createElement(Input, {
        variant: "box",
        label: "이름",
        labelMode: "floating",
        id: "consumer-id",
      }),
    );
    expect(markup).toMatch(/<label[^>]*for="consumer-id"[^>]*>이름<\/label>/);
    expect(markup).toMatch(/<input[^>]*\bid="consumer-id"/);
    expect(markup.match(/\bid="/g)).toHaveLength(1);
  });

  it("Input은 labelMode가 없으면 프레임을 그리지 않고 라벨과 입력을 자동 id로 잇는다", () => {
    const markup = renderToStaticMarkup(
      createElement(Input, {
        variant: "box",
        label: "이름",
        labelOption: "sustain",
        placeholder: "입력",
      }),
    );
    expect(markup).not.toContain("data-floating-label");
    const id = markup.match(/<input[^>]*\bid="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(markup).toContain(`for="${id}"`);
    expect(markup).toContain('placeholder="입력"');
  });
});
