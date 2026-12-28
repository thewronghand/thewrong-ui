import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";

import { Button } from "@/components/button";
import { ChatMessageList } from "@/components/chat";
import { Checkbox } from "@/components/checkbox";
import { Chip } from "@/components/chip";
import { CodeDiff } from "@/components/code-diff";
import { DatePicker, MonthPicker } from "@/components/date-picker";
import { Input } from "@/components/input";
import { LocaleProvider, ko } from "@/components/locale-provider";
import { NumberInput } from "@/components/number-input";
import { Radio } from "@/components/radio";
import { SegmentedControl } from "@/components/segmented-control";
import { SegmentedCodeInput } from "@/components/segmented-code-input";
import { MultiSelect, Select } from "@/components/select";
import { LoadingDots } from "@/components/select/loading-dots";
import { SideNav } from "@/components/side-nav";
import { SpeedDial } from "@/components/speed-dial";
import { SplitPane } from "@/components/split-pane";
import { StatusDot } from "@/components/status-dot";
import { ColumnPresetSelector } from "@/components/table/components/ColumnPresetSelector";
import { Switch } from "@/components/switch";
import { Tabs } from "@/components/tabs";
import { Textarea } from "@/components/textarea";
import { ToggleButton } from "@/components/toggle-button";
import { TreeView } from "@/components/tree-view";
import { TypingDots } from "@/components/typing-dots";
import "@/styles/index.css";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

const nothing = () => {};
const OPTIONS = [{ value: "a", label: "가" }];

// 예제에는 없는, 상태가 겹치거나 앱의 요소와 나란히 놓인 자리.
function Case({ name, children }: { name: string; children: ReactNode }) {
  return <div data-case={name} style={{ padding: 8 }}>{children}</div>;
}

createRoot(document.getElementById("root")!).render(
  <LocaleProvider messages={ko}>
    <div data-ready="">
      <Case name="비활성 토글"><ToggleButton pressed disabled>굵게</ToggleButton></Case>
      <Case name="비활성 칩"><Chip selected disabled onSelectedChange={() => {}}>가방</Chip></Case>
      <Case name="비활성 세그먼트">
        <SegmentedControl aria-label="기간" disabled value="month" onValueChange={() => {}} options={[{ value: "month", label: "월" }, { value: "year", label: "년" }]} />
      </Case>
      <Case name="비활성 가지"><TreeView aria-label="파일" value="a" items={[{ value: "a", label: "사진", disabled: true }]} /></Case>
      <Case name="점"><TypingDots label="입력 중" /></Case>
      <Case name="로딩 점"><div data-ui="select"><LoadingDots /></div></Case>
      <Case name="고른 항목의 점">
        <SideNav aria-label="메뉴" value="home" sections={[{ items: [{ value: "home", label: "홈", href: "#", icon: <StatusDot color="success" /> }] }]} />
      </Case>
      <Case name="바뀐 낱말"><CodeDiff before="const fee = 3000;" after="const fee = 2500;" /></Case>
      <Case name="활성 버튼"><Button>저장</Button></Case>
      <Case name="비활성 입력 옆"><input disabled aria-label="앱 입력" /><Button>저장</Button></Case>
      <Case name="입력 옆"><input aria-label="앱 입력 둘" /><Button>저장</Button></Case>
      <Case name="숫자 라벨"><label><span>수량</span><NumberInput defaultValue={1} min={1} /></label></Case>
      <Case name="비활성 체크박스"><Checkbox.Line label="라벨" disabled /></Case>
      <Case name="비활성 라디오"><Radio.Group aria-label="방법"><Radio.Item name="way" value="card" checked disabled onChange={nothing}>카드</Radio.Item></Radio.Group></Case>
      <Case name="비활성 스위치"><Switch aria-label="알림" checked disabled onCheckedChange={nothing} /></Case>
      <Case name="탭"><Tabs aria-label="알림 종류" items={[{ value: "all", label: "전체", content: "열두 개" }, { value: "mail", label: "메일", content: "세 개" }]} /></Case>
      <Case name="가린 번호"><SegmentedCodeInput aria-label="비밀번호" value="12" onValueChange={nothing} masked /></Case>
      <Case name="프리셋">
        <ColumnPresetSelector columns={[]} activePreset={2} columnOrder={[]} hiddenColumns={[]} columnWidths={{}} isDirty hasPreset={() => true}
          onApplyPreset={nothing} onSaveActivePreset={() => true} onResetActivePreset={nothing} onColumnOrderChange={nothing} onHiddenColumnsChange={nothing} onSetColumnWidth={nothing} />
      </Case>
      <Case name="펼치는 버튼">
        <div style={{ paddingTop: 140, width: 200 }}>
          <SpeedDial isFixed={false} aria-label="만들기" actions={[{ label: "문서", icon: <i />, onSelect: nothing }, { label: "사진", icon: <i />, onSelect: nothing }]} />
        </div>
      </Case>
      {(["box", "line", "big", "hero"] as const).map((variant) => (
        <Case key={variant} name={`오류 ${variant}`}>
          <Input variant={variant} hasError aria-label="오류 입력" defaultValue="값" />
          <Select variant={variant} hasError aria-label="오류 선택" options={[{ value: "a", label: "가" }]} value="a" onValueChange={nothing} />
        </Case>
      ))}
      <Case name="오류 그 밖">
        <Input variant="box" label="이름" labelMode="floating" hasError defaultValue="값" />
        <Textarea hasError aria-label="오류 긴 글" defaultValue="값" />
        <NumberInput hasError aria-label="오류 숫자" defaultValue={1} />
        <SegmentedCodeInput hasError aria-label="오류 번호" value="1" onValueChange={nothing} />
      </Case>
      <Case name="띄운 라벨">
        <Select variant="box" label="은행" labelMode="floating" options={OPTIONS} value="a" onValueChange={nothing} />
        <Select variant="box" label="지점" labelMode="floating" searchable options={OPTIONS} value="a" onValueChange={nothing} />
        <MultiSelect variant="box" label="과일" labelMode="floating" options={OPTIONS} value={["a"]} onValueChange={nothing} />
        <Input variant="box" label="이름" labelMode="floating" defaultValue="값" />
      </Case>
      <Case name="비활성 띄운 라벨">
        <Select variant="box" label="은행" labelMode="floating" options={OPTIONS} value="a" onValueChange={nothing} disabled />
        <MultiSelect variant="box" label="과일" labelMode="floating" options={OPTIONS} value={["a"]} onValueChange={nothing} disabled />
        <Input variant="box" label="이름" labelMode="floating" defaultValue="값" disabled />
      </Case>
      <Case name="그림자로만 떠 있던 판">
        <ChatMessageList isTyping>{null}</ChatMessageList>
        <div data-ui="modal-sub-view" data-variant="drawer">서브뷰</div>
        <div data-ui="app-shell-navigation">메뉴</div>
      </Case>
      <Case name="시트 손잡이"><div data-ui="bottom-sheet-handle" className="h-1 w-10 rounded-full bg-bg-handle" /></Case>
      <Case name="옆으로 나눈 경계"><div style={{ width: 300, height: 60 }}><SplitPane panel="왼쪽" defaultPanelSize={100} minPanelSize={40} minMainSize={40}>본문</SplitPane></div></Case>
      <Case name="위아래로 나눈 경계"><div style={{ width: 300, height: 100 }}><SplitPane panel="위" orientation="vertical" defaultPanelSize={40} minPanelSize={20} minMainSize={20}>본문</SplitPane></div></Case>
      <Case name="고를 수 없는 값">
        <DatePicker value="2026-12-24" min="2026-12-28"><Button>지난 날</Button></DatePicker>
        <MonthPicker value={{ year: 2026, month: 11 }} min={{ year: 2026, month: 12 }}><Button>지난 달</Button></MonthPicker>
      </Case>
      <Case name="보통 글자"><span>글자</span></Case>
    </div>
  </LocaleProvider>,
);
