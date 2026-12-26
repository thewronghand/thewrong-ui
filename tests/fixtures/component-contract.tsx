import { forwardRef, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Accordion } from "@/components/accordion";
import { Button } from "@/components/button";
import { Collapsible } from "@/components/collapsible";
import { DateInput } from "@/components/date-input";
import { DatePicker, DateRangePicker, MonthPicker } from "@/components/date-picker";
import { Drawer } from "@/components/drawer";
import { Field, FieldMessage } from "@/components/field";
import { DecimalInput, Input } from "@/components/input";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { Modal, StandardModal } from "@/components/modal";
import { Popover } from "@/components/popover";
import { SegmentedCodeInput } from "@/components/segmented-code-input";
import { SegmentedControl } from "@/components/segmented-control";
import { MultiSelect, Select } from "@/components/select";
import { AccordionTable } from "@/components/table";
import { TableCheckbox } from "@/components/table-checkbox";
import { Textarea } from "@/components/textarea";
import { TimeInput } from "@/components/time-picker";
import { Toolbar } from "@/components/toolbar";
import "@/styles/index.css";

const options = [
  { value: "a", label: "첫 항목" },
  { value: "b", label: "둘째 항목" },
];

function Region({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section aria-label={name} className="space-y-3 p-4">
      {children}
    </section>
  );
}

// 제출·로딩 검증용. 저장을 누르면 fixture 밖에서 끝내기 전까지 로딩을 유지한다.
function Buttons() {
  const [submits, setSubmits] = useState(0);
  const [clicks, setClicks] = useState(0);
  const [parentClicks, setParentClicks] = useState(0);
  const [loading, setLoading] = useState(false);
  return (
    <Region name="버튼">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmits((count) => count + 1);
        }}
      >
        <input aria-label="폼 입력" />
        <Button>기본 버튼</Button>
        <div onClick={() => setParentClicks((count) => count + 1)}>
          <Button
            type="submit"
            loading={loading}
            onClick={() => setClicks((count) => count + 1)}
          >
            저장
          </Button>
        </div>
      </form>
      <button type="button" onClick={() => setLoading((value) => !value)}>
        로딩 전환
      </button>
      <output data-testid="submits">{submits}</output>
      <output data-testid="clicks">{clicks}</output>
      <output data-testid="parent-clicks">{parentClicks}</output>
    </Region>
  );
}

function Fields() {
  const [hasError, setHasError] = useState(false);
  const message = hasError && <FieldMessage>오류 설명</FieldMessage>;
  return (
    <Region name="필드">
      <Field label="이름"><Input hasError={hasError} />{message}</Field>
      <Field label="금액"><DecimalInput hasError={hasError} />{message}</Field>
      <Field label="메모"><Textarea hasError={hasError} />{message}</Field>
      <Field label="국가"><Select options={options} value="" hasError={hasError} />{message}</Field>
      <Field label="검색 국가"><Select options={options} value="" searchable hasError={hasError} />{message}</Field>
      <Field label="태그"><MultiSelect options={options} value={[]} hasError={hasError} />{message}</Field>
      <Field label="날짜"><DateInput value="" hasError={hasError} />{message}</Field>
      <Field label="시각"><TimeInput value="" precision="minute" aria-invalid={hasError} />{message}</Field>
      <Field label="인증번호"><SegmentedCodeInput value="" hasError={hasError} />{message}</Field>
      <Field label="직접 연결" htmlFor="manual"><input id="manual" /></Field>
      <Input label="자체 라벨" labelOption="sustain" help="자체 도움말" />
      <Textarea label="숨은 라벨" />
      <Select label="숨은 선택 라벨" options={options} value="" help="선택 도움말" />
      <button type="button" onClick={() => setHasError((value) => !value)}>
        오류 전환
      </button>
    </Region>
  );
}

const CustomButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function CustomButton(props, ref) {
    return <button type="button" {...props} ref={ref} />;
  },
);

function Popovers() {
  const [log, setLog] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const add = (entry: string) => setLog((entries) => [...entries, entry]);
  return (
    <Region name="팝오버">
      <button type="button">앞</button>
      <Popover
        trigger={<Button onClick={() => add("click")}>버튼 트리거</Button>}
        onOpenChange={(next) => add(String(next))}
        content="버튼 내용"
      />
      <Popover
        trigger={(props) => <CustomButton {...props}>직접 만든 트리거</CustomButton>}
        content="직접 만든 내용"
      />
      <Popover trigger={<span>글자 트리거</span>} content="글자 내용" />
      <button type="button">뒤</button>
      <Popover open={open} trigger={<Button>제어 트리거</Button>} onOpenChange={(next) => add(`요청 ${next}`)} content="제어 내용" />
      <button type="button" onClick={() => setOpen((value) => !value)}>제어 전환</button>
      <output>{log.join(",")}</output>
    </Region>
  );
}

// 새 이름과 이전 이름이 같은 값으로 함께 불리는지 확인한다.
function Names() {
  const [log, setLog] = useState<string[]>([]);
  const both = (name: string) => ({
    onValueChange: (value: unknown) => setLog((entries) => [...entries, `${name}:new:${JSON.stringify(value)}`]),
    onChange: (value: unknown) => setLog((entries) => [...entries, `${name}:old:${JSON.stringify(value)}`]),
  });
  const only = (name: string) => ({ onValueChange: both(name).onValueChange });
  const [overlay, setOverlay] = useState<string | null>(null);
  const overlayProps = (name: string) => ({
    open: overlay === name,
    onOpenChange: (next: boolean) => {
      setLog((entries) => [...entries, `${name}:open:${next}`]);
      setOverlay(next ? name : null);
    },
    onClose: () => setLog((entries) => [...entries, `${name}:close`]),
    title: name,
  });
  return (
    <Region name="이름 규칙">
      <Select aria-label="선택" options={options} value="" {...both("select")} />
      <MultiSelect aria-label="다중 선택" options={options} value={[]} {...both("multi")} />
      <DateInput aria-label="날짜 입력" value="" {...only("date")} />
      <TimeInput aria-label="시각 입력" value="" precision="minute" {...only("time")} />
      <SegmentedCodeInput aria-label="코드" value="" {...both("code")} />
      <SegmentedControl aria-label="주기" value="a" options={options} {...both("segmented")} />
      <DatePicker value="2026-11-10" {...only("date-picker")}><Button>날짜 열기</Button></DatePicker>
      <DateRangePicker value={{ from: "2026-11-10", to: "2026-11-12" }} {...only("range")}><Button>범위 열기</Button></DateRangePicker>
      <MonthPicker value={{ year: 2026, month: 11 }} {...only("month")}><Button>월 열기</Button></MonthPicker>
      <TableCheckbox
        ariaLabel="행 선택"
        checked={false}
        onCheckedChange={(checked) => setLog((entries) => [...entries, `row:new:${checked}`])}
        onChange={(checked) => setLog((entries) => [...entries, `row:old:${checked}`])}
      />
      {["modal", "standard", "drawer"].map((name) => (
        <button key={name} type="button" onClick={() => setOverlay(name)}>{name} 열기</button>
      ))}
      <Modal {...overlayProps("modal")}>본문</Modal>
      <StandardModal {...overlayProps("standard")}>본문</StandardModal>
      <Drawer {...overlayProps("drawer")}>본문</Drawer>
      <output>{log.join(" ")}</output>
      <button type="button" onClick={() => setLog([])}>기록 지우기</button>
    </Region>
  );
}

// 접힌 내용 안의 입력칸. 안쪽에 펼친 영역이 있어도 바깥이 접혀 있으면 함께 숨어야 한다.
function Collapsed() {
  const [open, setOpen] = useState(false);
  return (
    <Region name="접힌 내용">
      <button type="button" onClick={() => setOpen((value) => !value)}>영역 여닫기</button>
      <Collapsible open={open}>
        <input aria-label="영역 입력" />
        <Collapsible open><input aria-label="안쪽 입력" /></Collapsible>
        <Accordion defaultValue={["a"]} items={[{ value: "a", title: "안쪽 제목", content: <input aria-label="아코디언 입력" /> }]} />
      </Collapsible>
      <AccordionTable
        data={[{ id: "1" }]}
        columns={[{ key: "id", header: "번호", accessor: (row: { id: string }) => row.id }]}
        expandable={{
          renderRow: () => <input aria-label="펼친 행 입력" />,
          expandedIds: open ? new Set(["1"]) : new Set(),
          onToggle: () => setOpen((value) => !value),
          getRowId: (row) => row.id,
        }}
        currentPage={1}
        totalPages={1}
        onPageChange={() => {}}
        fillEmptyRows={false}
      />
      <Toolbar.Summary collapsible totalElements={3}>
        <button type="button">조건 지우기</button>
      </Toolbar.Summary>
      <button type="button">마지막</button>
    </Region>
  );
}

// 펼치는 렌더에서 스스로 포커스를 받는 칸. line은 transition-all이라 숨김이 풀리는 것도 늦어질 수 있다.
function SelfFocusing({ name, active }: { name: string; active: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => { if (active) ref.current?.focus(); }, [active]);
  return <Input ref={ref} variant="line" aria-label={name} />;
}

function FocusOnOpen() {
  const [opened, setOpened] = useState("");
  const field = (name: string) => <SelfFocusing name={name} active={opened === name} />;
  return (
    <Region name="펼치며 포커스">
      <div>
        {["영역", "안쪽 영역", "행", "아코디언"].map((name) => (
          <button key={name} type="button" onClick={() => setOpened(`${name} 칸`)}>{name} 펼치기</button>
        ))}
        <button type="button" onClick={() => setOpened("")}>모두 접기</button>
        <Collapsible open={opened === "영역 칸"}>{field("영역 칸")}</Collapsible>
        <Collapsible open={opened === "안쪽 영역 칸"}><Collapsible open={opened === "안쪽 영역 칸"}>{field("안쪽 영역 칸")}</Collapsible></Collapsible>
        <AccordionTable
          data={[{ id: "1" }]}
          columns={[{ key: "id", header: "번호", accessor: (row: { id: string }) => row.id }]}
          expandable={{ renderRow: () => field("행 칸"), expandedIds: new Set(opened === "행 칸" ? ["1"] : []), onToggle: () => {}, getRowId: (row) => row.id }}
          currentPage={1}
          totalPages={1}
          onPageChange={() => {}}
          fillEmptyRows={false}
        />
        <Accordion value={opened === "아코디언 칸" ? ["a"] : []} items={[{ value: "a", title: "제목", content: field("아코디언 칸") }]} />
      </div>
    </Region>
  );
}

createRoot(document.getElementById("root")!).render(
  <LocaleProvider messages={ko}>
    <main>
      <Buttons />
      <Fields />
      <Popovers />
      <Names />
      <Collapsed />
      <FocusOnOpen />
    </main>
  </LocaleProvider>,
);
