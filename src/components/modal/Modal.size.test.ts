import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Modal, type ModalProps } from "./Modal";
import { StandardModal } from "./StandardModal";

vi.mock("@/lib/Portal", () => ({ Portal: ({ children }: { children: ReactNode }) => children }));

const props = { open: true, onClose: () => {}, children: "본문" };
const modalWidth = (own: Partial<ModalProps>) => {
  const html = renderToStaticMarkup(createElement(Modal, { ...props, ...own }));
  return /[";]width:([^;"]+)/.exec(html)?.[1];
};

describe("Modal의 크기", () => {
  it.each([["small", 400], ["medium", 480], ["large", 640], ["xlarge", 960]] as const)("%s는 %ipx로 고정한다", (size, width) => {
    expect(modalWidth({ size })).toContain(`${width}px`);
  });

  it("지정하지 않으면 폭을 고정하지 않는다", () => {
    expect(modalWidth({})).toBeUndefined();
  });

  it("widthPx가 size를 이긴다", () => {
    expect(modalWidth({ size: "large", widthPx: 720 })).toContain("720px");
  });

  it("StandardModal도 size를 전달한다", () => {
    const html = renderToStaticMarkup(createElement(StandardModal, { ...props, size: "large" }));
    expect(html).toContain("640px");
  });
});
