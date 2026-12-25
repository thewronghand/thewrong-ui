import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Stepper } from "./Stepper";

const steps = [
  { id: "first", label: "정보", skipped: true },
  { id: "second", label: "확인", skipped: true },
  { id: "third", label: "완료" },
];

describe("Stepper 접근성", () => {
  it("목록 이름을 지정하고 건너뛴 항목의 보이는 라벨과 상태를 이름에 포함한다", () => {
    const html = renderToStaticMarkup(createElement(Stepper, {
      steps, currentStep: 1, "aria-label": "주문 진행",
      allowNonLinear: true, onStepChange: () => {},
    }));
    expect(html).toContain('aria-label="주문 진행"');
    expect(html).toContain('aria-label="Step 1: 정보 (Skipped)"');
    expect(html).toContain('data-status="skipped"');
    expect(html).toContain("border-dashed");
    expect(html).toContain(">Skipped</span>");
    expect(html).toContain('aria-label="Step 2: 확인"');
    expect(html).toContain('data-status="current"');
  });

  it("외부 제목과 기본 목록 이름을 지원하고 정적 목록도 상태를 읽을 수 있다", () => {
    const labelled = renderToStaticMarkup(createElement(Stepper, {
      steps, currentStep: 2, "aria-labelledby": "heading",
    }));
    expect(labelled).toContain('aria-labelledby="heading"');
    expect(labelled).not.toContain('aria-label="Steps"');
    expect(labelled.match(/>Skipped<\/span>/g)).toHaveLength(2);
    const fallback = renderToStaticMarkup(createElement(Stepper, { steps, currentStep: 0 }));
    expect(fallback).toContain('aria-label="Steps"');
    expect(fallback).not.toContain('data-status="skipped"');
  });

  it("예정 건너뜀은 이름과 텍스트로 알리고 현재 단계는 우선한다", () => {
    const html = renderToStaticMarkup(createElement(Stepper, {
      steps, currentStep: 0, orientation: "vertical", allowNonLinear: true,
      onStepChange: () => {}, renderStepContent: ({ status }) => status,
      stepContentTransition: "none",
    }));
    expect(html).toContain('aria-label="Step 1: 정보"');
    expect(html).toContain('aria-label="Step 2: 확인 (Will be skipped)"');
    expect(html).toContain('data-status="skipped-pending"');
    expect(html).toContain(">Will be skipped</span>");
    expect(html).toMatch(/class="block truncate font-medium text-sm text-fg-subtle">확인<\/span>/);
    expect(html).toMatch(/class="block text-xs text-fg-subtle">Will be skipped<\/span>/);
    expect(html).toMatch(/data-status="skipped-pending"[\s\S]*?border-dashed/);
    expect(html).toMatch(/hidden="" class="px-3 pt-3">skipped-pending/);
  });
});
