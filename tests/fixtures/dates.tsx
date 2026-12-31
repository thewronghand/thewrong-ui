import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "@/components/button";
import { DateInput } from "@/components/date-input";
import { DatePicker, DateRangePicker, MonthPicker } from "@/components/date-picker";
import { Field } from "@/components/field";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Modal } from "@/components/modal";
import { MonthRangePicker } from "@/components/month-range-picker";
import { TimeInput, TimePicker } from "@/components/time-picker";
import "@/styles/index.css";
import { buildThemeCss, defineTheme } from "@/theme";
import * as themes from "@/themes";

/** 월 칸에 배경을 적은 앱의 테마. 표시와 띠가 따로 생기기 전에 적은 그대로 보여야 한다. */
const fill = (color: string) => ({ backgroundColor: color });
const image = (color: string) => ({ backgroundImage: `linear-gradient(${color}, ${color})` });
const [HOVER, SELECTED, CURRENT, BETWEEN] = ["#fb7185", "#0f766e", "#fde047", "#ccfbf1"];
const apps = [
  defineTheme({ name: "app-all", components: { "picker-month": { base: { ":hover": fill(HOVER) }, selected: fill(SELECTED), current: fill(CURRENT), between: fill(BETWEEN) } } }),
  defineTheme({ name: "app-image", components: { "picker-month": { base: { ":hover": image(HOVER) }, selected: image(SELECTED), current: image(CURRENT), between: image(BETWEEN) } } }),
  defineTheme({ name: "app-current", components: { "picker-month": { current: fill(CURRENT) } } }),
  defineTheme({ name: "app-base", components: { "picker-month": { base: fill("#e0f2fe"), selected: fill(SELECTED) } } }),
  // 표시와 띠가 읽는 토큰을 그대로 적은 테마.
  defineTheme({ name: "app-token", tokens: { "--color-primary": SELECTED, "--color-bg-muted": HOVER }, components: { "picker-month": { base: { ":hover": fill("var(--color-bg-muted)") }, selected: fill("var(--color-primary)") } } }),
  // 배경색을 적지 않은 테마. 고른 달과 기간은 기본 색이어야 한다.
  defineTheme({ name: "app-line", tokens: { "--color-primary": SELECTED, "--color-bg-muted": BETWEEN }, components: { "picker-month": { base: { boxShadow: "inset 0 0 0 1px #888888" } } } }),
  // 칸 안쪽에 두꺼운 윤곽선만 그은 테마.
  defineTheme({ name: "app-outline", tokens: { "--color-primary": SELECTED }, components: { "picker-month": { selected: { outline: `12px solid ${HOVER}`, outlineOffset: "-12px" }, current: { borderWidth: "0 0 0 12px", borderStyle: "solid", borderColor: CURRENT } } } }),
  // 칸의 왼쪽을 덮는 장식을 붙인 테마.
  defineTheme({ name: "app-mark", components: { "picker-month": { selected: { "::before": { content: '""', position: "absolute", inset: "0 auto 0 0", width: "12px", backgroundColor: HOVER } }, current: { "::before": { content: '""', display: "inline-block", width: "100%", height: "100%", backgroundColor: CURRENT } } } } }),
];

const style = document.createElement("style");
style.textContent = [...Object.values(themes), ...apps].map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const LIMITS = { min: "2026-12-10", max: "2027-01-20", isDateDisabled: (date: string) => date === "2026-12-25" };

/** 값을 들고 있으면서 바뀐 값을 `data-testid`에 적는다. */
function Held<T>({ name, initial, children }: { name: string; initial: T; children: (value: T, onValueChange: (value: T) => void) => ReactNode }) {
  const [value, setValue] = useState(initial);
  return (
    <div>
      {children(value, setValue)}
      <output data-testid={name}>{JSON.stringify(value)}</output>
    </div>
  );
}

/** 직접 붙인 ref와 onClick이 남아 있는지, 열어 둔 채 막히면 어떻게 되는지 본다. */
function OwnTrigger() {
  const ref = useRef<HTMLButtonElement>(null);
  const [clicks, setClicks] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  return (
    <>
      <DatePicker value="2026-12-24" disabled={isBlocked}><Button ref={ref} onClick={() => setClicks((count) => count + 1)}>직접 붙인 것</Button></DatePicker>
      <output data-testid="누른 횟수">{clicks}</output>
      <button type="button" onClick={() => ref.current?.focus()}>ref로 포커스</button>
      <button type="button" data-testid="막기 전환" onClick={() => setIsBlocked((value) => !value)}>막기 전환</button>
    </>
  );
}

/** 고르자마자 모달을 연다. */
function OpensModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isGone, setIsGone] = useState(false);
  const show = () => setIsOpen(true);
  return (
    <>
      <DatePicker value="2026-12-24" onValueChange={show}><Button>날짜 고르고 모달</Button></DatePicker>
      <DateRangePicker value={{ from: "2026-12-24", to: "2026-12-26" }} onValueChange={show}><Button>기간 고르고 모달</Button></DateRangePicker>
      <MonthPicker value={{ year: 2026, month: 12 }} onValueChange={show}><Button>월 고르고 모달</Button></MonthPicker>
      <MonthRangePicker value={{ from: { year: 2026, month: 10 }, to: { year: 2026, month: 12 } }} onValueChange={show}><Button>월 기간 고르고 모달</Button></MonthRangePicker>
      <TimePicker value="14:30" precision="minute" onValueChange={show}><Button>시각 고르고 모달</Button></TimePicker>
      {!isGone && <DatePicker value="2026-12-24" onValueChange={() => { setIsGone(true); show(); }}><Button>고르면 사라지는 버튼</Button></DatePicker>}
      <Modal open={isOpen} onOpenChange={setIsOpen} title="고른 뒤 모달"><Button>확인</Button></Modal>
    </>
  );
}

function Page() {
  const [isOpen, setIsOpen] = useState(false);
  const [sent, setSent] = useState("");
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
  };
  return (
    <main data-ready="" className="bg-bg-page">
      <h1>날짜</h1>
      <h2>피커</h2>
      <Held name="하루" initial="2026-12-24">{(value, onValueChange) => <DatePicker {...{ value, onValueChange }}><Button>하루</Button></DatePicker>}</Held>
      <Held name="제한" initial="2026-12-24">{(value, onValueChange) => <DatePicker {...{ value, onValueChange, ...LIMITS }}><Button>제한</Button></DatePicker>}</Held>
      <OwnTrigger />
      <OpensModal />
      <DatePicker value="0026-12-24"><Button>두 자리 해</Button></DatePicker>
      <DateRangePicker value={{ from: "2026-12-24", to: null }} max="2026-12-31"><Button>끝난 기간</Button></DateRangePicker>
      <MonthRangePicker value={{ from: { year: 2026, month: 12 }, to: null }} max={{ year: 2026, month: 12 }}><Button>끝난 월 기간</Button></MonthRangePicker>
      <DatePicker value="2026-12-25" {...LIMITS}><Button>막힌 값</Button></DatePicker>
      <DatePicker value="2026-12-24" disabled><Button>막힌 버튼</Button></DatePicker>
      <Held name="기간" initial={{ from: "2026-12-24", to: "2026-12-26" } as { from: string | null; to: string | null }}>
        {(value, onValueChange) => <DateRangePicker {...{ value, onValueChange }}><Button>기간</Button></DateRangePicker>}
      </Held>
      <DateRangePicker value={{ from: "2026-12-24", to: "2027-01-05" }}><Button>달을 넘는 기간</Button></DateRangePicker>
      <Held name="월" initial={{ year: 2026, month: 12 }}>
        {(value, onValueChange) => <MonthPicker {...{ value, onValueChange }} min={{ year: 2026, month: 3 }}><Button>월</Button></MonthPicker>}
      </Held>
      <Held name="월 기간" initial={{ from: { year: 2026, month: 10 }, to: { year: 2027, month: 2 } } as { from: { year: number; month: number } | null; to: { year: number; month: number } | null }}>
        {(value, onValueChange) => <MonthRangePicker {...{ value, onValueChange }}><Button>월 기간</Button></MonthRangePicker>}
      </Held>
      <Held name="시각" initial="14:30">{(value, onValueChange) => <TimePicker {...{ value, onValueChange }} precision="minute"><Button>시각</Button></TimePicker>}</Held>
      <Held name="초까지" initial="09:28:58">{(value, onValueChange) => <TimePicker {...{ value, onValueChange }} precision="second"><Button>초까지</Button></TimePicker>}</Held>
      <form onSubmit={send}>
        <Held name="방문일" initial="2026-12-24">
          {(value, onValueChange) => <Field label="방문일"><DateInput name="visit" {...{ value, onValueChange, ...LIMITS }} /></Field>}
        </Held>
        <DateInput name="off" aria-label="비활성 날짜" value="2026-12-24" disabled />
        <DateInput name="fixed" aria-label="읽기 전용 날짜" value="2026-12-24" readOnly />
        <TimeInput aria-label="시작" value="14:30" precision="minute" />
        <Button type="submit">보내기</Button>
        <output data-testid="보낸 값">{sent}</output>
      </form>
      <Button onClick={() => setIsOpen(true)}>모달</Button>
      <Modal open={isOpen} onOpenChange={setIsOpen} title="모달"><DatePicker value="2026-12-24"><Button>모달 날짜</Button></DatePicker><MonthPicker><Button>모달 월</Button></MonthPicker></Modal>
      <div style={{ height: 1500 }} />
      <DatePicker value="2026-12-24"><Button>아래쪽</Button></DatePicker>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<LocaleProvider messages={ko}><Page /></LocaleProvider>);
