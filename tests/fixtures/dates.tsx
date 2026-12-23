import { useState, type FormEvent, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Button } from "@/components/button";
import { DateInput } from "@/components/date-input";
import { DatePicker, DateRangePicker, MonthPicker } from "@/components/date-picker";
import { Field } from "@/components/field";
import { Modal } from "@/components/modal";
import { MonthRangePicker } from "@/components/month-range-picker";
import { TimeInput, TimePicker } from "@/components/time-picker";
import "@/styles/index.css";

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
      <DatePicker value="2026-12-25" {...LIMITS}><Button>막힌 값</Button></DatePicker>
      <DatePicker value="2026-12-24" disabled><Button>막힌 버튼</Button></DatePicker>
      <Held name="기간" initial={{ from: "2026-12-24", to: "2026-12-26" } as { from: string | null; to: string | null }}>
        {(value, onValueChange) => <DateRangePicker {...{ value, onValueChange }}><Button>기간</Button></DateRangePicker>}
      </Held>
      <Held name="월" initial={{ year: 2026, month: 12 }}>
        {(value, onValueChange) => <MonthPicker {...{ value, onValueChange }} min={{ year: 2026, month: 3 }}><Button>월</Button></MonthPicker>}
      </Held>
      <Held name="월 기간" initial={{ from: { year: 2026, month: 10 }, to: { year: 2027, month: 2 } } as { from: { year: number; month: number } | null; to: { year: number; month: number } | null }}>
        {(value, onValueChange) => <MonthRangePicker {...{ value, onValueChange }}><Button>월 기간</Button></MonthRangePicker>}
      </Held>
      <Held name="시각" initial="14:30">{(value, onValueChange) => <TimePicker {...{ value, onValueChange }} precision="minute"><Button>시각</Button></TimePicker>}</Held>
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
      <Modal open={isOpen} onOpenChange={setIsOpen} title="모달"><DatePicker value="2026-12-24"><Button>모달 날짜</Button></DatePicker></Modal>
      <div style={{ height: 1500 }} />
      <DatePicker value="2026-12-24"><Button>아래쪽</Button></DatePicker>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Page />);
