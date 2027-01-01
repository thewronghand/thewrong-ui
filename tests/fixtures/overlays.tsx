import { useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { BottomSheet } from "@/components/bottom-sheet";
import { ChatMessage, ChatMessageList } from "@/components/chat";
import { Button } from "@/components/button";
import { DatePicker } from "@/components/date-picker";
import { Drawer } from "@/components/drawer";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Modal, ModalSubView, StandardModal } from "@/components/modal";
import { ResponsiveOverlay } from "@/components/responsive-overlay";
import { ThemeScope } from "@/components/theme-scope";
import "@/styles/index.css";
import { buildThemeCss, defineTheme } from "@/theme";

const themes = [
  defineTheme({ name: "steps", motion: "none", tokens: { "--motion-steps": "5", "--ease-spin": "steps(8)" } }),
  defineTheme({ name: "still", motion: "none" }),
  // 닫는 움직임이 컴포넌트의 시간보다 길다.
  defineTheme({
    name: "lingering",
    components: Object.fromEntries(
      (["modal", "modal-backdrop", "drawer", "drawer-backdrop", "bottom-sheet", "bottom-sheet-backdrop", "modal-sub-view", "modal-sub-view-backdrop"] as const).map((name) => [name, { closing: { animation: "ui-fade-out 900ms forwards", "::after": { content: '""', animation: "ui-fade-out 900ms" } } }]),
    ),
  }),
  // 닫는 움직임이 컴포넌트의 시간보다 짧고 끝난 모습을 붙들지 않는다.
  defineTheme({ name: "brief", components: Object.fromEntries((["drawer", "bottom-sheet"] as const).map((name) => [name, { closing: { animation: "ui-fade-out 60ms" } }])) }),
  // 닫는 전환이 컴포넌트의 움직임보다 먼저 끝난다.
  defineTheme({ name: "blurring", components: { drawer: { closing: { filter: "blur(6px)", transition: "filter 40ms" } } } }),
];

type Overlay = { open: boolean; onOpenChange: (open: boolean) => void };

function Opener({ name, children }: { name: string; children: (overlay: Overlay) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{name}</Button>
      {children({ open, onOpenChange: setOpen })}
    </>
  );
}

/** 테마 하나에서 여는 것들. 이름 앞에 테마를 붙여 구분한다. */
function Overlays({ theme }: { theme: string }) {
  const body = <div style={{ height: 268 }}>본문</div>;
  return (
    <>
      <Opener name={`${theme} 시트`}>{(overlay) => <BottomSheet {...overlay} title="시트">{body}</BottomSheet>}</Opener>
      <Opener name={`${theme} 드로어`}>{(overlay) => <Drawer {...overlay} title="드로어" widthPx={300}>{body}</Drawer>}</Opener>
      <Opener name={`${theme} 모달`}>{(overlay) => <Modal {...overlay} title="모달">{body}</Modal>}</Opener>
      <DatePicker value="2026-11-10"><Button>{theme} 날짜</Button></DatePicker>
      <Button loading aria-label={`${theme} 로딩`}>로딩</Button>
    </>
  );
}

/** 폼 위에 확인을 띄우고 둘을 한꺼번에 닫는다. 확인을 폼의 앞, 뒤, 안에 두면 닫는 순서가 달라진다. */
function Discard({ place }: { place: "앞" | "뒤" | "안" }) {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);
  const confirm = (
    <StandardModal
      open={asking}
      onOpenChange={setAsking}
      title="버리기 확인"
      initialFocus={keepRef}
      primaryAction={{ label: "버리기", variant: "danger", onClick: () => { setAsking(false); setOpen(false); } }}
      secondaryAction={{ label: "계속 편집", onClick: () => setAsking(false), ref: keepRef }}
    >
      사라집니다.
    </StandardModal>
  );
  return (
    <>
      <Button onClick={() => setOpen(true)}>{`확인이 ${place}에 있는 폼`}</Button>
      {place === "앞" && confirm}
      <StandardModal open={open} onOpenChange={setOpen} title="폼" primaryAction={{ label: "그만두기", onClick: () => setAsking(true) }}>
        내용{place === "안" && confirm}
      </StandardModal>
      {place === "뒤" && confirm}
    </>
  );
}

/** 서브뷰 위에 확인을 띄우고 둘만 닫는다. 바깥 모달은 남는다. */
function DiscardSubView({ place, variant, name = `확인이 ${place}에 있는 ${variant} 서브뷰` }: { place: "앞" | "뒤"; variant: "full" | "drawer"; name?: string }) {
  const [open, setOpen] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const confirm = (
    <StandardModal
      open={asking}
      onOpenChange={setAsking}
      title="버리기 확인"
      primaryAction={{ label: "버리기", variant: "danger", onClick: () => { setAsking(false); setIsSubOpen(false); } }}
    >
      사라집니다.
    </StandardModal>
  );
  return (
    <>
      <Button onClick={() => setOpen(true)}>{name}</Button>
      {place === "앞" && confirm}
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="바깥"
        subView={
          <ModalSubView open={isSubOpen} onOpenChange={setIsSubOpen} title="편집" variant={variant}>
            <Button onClick={() => setAsking(true)}>그만두기</Button>
          </ModalSubView>
        }
      >
        <div style={{ height: 200 }}><Button onClick={() => setIsSubOpen(true)}>편집하기</Button></div>
      </Modal>
      {place === "뒤" && confirm}
    </>
  );
}

function Page() {
  const [isSubOpen, setIsSubOpen] = useState(false);
  const [, redraw] = useState({});
  Object.assign(window, { redraw: () => redraw({}) });
  return (
    <div data-ready="">
      <Overlays theme="기본" />
      <ThemeScope theme="steps">
        <Overlays theme="끊는" />
        <div style={{ display: "flex", height: 200 }}>
          <ChatMessageList>{Array.from({ length: 30 }, (_, index) => <ChatMessage key={index} side="received">{index}번째</ChatMessage>)}</ChatMessageList>
        </div>
      </ThemeScope>
      <ThemeScope theme="still"><Overlays theme="멈춘" /></ThemeScope>
      <ThemeScope theme="lingering">
        <Overlays theme="오래" />
        {(["full", "drawer"] as const).map((variant) => <DiscardSubView key={variant} place="뒤" variant={variant} name={`오래 ${variant}`} />)}
      </ThemeScope>
      <ThemeScope theme="brief"><Overlays theme="짧은" /></ThemeScope>
      <ThemeScope theme="blurring"><Overlays theme="흐려지는" /></ThemeScope>
      {(["modal", "standard-modal", "drawer"] as const).map((variant) => (
        <Opener key={variant} name={`반응형 ${variant}`}>
          {(overlay) => <ResponsiveOverlay variant={variant} {...overlay} title={variant}><input aria-label="메모" /></ResponsiveOverlay>}
        </Opener>
      ))}
      {(["앞", "뒤", "안"] as const).map((place) => <Discard key={place} place={place} />)}
      {(["앞", "뒤"] as const).flatMap((place) => (["full", "drawer"] as const).map((variant) => <DiscardSubView key={place + variant} place={place} variant={variant} />))}
      <Opener name="서브뷰 드로어">
        {(overlay) => (
          <Drawer {...overlay} title="드로어" subView={<ModalSubView open={isSubOpen} onOpenChange={setIsSubOpen} title="서브뷰">안쪽</ModalSubView>}>
            <div style={{ height: 2000 }} />
            <Button onClick={() => setIsSubOpen(true)}>서브뷰 열기</Button>
          </Drawer>
        )}
      </Opener>
    </div>
  );
}

const style = document.createElement("style");
style.textContent = themes.map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);
createRoot(document.getElementById("root")!).render(<LocaleProvider messages={ko}><Page /></LocaleProvider>);
