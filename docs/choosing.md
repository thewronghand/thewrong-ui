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
| 클릭해서 여는 메뉴나 작은 폼 | `Popover` |
| 일반 버튼, 문장 속 링크 | `Button`, `appearance="link"` |
| 모양을 직접 정하는 조작부 | `UnstyledButton` |
| 폼의 한 줄 입력 | `Input` |
| 읽다가 가끔 고치는 제목 | `EditableText` |
| 두세 개 중 하나 | `SegmentedControl`, 설명이 붙으면 `Radio` |
| 목록에서 하나, 여러 개 | `Select`, `MultiSelect` |
| 목록 화면 | `PaginatedTable` |
| 한 번에 전부 보이는 표 | `Table` |
| 행을 펼치는 표 | `AccordionTable` |
| 카드 안 요약 표 | `MiniTable` |

## 제약

- **모달 너비는 고정한다.** 가운데 정렬 기준이 함께 움직여 한쪽으로 밀려 보인다. 내용에 따라 폭이 바뀌면 `widthPx`를 준다.
- **높이가 바뀌는 모달 본문은 `AnimatedHeight`로 감싼다.** 그러지 않으면 높이가 갑자기 바뀐다.
- **`ModalSubView`의 내용은 부모 모달 본문보다 길지 않게 한다.** 서브뷰는 부모 시트를 덮는다.
- **테이블을 여백 있는 상자에 넣지 않는다.** 테이블 자체 여백과 테두리가 겹친다. `bg-bg-surface rounded-lg overflow-hidden`으로만 감싼다.
- **모달 안의 스크롤 영역이 Chrome에서 비어 보이면 `transform-[translateZ(0)]`를 준다.** Tailwind v4의 `transform-gpu`는 대체값으로 바뀔 수 있어 쓰지 않는다.
- **떠 있는 컴포넌트(`Tooltip`, 피커)는 `className`을 받지 않는다.** 위치가 깨지지 않도록 막았다. 색은 토큰으로 바꾼다.
