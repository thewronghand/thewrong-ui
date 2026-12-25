import { Fragment, StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";

import { showActionToast } from "@/components/action-toast";
import { Button } from "@/components/button";
import { LoadingOverlay } from "@/components/loading-overlay";
import { Modal, ModalSubView, StandardModal } from "@/components/modal";
import { Popover } from "@/components/popover";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import { terminal } from "@/themes";

declare global {
  interface Window {
    setLoading: (loading: boolean | undefined) => void;
    /** `?two`의 덮개 두 개. */
    setLoadingA: (loading: boolean) => void;
    setLoadingB: (loading: boolean) => void;
    setAsking: (asking: boolean) => void;
    /** `?behind`에서 맨 위에 열린 것을 닫는다. */
    closeTop: () => void;
    showNotice: () => void;
    /** 불러온 값으로 비제어 폼을 새로 만들며 로딩을 끝낸다. */
    finishWithNewForm: () => void;
    setFailed: (failed: boolean) => void;
    redraw: () => void;
    setConfirming: (confirming: boolean) => void;
  }
}

type Kind = "form" | "edit" | "action" | "history" | "focus" | "effect" | "effect-action" | "fresh" | "filter" | "ask-modal" | "ask-toast" | "auto" | "long" | "sub" | null;

function Page() {
  const [loading, setLoading] = useState<boolean | undefined>(location.search === "?loading");
  const [kind, setKind] = useState<Kind>(null);
  const [isGone, setIsGone] = useState(false);
  const [saved, setSaved] = useState(0);
  const [isSubOpen, setIsSubOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const memo = useRef<HTMLInputElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const [isFailed, setIsFailed] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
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
    if (kind?.startsWith("effect")) setLoading(true);
  }, [kind]);
  const close = () => setKind(null);
  return (
    <div data-ready="">
      {(["form", "action", "history", "focus", "effect", "effect-action", "fresh", "filter", "ask-modal", "ask-toast", "auto", "long", "sub"] as const).map((name) => (
        <Button key={name} onClick={() => setKind(name)}>{`모달 ${name}`}</Button>
      ))}
      <Button onClick={() => setIsGone(true)}>필드 없애기</Button>
      <button type="button" disabled={loading} onClick={() => { setLoading(true); setKind("form"); }}>꺼지는 열기</button>
      {!loading && <button type="button" onClick={() => { setLoading(true); setKind("form"); }}>사라지는 열기</button>}
      {!loading && <button type="button" onClick={() => setLoading(true)}>불러오기</button>}
      <button type="button" disabled={loading} onClick={() => setIsAsking(true)}>모두 저장</button>
      <LoadingOverlay loading={loading ?? false} data-testid="page" className="rounded-surface">
        <input aria-label="첫 칸" />
        {!isGone && <input aria-label="둘째 칸" />}
        <button type="button" disabled={loading}>제출</button>
        <button type="button" onClick={() => setKind("edit")}>수정</button>
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen} content={<button type="button" onClick={() => { setIsPopoverOpen(false); setLoading(true); }}>적용</button>} trigger={<button type="button">필터</button>} />
        <div style={{ height: 3000 }} />
      </LoadingOverlay>
      <StandardModal
        open={kind !== null && !["sub", "edit", "history"].includes(kind)}
        onOpenChange={close}
        title="고객"
        loading={loading}
        initialFocus={
          kind === "focus" || kind === "effect" ? memo
          : kind === "action" || kind === "effect-action" ? action
          : kind === "fresh" ? { current: memo.current }
          : undefined
        }
        primaryAction={{
          label: "저장",
          onClick: () => {
            if (kind === "ask-modal") setIsAsking(true);
            else if (kind === "ask-toast") showActionToast({ message: "저장할까요?", actions: [{ label: "확인", onClick: () => setLoading(true) }] });
            else setSaved(saved + 1);
          },
          ref: action,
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
      <Modal open={isAsking} onOpenChange={setIsAsking} title="저장 확인">
        <button type="button" onClick={() => { setIsAsking(false); setLoading(true); }}>확인</button>
      </Modal>
      <Modal open={kind === "edit"} onOpenChange={close} title="수정">
        <button type="button" onClick={() => { close(); setLoading(true); }}>저장하고 닫기</button>
      </Modal>
      <Modal
        open={kind === "history"}
        onOpenChange={close}
        title="이력"
        loading={loading}
        subView={<ModalSubView open={isSubOpen} onOpenChange={setIsSubOpen} title="변경 이력"><button type="button" onClick={() => { setIsSubOpen(false); setLoading(true); }}>복원</button><button type="button" disabled={loading} onClick={() => setLoading(true)}>새로고침</button></ModalSubView>}
      >
        <div style={{ height: 300 }}><button type="button" onClick={() => setIsSubOpen(true)}>이력 보기</button></div>
      </Modal>
      <Modal open={kind === "sub"} onOpenChange={close} title="서브뷰" loading={loading} subView={<ModalSubView open title="안쪽"><input aria-label="안쪽 칸" /></ModalSubView>}>
        <div style={{ height: 300 }}><input aria-label="바깥 칸" /></div>
      </Modal>
      <Toaster />
    </div>
  );
}

/** 덮개가 둘인 화면. "저장"은 확인 모달을 거치고, "한 번 저장"은 끝난 뒤에도 비활성이거나(`?two`) 사라진다(`?two&gone`). */
function TwoOverlays() {
  const [isLoadingA, setIsLoadingA] = useState(false);
  const [isLoadingB, setIsLoadingB] = useState(false);
  const [isLoadingModal, setIsLoadingModal] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  window.setLoadingA = setIsLoadingA;
  window.setLoadingB = setIsLoadingB;
  window.setAsking = setIsAsking;
  window.setLoading = (next) => setIsLoadingModal(!!next);
  const saveOnce = (hasB = false) => {
    setIsSaved(true);
    setIsLoadingA(true);
    if (hasB) setIsLoadingB(true);
  };
  // 함께 덮일 때 앞에 놓인 덮개부터 처리된다.
  const isBFirst = location.search.includes("b-first");
  const isGone = isSaved && location.search.includes("gone");
  const b = (
    <LoadingOverlay loading={isLoadingB} data-testid="b">
      <input aria-label="B 칸" />
      <div style={{ height: 80 }} />
    </LoadingOverlay>
  );
  const content = (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>모달</button>
      <button type="button" disabled={isLoadingA} onClick={() => setIsAsking(true)}>밖의 저장</button>
      <button type="button" disabled={isLoadingA || isSaved} onClick={() => saveOnce()}>밖의 한 번 저장</button>
      <button type="button" disabled={isLoadingA || isLoadingB} onClick={() => setIsAsking(true)}>전체 저장</button>
      <button type="button" disabled={isLoadingB} onClick={() => { setIsLoadingA(true); setIsLoadingB(true); }}>둘 다 불러오기</button>
      {!isOpen && isBFirst && b}
      <LoadingOverlay loading={isLoadingA} data-testid="a">
        <input aria-label="A 칸" />
        <button type="button" disabled={isLoadingA} onClick={() => setIsAsking(true)}>안의 저장</button>
        {!isGone && <button type="button" disabled={isLoadingA || isSaved} onClick={() => saveOnce()}>안의 한 번 저장</button>}
        {!isGone && <button type="button" disabled={isLoadingA || isSaved} onClick={() => saveOnce(true)}>모두 한 번 저장</button>}
        <div style={{ height: 80 }} />
      </LoadingOverlay>
      {!isOpen && !isBFirst && b}
      <StandardModal
        open={isOpen}
        onOpenChange={setIsOpen}
        title="고객"
        loading={isLoadingModal}
        primaryAction={{ label: "모달 저장", disabled: isSaved, onClick: () => { setIsSaved(true); setIsLoadingModal(true); } }}
      >
        <input aria-label="이름" />
        {isOpen && b}
      </StandardModal>
      <Modal open={isAsking} onOpenChange={setIsAsking} title="저장 확인">
        <button type="button" onClick={() => { setIsAsking(false); setIsLoadingA(true); }}>확인</button>
      </Modal>
    </>
  );
  return <div data-ready="">{location.search.includes("dialog") ? <Modal open onOpenChange={() => {}} title="목록">{content}</Modal> : content}</div>;
}

/** 불러오는 동안 그리지 않는 버튼에서 확인을 거쳐 불러온다. */
function VanishingOpener() {
  const [loading, setLoading] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);
  window.setLoading = (next) => setLoading(!!next);
  const place = new URLSearchParams(location.search).get("vanish");
  const body = (
    <div style={{ minHeight: 200 }}>
      <input aria-label="첫 칸" />
      {!loading && <button type="button" onClick={() => setIsAsking(true)}>모달로 삭제</button>}
      {!loading && <button type="button" onClick={() => showActionToast({ message: "삭제할까요?", actions: [{ label: "확인", onClick: () => setLoading(true) }] })}>토스트로 삭제</button>}
      {!loading && <Popover content={(closePanel) => <button type="button" onClick={() => { closePanel(); setLoading(true); }}>확인</button>} trigger={<button type="button">팝오버로 삭제</button>} />}
      {!loading && <button type="button" onClick={() => setIsSubOpen(true)}>서브뷰로 삭제</button>}
    </div>
  );
  return (
    <div data-ready="">
      {place === "page" ? (
        <LoadingOverlay loading={loading}>{body}</LoadingOverlay>
      ) : (
        <Modal
          open
          onOpenChange={() => {}}
          title="고객"
          loading={place === "modal" && loading}
          subView={<ModalSubView open={isSubOpen} onOpenChange={setIsSubOpen} title="삭제 확인"><button type="button" onClick={() => { setIsSubOpen(false); setLoading(true); }}>확인</button></ModalSubView>}
        >
          {place === "inner" ? <LoadingOverlay loading={loading}>{body}</LoadingOverlay> : body}
        </Modal>
      )}
      <Modal open={isAsking} onOpenChange={setIsAsking} title="삭제 확인">
        <button type="button" onClick={() => { setIsAsking(false); setLoading(true); }}>확인</button>
      </Modal>
      <Toaster />
    </div>
  );
}

/** 모달을 열어 둔 채 뒤의 목록을 다시 불러온다. 목록 밖의 버튼으로 모달을 열고, 그 안에서 모달과 서브뷰를 더 연다. */
function LoadingBehindModal() {
  const [loading, setLoading] = useState(false);
  const [layers, setLayers] = useState<string[]>([]);
  const [isDone, setIsDone] = useState(false);
  window.setLoading = (next) => setLoading(!!next);
  window.closeTop = () => setLayers((open) => open.slice(0, -1));
  const show = (name: string) => () => setLayers((open) => [...open, name]);
  const reload = () => {
    setIsDone(true);
    setLoading(true);
  };
  const actions = (
    <>
      {!isDone && <button type="button" onClick={reload}>사라지는 삭제</button>}
      <button type="button" disabled={isDone} onClick={reload}>꺼지는 삭제</button>
      <button type="button" disabled={loading} onClick={reload}>저장</button>
    </>
  );
  return (
    <div data-ready="">
      <button type="button" onClick={show("추가")}>추가</button>
      <LoadingOverlay loading={loading} data-testid="page">
        <input aria-label="검색" />
      </LoadingOverlay>
      <Modal
        open={layers.includes("추가")}
        onOpenChange={window.closeTop}
        title="추가"
        subView={<ModalSubView open={layers.includes("서브뷰")} onOpenChange={window.closeTop} title="서브뷰">{actions}</ModalSubView>}
      >
        <button type="button" onClick={show("모달")}>모달 열기</button>
        <button type="button" onClick={show("서브뷰")}>서브뷰 열기</button>
        {layers.length === 1 && actions}
        {!isDone && <Popover content={(closePanel) => <button type="button" onClick={() => { closePanel(); reload(); }}>확인</button>} trigger={<button type="button">팝오버로 삭제</button>} />}
      </Modal>
      <Modal open={layers.includes("모달")} onOpenChange={window.closeTop} title="모달">{actions}</Modal>
    </div>
  );
}

const style = document.createElement("style");
style.textContent = buildThemeCss(terminal).css;
document.head.append(style);
const Screen = location.search.startsWith("?two") ? TwoOverlays
  : location.search.startsWith("?vanish") ? VanishingOpener
  : location.search === "?behind" ? LoadingBehindModal
  : Page;
createRoot(document.getElementById("root")!).render(<StrictMode><Screen /></StrictMode>);
