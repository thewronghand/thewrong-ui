import { useState } from "react";
import { createRoot } from "react-dom/client";

import { dismissActionToast, showActionToast, type ActionToastInput } from "@/components/action-toast";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/icon-button";
import { InfoTooltip } from "@/components/info-tooltip";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { ToastProvider } from "@/components/toast";
import { Tooltip } from "@/components/tooltip";
import "@/styles/index.css";

const REASON = "먼저 곡을 고르세요";

function SelfToggling() {
  const [isOff, setIsOff] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setTimeout(() => setIsOff(false), 300)}>곧 켜기</button>
      <Tooltip content={isOff ? REASON : null}><Button disabled={isOff}>저장</Button></Tooltip>
    </>
  );
}

/** Tooltip을 다시 그리지 않고 안쪽에서만 켜고 끈다. */
function OwnState() {
  const [isOff, setIsOff] = useState(false);
  return <><Button disabled={isOff} data-testid="own">스스로 꺼짐</Button><span data-testid="own-switch" onClick={() => setIsOff((value) => !value)}>전환</span></>;
}

function Reasons() {
  const [count, setCount] = useState(0);
  const press = () => setCount((value) => value + 1);
  return (
    <section aria-label="이유" className="flex flex-wrap gap-4 p-24">
      <button type="button">앞</button>
      <Tooltip content={REASON}><Button disabled onClick={press}>내보내기</Button></Tooltip>
      <Tooltip content={REASON}><IconButton aria-label="삭제" disabled onClick={press}><Icon name="trash" /></IconButton></Tooltip>
      <Tooltip content={REASON}><label className="flex items-center gap-2"><Checkbox.Line disabled />가사 포함</label></Tooltip>
      <Tooltip content={REASON}><Button as="a" href="#moved" disabled>목록</Button></Tooltip>
      <Tooltip content={null}><Button disabled>이유 없음</Button></Tooltip>
      <Tooltip content={REASON}><span><Button disabled>묶음 꺼짐</Button><Button>묶음 켜짐</Button></span></Tooltip>
      <Tooltip content={REASON}><Menu trigger={<Button disabled>메뉴</Button>} items={[{ label: "항목", onSelect: press }]} /></Tooltip>
      <Tooltip content={REASON}><OwnState /></Tooltip>
      <SelfToggling />
      <output aria-label="누른 횟수">{count}</output>
    </section>
  );
}

function Help() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section aria-label="도움말" className="flex gap-4 p-24">
      <label htmlFor="cycle">정산 주기</label>
      <InfoTooltip content={<>영업일 기준 <b>D+2</b></>} />
      <input id="cycle" />
      <label>수수료 <InfoTooltip aria-label="수수료 도움말" content="VAT 별도" /><input type="checkbox" data-testid="fee" /></label>
      <fieldset disabled><InfoTooltip aria-label="꺼진 칸 도움말" content="꺼져 있어도 읽는다" /></fieldset>
      <div style={{ overflow: "hidden", width: 24, height: 24 }}><InfoTooltip aria-label="잘리는 자리 도움말" content="잘리지 않는다" /></div>
      <Button onClick={() => setIsOpen(true)}>도움말 모달</Button>
      <Modal open={isOpen} onOpenChange={setIsOpen} title="모달"><InfoTooltip aria-label="모달 도움말" content="모달 안" /></Modal>
    </section>
  );
}

function Toasts() {
  const [log, setLog] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isNextOpen, setIsNextOpen] = useState(false);
  const confirm = (options: { message?: string; input?: ActionToastInput; backdrop?: boolean; onDelete?: () => void } = {}) =>
    showActionToast({
      message: options.message ?? "지울까요?",
      input: options.input,
      backdrop: options.backdrop,
      actions: [
        { label: "취소", variant: "tertiary", onClick: () => setLog("취소") },
        { label: "지우기", variant: "danger", onClick: () => { setLog("지움"); options.onDelete?.(); } },
      ],
    });
  const long = "지운 뒤에는 되돌릴 수 없습니다. 이 곡으로 만든 영상과 가사, 연습 기록도 함께 지워집니다. 계속할까요?";
  return (
    <section aria-label="확인" className="flex flex-wrap gap-4 p-4">
      <Button onClick={() => confirm()}>지우기 확인</Button>
      <Button onClick={() => confirm({ message: long })}>긴 확인</Button>
      <Button onClick={() => confirm({ input: { type: "text", placeholder: "까닭" } })}>입력 확인</Button>
      <Button onClick={() => confirm({ backdrop: false })}>새 버전 알림</Button>
      <Button onClick={() => confirm({ onDelete: () => setIsNextOpen(true) })}>모달로 이어짐</Button>
      <Button onClick={() => confirm({ onDelete: () => confirm({ message: "정말 지울까요?" }) })}>두 번 확인</Button>
      <Button onClick={() => { confirm(); setTimeout(dismissActionToast, 800); }}>저절로 닫힘</Button>
      <Menu trigger={<Button>더보기</Button>} items={[{ label: "메뉴에서 지우기", onSelect: () => confirm() }]} />
      <Button onClick={() => setIsOpen(true)}>모달 열기</Button>
      <Modal open={isOpen} onOpenChange={setIsOpen} title="편집">
        <input aria-label="이름" />
        <Button onClick={() => confirm({ onDelete: () => setIsOpen(false) })}>모달에서 지우기</Button>
      </Modal>
      <Modal open={isNextOpen} onOpenChange={setIsNextOpen} title="다음"><input aria-label="다음 입력" /></Modal>
      <output aria-label="고른 것">{log}</output>
    </section>
  );
}

createRoot(document.getElementById("root")!).render(
  <ToastProvider>
    <div data-ready=""><Reasons /><Help /><Toasts /></div>
  </ToastProvider>,
);
