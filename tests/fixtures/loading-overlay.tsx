import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "@/components/button";
import { LoadingOverlay } from "@/components/loading-overlay";
import { Modal, ModalSubView, StandardModal } from "@/components/modal";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import { terminal } from "@/themes";

declare global {
  interface Window {
    setLoading: (loading: boolean | undefined) => void;
  }
}

type Kind = "form" | "focus" | "auto" | "long" | "sub" | null;

function Page() {
  const [loading, setLoading] = useState<boolean | undefined>(false);
  const [kind, setKind] = useState<Kind>(null);
  const [isGone, setIsGone] = useState(false);
  const [saved, setSaved] = useState(0);
  const memo = useRef<HTMLInputElement>(null);
  window.setLoading = setLoading;
  const close = () => setKind(null);
  return (
    <div data-ready="">
      {(["form", "focus", "auto", "long", "sub"] as const).map((name) => (
        <Button key={name} onClick={() => setKind(name)}>{`모달 ${name}`}</Button>
      ))}
      <Button onClick={() => setIsGone(true)}>필드 없애기</Button>
      <LoadingOverlay loading={loading ?? false} data-testid="page" className="rounded-surface">
        <input aria-label="첫 칸" />
        {!isGone && <input aria-label="둘째 칸" />}
        <button type="button" disabled={loading}>제출</button>
        <div style={{ height: 3000 }} />
      </LoadingOverlay>
      <StandardModal
        open={kind !== null && kind !== "sub"}
        onOpenChange={close}
        title="고객"
        loading={loading}
        initialFocus={kind === "focus" ? memo : undefined}
        primaryAction={{ label: "저장", onClick: () => setSaved(saved + 1) }}
        secondaryAction={{ label: "취소", onClick: close }}
      >
        <input aria-label="이름" autoFocus={kind === "auto"} />
        <input aria-label="메모" ref={memo} />
        {kind === "long" && <div style={{ height: 2000 }} />}
      </StandardModal>
      <Modal open={kind === "sub"} onOpenChange={close} title="서브뷰" loading={loading} subView={<ModalSubView open title="안쪽"><input aria-label="안쪽 칸" /></ModalSubView>}>
        <div style={{ height: 300 }}><input aria-label="바깥 칸" /></div>
      </Modal>
    </div>
  );
}

const style = document.createElement("style");
style.textContent = buildThemeCss(terminal).css;
document.head.append(style);
createRoot(document.getElementById("root")!).render(<StrictMode><Page /></StrictMode>);
