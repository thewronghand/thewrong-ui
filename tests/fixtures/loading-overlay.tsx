import { Fragment, StrictMode, useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";

import { showActionToast } from "@/components/action-toast";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Checkbox } from "@/components/checkbox";
import { CommandPalette } from "@/components/command-palette";
import { Input } from "@/components/input";
import { LoadingOverlay } from "@/components/loading-overlay";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Modal, ModalSubView, StandardModal } from "@/components/modal";
import { Popover } from "@/components/popover";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import { akira, dither, gum, jelly, paper, riso, rpg, synth, terminal } from "@/themes";

declare global {
  interface Window {
    setLoading: (loading: boolean | undefined) => void;
    /** `?nested`의 덮개 두 개. */
    setLoadingOuter: (loading: boolean) => void;
    setLoadingInner: (loading: boolean) => void;
    setPalette: (open: boolean) => void;
    showNotice: () => void;
    /** 불러온 값으로 비제어 폼을 새로 만들며 로딩을 끝낸다. */
    finishWithNewForm: () => void;
    setFailed: (failed: boolean) => void;
    redraw: () => void;
    setConfirming: (confirming: boolean) => void;
  }
}

type Kind = "form" | "edit" | "history" | "focus" | "effect" | "fresh" | "filter" | "auto" | "long" | "sub" | null;

function Page() {
  const [loading, setLoading] = useState<boolean | undefined>(location.search === "?loading");
  const [kind, setKind] = useState<Kind>(null);
  const [isGone, setIsGone] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);
  const memo = useRef<HTMLInputElement>(null);
  const [isFailed, setIsFailed] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  window.setLoading = setLoading;
  const [revision, setRevision] = useState(0);
  window.finishWithNewForm = () => {
    setRevision((current) => current + 1);
    setLoading(false);
  };
  window.showNotice = () => showActionToast({ message: "새 값이 있습니다.", actions: [{ label: "알겠습니다", onClick: () => {} }] });
  window.setFailed = setIsFailed;
  window.setConfirming = setIsConfirming;
  const [, redraw] = useState(0);
  window.redraw = () => redraw((count) => count + 1);
  // 열고 나서 불러오기를 시작하는 앱. 덮개는 덮이지 않은 채 나타났다가 첫 포커스보다 먼저 덮인다.
  useEffect(() => {
    if (kind === "effect") setLoading(true);
  }, [kind]);
  const close = () => setKind(null);
  return (
    <>
      {(["form", "history", "focus", "effect", "fresh", "filter", "auto", "long", "sub"] as const).map((name) => (
        <Button key={name} onClick={() => setKind(name)}>{`모달 ${name}`}</Button>
      ))}
      <Button onClick={() => setIsGone(true)}>필드 없애기</Button>
      <button type="button" disabled={loading} onClick={() => { setLoading(true); setKind("form"); }}>꺼지는 열기</button>
      {!loading && <button type="button" onClick={() => { setLoading(true); setKind("form"); }}>사라지는 열기</button>}
      <LoadingOverlay loading={loading ?? false} data-testid="page" className="rounded-surface">
        <input aria-label="첫 칸" />
        {!isGone && <input aria-label="둘째 칸" />}
        <button type="button" disabled={loading}>제출</button>
        <button type="button" onClick={() => setKind("edit")}>수정</button>
        <div style={{ height: 3000 }} />
      </LoadingOverlay>
      <StandardModal
        open={kind !== null && !["sub", "edit", "history"].includes(kind)}
        onOpenChange={close}
        title="고객"
        loading={loading}
        initialFocus={
          kind === "focus" || kind === "effect" ? memo
          : kind === "fresh" ? { current: memo.current }
          : undefined
        }
        primaryAction={{
          label: "저장",
          onClick: () => {},
        }}
        secondaryAction={{ label: "취소", onClick: close }}
      >
        {isFailed ? (
          <button type="button">다시 시도</button>
        ) : (
          <Fragment key={revision}>
            <input aria-label="이름" autoFocus={kind === "auto"} />
            <input aria-label="메모" ref={memo} />
          </Fragment>
        )}
        {kind === "filter" && (
          <Popover content={(closePanel) => <button type="button" onClick={() => { closePanel(); setLoading(true); }}>적용</button>} trigger={<button type="button" disabled={loading}>꺼지는 필터</button>} />
        )}
        {kind === "filter" && (
          <Popover content={(closePanel) => <button type="button" onClick={() => { closePanel(); setLoading(true); }}>적용</button>} trigger={<button type="button">모달 필터</button>} />
        )}
        {kind === "filter" && (
          <button type="button" onClick={() => showActionToast({ message: "값을 다시 불러올까요?", actions: [{ label: "확인", onClick: () => setLoading(true) }] })}>다시 불러오기</button>
        )}
        {kind === "long" && <div style={{ height: 2000 }} />}
      </StandardModal>
      <Modal open={isConfirming} onOpenChange={setIsConfirming} title="확인">
        <button type="button" onClick={() => setIsConfirming(false)}>계속</button>
      </Modal>
      <Modal open={kind === "edit"} onOpenChange={close} title="수정">
        <button type="button" onClick={() => { close(); setLoading(true); }}>저장하고 닫기</button>
      </Modal>
      <Modal
        open={kind === "history"}
        onOpenChange={close}
        title="이력"
        loading={loading}
        subView={<ModalSubView open={isSubOpen} onOpenChange={setIsSubOpen} title="변경 이력"><button type="button" onClick={() => { setIsSubOpen(false); setLoading(true); }}>복원</button></ModalSubView>}
      >
        <div style={{ height: 300 }}><button type="button" onClick={() => setIsSubOpen(true)}>이력 보기</button></div>
      </Modal>
      <Modal open={kind === "sub"} onOpenChange={close} title="서브뷰" loading={loading} subView={<ModalSubView open title="안쪽"><input aria-label="안쪽 칸" /></ModalSubView>}>
        <div style={{ height: 300 }}><input aria-label="바깥 칸" /></div>
      </Modal>
      <Toaster />
    </>
  );
}

/** 덮개 안의 덮개. */
function NestedOverlays() {
  const [isLoadingOuter, setIsLoadingOuter] = useState(false);
  const [isLoadingInner, setIsLoadingInner] = useState(false);
  window.setLoadingOuter = setIsLoadingOuter;
  window.setLoadingInner = setIsLoadingInner;
  return (
    <LoadingOverlay loading={isLoadingOuter} data-testid="outer">
      <input aria-label="바깥 칸" />
      <LoadingOverlay loading={isLoadingInner}><input aria-label="안쪽 칸" /></LoadingOverlay>
    </LoadingOverlay>
  );
}

/** 모달에서 연 팝오버의 안쪽을 덮는다. */
function OverlayInPanel() {
  const [loading, setLoading] = useState(false);
  window.setLoading = (next) => setLoading(!!next);
  return (
    <Modal open onOpenChange={() => {}} title="고객">
      <Popover
        trigger={<button type="button">팝오버 열기</button>}
        content={<LoadingOverlay loading={loading}><input aria-label="팝오버 칸" /><button type="button" disabled={loading}>팝오버 저장</button></LoadingOverlay>}
      />
    </Modal>
  );
}

/** 목록 앞에 명령 창(`?palette`)이나 모달(`?behind`)을 열고 거기서 목록을 다시 불러온다. */
function OverlayBehindDialog() {
  const [loading, setLoading] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  window.setLoading = (next) => setLoading(!!next);
  window.setPalette = setIsPaletteOpen;
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>추가</button>
      <LoadingOverlay loading={loading}><input aria-label="검색" /></LoadingOverlay>
      <CommandPalette open={isPaletteOpen} onOpenChange={setIsPaletteOpen} groups={[{ items: [{ value: "reload", label: "새로 불러오기", onSelect: () => setLoading(true) }] }]} />
      <Modal open={isOpen} onOpenChange={setIsOpen} title="추가">
        <button type="button" disabled={loading} onClick={() => setLoading(true)}>저장</button>
        {!loading && <button type="button" onClick={() => setLoading(true)}>사라지는 삭제</button>}
      </Modal>
    </>
  );
}

/** 덮개의 가장자리에 선이 닿는 폼. 여백이 없다. */
function FormAtEdge() {
  return (
    <div style={{ padding: 40, width: 400 }}>
      <LoadingOverlay loading data-testid="page">
        {/* 칸을 글줄에 놓으면 글꼴에 따라 높이에 소수점이 생겨, 덮개의 끝이 픽셀 중간에 걸린다. */}
        <div data-testid="form" style={{ display: "flex", flexDirection: "column" }}>
          <Checkbox.Line aria-label="동의" defaultChecked />
          <Input variant="big" aria-label="주소" />
          <Input variant="box" aria-label="이름" />
        </div>
      </LoadingOverlay>
    </div>
  );
}

/** 그림자 대신 겹친 종이가 상자 밖에 그려지는 카드. */
function StackedCard() {
  const [loading, setLoading] = useState(false);
  window.setLoading = (next) => setLoading(!!next);
  return (
    <div style={{ padding: 40, width: 400 }}>
      <LoadingOverlay loading={loading} data-testid="page"><Card variant="elevated"><Input variant="box" aria-label="이름" /></Card></LoadingOverlay>
    </div>
  );
}

const style = document.createElement("style");
style.textContent = [akira, dither, gum, jelly, paper, riso, rpg, synth, terminal].map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);
const SCREENS: Record<string, () => ReactNode> = { "?nested": NestedOverlays, "?panel": OverlayInPanel, "?palette": OverlayBehindDialog, "?behind": OverlayBehindDialog, "?edge": FormAtEdge, "?stacked": StackedCard };
const Screen = SCREENS[location.search] ?? Page;
createRoot(document.getElementById("root")!).render(<LocaleProvider messages={ko}><StrictMode><div data-ready=""><Screen /></div></StrictMode></LocaleProvider>);
