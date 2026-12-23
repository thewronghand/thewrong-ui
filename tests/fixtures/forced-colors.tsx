import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";

import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { Chip } from "@/components/chip";
import { CodeDiff } from "@/components/code-diff";
import { NumberInput } from "@/components/number-input";
import { SegmentedControl } from "@/components/segmented-control";
import { LoadingDots } from "@/components/select/loading-dots";
import { SideNav } from "@/components/side-nav";
import { StatusDot } from "@/components/status-dot";
import { ToggleButton } from "@/components/toggle-button";
import { TreeView } from "@/components/tree-view";
import { TypingDots } from "@/components/typing-dots";
import "@/styles/index.css";

// 예제에는 없는, 상태가 겹치거나 앱의 요소와 나란히 놓인 자리.
function Case({ name, children }: { name: string; children: ReactNode }) {
  return <div data-case={name} style={{ padding: 8 }}>{children}</div>;
}

createRoot(document.getElementById("root")!).render(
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
    <Case name="보통 글자"><span>글자</span></Case>
  </div>,
);
