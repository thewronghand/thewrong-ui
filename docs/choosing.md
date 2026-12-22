# 컴포넌트 고르기

## 비슷한 것 중 고르기

| 상황 | 쓸 것 |
|---|---|
| 저장·취소가 있는 폼 대화상자 | `StandardModal` |
| 자유로운 대화상자 | `Modal` |
| 모달 안에서 더 깊은 화면 | `ModalSubView` |
| 옆에서 나오는 상세 패널 | `Drawer` |
| 삭제처럼 짧은 재확인 | `ActionToast` |
| 저장됨 같은 알림 | `Toast` |
| 읽기만 하는 짧은 힌트 | `Tooltip` |
| 라벨 옆 물음표 도움말 | `InfoTooltip` |
| 버튼을 눌러 여는 동작 목록 | `Menu` |
| 오른쪽 클릭으로 여는 동작 목록 | `ContextMenu`, 보이는 버튼도 함께 |
| 클릭해서 여는 작은 폼이나 자유로운 내용 | `Popover` |
| 화면 구석의 만들기 동작 2~5개 | `SpeedDial` |
| 검색해서 이동하거나 실행 | `CommandPalette` |
| 이미지를 크게 보기 | `Lightbox` |
| 화면에 계속 남는 안내 | `Alert` |
| 보일 것이 없는 자리 | `EmptyState` |
| 일반 버튼, 문장 속 링크 | `Button`, `appearance="link"` |
| 아이콘만 있는 버튼 | `IconButton` |
| 켜고 끄는 서식·고정 버튼 | `ToggleButton`, 설정이면 `Switch` |
| 모양을 직접 정하는 조작부 | `UnstyledButton` |
| 폼의 한 줄 입력 | `Input` |
| 읽다가 가끔 고치는 제목 | `EditableText` |
| 두세 개 중 하나 | `SegmentedControl`, 설명이 붙으면 `Radio` |
| 목록에서 하나, 여러 개 | `Select`, `MultiSelect` |
| 펼쳐 놓고 여러 개 | `CheckboxGroup` |
| 전체와 고른 것을 나란히 보며 옮기기 | `TransferList` |
| 직접 치면서 제안도 받기 | `Autocomplete` |
| 직접 친 글자로 여러 개 만들기 | `TagInput` |
| 조금씩 바꾸는 수량, 크게 바뀌는 금액 | `NumberInput`, `DecimalInput` |
| 끌어서 고르는 값 하나, 구간 | `Slider`, `RangeSlider` |
| 파일 고르기 | `FileInput` |
| 목록 화면 | `PaginatedTable` |
| 한 번에 전부 보이는 표 | `Table` |
| 행을 펼치는 표 | `AccordionTable` |
| 카드 안 요약 표 | `MiniTable` |
| 열이 하나인 항목 목록 | `List` |
| 폴더·분류처럼 계층이 있는 목록 | `TreeView` |
| 한 건의 이름과 값 | `DescriptionList` |
| 지난 일, 앞으로 거칠 단계 | `Timeline`, `Stepper` |
| 보이기만 하는 상태, 고르거나 지우는 항목 | `Badge`, `Chip` |
| 하나만 접기, 여러 개 묶어 접기 | `Collapsible`, `Accordion` |
| 화면 이동 메뉴, 같은 화면의 내용 전환 | `SideNav`, `Tabs` |
| 앱 전체 틀 | `AppShell` |

## 제약

- **모달 너비는 고정한다.** 가운데 정렬 기준이 함께 움직여 한쪽으로 밀려 보인다. 내용에 따라 폭이 바뀌면 `widthPx`를 준다.
- **높이가 바뀌는 모달 본문은 `AnimatedHeight`로 감싼다.** 그러지 않으면 높이가 갑자기 바뀐다.
- **`ModalSubView`의 내용은 부모 모달 본문보다 길지 않게 한다.** 서브뷰는 부모 시트를 덮는다.
- **테이블을 여백 있는 상자에 넣지 않는다.** 테이블 자체 여백과 테두리가 겹친다. `bg-bg-surface rounded-lg overflow-hidden`으로만 감싼다.
- **모달 안의 스크롤 영역이 Chrome에서 비어 보이면 `transform-[translateZ(0)]`를 준다.** Tailwind v4의 `transform-gpu`는 대체값으로 바뀔 수 있어 쓰지 않는다.
- **떠 있는 컴포넌트(`Tooltip`, 피커)는 `className`을 받지 않는다.** 위치가 깨지지 않도록 막았다. 색은 토큰으로 바꾼다.
