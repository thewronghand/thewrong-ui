import { createElement, type FunctionComponent, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { OverlayProps } from "@/components/_shared/overlay-surface";
import { BottomSheet } from "@/components/bottom-sheet";
import { Drawer } from "@/components/drawer";
import { Modal, StandardModal } from "@/components/modal";
import { ResponsiveOverlay } from "@/components/responsive-overlay";

vi.mock("@/lib/Portal", () => ({ Portal: ({ children }: { children: ReactNode }) => children }));

const OVERLAYS: [string, FunctionComponent<OverlayProps>][] = [
  ["Modal", Modal],
  ["StandardModal", StandardModal],
  ["Drawer", Drawer],
  ["BottomSheet", BottomSheet],
  ["ResponsiveOverlay", ResponsiveOverlay],
];

/** 대화상자 요소의 여는 태그. 본문이나 닫기 버튼의 이름과 섞이지 않게 이것만 본다. */
const dialogTag = (Overlay: FunctionComponent<OverlayProps>, props: Partial<OverlayProps>) => {
  const html = renderToStaticMarkup(createElement(Overlay, { open: true, children: "본문", ...props }));
  const tag = /<div[^>]*role="dialog"[^>]*>/.exec(html)?.[0];
  if (!tag) throw new Error("대화상자를 찾지 못했다");
  return tag;
};

describe.each(OVERLAYS)("%s의 접근성 이름", (_name, Overlay) => {
  it("제목 없이 준 aria-label이 이름이 된다", () => {
    const tag = dialogTag(Overlay, { "aria-label": "사진 고르기" });
    expect(tag).toContain('aria-label="사진 고르기"');
    expect(tag).not.toContain("aria-labelledby");
  });

  it("제목과 함께 주면 aria-label을 읽는다", () => {
    const tag = dialogTag(Overlay, { title: "사진", "aria-label": "사진 고르기" });
    expect(tag).toContain('aria-label="사진 고르기"');
    expect(tag).not.toContain("aria-labelledby");
  });

  it("aria-label이 없으면 제목을 읽는다", () => {
    const tag = dialogTag(Overlay, { title: "사진" });
    expect(tag).toContain("aria-labelledby=");
    expect(tag).not.toContain("aria-label=");
  });
});
