# 컴포넌트 고르기

## 비슷한 것 중 고르기

| 상황 | 쓸 것 |
|---|---|
| 저장·취소가 있는 폼 대화상자 | `StandardModal` |
| 자유로운 대화상자 | `Modal` |
| 모달 안에서 더 깊은 화면 | `ModalSubView` |
| 옆에서 나오는 상세 패널 | `Drawer` |
| 아래에서 올라오는 짧은 선택지나 폼 | `BottomSheet` |
| 넓은 화면에서는 모달·드로어, 모바일에서는 바텀시트 | `ResponsiveOverlay` |
| 모달·드로어·시트의 저장·취소 줄 | `ModalActions` |
| 삭제처럼 잃는 것이 있는 재확인 | `ConfirmDialog`(`useConfirm`), 다른 모달 위라도 |
| 잃는 것이 없는 짧은 질문, 실행 취소 | `ActionToast` |
| 하던 화면과 떨어져 잠깐 뜨는 알림 | `Toast` |
| 버튼 옆이나 패널에 남는 저장됨, 연결 끊김 | `StatusText` |
| 읽기만 하는 짧은 힌트 | `Tooltip` |
| 라벨 옆 물음표 도움말 | `InfoTooltip` |
| 버튼을 눌러 여는 동작 목록 | `Menu` |
| 오른쪽 클릭으로 여는 동작 목록 | `ContextMenu`, 보이는 버튼도 함께 |
| 클릭해서 여는 작은 폼이나 자유로운 내용 | `Popover` |
| 화면에 있는 요소를 강조하며 사용법을 순서대로 안내 | `CoachMark`. 앱이 띄우고 바깥을 눌러도 남는다. 사용자가 눌러서 여는 것은 `Popover`, 마우스를 올려 잠깐 읽는 것은 `Tooltip` |
| 화면 구석의 만들기 동작 2~5개 | `SpeedDial` |
| 검색해서 이동하거나 실행 | `CommandPalette` |
| 이미지를 크게 보기 | `Lightbox` |
| 화면에 계속 남는 안내 | `Alert` |
| 보일 것이 없는 자리 | `EmptyState` |
| 일반 버튼, 문장 속 링크 | `Button`, `appearance="link"` |
| 아이콘만 있는 버튼 | `IconButton` |
| 테마를 따르는 아이콘, 앱의 아이콘 등록 | `Icon`, `createIcon` |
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
| 좁은 칸에서 치기도 하고 조금씩 맞추기도 하는 숫자 | `DecimalInput showStepButtons` |
| 끌어서 고르는 값 하나, 구간 | `Slider`, `RangeSlider` |
| 파일 고르기 | `FileInput` |
| 목록 화면 | `PaginatedTable` |
| 한 번에 전부 보이는 표 | `Table` |
| 끝까지 내리면 이어 불러오는 표 | `InfiniteTable` |
| 같은 값이 이어지는 셀을 합친 표 | `MergedTable` |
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
| 끌어서 크기를 바꾸는 옆 패널, 아래 패널 | `SplitPane` |
| 지금 화면까지의 경로 | `Breadcrumbs` |

## 자리마다 쓰는 것

| 자리 | 쓸 것 |
|---|---|
| 화면 제목, 표 화면의 틀과 제목줄 | `PageTitle`, `TablePageLayout` |
| 표 위의 제목·요약·버튼 줄 | `Toolbar` |
| 조건 여러 개로 찾는 검색 바 | `SearchBox` |
| 본문 글자와 제목 | `Text`, `Heading` |
| 길면 잘리는 이름과 경로 | `TruncatedText` |
| 한 방향으로 늘어놓기, 같은 폭으로 나누기 | `Stack`, `Grid` |
| 묶음 하나를 담는 상자, 나란히 넘겨 보기 | `Card`, `Carousel` |
| 묶음 사이의 선 | `Divider` |
| 관련된 버튼을 한 덩어리로 | `ButtonGroup` |
| 라벨과 도움말이 붙는 폼 한 칸 | `Field` |
| 여러 줄 입력 | `Textarea` |
| 동의처럼 하나만 켜고 끄기, 표의 행 선택 | `Checkbox.Line`, `TableCheckbox` |
| 인증번호처럼 자릿수가 정해진 입력 | `SegmentedCodeInput` |
| 별점 | `Rating` |
| 날짜를 직접 치기, 달력으로 고르기, 기간 | `DateInput`, `DatePicker`, `DateRangePicker` |
| 월 하나, 월 기간, 시각 | `MonthPicker`, `MonthRangePicker`, `TimeInput` |
| 숫자 하나를 크게 | `Stat` |
| 항목끼리 크기 견주기, 시간에 따른 흐름 | `BarChart`, `LineChart` |
| 전체에서 차지하는 몫 | `PieChart`, 7개 이상이거나 비슷한 값끼리 견주면 가로 `BarChart` |
| 사람이나 조직, 접속 같은 상태 점 | `Avatar`, `StatusDot` |
| 진행률을 알 때, 모를 때, 내용의 자리를 미리 보일 때 | `Progress`, `LoadingSpinner`, `Skeleton` |
| 빈 폼을 그려 둔 채 값을 기다릴 때 | `LoadingOverlay`, 대화상자 본문이면 `loading` |
| 음량처럼 계속 변하는 세기 | `LevelMeter` |
| 상대가 쓰는 중, 글자가 한 자씩 나타나기 | `TypingDots`, `TypewriterText` |
| 대화 화면 | `ChatMessageList`, `ChatMessage`, `ChatComposer` |
| 눌러서 복사하는 값, 단축키 표시 | `CopyableText`, `Kbd` |
| 코드 보여 주기, 바뀐 곳 비교 | `CodeBlock`, `CodeDiff` |
| 화면 일부가 깨졌을 때의 대체 화면 | `ErrorBoundary` |
| 토스트를 띄우는 자리(앱에 한 번) | `ToastProvider` |
| 스크린리더에만 읽히는 글자 | `VisuallyHidden` |
| 화면 일부에만 다른 테마나 다크 모드 | `ThemeScope`, 페이지 전체는 `<html data-theme>` |
| 컴포넌트가 스스로 쓰는 글의 언어 | `LocaleProvider`, 글 하나만 바꾸려면 그 컴포넌트의 prop |

## 제약

- **모달 너비는 고정한다.** 가운데 정렬 기준이 함께 움직여 한쪽으로 밀려 보인다. `size`를 준다. 고르는 기준은 [화면 구성](patterns.md)의 "모달의 크기와 배치"에 있다.
- **높이가 바뀌는 모달 본문은 `AnimatedHeight`로 감싼다.** 그러지 않으면 높이가 갑자기 바뀐다.
- **`ModalSubView`의 내용은 부모 모달 본문보다 길지 않게 한다.** 서브뷰는 부모 시트를 덮는다.
- **테이블을 여백 있는 상자에 넣지 않는다.** 테이블 자체 여백과 테두리가 겹친다. `bg-bg-surface rounded-lg overflow-hidden`으로만 감싼다.
- **모달 안의 스크롤 영역이 Chrome에서 비어 보이면 `transform-[translateZ(0)]`를 준다.** Tailwind v4의 `transform-gpu`는 대체값으로 바뀔 수 있어 쓰지 않는다.
- **떠 있는 상자(`Tooltip`, 피커)에는 `className`을 줄 수 없다.** 위치가 깨지지 않도록 막았다. 색은 토큰으로 바꾼다. `Tooltip`의 `className`은 감싼 요소에 붙는다.
