import { useRef, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";

import { LocaleProvider, ko } from "@/components/locale-provider";
import { Table, type ColumnSort, type TableColumn } from "@/components/table";
import { Tabs } from "@/components/tabs";
import { Slider } from "@/components/slider";
import { MultiSelect, Select, type SelectOption } from "@/components/select";
import { DecimalInput, Input } from "@/components/input";
import { Button } from "@/components/button";
import { Stepper } from "@/components/stepper";
import { Tooltip } from "@/components/tooltip";
import { UnstyledButton } from "@/components/unstyled-button";
import { EditableText } from "@/components/editable-text";
import { Modal } from "@/components/modal";
import { SegmentedCodeInput } from "@/components/segmented-code-input";
import { KeyboardNavButton } from "@/components/table/components/KeyboardNavButton";
import { PageJumpInput } from "@/components/table/components/PageJumpInput";
import { ColumnSettingsTable } from "@/components/table/components/ColumnSettingsTable";
import "@/styles/index.css";

const items = [
  { value: "first", label: "첫 탭", content: <input aria-label="첫 입력" /> },
  { value: "second", label: "둘째 탭", content: <input aria-label="둘째 입력" /> },
];
type Row = { name: string; time: Date | null };
const rows: Row[] = [
  { name: "늦음", time: new Date("2026-11-15T18:00:00Z") },
  { name: "없음", time: null },
  { name: "이름", time: new Date("2026-11-15T09:00:00Z") },
];
const columns: TableColumn<Row>[] = [
  { key: "name", header: "이름", accessor: (row) => row.name },
  { key: "time", header: "날짜", sortable: true, accessor: () => "같은 날짜", sortValue: (row) => row.time },
];

// 화살표 키 단계 검증용 — onValueChange로 전달된 값을 output으로 노출한다.
function DecimalSteps() {
  const [value, setValue] = useState("5");
  const [calls, setCalls] = useState<string[]>([]);
  return (
    <>
      <DecimalInput variant="box" aria-label="단계" value={value} step={0.5} min={3} max={20}
        onValueChange={(next) => { setValue(next); setCalls((prev) => [...prev, next]); }} />
      <output>{calls.join(",") || "없음"}</output>
      <DecimalInput variant="box" aria-label="숫자 제어" value={Number(value)} onValueChange={setValue} />
      <DecimalInput variant="box" aria-label="경계 표기" value="20.00" max={20} onValueChange={(next) => setCalls((prev) => [...prev, next])} />
      <DecimalInput variant="box" aria-label="숫자 아님" value={NaN} onValueChange={(next) => setCalls((prev) => [...prev, next])} />
      <DecimalInput variant="box" aria-label="비제어" defaultValue="1" />
      <DecimalInput variant="box" aria-label="읽기 전용 단계" defaultValue="1" readOnly />
      <DecimalInput variant="box" aria-label="막은 단계" defaultValue="1" onKeyDown={(event) => event.preventDefault()} />
    </>
  );
}

// 항목 액션 검증용 — 액션 실행 기록과 선택값을 output으로 노출한다.
function OptionActionSelect({ searchable }: { searchable: boolean }) {
  const [value, setValue] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [installing, setInstalling] = useState(false);
  const run = (name: string) => () => setLog((prev) => [...prev, name]);
  const options: SelectOption[] = [
    { value: "a", label: "기본 항목", status: false },
    installing
      ? { value: "b", label: "미설치 항목", disabled: true, status: "37%" }
      : { value: "b", label: "미설치 항목", disabled: true, action: { label: "설치", icon: "+", onAction: () => { run("설치")(); setInstalling(true); } } },
    { value: "c", label: "선택 가능 항목", action: { label: "갱신", icon: "↻", onAction: run("갱신") } },
    { value: "d", label: "막힌 항목", disabled: true },
    { value: "e", label: "잔고 항목", trailing: "₩ 1,000" },
    { value: "f", label: "막힌 액션 항목", action: { label: "삭제", icon: "x", onAction: run("삭제"), disabled: true } },
    { value: "g", label: "모두 막힌 항목", disabled: true, action: { label: "설치", icon: "+", onAction: run("모두"), disabled: true } },
  ];
  const label = searchable ? "검색 액션 선택" : "액션 선택";
  const common = { variant: "box", options, value, onValueChange: setValue, "aria-label": label } as const;
  return (
    <div data-testid={searchable ? "action-search" : "action-plain"}>
      {searchable ? <Select {...common} searchable /> : <Select {...common} />}
      <output data-testid="value">{value || "없음"}</output>
      <output data-testid="log">{log.join(",") || "없음"}</output>
      {!searchable && (
        // 다른 선택 컴포넌트는 action·status를 무시해야 한다.
        <MultiSelect variant="box" options={options} value={[]} onValueChange={() => {}} aria-label="다중 액션 선택" />
      )}
    </div>
  );
}

// 목록 축소 검증용 — 검색 필터와 options 교체로 옵션 수가 줄어도 키보드 탐색이 실제 옵션에만 머무는지.
const FRUITS: SelectOption[] = ["apple", "banana", "cherry", "grape", "kiwi"].map((name) => ({ value: name, label: name }));
function ShrinkSelect() {
  const [value, setValue] = useState("");
  const [shrunk, setShrunk] = useState(false);
  const plainOptions = shrunk ? FRUITS.slice(0, 1) : [...FRUITS, { value: "x", label: "dis", disabled: true }];
  return (
    <div data-testid="shrink">
      <Select variant="box" searchable options={[...FRUITS, { value: "x", label: "dis", disabled: true }]} value={value} onValueChange={setValue} aria-label="축소 검색" />
      <Select variant="box" options={plainOptions} value={value} onValueChange={setValue} aria-label="축소 일반" />
      <button type="button" onClick={() => setShrunk(true)}>목록 줄이기</button>
      <button type="button" onClick={() => window.setTimeout(() => setShrunk(true), 400)}>잠시 후 목록 줄이기</button>
      <output data-testid="value">{value || "없음"}</output>
    </div>
  );
}

// 플로팅 라벨(labelMode="floating") 검증용.
function FloatingLabelSelects() {
  const [value, setValue] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [multi, setMulti] = useState<string[]>([]);
  return (
    // 조상 .group: 소비자 레이아웃의 이름 없는 group이 라벨·테두리에 영향을 주지 않는지 확인용.
    <div data-testid="floating" className="group flex w-64 flex-col gap-6 p-4">
      <input aria-label="조상 그룹 입력" />
      <Select variant="box" label="보컬 모델" labelMode="floating" placeholder="모델 선택" options={FRUITS} value={value} onValueChange={setValue} />
      <Select variant="box" searchable label="검색 모델" labelMode="floating" placeholder="검색" options={FRUITS} value={searchValue} onValueChange={setSearchValue} />
      <Select variant="box" disabled label="비활성 모델" labelMode="floating" options={FRUITS} value="apple" onValueChange={() => {}} />
      <Select variant="box" disabled floatingLabelFilled label="채움 모델" labelMode="floating" options={FRUITS} value="apple" onValueChange={() => {}} />
      <Select variant="line" label="라인 모델" labelMode="floating" labelOption="sustain" options={FRUITS} value="" onValueChange={() => {}} />
      <Select variant="box" label="슬롯과 함께 쓰는 아주 긴 플로팅 라벨 텍스트" labelMode="floating" suffix="단위" trailingIcon={<span>★</span>} badge={<span>NEW</span>} options={FRUITS} value="" onValueChange={() => {}} />
      <Select variant="box" searchable label="검색 슬롯과 함께 쓰는 아주 긴 플로팅 라벨 텍스트" labelMode="floating" suffix="단위" badge={<span>NEW</span>} options={FRUITS} value="" onValueChange={() => {}} />
      <MultiSelect variant="box" label="다중 모델" labelMode="floating" placeholder="여러 개 선택" options={FRUITS} value={multi} onValueChange={setMulti} />
      <Input variant="box" label="입력 모델" labelMode="floating" placeholder="이름 입력" />
      <Input variant="box" label="금액" labelMode="floating" prefix="₩" />
      <Input variant="box" label="슬롯과 함께 쓰는 아주 긴 입력 플로팅 라벨" labelMode="floating" prefix="₩" suffix="원" badge={<span>NEW</span>} />
      {/* 소비자가 라벨 여백 토큰을 바꾼 상태 — 쉬는 라벨 상한도 같은 변수를 따라야 슬롯과 안 겹친다. */}
      <div style={{ "--spacing-control-pad-mini": "4px" } as CSSProperties} className="flex flex-col gap-6">
        <Select variant="box" label="여백 토큰을 바꾼 아주 긴 플로팅 라벨 텍스트" labelMode="floating" suffix="단위" trailingIcon={<span>★</span>} badge={<span>NEW</span>} options={FRUITS} value="" onValueChange={() => {}} />
        <Select variant="box" searchable label="여백 토큰을 바꾼 검색 아주 긴 플로팅 라벨 텍스트" labelMode="floating" suffix="단위" badge={<span>NEW</span>} options={FRUITS} value="" onValueChange={() => {}} />
      </div>
      <output data-testid="floating-value">{value || "없음"}</output>
    </div>
  );
}

function SliderExtras() {
  const [volume, setVolume] = useState(-10);
  const [events, setEvents] = useState("");
  const [capped, setCapped] = useState(-20);
  const [locked, setLocked] = useState(false);
  const log = (name: string) => setEvents((old) => (old.endsWith(name) ? old : `${old} ${name}`));
  const dB = (value: number) => `${value} dB`;
  return (
    <div className="flex flex-col gap-10 p-10">
      <Slider aria-label="스냅 음량" style={{ width: 240 }} min={-30} max={6} step={0.5} value={volume} onValueChange={setVolume} snapPoints={[0]} valueTooltip formatValue={dB}
        onPointerDown={() => log("down")} onPointerMove={() => log("move")} onPointerLeave={() => log("leave")} onKeyDown={() => log("key")} onFocus={() => log("focus")} onBlur={() => log("blur")} />
      <output data-testid="slider-events">{events}</output>
      <div onPointerUp={(event) => event.stopPropagation()}>
        <Slider aria-label="전파 막힌 음량" style={{ width: 240 }} min={-30} max={6} step={0.5} defaultValue={-10} snapPoints={[0]} valueTooltip formatValue={dB} />
      </div>
      <Slider aria-label="여백 음량" className="px-6" style={{ width: 288 }} min={-30} max={6} step={0.5} defaultValue={-10} valueTooltip formatValue={dB} />
      <fieldset disabled>
        <Slider aria-label="꺼진 묶음 음량" style={{ width: 240 }} min={-30} max={6} step={0.5} defaultValue={-10} snapPoints={[0]} valueTooltip formatValue={dB} />
      </fieldset>
      <Slider aria-label="꺼진 음량" disabled style={{ width: 240 }} min={-30} max={6} step={0.5} defaultValue={-10} valueTooltip formatValue={dB} />
      <Slider aria-label="상한 음량" style={{ width: 240 }} min={-30} max={6} step={0.5} value={capped} onValueChange={(value) => setCapped(Math.min(value, -10))} disabled={locked} onKeyDown={(event) => { if (event.key === "l") setLocked(true); }} valueTooltip formatValue={dB} />
      <Slider aria-label="툴팁 없는 음량" style={{ width: 240 }} min={-30} max={6} step={0.5} defaultValue={-10} snapPoints={[0]} formatValue={dB} />
      <button type="button">슬라이더 밖</button>
    </div>
  );
}

// 모양 없는 버튼 — 부모의 글꼴·색 상속, className 배치, 안쪽 링, 폼 안 기본 type, 포인터 전달 확인용.
function UnstyledButtons() {
  const [pressed, setPressed] = useState(false);
  const [events, setEvents] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(0);
  const log = (name: string) => () => setEvents((old) => [...old, name]);
  return (
    <form onSubmit={(event) => { event.preventDefault(); setSubmitted((count) => count + 1); }} style={{ fontFamily: "Georgia", fontSize: 19, fontWeight: 700, color: "rgb(10, 120, 60)" }}>
      <UnstyledButton aria-pressed={pressed} onClick={() => setPressed((old) => !old)}>기본 모양</UnstyledButton>
      <div className="relative h-10 w-64 overflow-hidden">
        <UnstyledButton aria-label="끌기 손잡이" focusRing="inset" className="absolute inset-y-0 left-2 w-3 cursor-col-resize"
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); log("down")(); }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) log("move")(); }} onPointerUp={log("up")} onKeyDown={log("key")} onFocus={log("focus")} />
      </div>
      <UnstyledButton disabled className="cursor-grab" onClick={log("disabled")}>꺼진 모양</UnstyledButton>
      <UnstyledButton type="submit">보내기</UnstyledButton>
      <output data-testid="unstyled-events">{events.join(",")}</output>
      <output data-testid="unstyled-submitted">{submitted}</output>
    </form>
  );
}

// 누르면 입력칸이 되는 글자 — 확정·취소·저장 실패·외부 제어·모달 안 Escape 확인용.
type SaveResult = { accept: boolean };
function EditableTexts() {
  const [title, setTitle] = useState("원래 제목");
  const [artist, setArtist] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState<((result: SaveResult) => void) | null>(null);
  const [slow, setSlow] = useState("느린 제목");
  const [controlled, setControlled] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [slowEditing, setSlowEditing] = useState(false);
  const [returning, setReturning] = useState(false);
  const returnRef = useRef<HTMLButtonElement>(null);
  const [kept, setKept] = useState(false);
  const [locked, setLocked] = useState("잠글 제목");
  const [locking, setLocking] = useState(false);
  const note = (text: string) => setLog((old) => [...old, text]);
  return (
    <div className="flex flex-col items-start gap-4 p-4">
      <EditableText aria-label="곡 제목" value={title} maxLength={10} className="max-w-11 font-bold" containerProps={{ className: "w-48" }}
        onCommit={(next) => { note(`제목:${next}`); setTitle(next); }} onEditingChange={(editing) => note(editing ? "열림" : "닫힘")} onDraftChange={setDraft} />
      <EditableText aria-label="가수" value={artist} placeholder="가수 추가" onCommit={setArtist} />
      <EditableText aria-label="느린 곡" viewLabel={`느린 곡 이름 ${slow} 바꾸기`} value={slow} editing={slowEditing} onEditingChange={setSlowEditing}
        onCommit={async (next) => {
          note(`저장:${next}`);
          const { accept } = await new Promise<SaveResult>((resolve) => setSaving(() => resolve));
          setSaving(null);
          if (accept) setSlow(next);
          return accept;
        }} />
      <button type="button" onClick={() => saving?.({ accept: true })}>저장 끝내기</button>
      <button type="button" onClick={() => saving?.({ accept: false })}>저장 실패</button>
      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => setSlowEditing((old) => !old)}>느린 곡 여닫기</button>
      {/* 닫힐 때 호출부가 자기 버튼으로 포커스를 돌려준다. 입력칸이 사라지기 전에 blur가 들어온다. */}
      <EditableText aria-label="돌려주는 곡" value="돌려줄 제목" editing={returning} onCommit={(next) => note(`확정:${next}`)}
        onEditingChange={(editing) => { note(editing ? "열림" : "닫힘"); setReturning(editing); if (!editing) returnRef.current?.focus(); }} />
      <button ref={returnRef} type="button" onClick={() => setReturning(true)}>돌려주는 곡 고치기</button>
      {/* 닫아 달라는 알림을 호출부가 받아들이지 않는다(예: "버릴까요?"에서 계속 편집). */}
      <EditableText aria-label="안 닫는 곡" value="남는 제목" editing={kept} onEditingChange={(editing) => { if (editing) setKept(true); }} onCommit={(next) => note(`안 닫힘:${next}`)} />
      <EditableText aria-label="잠그는 곡" value={locked} disabled={locking}
        onCommit={async (next) => { setLocking(true); await new Promise((resolve) => setTimeout(resolve, 200)); setLocked(next); setLocking(false); }} />
      <EditableText aria-label="오류 곡" value="오류 제목" onCommit={() => Promise.reject(new Error("저장 오류"))} />
      <EditableText aria-label="꺼진 곡" value="꺼진 제목" disabled onCommit={() => note("꺼짐")} />
      <EditableText aria-label="제어 곡" value="제어 제목" editing={controlled} onEditingChange={setControlled} onCommit={(next) => note(`제어:${next}`)} />
      <button type="button" onClick={() => setControlled(true)}>밖에서 열기</button>
      <button type="button" onFocus={() => note("닫기 초점")} onMouseDown={(event) => event.preventDefault()} onClick={() => setControlled(false)}>밖에서 닫기</button>
      <button type="button" onClick={() => setModalOpen(true)}>편집 모달 열기</button>
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="편집 모달">
        <EditableText aria-label="모달 곡" value="모달 제목" onCommit={() => note("모달")} />
      </Modal>
      <output data-testid="editable-log">{log.join(",")}</output>
      <output data-testid="editable-draft">{draft}</output>
    </div>
  );
}

// 값이 이미 있는 Select를 키보드로 열 때 어디서 시작하는지 확인용. 고른 값은 목록 가운데다.
function PreselectedSelects() {
  const [plain, setPlain] = useState("cherry");
  const [search, setSearch] = useState("cherry");
  const [remote, setRemote] = useState(false);
  return (
    <>
      <Select variant="box" searchable options={FRUITS} value="cherry" onValueChange={() => {}} onSearchChange={remote ? () => {} : undefined} aria-label="검색을 나중에 켜는 칸" />
      {/* 포커스를 옮기지 않고 누른다. */}
      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => setRemote(true)}>검색 켜기</button>
      <Select variant="box" clearable options={FRUITS} value={plain} onValueChange={setPlain} aria-label="고른 일반" />
      <Select variant="box" searchable clearable options={FRUITS} value={search} onValueChange={setSearch} aria-label="고른 검색" />
      <Select
        variant="box"
        options={FRUITS.map((option) => ({ ...option, disabled: option.value === "cherry" }))}
        value="cherry"
        onValueChange={() => {}}
        aria-label="고른 비활성"
      />
      <Select
        variant="box"
        options={Array.from({ length: 40 }, (_, index) => ({ value: String(index), label: `${index}번` }))}
        value="30"
        onValueChange={() => {}}
        aria-label="고른 긴 목록"
      />
      <output data-testid="preselected-plain">{plain}</output>
      <output data-testid="preselected-search">{search}</output>
    </>
  );
}

// 비활성이어도 트리거 안에 넣은 요소는 포커스를 받을 수 있다. 그 자리에서 누른 키가 값을 지우지 않는지 확인용.
function DisabledClearSelects() {
  const [single, setSingle] = useState("cherry");
  const [multi, setMulti] = useState(["apple", "cherry"]);
  const [disabled, setDisabled] = useState(true);
  return (
    <>
      <Select variant="box" clearable disabled={disabled} options={FRUITS} value={single} onValueChange={setSingle} badge={<span tabIndex={0}>단일 배지</span>} aria-label="비활성 단일" />
      <MultiSelect variant="box" clearable disabled={disabled} options={FRUITS} value={multi} onValueChange={setMulti} badge={<span tabIndex={0}>다중 배지</span>} aria-label="비활성 다중" />
      <button type="button" onClick={() => setDisabled(false)}>활성으로 바꾸기</button>
      <output data-testid="disabled-clear">{[single, ...multi].join(",")}</output>
    </>
  );
}

// clearable을 켜지 않은 검색형은 키보드로도 비울 수 없다.
function RequiredSearchSelect() {
  const [value, setValue] = useState("cherry");
  return <Select variant="box" searchable options={FRUITS} value={value} onValueChange={setValue} aria-label="비울 수 없는 검색" />;
}

// 서버 검색을 흉내 낸다. 찾은 것만 options로 오고, 검색어가 없으면 앞의 두 개만 온다. 고른 옵션을 따로 남겨 두지 않는다.
function RemoteMultiSelect() {
  const [query, setQuery] = useState("");
  const [value, setValue] = useState<string[]>([]);
  const options = query ? FRUITS.filter((fruit) => fruit.label.includes(query)) : FRUITS.slice(0, 2);
  return (
    <>
      <MultiSelect
        variant="box"
        searchable
        clearable
        showSelectAll
        options={options}
        value={value}
        onValueChange={setValue}
        onSearchChange={setQuery}
        aria-label="서버에서 여럿 고르기"
        containerProps={{ className: "w-96" }}
      />
      <output data-testid="remote-value">{value.join(",")}</output>
    </>
  );
}

// 패널이 열린 동안 옵션이 바뀌는 Select. 버튼은 테스트가 포커스를 옮기지 않고 누른다.
const pagedOptions = (pages: number): SelectOption[] => Array.from({ length: pages * 20 }, (_, index) => ({ value: String(index), label: `${index}번` }));
function ChangingSelects() {
  const [options, setOptions] = useState(FRUITS);
  const [value, setValue] = useState("cherry");
  const [late, setLate] = useState<SelectOption[]>([]);
  const [lateValue, setLateValue] = useState("cherry");
  const [pages, setPages] = useState(1);
  const [tailPages, setTailPages] = useState(1);
  return (
    <>
      <Select variant="box" options={options} value={value} onValueChange={setValue} aria-label="늘어나는 일반" />
      <button type="button" onClick={() => setOptions([{ value: "new", label: "new" }, ...FRUITS])}>앞에 추가</button>
      <output data-testid="changing-value">{value}</output>
      <Select variant="box" searchable clearable options={late} value={lateValue} onValueChange={setLateValue} onSearchChange={() => {}} aria-label="늦게 오는 검색" />
      <button type="button" onClick={() => setLate(FRUITS)}>옵션 도착</button>
      <output data-testid="late-value">{lateValue}</output>
      <Select variant="box" searchable options={pagedOptions(pages)} value="30" onValueChange={() => {}} onSearchChange={() => {}}
        hasMore={pages < 5} onLoadMore={() => setPages((old) => old + 1)} aria-label="이어 받는 목록" />
      <output data-testid="paged-pages">{pages}</output>
      {/* 고른 값을 아직 못 받아 호출부가 목록 맨 뒤에 보존한다. */}
      <Select variant="box" searchable options={[...pagedOptions(tailPages), { value: "150", label: "150번" }]} value="150" onValueChange={() => {}} onSearchChange={() => {}}
        hasMore={tailPages < 6} onLoadMore={() => setTailPages((old) => old + 1)} aria-label="뒤에 보존한 목록" />
      <output data-testid="tail-pages">{tailPages}</output>
    </>
  );
}

/** 고르자마자 확인 모달을 여는 셀렉트. */
function SelectOpensModal({ searchable = false }: { searchable?: boolean }) {
  const [value, setValue] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const name = searchable ? "검색해서 모달 열기" : "골라서 모달 열기";
  return (
    <>
      <Select variant="box" searchable={searchable} options={FRUITS} value={value} onValueChange={(next) => { setValue(next); setPending(next); }} aria-label={name} />
      <Modal open={pending !== null} onOpenChange={() => setPending(null)} title={`${name} 확인`}>
        <input aria-label="메모" />
      </Modal>
    </>
  );
}

function App() {
  const [sort, setSort] = useState<ColumnSort | null>({ key: "time", direction: "asc" });
  const [requested, setRequested] = useState<ColumnSort | null>(null);
  const [instance, setInstance] = useState(0);
  return (
    <>
      <section aria-label="유지"><Tabs items={items} keepMounted aria-label="유지 탭" /></section>
      <section aria-label="기본"><Tabs items={items} aria-label="기본 탭" /></section>
      <section aria-label="폭">
        <Slider aria-label="슬라이더" className="w-32" />
        <Select variant="box" options={[]} value="" onValueChange={() => {}} aria-label="단일" containerProps={{ id: "single-width", className: "w-40" }} />
        <MultiSelect variant="box" options={[]} value={[]} onValueChange={() => {}} aria-label="다중" containerProps={{ id: "multi-width", className: "w-40" }} />
        <Input variant="box" aria-label="입력" containerProps={{ id: "input-width", className: "w-40 marker" }} />
        <Input variant="box" aria-label="기본 폭 입력" containerProps={{ id: "input-default", className: "marker" }} />
      </section>
      <section aria-label="슬라이더 확장"><SliderExtras /></section>
      <section aria-label="항목 액션">
        <OptionActionSelect searchable={false} />
        <OptionActionSelect searchable />
      </section>
      <section aria-label="목록 축소">
        <ShrinkSelect />
      </section>
      <section aria-label="고른 값"><PreselectedSelects /></section>
      <section aria-label="서버 검색"><RemoteMultiSelect /></section>
      <section aria-label="비울 수 없는 칸"><RequiredSearchSelect /></section>
      <section aria-label="비활성 지우기"><DisabledClearSelects /></section>
      <section aria-label="바뀌는 목록"><ChangingSelects /></section>
      <section aria-label="플로팅 라벨">
        <FloatingLabelSelects />
      </section>
      <section aria-label="툴팁" className="p-8">
        <Tooltip content="한 줄 툴팁 내용입니다">
          <button type="button">한 줄</button>
        </Tooltip>
        <Tooltip content={<ul className="list-disc pl-4"><li>보컬 제거 품질이 높다</li><li>약 900MB를 내려받는다</li><li>GPU가 없으면 느리다</li></ul>}>
          <button type="button">여러 줄</button>
        </Tooltip>
        <Tooltip content="   ">
          <button type="button">빈 툴팁</button>
        </Tooltip>
        <Tooltip content={null}>
          <button type="button">없는 툴팁</button>
        </Tooltip>
        <Tooltip content={0}>
          <button type="button">영 툴팁</button>
        </Tooltip>
        <p id="own-description">원래 설명</p>
        <Tooltip content="툴팁 설명">
          <Button aria-describedby="own-description">설명 있는 버튼</Button>
        </Tooltip>
        <Tooltip content="묶음 설명">
          <span><button type="button">묶음 첫째</button><button type="button">묶음 둘째</button></span>
        </Tooltip>
        <Tooltip content="글자 설명">글자만</Tooltip>
      </section>
      <section aria-label="셀렉트와 모달">
        <SelectOpensModal />
        <SelectOpensModal searchable />
      </section>
      <section aria-label="모양 없는 버튼"><UnstyledButtons /></section>
      <section aria-label="편집 글자"><EditableTexts /></section>
      <section aria-label="숫자 단계"><DecimalSteps /></section>
      <section aria-label="제어 정렬">
        <output>{requested?.direction ?? "없음"}</output>
        <button type="button" onClick={() => setSort(requested)}>적용</button>
        <button type="button" onClick={() => setInstance((value) => value + 1)}>다시 마운트</button>
        <Table key={instance} columns={columns} data={rows} sort={sort} onSortChange={setRequested} enableSorting fillEmptyRows={false} />
      </section>
      <section aria-label="서버 정렬">
        <Table columns={columns} data={rows} sort={{ key: "time", direction: "desc" }} serverSideSorting fillEmptyRows={false} />
      </section>
      <section aria-label="포커스 띠">
        <Button>기본 띠</Button>
        <Button style={{ "--tw-ring-offset-color": "var(--color-bg-page)" } as CSSProperties}>페이지색 띠</Button>
        <Stepper steps={[{ id: "one", label: "첫 단계" }, { id: "two", label: "다음 단계", skipped: true }]} currentStep={0} allowNonLinear onStepChange={() => {}} />
        <SegmentedCodeInput id="focus-code" aria-label="포커스 코드" value="" onValueChange={() => {}} />
        <PageJumpInput currentPage={1} totalPages={3} onPageChange={() => {}} />
        <KeyboardNavButton onKeyDown={() => {}} />
        <ColumnSettingsTable columns={columns} columnOrder={["name", "time"]} hiddenColumns={[]} columnWidths={{}} num="1" onOrderChange={() => {}} onHiddenChange={() => {}} onSetColumnWidth={() => {}} onSave={() => {}} onReset={() => {}} />
        <Table columns={columns} data={rows} enableRowSelection enableSelectAll selectedRows={[rows[0]]} fillEmptyRows={false} />
      </section>
    </>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<LocaleProvider messages={ko}><App /></LocaleProvider>);
