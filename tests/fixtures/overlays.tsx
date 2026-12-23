import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { BottomSheet } from "@/components/bottom-sheet";
import { ChatMessage, ChatMessageList } from "@/components/chat";
import { Button } from "@/components/button";
import { DatePicker } from "@/components/date-picker";
import { Drawer } from "@/components/drawer";
import { Modal, ModalSubView } from "@/components/modal";
import { ResponsiveOverlay } from "@/components/responsive-overlay";
import { ThemeScope } from "@/components/theme-scope";
import "@/styles/index.css";
import { buildThemeCss, defineTheme } from "@/theme";

const themes = [
  defineTheme({ name: "steps", motion: "none", tokens: { "--motion-steps": "5", "--ease-spin": "steps(8)" } }),
  defineTheme({ name: "still", motion: "none" }),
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

function Page() {
  const [isSubOpen, setIsSubOpen] = useState(false);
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
      {(["modal", "standard-modal", "drawer"] as const).map((variant) => (
        <Opener key={variant} name={`반응형 ${variant}`}>
          {(overlay) => <ResponsiveOverlay variant={variant} {...overlay} title={variant}><input aria-label="메모" /></ResponsiveOverlay>}
        </Opener>
      ))}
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
createRoot(document.getElementById("root")!).render(<Page />);
