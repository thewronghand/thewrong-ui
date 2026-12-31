import { useState } from "react";
import { createRoot } from "react-dom/client";

import { dismissActionToast, showActionToast, type ActionToastInput } from "@/components/action-toast";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { DateInput } from "@/components/date-input";
import { Field } from "@/components/field";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/icon-button";
import { InfoTooltip } from "@/components/info-tooltip";
import { Input } from "@/components/input";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { NumberInput } from "@/components/number-input";
import { Radio } from "@/components/radio";
import { RangeSlider } from "@/components/range-slider";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { Textarea } from "@/components/textarea";
import { ToastProvider } from "@/components/toast";
import { Tooltip } from "@/components/tooltip";
import "@/styles/index.css";

const REASON = "먼저 곡을 고르세요";
const LONG = Array.from({ length: 40 }, (_, index) => `${index}번째 줄`).join("\n");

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
      <Tooltip content={REASON}><button type="button" disabled><img alt="사진" src="data:," /></button></Tooltip>
      <Tooltip content={<>{REASON} <a href="#moved">안내</a></>}><Button disabled>링크가 든 이유</Button></Tooltip>
      <div style={{ width: 400 }}><Tooltip content={REASON} className="w-full"><Input aria-label="채우는 칸" disabled /></Tooltip></div>
      <Tooltip content={REASON}><Input placeholder="자리 글" disabled /></Tooltip>
      <Tooltip content={null}><Button disabled>이유 없음</Button></Tooltip>
      <Tooltip content={REASON}><span><Button disabled>묶음 꺼짐</Button><Button>묶음 켜짐</Button></span></Tooltip>
      <Tooltip content={REASON}><Menu trigger={<Button disabled>메뉴</Button>} items={[{ label: "항목", onSelect: press }]} /></Tooltip>
      <Tooltip content={REASON}><OwnState /></Tooltip>
      <SelfToggling />
      <output aria-label="누른 횟수">{count}</output>
    </section>
  );
}

/** 이름을 주는 방법이 서로 다른 꺼진 입력 컨트롤. */
function DisabledFields() {
  const options = [{ value: "day", label: "일" }, { value: "week", label: "주" }];
  return (
    <section aria-label="꺼진 입력" className="flex flex-wrap gap-4 p-4">
      <Tooltip content={REASON}><NumberInput aria-label="숫자" disabled /></Tooltip>
      <Field label="날짜"><Tooltip content={REASON}><DateInput value="2026-12-24" disabled /></Tooltip></Field>
      <Tooltip content={REASON}><Rating aria-label="별점" disabled /></Tooltip>
      <Tooltip content={REASON}><RangeSlider aria-label="구간" disabled style={{ width: 120 }} /></Tooltip>
      <Tooltip content={REASON}><SegmentedControl aria-label="주기" disabled value="day" onValueChange={() => {}} options={options} /></Tooltip>
      <Tooltip content={REASON}><Radio.Group aria-label="방식"><Radio.Item name="way" disabled>일</Radio.Item><Radio.Item name="way" disabled>주</Radio.Item></Radio.Group></Tooltip>
      <Tooltip content={REASON}><fieldset disabled><legend>묶음 칸</legend><Input aria-label="하나" /><Input aria-label="둘" /></fieldset></Tooltip>
      <span id="outer-name">바깥 이름</span>
      <Tooltip content={REASON}><Input aria-labelledby="outer-name" disabled /></Tooltip>
      <label>요율 <InfoTooltip aria-label="요율 도움말" content="VAT 별도" /><Tooltip content={REASON}><Input disabled /></Tooltip></label>
      <Tooltip content={REASON}><span data-testid="two"><Input aria-label="시작" disabled /><Input aria-label="끝" disabled /></span></Tooltip>
      <Tooltip content={REASON}><Textarea aria-label="긴 글" rows={3} disabled value={LONG} readOnly /></Tooltip>
      <Tooltip content={REASON}>
        <fieldset disabled>
          <legend>긴 묶음</legend>
          <Textarea aria-label="묶음의 긴 글" rows={3} value={LONG} readOnly />
          <div data-testid="scroll-box" style={{ height: 60, overflow: "auto", whiteSpace: "pre" }}>{LONG}</div>
          <Input aria-label="묶음의 칸" />
        </fieldset>
      </Tooltip>
    </section>
  );
}

/** 누를 수 있는 행 안에 둔 것. */
function PressableRow() {
  const [count, setCount] = useState(0);
  return (
    <section aria-label="누르는 행">
      <div data-testid="row" onClick={() => setCount((value) => value + 1)} className="flex gap-4 p-4">
        <Tooltip content={REASON}><Button disabled>행 버튼</Button></Tooltip>
        <Tooltip content={REASON}><Checkbox.Line aria-label="행 체크" disabled /></Tooltip>
        <Tooltip content={REASON}><Input aria-label="행 입력" disabled /></Tooltip>
        <InfoTooltip aria-label="행 도움말" content="행 설명" />
      </div>
      <output aria-label="행이 눌린 수">{count}</output>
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
  /** 처음 이름이 적힌 채 열린다. `다시`는 닫자마자 같은 토스트를 연다. */
  const rename = (message = "이름을 바꿀까요?") =>
    showActionToast({
      message,
      input: { type: "text", placeholder: "새 이름", defaultValue: "처음 이름" },
      actions: [
        { label: "취소", variant: "tertiary", onClick: () => {} },
        { label: "다시", onClick: () => rename() },
      ],
    });
  // 누른 뒤에도 남아 있다가 결과 알림으로 바뀐다.
  const work = (options: { input?: ActionToastInput; backdrop?: boolean }) =>
    showActionToast({
      ...options,
      message: "올릴까요?",
      actions: [
        { label: "취소", variant: "tertiary", onClick: () => {} },
        {
          label: "올리기",
          closeOnClick: false,
          onClick: () => setTimeout(() => showActionToast({ message: "올렸어요", backdrop: false, actions: [{ label: "실행 취소", onClick: () => {} }] }), 300),
        },
      ],
    });
  // 누른 버튼이 꺼진 채 남아 있다가 다음 질문으로 바뀐다.
  const busy = ({ keepsCancel, backdrop }: { keepsCancel: boolean; backdrop?: boolean }) => {
    const show = (isBusy: boolean) =>
      showActionToast({
        message: isBusy ? "올리는 중" : "올릴까요?",
        backdrop,
        actions: [
          { label: "취소", variant: "tertiary", disabled: isBusy && !keepsCancel, onClick: () => {} },
          {
            label: "올리기",
            closeOnClick: false,
            disabled: isBusy,
            onClick: () => {
              show(true);
              setTimeout(() => showActionToast({ message: "새로 고칠까요?", backdrop, actions: [{ label: "나중에", onClick: () => {} }, { label: "새로 고침", onClick: () => setLog("새로 고침") }] }), 2000);
            },
          },
        ],
      });
    show(false);
  };
  /** 떠 있는 동안 버튼의 글만 바뀐다. */
  const countDown = () => {
    const show = (left: number) =>
      showActionToast({
        message: "보관함으로 옮겼습니다.",
        actions: [
          { label: "닫기", variant: "tertiary", onClick: () => {} },
          { label: `실행 취소 (${left})`, onClick: () => setLog("실행 취소") },
        ],
      });
    show(2);
    setTimeout(() => show(1), 1500);
  };
  const long = "지운 뒤에는 되돌릴 수 없습니다. 이 곡으로 만든 영상과 가사, 연습 기록도 함께 지워집니다. 계속할까요?";
  return (
    <section aria-label="확인" className="flex flex-wrap gap-4 p-4">
      <Button onClick={() => confirm()}>지우기 확인</Button>
      <Button onClick={() => confirm({ message: long })}>긴 확인</Button>
      <Button onClick={() => confirm({ input: { type: "text", placeholder: "까닭" } })}>입력 확인</Button>
      <Button onClick={() => rename()}>이름 확인</Button>
      <Button onClick={() => { rename(); setTimeout(() => rename("이름을 확인하고 있어요"), 1500); }}>바뀌는 이름 확인</Button>
      <Button onClick={() => busy({ keepsCancel: true })}>처리 중</Button>
      <Button onClick={() => busy({ keepsCancel: true, backdrop: false })}>처리 중 알림</Button>
      <Button onClick={() => busy({ keepsCancel: false })}>모두 꺼짐</Button>
      <Button onClick={() => countDown()}>줄어드는 글</Button>
      <Button onClick={() => work({})}>올리기 확인</Button>
      <Button onClick={() => work({ input: { type: "text", placeholder: "제목" } })}>입력 뒤 알림</Button>
      <Button onClick={() => work({ backdrop: false })}>알림 뒤 알림</Button>
      <Button onClick={() => confirm({ backdrop: false })}>새 버전 알림</Button>
      <Button onClick={() => confirm({ backdrop: false, input: { type: "text", placeholder: "메모" } })}>메모 알림</Button>
      <input aria-label="다른 칸" />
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
  <LocaleProvider messages={ko}>
    <ToastProvider>
      <div data-ready=""><Reasons /><Help /><Toasts /><DisabledFields /><PressableRow /></div>
    </ToastProvider>
  </LocaleProvider>,
);
