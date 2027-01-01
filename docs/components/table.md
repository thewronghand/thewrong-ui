<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Table

정렬·선택·컬럼 이동을 지원하는 테이블 모음.

```tsx
import { Table, PaginatedTable, MiniTable, PaginatedMiniTable } from "@thewrong/ui/table";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`, `react-hot-toast`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@tanstack/react-virtual`

## 언제 어떻게 쓰나

- 목록 화면에는 `PaginatedTable`, 한 번에 전부 보일 때는 `Table`, 끝까지 내리면 이어 불러올 때는 `InfiniteTable`, 행을 펼칠 때는 `AccordionTable`, 같은 값이 이어지는 셀을 합칠 때는 `MergedTable`, 요약 카드에는 `MiniTable`을 쓴다.
- 조회에 실패하면 `errorMessage`와 `onRetry`를 준다. 행이 있으면 `InfiniteTable`만 목록 아래에 실패를 알리고, 나머지는 행을 그대로 보인다.
- `InfiniteTable`은 조회하지 않는다. `onLoadMore`에서 불러온 행을 `data` 뒤에 붙인다. 정렬은 `serverSideSorting`을 쓰고, 검색 조건이나 정렬이 바뀌면 `scrollResetKey`를 바꿔 맨 위로 올린다.
- `MergedTable`은 이어진 행만 합친다. 같은 묶음이 떨어져 있으면 따로 합쳐지므로 미리 정렬해서 준다.
- 헤더 필터는 컬럼의 `headerFilter`에 `Input`이나 `Select`를 넣고 `showHeaderFilters`를 켠다. 행을 거르는 일은 호출부가 한다.
- `columnGroups`의 그룹에 `collapsible`을 주면 첫 컬럼만 남기고 접을 수 있다. 컬럼이 둘 이상인 그룹만 접힌다.
- 행이 수백 개를 넘으면 `Table`에 `virtualized`와 `height`를 준다. `InfiniteTable`은 처음부터 켜져 있다.
- 정렬은 `enableSorting`과 컬럼의 `sortable`을 함께 켠다. 클라이언트 정렬은 받은 현재 페이지만 정렬한다.
- 서버 페이지네이션이면 `serverSideSorting`을 쓰고, 정렬이 바뀔 때 페이지를 처음으로 되돌리는 일은 호출부가 한다. 정렬을 해제하면 `onSortChange(null)`이 불린다.
- 헤더에서 Space나 Enter는 정렬을 바꾸고, Shift+Space는 컬럼 이동을 시작한다. 화살표로 옮기고 Space나 Enter로 놓는다.
- 표시와 다른 값으로 정렬하려면 컬럼에 `sortValue(row)`를 준다. 한 컬럼은 한 가지 타입만 반환한다. 빈 값은 항상 마지막이다.
- `sort`만 주고 `onSortChange`를 주지 않으면 헤더를 눌러도 정렬이 바뀌지 않는다.
- 여백이 있는 상자 안에 넣지 않는다. 테이블 자체 여백과 겹치므로 `bg-bg-surface rounded-lg overflow-hidden`으로만 감싼다.
- 드래그 선택을 켠 행의 체크박스는 `pointer-events: none`이다. Playwright에서는 체크박스 셀을 눌러 선택한다.
- 키보드로 컬럼을 옮기는 중 Escape를 누르면 상위 `Modal`이나 `Drawer`도 함께 닫힌다.

## Table

Table — 코어 테이블. 헤더(정렬/리사이즈/grip 드래그) + 본문(스트라이프/선택/sticky) + 컬럼 프리셋.

페이지네이션이 없는 조회 API 또는 페이지네이션 영역을 별도로 렌더하는 경우 사용.
PaginatedTable은 이 컴포넌트를 wrap해서 footer(Pagination/PageJump/PageSize)를 추가.
클라이언트 정렬은 전달된 현재 페이지 데이터만 정렬한다. 서버 페이지네이션이면 serverSideSorting을 사용하고,
정렬 변경 시 페이지 초기화는 호출부에서 처리한다.
컬럼 너비 합이 컨테이너보다 작아 열이 늘어나면 브라우저가 남는 폭을 재분배하므로 드래그 이동량과 화면 변화량이 비례하지 않는다. 컬럼 합을 컨테이너 이상으로 지정한다(여백 컬럼이 필요하면 AccordionTable을 쓴다 — Table에는 여백 컬럼 옵션이 없다).

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `data` (필수) | `T[]` |  | 테이블에 표시할 데이터 배열 |
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의 배열. 평면 `TableColumn`만 받는다(legacy/accordion 호환). 컬럼 그룹은 `Table` 컴포넌트에 `columnGroups` prop으로 별도 전달. |
| `fillEmptyRows` | `boolean` | `true` | 마지막 페이지 등 행이 부족할 때 빈 행으로 채워서 테이블 높이 유지 |
| `totalElements` | `number` |  | 총 항목 수 — 본문 오른쪽 아래에 보인다. `footerSlot`이 함께 주어지면 footerSlot이 우선되고 이 값은 무시된다. |
| `footerSlot` | `ReactNode` |  | 테이블 본문 아래에 렌더링할 추가 영역. PaginatedTable이 페이지네이션 footer를 주입할 때 사용. 주어지면 `totalElements` 기반 기본 footer는 그려지지 않는다. |
| `columnGroups` | `TableColumnGroupMeta[]` |  | 컬럼 그룹 메타 — thead 상단에 그룹 헤더(colSpan)를 그리고, 컬럼 프리셋이 그룹 단위로 순서/숨김을 다루게 한다. 옵션 2 정책: 그룹은 묶음 고정(내부 컬럼 customization 불가). |
| `collapsedGroupKeys` | `string[]` |  | 접힌 그룹의 키. 주면 호출부가 접힘을 관리한다. 컬럼 프리셋에는 저장되지 않는다. |
| `defaultCollapsedGroupKeys` | `string[]` |  | 처음에 접어 둘 그룹의 키. |
| `onCollapsedGroupKeysChange` | `(keys: string[]) => void` |  | 그룹을 접거나 펼치면 새 목록으로 호출한다. |
| `showHeaderFilters` | `boolean` | `false` | 컬럼의 `headerFilter`를 헤더 아래 행에 보인다. 필터가 있는 표는 결과가 없거나 불러오는 중에도 헤더를 남긴다. |
| `virtualized` | `boolean` | `false` | 화면에 보이는 행만 그린다. 행이 수백 개를 넘을 때 켠다. `height`나 `maxHeight`가 필요하고 `fillEmptyRows`는 꺼진다. |
| `scrollRef` | `RefObject<HTMLDivElement \| null>` |  | 스크롤되는 요소의 ref. 스크롤 위치를 읽거나 옮길 때 쓴다. |
| `scrollEndSlot` | `ReactNode` |  | 마지막 행 아래에서 함께 스크롤되는 영역. 가로로 스크롤해도 제자리에 있다. |
| `sort` | `ColumnSort \| null` |  | 현재 정렬을 외부에서 관리한다. null은 정렬 해제이며 undefined면 initialSort를 사용한다. onSortChange가 없으면 헤더 클릭으로 정렬이 바뀌지 않는다. |
| `variant` | `"default" \| "bordered" \| "striped"` | `'default'` | 테이블 스타일 변형 |
| `size` | `"small" \| "medium" \| "large"` | `'medium'` | 셀의 글자와 여백. `small`은 `medium`에서 머리글의 글자(12px)와 여백을 줄이고, `large`는 글자(14px)와 여백을 키운다. |
| `loading` | `boolean` | `false` | 로딩 상태 — 본문 전체를 스피너로 대체. 첫 fetch에 사용. |
| `height` | `string \| number` |  | 테이블 높이 (가상화 시 필수) |
| `emptyMessage` | `string` | `"No data"` | 빈 상태 메시지 |
| `maxHeight` | `string \| number` |  | 테이블 최대 높이 |
| `data-testid` | `string` |  | 테스트 ID (data-testid) |
| `rowHeight` | `number` |  | 행 높이 (px, 일반 테이블용) |
| `isFetching` | `boolean` | `false` | 백그라운드 재조회 중 — 기존 데이터를 유지한 채 dim + 스피너 오버레이. placeholderData 패턴에서 검색/페이지 이동 중 시각적 시그널 용도. |
| `errorMessage` | `string` |  | 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. |
| `onRetry` | `() => void` |  | 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. |
| `onRowClick` | `(row: T, index: number) => void` |  | 행 클릭 핸들러 |
| `selectedRows` | `T[]` |  | 선택된 행 배열 |
| `onRowSelect` | `(row: T, selected: boolean) => void` |  | 행 선택 변경 핸들러 |
| `enableRowSelection` | `boolean` | `false` | 행 선택 사용 여부 |
| `enableSelectAll` | `boolean` | `false` | 전체 선택 사용 여부 |
| `rowCompare` | `(row1: T, row2: T) => boolean` |  | 행 비교 함수 (선택된 행 확인용) |
| `getRowId` | `(row: T) => string \| number` |  | 행의 안정 식별자. 드래그 다중 선택에서 ID 추적에 사용된다. 미지정 시 드래그 선택은 비활성화되고 클릭으로만 선택한다. 드래그 선택이 켜진 행 체크박스는 pointer-events:none이므로 Playwright `check()`는 force 없이 작동하지 않는다. 행의 체크박스 셀을 클릭해 선택한다. |
| `enableSorting` | `boolean` | `false` | 정렬 사용 여부 (클라이언트 사이드 정렬). 전달된 현재 페이지 데이터만 정렬한다. 서버 페이지네이션이면 serverSideSorting을 사용하고, 정렬 변경 시 페이지 초기화는 호출부에서 처리한다. |
| `sortCycle` | `"toggle" \| "tri"` |  | 정렬 순서. 기본 tri(오름차순 → 내림차순 → 해제), toggle은 두 방향만 순환한다. |
| `formatSortLabel` | `(column: TableColumn<T>, current: SortDirection, next: SortDirection) => string` |  | 정렬 버튼 이름을 지정한다. 기본값은 헤더 텍스트이며 정렬 상태는 헤더의 aria-sort로 전달한다. 보이는 헤더 텍스트가 있으면 반환하는 이름에 그 텍스트를 포함한다(WCAG 2.5.3). |
| `serverSideSorting` | `boolean` | `false` | 서버 사이드 정렬 사용 여부 |
| `onSortChange` | `(sort: ColumnSort \| null) => void` |  | 정렬 변경 핸들러. 서버 정렬 또는 controlled sort에서 호출한다. |
| `initialSort` | `ColumnSort` |  | 비제어 모드의 초기 정렬 상태. sort를 지정하면 무시한다. |
| `stickyHeader` | `boolean` | `false` | 스티키 헤더 여부 |
| `storageKey` | `string` |  | 컬럼 너비 저장 키 (localStorage 키, 저장 기능 활성화). `columnState`가 주어지면 무시된다. |
| `columnState` | `TableColumnState` |  | 외부에서 제어하는 컬럼 상태 묶음(순서/숨김/너비 + 변경 핸들러). 주어지면 Table은 자체 상태를 만들지 않고 이 객체의 값을 사용한다. Table은 "프리셋"이라는 개념을 모르고, 컬럼 상태의 소스(useColumnPresets, URL state 등)는 외부가 관리한다. ColumnPresetSelector를 사용하려면 외부에서 같은 객체를 셀렉터에도 주입한다. |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## PaginatedTable

PaginatedTable — Table 코어를 래핑해 페이지네이션 footer를 추가한 변형.
Table 본체 로직(헤더 정렬·리사이즈·grip, 본문 스트라이프·선택·sticky, 컬럼 프리셋)은 Table에 그대로 위임한다.
클라이언트 정렬은 전달된 현재 페이지 데이터만 정렬한다. 서버 페이지네이션이면 serverSideSorting을 사용하고,
정렬 변경 시 페이지 초기화는 호출부에서 처리한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `currentPage` (필수) | `number` |  | 현재 페이지 (1-base) |
| `totalPages` (필수) | `number` |  | 전체 페이지 수 |
| `onPageChange` (필수) | `(page: number) => void` |  | 페이지 변경 핸들러 |
| `data` (필수) | `T[]` |  | 테이블에 표시할 데이터 배열 |
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의 배열. 평면 `TableColumn`만 받는다(legacy/accordion 호환). 컬럼 그룹은 `Table` 컴포넌트에 `columnGroups` prop으로 별도 전달. |
| `pageSize` | `number` |  | 현재 페이지 사이즈 |
| `pageSizeOptions` | `number[]` | `[30, 50, 100]` | 선택 가능한 페이지 사이즈 옵션 |
| `onPageSizeChange` | `(pageSize: number) => void` |  | 페이지 사이즈 변경 핸들러 (값이 있어야 셀렉터 노출) |
| `totalElements` | `number` |  | 총 항목 수 — footer에 보인다. |
| `hasPreviousPage` | `boolean` |  | 이전 페이지 존재 여부 (백엔드 메타필드 `hasPrevious`). 미지정 시 `currentPage > 1`로 자동 판정. |
| `hasNextPage` | `boolean` |  | 다음 페이지 존재 여부 (백엔드 메타필드 `hasNext`). 미지정 시 `currentPage < totalPages`로 자동 판정. |
| `enableKeyboardPagination` | `boolean` | `true` | Alt(Option) + ←/→로 이전/다음 페이지 네비게이션 활성화 실수 방지를 위해 modifier 키를 강제하고, 인풋/편집 요소 안에서는 무시해요. |
| `showTotalCount` | `boolean` | `true` | footer 왼쪽에 전체 개수를 보일지. 대시보드 류 미리보기 카드에서 노이즈를 줄이고 싶을 때 false. |
| `enablePageJump` | `boolean` | `true` | 페이지 점프 입력(특정 페이지로 바로 이동) + 키보드 가이드 노출. false면 페이지네이션 바만 남아 가장 가벼운 UI가 됨 (대시보드 류 미리보기에 적합). |
| `fillEmptyRows` | `boolean` | `true` | 마지막 페이지 등 행이 부족할 때 빈 행으로 채워서 테이블 높이 유지 |
| `footerSlot` | `ReactNode` |  | 테이블 본문 아래에 렌더링할 추가 영역. PaginatedTable이 페이지네이션 footer를 주입할 때 사용. 주어지면 `totalElements` 기반 기본 footer는 그려지지 않는다. |
| `columnGroups` | `TableColumnGroupMeta[]` |  | 컬럼 그룹 메타 — thead 상단에 그룹 헤더(colSpan)를 그리고, 컬럼 프리셋이 그룹 단위로 순서/숨김을 다루게 한다. 옵션 2 정책: 그룹은 묶음 고정(내부 컬럼 customization 불가). |
| `collapsedGroupKeys` | `string[]` |  | 접힌 그룹의 키. 주면 호출부가 접힘을 관리한다. 컬럼 프리셋에는 저장되지 않는다. |
| `defaultCollapsedGroupKeys` | `string[]` |  | 처음에 접어 둘 그룹의 키. |
| `onCollapsedGroupKeysChange` | `(keys: string[]) => void` |  | 그룹을 접거나 펼치면 새 목록으로 호출한다. |
| `showHeaderFilters` | `boolean` | `false` | 컬럼의 `headerFilter`를 헤더 아래 행에 보인다. 필터가 있는 표는 결과가 없거나 불러오는 중에도 헤더를 남긴다. |
| `virtualized` | `boolean` | `false` | 화면에 보이는 행만 그린다. 행이 수백 개를 넘을 때 켠다. `height`나 `maxHeight`가 필요하고 `fillEmptyRows`는 꺼진다. |
| `scrollRef` | `RefObject<HTMLDivElement \| null>` |  | 스크롤되는 요소의 ref. 스크롤 위치를 읽거나 옮길 때 쓴다. |
| `scrollEndSlot` | `ReactNode` |  | 마지막 행 아래에서 함께 스크롤되는 영역. 가로로 스크롤해도 제자리에 있다. |
| `sort` | `ColumnSort \| null` |  | 현재 정렬을 외부에서 관리한다. null은 정렬 해제이며 undefined면 initialSort를 사용한다. onSortChange가 없으면 헤더 클릭으로 정렬이 바뀌지 않는다. |
| `variant` | `"default" \| "bordered" \| "striped"` | `'default'` | 테이블 스타일 변형 |
| `size` | `"small" \| "medium" \| "large"` | `'medium'` | 셀의 글자와 여백. `small`은 `medium`에서 머리글의 글자(12px)와 여백을 줄이고, `large`는 글자(14px)와 여백을 키운다. |
| `loading` | `boolean` | `false` | 로딩 상태 — 본문 전체를 스피너로 대체. 첫 fetch에 사용. |
| `height` | `string \| number` |  | 테이블 높이 (가상화 시 필수) |
| `emptyMessage` | `string` | `"No data"` | 빈 상태 메시지 |
| `maxHeight` | `string \| number` |  | 테이블 최대 높이 |
| `data-testid` | `string` |  | 테스트 ID (data-testid) |
| `rowHeight` | `number` |  | 행 높이 (px, 일반 테이블용) |
| `isFetching` | `boolean` | `false` | 백그라운드 재조회 중 — 기존 데이터를 유지한 채 dim + 스피너 오버레이. placeholderData 패턴에서 검색/페이지 이동 중 시각적 시그널 용도. |
| `errorMessage` | `string` |  | 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. |
| `onRetry` | `() => void` |  | 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. |
| `onRowClick` | `(row: T, index: number) => void` |  | 행 클릭 핸들러 |
| `selectedRows` | `T[]` |  | 선택된 행 배열 |
| `onRowSelect` | `(row: T, selected: boolean) => void` |  | 행 선택 변경 핸들러 |
| `enableRowSelection` | `boolean` | `false` | 행 선택 사용 여부 |
| `enableSelectAll` | `boolean` | `false` | 전체 선택 사용 여부 |
| `rowCompare` | `(row1: T, row2: T) => boolean` |  | 행 비교 함수 (선택된 행 확인용) |
| `getRowId` | `(row: T) => string \| number` |  | 행의 안정 식별자. 드래그 다중 선택에서 ID 추적에 사용된다. 미지정 시 드래그 선택은 비활성화되고 클릭으로만 선택한다. 드래그 선택이 켜진 행 체크박스는 pointer-events:none이므로 Playwright `check()`는 force 없이 작동하지 않는다. 행의 체크박스 셀을 클릭해 선택한다. |
| `enableSorting` | `boolean` | `false` | 정렬 사용 여부 (클라이언트 사이드 정렬). 전달된 현재 페이지 데이터만 정렬한다. 서버 페이지네이션이면 serverSideSorting을 사용하고, 정렬 변경 시 페이지 초기화는 호출부에서 처리한다. |
| `sortCycle` | `"toggle" \| "tri"` |  | 정렬 순서. 기본 tri(오름차순 → 내림차순 → 해제), toggle은 두 방향만 순환한다. |
| `formatSortLabel` | `(column: TableColumn<T>, current: SortDirection, next: SortDirection) => string` |  | 정렬 버튼 이름을 지정한다. 기본값은 헤더 텍스트이며 정렬 상태는 헤더의 aria-sort로 전달한다. 보이는 헤더 텍스트가 있으면 반환하는 이름에 그 텍스트를 포함한다(WCAG 2.5.3). |
| `serverSideSorting` | `boolean` | `false` | 서버 사이드 정렬 사용 여부 |
| `onSortChange` | `(sort: ColumnSort \| null) => void` |  | 정렬 변경 핸들러. 서버 정렬 또는 controlled sort에서 호출한다. |
| `initialSort` | `ColumnSort` |  | 비제어 모드의 초기 정렬 상태. sort를 지정하면 무시한다. |
| `stickyHeader` | `boolean` | `false` | 스티키 헤더 여부 |
| `storageKey` | `string` |  | 컬럼 너비 저장 키 (localStorage 키, 저장 기능 활성화). `columnState`가 주어지면 무시된다. |
| `columnState` | `TableColumnState` |  | 외부에서 제어하는 컬럼 상태 묶음(순서/숨김/너비 + 변경 핸들러). 주어지면 Table은 자체 상태를 만들지 않고 이 객체의 값을 사용한다. Table은 "프리셋"이라는 개념을 모르고, 컬럼 상태의 소스(useColumnPresets, URL state 등)는 외부가 관리한다. ColumnPresetSelector를 사용하려면 외부에서 같은 객체를 셀렉터에도 주입한다. |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## MiniTable

MiniTable — 통계 카드/요약 카드용 단순 표.

Table과의 차이:
- 헤더 DnD / 리사이즈 / grip / 컬럼 프리셋 / 정렬 없음
- 행 선택 / 체크박스 / 드래그 멀티선택 없음
- sticky 헤더 / 가상화 없음
- 우측 더미 컬럼 없음 — 컬럼 너비 합이 부족하면 마지막 컬럼이 잔여폭 흡수
- 본문 컨테이너는 `overflow-x: auto; overflow-y: hidden` 고정 — 통계 카드에서 행 수가
  정확히 표시되고, 가로 스크롤바가 컨테이너 높이를 깎아 의도치 않은 세로 스크롤이 생기는 걸 방지

**사용 시 주의**: `table-layout: auto`라 컬럼 width는 콘텐츠 우선. 짧은 라벨 + 고정 데이터
패턴(투자 변동 이력 등)에 적합. 컬럼별 콘텐츠 길이 편차가 큰 페이지에 재사용할 때는
미리 한 번 다양한 데이터 모양으로 시각 검증.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `data` (필수) | `T[]` |  | 행 데이터. |
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의 — `TableColumn`과 동일 타입이지만 sortable/sticky 등 일부 옵션은 무시한다. |
| `loading` | `boolean` |  | 처음 불러오는 중이면 표 대신 로딩을 보인다. |
| `isFetching` | `boolean` |  | 다시 불러오는 중임을 표시하고 기존 행을 유지한다. |
| `emptyMessage` | `string` |  | 행이 없을 때의 문구. |
| `errorMessage` | `string` |  | 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. |
| `onRetry` | `() => void` |  | 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. |
| `rowHeight` | `number` |  | 행 높이(px). |
| `height` | `string \| number` |  | 표 영역의 높이. |
| `variant` | `"default" \| "bordered" \| "striped"` | `"default"` | 표 모양. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | 셀의 글자와 여백. `small`은 `medium`에서 머리글의 글자(12px)와 여백을 줄이고, `large`는 글자(14px)와 여백을 키운다. |
| `fillEmptyRows` | `boolean` | `true` | 행 부족 시 빈 행으로 채워 컨테이너 높이 유지. |
| `onRowClick` | `(row: T, index: number) => void` |  | 행 클릭 핸들러 — 상세 드릴다운 등. |
| `footerSlot` | `ReactNode` |  | footer 영역 (페이지네이션 등). |
| `getRowKey` | `(row: T, index: number) => string \| number` |  | 행의 React key 추출. 데이터가 변경되는 페이지네이션 컨텍스트에서 stale 상태 재사용을 막는다. 미지정 시 index를 사용(데이터가 정적인 경우만 안전). |
| `data-testid` | `string` |  | 테스트용 id. |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## PaginatedMiniTable

PaginatedMiniTable — MiniTable + PaginationFooter.

통계/요약 카드용 — 페이지네이션 바만 깔끔히 보이도록 footer 옵션의 디폴트가 모두 false.
필요 시 prop으로 켤 수 있음.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `currentPage` (필수) | `number` |  | 1-base. |
| `totalPages` (필수) | `number` |  | 전체 페이지 수. |
| `onPageChange` (필수) | `(page: number) => void` |  | 페이지를 바꾸면 새 번호(1부터)로 호출한다. |
| `data` (필수) | `T[]` |  | 행 데이터. |
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의 — `TableColumn`과 동일 타입이지만 sortable/sticky 등 일부 옵션은 무시한다. |
| `pageSize` | `number` |  | 한 페이지의 행 수. |
| `pageSizeOptions` | `number[]` |  | 고를 수 있는 페이지 크기. |
| `onPageSizeChange` | `(size: number) => void` |  | 페이지 크기를 바꾸면 호출한다. |
| `hasPreviousPage` | `boolean` |  | 이전 페이지가 있는지. 생략하면 현재 페이지로 계산한다. |
| `hasNextPage` | `boolean` |  | 다음 페이지가 있는지. 생략하면 전체 페이지 수로 계산한다. |
| `totalElements` | `number` |  | 전체 건수. |
| `showTotalCount` | `boolean` | `false` | 전체 개수 노출 여부. 통계 카드 디폴트는 노출 안 함. |
| `enablePageJump` | `boolean` | `false` | 페이지 점프 입력 + 키보드 가이드. 통계 카드 디폴트는 노출 안 함. |
| `enableKeyboardPagination` | `boolean` | `false` | Alt + ←/→ 네비게이션. 통계 카드 디폴트는 비활성. |
| `loading` | `boolean` |  | 처음 불러오는 중이면 표 대신 로딩을 보인다. |
| `isFetching` | `boolean` |  | 다시 불러오는 중임을 표시하고 기존 행을 유지한다. |
| `emptyMessage` | `string` |  | 행이 없을 때의 문구. |
| `errorMessage` | `string` |  | 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. |
| `onRetry` | `() => void` |  | 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. |
| `rowHeight` | `number` |  | 행 높이(px). |
| `height` | `string \| number` |  | 표 영역의 높이. |
| `variant` | `"default" \| "bordered" \| "striped"` | `"default"` | 표 모양. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | 셀의 글자와 여백. `small`은 `medium`에서 머리글의 글자(12px)와 여백을 줄이고, `large`는 글자(14px)와 여백을 키운다. |
| `fillEmptyRows` | `boolean` | `true` | 행 부족 시 빈 행으로 채워 컨테이너 높이 유지. |
| `onRowClick` | `(row: T, index: number) => void` |  | 행 클릭 핸들러 — 상세 드릴다운 등. |
| `footerSlot` | `ReactNode` |  | footer 영역 (페이지네이션 등). |
| `getRowKey` | `(row: T, index: number) => string \| number` |  | 행의 React key 추출. 데이터가 변경되는 페이지네이션 컨텍스트에서 stale 상태 재사용을 막는다. 미지정 시 index를 사용(데이터가 정적인 경우만 안전). |
| `data-testid` | `string` |  | 테스트용 id. |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## InfiniteTable

InfiniteTable — 끝까지 내리면 다음 행을 불러오는 Table.
조회는 호출부가 맡는다. 행이 늘어도 느려지지 않게 화면에 보이는 행만 그린다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `hasNextPage` (필수) | `boolean` |  | 더 불러올 행이 있는지. |
| `isFetchingNextPage` (필수) | `boolean` |  | 다음 행을 불러오는 중인지. 끝날 때까지 다시 요청하지 않는다. 전체 재조회는 `isFetching`으로 알린다. |
| `onLoadMore` (필수) | `() => void` |  | 스크롤이 끝에 가까워지면 호출한다. 받은 행은 `data` 뒤에 붙인다. |
| `data` (필수) | `T[]` |  | 테이블에 표시할 데이터 배열 |
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의 배열. 평면 `TableColumn`만 받는다(legacy/accordion 호환). 컬럼 그룹은 `Table` 컴포넌트에 `columnGroups` prop으로 별도 전달. |
| `scrollResetKey` | `string \| number` |  | 검색 조건처럼 목록을 처음부터 다시 보게 하는 값. 바뀌면 스크롤을 맨 위로 올린다. |
| `sort` | `ColumnSort \| null` |  | 현재 정렬을 외부에서 관리한다. null은 정렬 해제이며 undefined면 initialSort를 사용한다. onSortChange가 없으면 헤더 클릭으로 정렬이 바뀌지 않는다. |
| `variant` | `"default" \| "bordered" \| "striped"` | `'default'` | 테이블 스타일 변형 |
| `size` | `"small" \| "medium" \| "large"` | `'medium'` | 셀의 글자와 여백. `small`은 `medium`에서 머리글의 글자(12px)와 여백을 줄이고, `large`는 글자(14px)와 여백을 키운다. |
| `loading` | `boolean` | `false` | 로딩 상태 — 본문 전체를 스피너로 대체. 첫 fetch에 사용. |
| `height` | `string \| number` |  | 테이블 높이 (가상화 시 필수) |
| `emptyMessage` | `string` | `"No data"` | 빈 상태 메시지 |
| `maxHeight` | `string \| number` |  | 테이블 최대 높이 |
| `data-testid` | `string` |  | 테스트 ID (data-testid) |
| `virtualized` | `boolean` | `false` | 화면에 보이는 행만 그린다. 행이 수백 개를 넘을 때 켠다. `height`나 `maxHeight`가 필요하고 `fillEmptyRows`는 꺼진다. |
| `rowHeight` | `number` |  | 행 높이 (px, 일반 테이블용) |
| `isFetching` | `boolean` | `false` | 백그라운드 재조회 중 — 기존 데이터를 유지한 채 dim + 스피너 오버레이. placeholderData 패턴에서 검색/페이지 이동 중 시각적 시그널 용도. |
| `errorMessage` | `string` |  | 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. |
| `onRetry` | `() => void` |  | 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. |
| `onRowClick` | `(row: T, index: number) => void` |  | 행 클릭 핸들러 |
| `selectedRows` | `T[]` |  | 선택된 행 배열 |
| `onRowSelect` | `(row: T, selected: boolean) => void` |  | 행 선택 변경 핸들러 |
| `enableRowSelection` | `boolean` | `false` | 행 선택 사용 여부 |
| `enableSelectAll` | `boolean` | `false` | 전체 선택 사용 여부 |
| `rowCompare` | `(row1: T, row2: T) => boolean` |  | 행 비교 함수 (선택된 행 확인용) |
| `getRowId` | `(row: T) => string \| number` |  | 행의 안정 식별자. 드래그 다중 선택에서 ID 추적에 사용된다. 미지정 시 드래그 선택은 비활성화되고 클릭으로만 선택한다. 드래그 선택이 켜진 행 체크박스는 pointer-events:none이므로 Playwright `check()`는 force 없이 작동하지 않는다. 행의 체크박스 셀을 클릭해 선택한다. |
| `enableSorting` | `boolean` | `false` | 정렬 사용 여부 (클라이언트 사이드 정렬). 전달된 현재 페이지 데이터만 정렬한다. 서버 페이지네이션이면 serverSideSorting을 사용하고, 정렬 변경 시 페이지 초기화는 호출부에서 처리한다. |
| `sortCycle` | `"toggle" \| "tri"` |  | 정렬 순서. 기본 tri(오름차순 → 내림차순 → 해제), toggle은 두 방향만 순환한다. |
| `formatSortLabel` | `(column: TableColumn<T>, current: SortDirection, next: SortDirection) => string` |  | 정렬 버튼 이름을 지정한다. 기본값은 헤더 텍스트이며 정렬 상태는 헤더의 aria-sort로 전달한다. 보이는 헤더 텍스트가 있으면 반환하는 이름에 그 텍스트를 포함한다(WCAG 2.5.3). |
| `serverSideSorting` | `boolean` | `false` | 서버 사이드 정렬 사용 여부 |
| `onSortChange` | `(sort: ColumnSort \| null) => void` |  | 정렬 변경 핸들러. 서버 정렬 또는 controlled sort에서 호출한다. |
| `initialSort` | `ColumnSort` |  | 비제어 모드의 초기 정렬 상태. sort를 지정하면 무시한다. |
| `stickyHeader` | `boolean` | `false` | 스티키 헤더 여부 |
| `totalElements` | `number` |  | 총 항목 수 — 본문 오른쪽 아래에 보인다. `footerSlot`이 함께 주어지면 footerSlot이 우선되고 이 값은 무시된다. |
| `storageKey` | `string` |  | 컬럼 너비 저장 키 (localStorage 키, 저장 기능 활성화). `columnState`가 주어지면 무시된다. |
| `columnState` | `TableColumnState` |  | 외부에서 제어하는 컬럼 상태 묶음(순서/숨김/너비 + 변경 핸들러). 주어지면 Table은 자체 상태를 만들지 않고 이 객체의 값을 사용한다. Table은 "프리셋"이라는 개념을 모르고, 컬럼 상태의 소스(useColumnPresets, URL state 등)는 외부가 관리한다. ColumnPresetSelector를 사용하려면 외부에서 같은 객체를 셀렉터에도 주입한다. |
| `fillEmptyRows` | `boolean` | `true` | 마지막 페이지 등 행이 부족할 때 빈 행으로 채워서 테이블 높이 유지 |
| `footerSlot` | `ReactNode` |  | 테이블 본문 아래에 렌더링할 추가 영역. PaginatedTable이 페이지네이션 footer를 주입할 때 사용. 주어지면 `totalElements` 기반 기본 footer는 그려지지 않는다. |
| `columnGroups` | `TableColumnGroupMeta[]` |  | 컬럼 그룹 메타 — thead 상단에 그룹 헤더(colSpan)를 그리고, 컬럼 프리셋이 그룹 단위로 순서/숨김을 다루게 한다. 옵션 2 정책: 그룹은 묶음 고정(내부 컬럼 customization 불가). |
| `collapsedGroupKeys` | `string[]` |  | 접힌 그룹의 키. 주면 호출부가 접힘을 관리한다. 컬럼 프리셋에는 저장되지 않는다. |
| `defaultCollapsedGroupKeys` | `string[]` |  | 처음에 접어 둘 그룹의 키. |
| `onCollapsedGroupKeysChange` | `(keys: string[]) => void` |  | 그룹을 접거나 펼치면 새 목록으로 호출한다. |
| `showHeaderFilters` | `boolean` | `false` | 컬럼의 `headerFilter`를 헤더 아래 행에 보인다. 필터가 있는 표는 결과가 없거나 불러오는 중에도 헤더를 남긴다. |
| `scrollRef` | `RefObject<HTMLDivElement \| null>` |  | 스크롤되는 요소의 ref. 스크롤 위치를 읽거나 옮길 때 쓴다. |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## MergedTable

MergedTable — 이어진 행의 같은 값을 세로로 합쳐 보이는 표.

합친 셀이 여러 행에 걸치므로 줄무늬, 빈 행 채우기, 가상화, 정렬, 너비 조절은 없다.
합친 셀에 올리면 묶음 전체를, 다른 셀에 올리면 그 행만 강조한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `data` (필수) | `T[]` |  | 행 데이터. 묶을 행끼리 이어지도록 미리 정렬해서 준다. |
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의. 정렬(`sortable`)과 `headerFilter`는 무시한다. |
| `mergeColumns` (필수) | `string[]` |  | 세로로 합칠 컬럼의 키. 모두 `groupKey`의 같은 경계로 합친다. |
| `groupKey` (필수) | `(row: T) => string` |  | 행이 속한 묶음의 키. 이어진 행의 키가 같으면 합친다. |
| `loading` | `boolean` |  | 처음 불러오는 중이면 표 대신 로딩을 보인다. |
| `isFetching` | `boolean` |  | 다시 불러오는 중임을 표시하고 기존 행을 유지한다. |
| `emptyMessage` | `string` |  | 행이 없을 때의 문구. |
| `errorMessage` | `string` |  | 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. |
| `onRetry` | `() => void` |  | 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. |
| `onRowClick` | `(row: T, index: number) => void` |  | 행을 눌렀을 때. 합친 셀을 누르면 묶음의 첫 행으로 호출한다. |
| `enableRowSelection` | `boolean` |  | 행 선택 컬럼을 보인다. |
| `enableSelectAll` | `boolean` |  | 선택 컬럼의 헤더에 전체 선택을 보인다. |
| `selectedRows` | `T[]` |  | 선택된 행. |
| `onRowSelect` | `(row: T, selected: boolean) => void` |  | 행 선택이 바뀌면 행마다 호출한다. 한 번에 여러 번 불릴 수 있어 이전 상태를 받아 갱신한다. |
| `rowCompare` | `(row1: T, row2: T) => boolean` |  | 두 행이 같은지 비교한다. 없으면 `getRowId`로, 그것도 없으면 참조로 비교한다. |
| `getRowId` | `(row: T) => string \| number` |  | 행의 고유 값. 주면 체크박스를 드래그해 여러 행을 고를 수 있다. |
| `selectionColumnAfter` | `number` | `0` | 선택 컬럼 앞에 둘 데이터 컬럼 수. 합친 컬럼 뒤에 두면 행마다 고른다는 것이 드러난다. |
| `rowHeight` | `number` |  | 행 높이(px). |
| `height` | `string \| number` |  | 표 영역의 높이. |
| `stickyHeader` | `boolean` |  | 스크롤해도 헤더를 위에 고정한다. |
| `variant` | `"default" \| "bordered" \| "striped"` | `"default"` | 표 모양. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` | 셀의 글자와 여백. `small`은 `medium`에서 머리글의 글자(12px)와 여백을 줄이고, `large`는 글자(14px)와 여백을 키운다. |
| `data-testid` | `string` |  | 테스트용 id. |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## AccordionTable

행을 펼쳐 상세를 보는 테이블. `PaginatedTable`의 props에 `expandable`을 더 받는다.
펼친 행은 `expandable.expandedIds`로 호출부가 관리하고, 콘텐츠는 `renderRow`에서 그린다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `data` (필수) | `T[]` |  | 테이블에 표시할 데이터 배열 |
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의 배열. 평면 `TableColumn`만 받는다(legacy/accordion 호환). 컬럼 그룹은 `Table` 컴포넌트에 `columnGroups` prop으로 별도 전달. |
| `currentPage` (필수) | `number` |  | 현재 페이지 (1-base) |
| `totalPages` (필수) | `number` |  | 전체 페이지 수 |
| `onPageChange` (필수) | `(page: number) => void` |  | 페이지 변경 핸들러 |
| `expandable` | `AccordionExpandable<T>` |  | 행 펼침 설정. 미지정 시 PaginatedTable과 동일하게 동작 (토글 컬럼/펼침 행 없음). |
| `sort` | `ColumnSort \| null` |  | 현재 정렬을 외부에서 관리한다. null은 정렬 해제이며 undefined면 initialSort를 사용한다. onSortChange가 없으면 헤더 클릭으로 정렬이 바뀌지 않는다. |
| `variant` | `"default" \| "bordered" \| "striped"` | `'default'` | 테이블 스타일 변형 |
| `size` | `"small" \| "medium" \| "large"` | `'medium'` | 셀의 글자와 여백. `small`은 `medium`에서 머리글의 글자(12px)와 여백을 줄이고, `large`는 글자(14px)와 여백을 키운다. |
| `loading` | `boolean` | `false` | 로딩 상태 — 본문 전체를 스피너로 대체. 첫 fetch에 사용. |
| `height` | `string \| number` |  | 테이블 높이 (가상화 시 필수) |
| `emptyMessage` | `string` | `"No data"` | 빈 상태 메시지 |
| `maxHeight` | `string \| number` |  | 테이블 최대 높이 |
| `data-testid` | `string` |  | 테스트 ID (data-testid) |
| `hasNextPage` | `boolean` |  | 다음 페이지 존재 여부 (백엔드 메타필드 `hasNext`). 미지정 시 `currentPage < totalPages`로 자동 판정. |
| `rowHeight` | `number` |  | 행 높이 (px, 일반 테이블용) |
| `isFetching` | `boolean` | `false` | 백그라운드 재조회 중 — 기존 데이터를 유지한 채 dim + 스피너 오버레이. placeholderData 패턴에서 검색/페이지 이동 중 시각적 시그널 용도. |
| `errorMessage` | `string` |  | 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. |
| `onRetry` | `() => void` |  | 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. |
| `onRowClick` | `(row: T, index: number) => void` |  | 행 클릭 핸들러 |
| `selectedRows` | `T[]` |  | 선택된 행 배열 |
| `onRowSelect` | `(row: T, selected: boolean) => void` |  | 행 선택 변경 핸들러 |
| `enableRowSelection` | `boolean` | `false` | 행 선택 사용 여부 |
| `enableSelectAll` | `boolean` | `false` | 전체 선택 사용 여부 |
| `rowCompare` | `(row1: T, row2: T) => boolean` |  | 행 비교 함수 (선택된 행 확인용) |
| `getRowId` | `(row: T) => string \| number` |  | 행의 안정 식별자. 드래그 다중 선택에서 ID 추적에 사용된다. 미지정 시 드래그 선택은 비활성화되고 클릭으로만 선택한다. 드래그 선택이 켜진 행 체크박스는 pointer-events:none이므로 Playwright `check()`는 force 없이 작동하지 않는다. 행의 체크박스 셀을 클릭해 선택한다. |
| `enableSorting` | `boolean` | `false` | 정렬 사용 여부 (클라이언트 사이드 정렬). 전달된 현재 페이지 데이터만 정렬한다. 서버 페이지네이션이면 serverSideSorting을 사용하고, 정렬 변경 시 페이지 초기화는 호출부에서 처리한다. |
| `sortCycle` | `"toggle" \| "tri"` |  | 정렬 순서. 기본 tri(오름차순 → 내림차순 → 해제), toggle은 두 방향만 순환한다. |
| `formatSortLabel` | `(column: TableColumn<T>, current: SortDirection, next: SortDirection) => string` |  | 정렬 버튼 이름을 지정한다. 기본값은 헤더 텍스트이며 정렬 상태는 헤더의 aria-sort로 전달한다. 보이는 헤더 텍스트가 있으면 반환하는 이름에 그 텍스트를 포함한다(WCAG 2.5.3). |
| `serverSideSorting` | `boolean` | `false` | 서버 사이드 정렬 사용 여부 |
| `onSortChange` | `(sort: ColumnSort \| null) => void` |  | 정렬 변경 핸들러. 서버 정렬 또는 controlled sort에서 호출한다. |
| `initialSort` | `ColumnSort` |  | 비제어 모드의 초기 정렬 상태. sort를 지정하면 무시한다. |
| `stickyHeader` | `boolean` | `false` | 스티키 헤더 여부 |
| `totalElements` | `number` |  | 총 항목 수 — footer에 보인다. |
| `storageKey` | `string` |  | 컬럼 너비 저장 키 (localStorage 키, 저장 기능 활성화). `columnState`가 주어지면 무시된다. |
| `columnState` | `TableColumnState` |  | 외부에서 제어하는 컬럼 상태 묶음(순서/숨김/너비 + 변경 핸들러). 주어지면 Table은 자체 상태를 만들지 않고 이 객체의 값을 사용한다. Table은 "프리셋"이라는 개념을 모르고, 컬럼 상태의 소스(useColumnPresets, URL state 등)는 외부가 관리한다. ColumnPresetSelector를 사용하려면 외부에서 같은 객체를 셀렉터에도 주입한다. |
| `fillEmptyRows` | `boolean` | `true` | 마지막 페이지 등 행이 부족할 때 빈 행으로 채워서 테이블 높이 유지 |
| `footerSlot` | `ReactNode` |  | 테이블 본문 아래에 렌더링할 추가 영역. PaginatedTable이 페이지네이션 footer를 주입할 때 사용. 주어지면 `totalElements` 기반 기본 footer는 그려지지 않는다. |
| `columnGroups` | `TableColumnGroupMeta[]` |  | 컬럼 그룹 메타 — thead 상단에 그룹 헤더(colSpan)를 그리고, 컬럼 프리셋이 그룹 단위로 순서/숨김을 다루게 한다. 옵션 2 정책: 그룹은 묶음 고정(내부 컬럼 customization 불가). |
| `pageSize` | `number` |  | 현재 페이지 사이즈 |
| `pageSizeOptions` | `number[]` | `[30, 50, 100]` | 선택 가능한 페이지 사이즈 옵션 |
| `onPageSizeChange` | `(pageSize: number) => void` |  | 페이지 사이즈 변경 핸들러 (값이 있어야 셀렉터 노출) |
| `hasPreviousPage` | `boolean` |  | 이전 페이지 존재 여부 (백엔드 메타필드 `hasPrevious`). 미지정 시 `currentPage > 1`로 자동 판정. |
| `enableKeyboardPagination` | `boolean` | `true` | Alt(Option) + ←/→로 이전/다음 페이지 네비게이션 활성화 실수 방지를 위해 modifier 키를 강제하고, 인풋/편집 요소 안에서는 무시해요. |
| `showTotalCount` | `boolean` | `true` | footer 왼쪽에 전체 개수를 보일지. 대시보드 류 미리보기 카드에서 노이즈를 줄이고 싶을 때 false. |
| `enablePageJump` | `boolean` | `true` | 페이지 점프 입력(특정 페이지로 바로 이동) + 키보드 가이드 노출. false면 페이지네이션 바만 남아 가장 가벼운 UI가 됨 (대시보드 류 미리보기에 적합). |
| `ref` | `ForwardedRef<HTMLDivElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## Pagination

Pagination 컴포넌트.

컨테이너 폭 + 페이지 자릿수에 반응해 표시할 페이지 버튼 개수를 동적으로 결정.
- 기본 후보: 9 → 7 → 5 → 3 → 1.
- 가용 폭에서 가장 큰 후보를 선택.
- 첫/이전/다음/끝 버튼은 항상 표시(가운데 페이지 윈도우만 축소).
- 글이나 폭 100%인 입력칸처럼 줄어들 수 있는 요소와 나란히 두면 브라우저가 둘을 원래 폭의 비율대로 함께 줄인다.
  번호를 먼저 다 보이려면 그 요소에 `flex: 1; min-width: 0`을 준다. 표의 칸에서는 Pagination에 `style={{ minWidth: "max-content" }}`를 주는데,
  번호가 다 들어가지 않는 폭에서는 넘친다.
- 폭에 맞춰 번호를 줄이므로 늘 한 줄이다. `className`의 `flex-wrap`과 `flex-col`은 듣지 않는다. 개수를 직접 정하려면 `maxPageButtons`를 쓴다.

```tsx
<Pagination
  currentPage={1}
  totalPages={10}
  onPageChange={setPage}
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `currentPage` (필수) | `number` |  | 현재 페이지 (1-base) |
| `totalPages` (필수) | `number` |  | 전체 페이지 수 |
| `onPageChange` (필수) | `(page: number) => void` |  | 페이지 변경 핸들러 |
| `hasPreviousPage` | `boolean` |  | 이전 페이지 존재 여부 (false면 이전/처음 비활성) |
| `hasNextPage` | `boolean` |  | 다음 페이지 존재 여부 (false면 다음/끝 비활성) |
| `maxPageButtons` | `number` | `9` | 페이지 번호 버튼 최대 표시 개수 (넓은 화면 기준). 컨테이너 폭에 따라 자동 축소. |
| `data-testid` | `string` |  | 테스트 ID |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## ColumnPresetSelector

컬럼 프리셋 셀렉터 + 설정 드롭다운

pill 형태 세그먼트 컨트롤. 톱니(설정) + 세로 디바이더 + 프리셋 1·2·3.
활성 프리셋은 흰 배경이 layoutId로 슬라이드되며 이동.
위치 계산은 floating-ui 위임 — flip으로 공간 부족 시 위로 뒤집고, shift로 viewport 안에 클램프.

편집 중 변경은 외부(useColumnPresets)에 즉시 반영되고, 명시 저장 시에만 영구화.
isDirty가 true면 톱니 옆에 점을 표시한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의 목록. |
| `activePreset` (필수) | `PresetNumber` |  | 지금 쓰는 프리셋 번호. |
| `columnOrder` (필수) | `string[]` |  | 편집 중인 컬럼 순서(키 목록). |
| `hiddenColumns` (필수) | `string[]` |  | 편집 중인 숨김 컬럼(키 목록). |
| `columnWidths` (필수) | `Record<string, number>` |  | 컬럼 키별 너비(px). |
| `isDirty` (필수) | `boolean` |  | 저장하지 않은 변경이 있는지. |
| `hasPreset` (필수) | `(num: PresetNumber) => boolean` |  | 그 번호에 저장된 프리셋이 있는지. |
| `onApplyPreset` (필수) | `(num: PresetNumber) => void` |  | 프리셋을 고르면 번호로 호출한다. |
| `onSaveActivePreset` (필수) | `() => boolean` |  | 현재 편집 중 상태를 활성 프리셋에 저장(commit). 저장 불가하면 false. |
| `onResetActivePreset` (필수) | `() => void` |  | 활성 프리셋을 기본값으로 되돌리기. |
| `onColumnOrderChange` (필수) | `(next: string[]) => void` |  | 편집 중 컬럼 순서 갱신. |
| `onHiddenColumnsChange` (필수) | `(next: string[]) => void` |  | 편집 중 숨김 컬럼 갱신. |
| `onSetColumnWidth` (필수) | `(key: string, width: number) => void` |  | 단일 컬럼 너비 갱신. 0 이하면 키 제거(기본값 복원). |
| `columnGroups` | `TableColumnGroupMeta[]` |  | 함께 움직이는 컬럼 묶음. |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## ColumnSettingsTable

컬럼 설정 드롭다운 내부의 DnD 테이블

dnd-kit 기반의 컬럼 순서 변경 + 숨김 토글 UI예요.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `columns` (필수) | `TableColumn<T>[]` |  | 컬럼 정의 목록. |
| `columnOrder` (필수) | `string[]` |  | 컬럼 순서(키 목록). |
| `hiddenColumns` (필수) | `string[]` |  | 숨김 컬럼(키 목록). |
| `columnWidths` (필수) | `Record<string, number>` |  | 컬럼 키 → 픽셀 너비. 프리셋에 저장된 값. |
| `num` (필수) | `string` |  | 제목에 보일 프리셋 번호. |
| `onOrderChange` (필수) | `(newOrder: string[]) => void` |  | 순서를 바꾸면 새 키 목록으로 호출한다. |
| `onHiddenChange` (필수) | `(key: string, hidden: boolean) => void` |  | 컬럼 표시를 켜거나 끄면 호출한다. |
| `onSave` (필수) | `() => void` |  | 저장을 누르면 호출한다. |
| `onReset` (필수) | `() => void` |  | 초기화를 누르면 호출한다. |
| `columnGroups` | `TableColumnGroupMeta[]` |  | 함께 움직이는 컬럼 묶음. |
| `onSetColumnWidth` | `(key: string, width: number) => void` |  | 단일 컬럼 너비 갱신. 0이면 기본값 복원. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `table` | `variant:default \| bordered \| striped`, `size:small \| medium \| large` |
| `table-header` |  |
| `table-header-cell` |  |
| `table-row` | `selected`, `interactive`, `empty` |
| `table-cell` |  |
| `table-footer` |  |
| `table-column-settings` |  |
| `pagination` |  |
| `pagination-button` | `current` |

## 함수와 값

### useVirtualTable

가상화 테이블 훅

```ts
useVirtualTable({ count, estimateSize, overscan, scrollElement, }: UseVirtualTableOptions): UseVirtualTableReturn
```

```tsx
const { virtualizer, parentRef } = useVirtualTable({
  count: data.length,
  estimateSize: 60,
});
```

### useTableSort

테이블 정렬 훅
sort를 전달하면 null을 포함해 외부 상태를 사용하며 onSort로 변경을 요청한다.
생략하면 initialSort에서 시작한다. serverSide에서는 데이터 순서를 바꾸지 않는다.

```ts
useTableSort({ initialSort, sort: controlledSort, serverSide, onSort, cycle, }?: UseTableSortOptions): UseTableSortReturn
```

```tsx
const { sort, handleSort, sortedData } = useTableSort({
  initialSort: { key: 'date', direction: 'desc' },
});
```

### useInfiniteScroll

IntersectionObserver로 스크롤 끝의 sentinel을 감지해 다음 데이터를 요청한다.
sentinel을 실제 스크롤 영역 끝에 렌더해야 감지되며, ref가 없으면 감시가 시작되지 않는다.
컨테이너를 쓰면 scrollElementRef를 지정하고, 뷰포트 스크롤이면 생략한다.

```ts
useInfiniteScroll(options: UseInfiniteScrollOptions): UseInfiniteScrollReturn
```

### useColumnPresets

컬럼 프리셋 관리 훅 (B-2 모델)

- 활성 프리셋의 (순서/숨김/너비) 셋을 편집 중 상태로 메모리 보유
- 헤더 DnD, 리사이즈, 드롭다운 편집은 모두 편집 중 상태에만 반영 (자동 persist 없음)
- 명시 저장(`saveActivePreset` / `saveAsPreset`) 시에만 localStorage에 commit
- 새로고침 시 마지막 저장본으로 복귀
- 다른 프리셋으로 전환 시 편집 중 변경분은 그대로 버려짐

```ts
useColumnPresets<T>({ pageKey, columns, columnGroups, legacyStorageKey, }: UseColumnPresetsOptions<T>): UseColumnPresetsReturn
```

### useTableColumnState

Table의 controlled column-state + 프리셋 셀렉터 UI를 한 번에 묶어주는 헬퍼.

페이지/widget이 `useColumnPresets`를 직접 부르고 두 군데(셀렉터/Table)에 같은 객체를
분배하는 보일러플레이트를 줄인다. 더 세밀한 제어가 필요하면 `useColumnPresets`를 직접 사용한다.

```ts
useTableColumnState<T>({ pageKey, columns, columnGroups, showSelector, selectorClassName, }: Options<T>): Result
```

### ColumnPresetStorage

테이블 컬럼 순서·숨김·너비 프리셋을 localStorage에 저장한다. 보통은 `useColumnPresets`로 쓴다.

```ts
ColumnPresetStorage: typeof ColumnPresetStorage
```

## 타입

### AccordionExpandable

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `renderRow` (필수) | `(row: T) => ReactNode` |  | 펼친 행 안에 그릴 콘텐츠. 접힌 동안 안쪽은 `inert`라 포커스가 들어가지 않는다. 안쪽의 버튼으로 접으면 포커스가 `body`로 빠지므로, 접을 때 앱이 바깥의 요소로 옮긴다. |
| `expandedIds` (필수) | `Set<ExpandedRowId>` |  | 현재 펼쳐진 행 id 집합 |
| `onToggle` (필수) | `(id: ExpandedRowId) => void` |  | 토글 콜백. single/multiple 동작은 호출부에서 결정 — 컴포넌트는 단순히 행 토글 의도만 전달한다. - multiple: `setExpanded(prev => prev.has(id) ? new Set([...prev].filter(x => x !== id)) : new Set([...prev, id]))` - single: `setExpanded(prev => prev.has(id) ? new Set() : new Set([id]))` |
| `getRowId` (필수) | `(row: T) => ExpandedRowId` |  | 행 → 안정 식별자 |
| `stickyDetail` | `boolean` | `true` | 펼침 콘텐츠가 가로스크롤에 따라 좌측에 sticky 하게 따라오게 할지 여부. |

### ExpandedRowId

```ts
type ExpandedRowId = string | number
```

### TableColumn

Table 컬럼 정의

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `key` (필수) | `string` |  | 컬럼의 고유 키 |
| `header` (필수) | `ReactNode` |  | 컬럼 헤더 텍스트 또는 컴포넌트 |
| `accessor` | `(row: T) => ReactNode` |  | 행 데이터에서 값을 추출하는 함수 |
| `sortValue` | `(row: T) => string \| number \| Date \| null \| undefined` |  | 클라이언트 정렬에 사용할 값. 숫자·유효한 Date는 수치로 비교하고 null/undefined, NaN, 유효하지 않은 Date는 항상 마지막에 둔다. 한 컬럼에서는 한 가지 타입을 반환한다. Date와 문자열을 섞으면 의미 있는 순서를 보장하지 않는다. |
| `sortable` | `boolean` | `false` | 정렬 가능 여부 |
| `align` | `"left" \| "center" \| "right"` | `'left'` | 컬럼 정렬 정렬 |
| `width` | `string \| number` |  | 컬럼 너비 (CSS 값 또는 숫자) |
| `minWidth` | `number` |  | 컬럼 최소 너비 (px) |
| `sticky` | `boolean` | `false` | 스티키 컬럼 여부 (좌측 고정). 여러 컬럼에 주면 차례로 옆에 붙어 고정된다. `columnGroups`에 속한 컬럼에는 적용되지 않는다. |
| `hideOnMobile` | `boolean` | `false` | 화면이 768px보다 좁으면 그리지 않는다. 폭과 순서, 정렬 같은 상태는 남아 넓어지면 그대로 돌아온다. 셀 안의 컴포넌트가 스스로 가진 상태는 처음으로 돌아가므로, 지켜야 하면 호출부가 갖는다. |
| `hidden` | `boolean` | `false` | 컬럼 숨기기 여부 |
| `excludeFromPreset` | `boolean` | `false` | 프리셋(순서 변경/숨김) 대상에서 제외 여부 시스템 컬럼(선택, 액션 등)에 사용해요. |
| `headerFilter` | `ReactNode` |  | 헤더 아래 필터 행에 그릴 입력. `showHeaderFilters`가 true일 때 보인다. 값과 조회는 호출부가 맡고, 입력에는 `aria-label`을 준다. `AccordionTable`과 `MiniTable`은 그리지 않는다. |

### TableColumnGroupMeta

컬럼 그룹 메타 — `Table`이 thead 상단에 그룹 헤더를 그리기 위해 받는 메타데이터.

옵션 2 정책:
- 그룹은 "묶음 고정". 하위 컬럼들이 항상 함께 표시되고 함께 숨겨진다.
- 그룹 자체는 단일 슬롯처럼 취급 — 그룹 단위로 순서 이동/숨김.
- 그룹 내부 컬럼은 사용자가 순서·너비를 조정할 수 없다 (정의 시점에 박힘).

사용 방법:
1. `columns`는 평면 `TableColumn[]`로 정의 (기존과 동일).
2. 그룹화하고 싶은 컬럼들의 key를 모아 `columnGroups: [{ key, header, columnKeys: [...] }]`로 전달.
3. `columns` 배열 안에서 같은 그룹의 컬럼들은 인접한 순서로 두어야 한다 (그룹 단위로 함께 이동).

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `key` (필수) | `string` |  | 그룹 슬롯 키 — columnOrder/hiddenColumns에서 그룹을 식별. |
| `header` (필수) | `ReactNode` |  | 그룹 헤더 (thead 상단 row에 colSpan으로 표시) |
| `columnKeys` (필수) | `string[]` |  | 그룹에 속한 하위 컬럼 key 목록. 표시 순서대로. |
| `hideOnMobile` | `boolean` |  | 화면이 768px보다 좁으면 제목과 하위 컬럼을 모두 그리지 않는다. |
| `collapsible` | `boolean` | `false` | 그룹을 접는 버튼을 보인다. 접으면 첫 컬럼만 남는다. 컬럼이 둘 이상일 때만 동작한다. |

### TableColumnState

Table에 외부에서 주입하는 controlled 컬럼 상태.

순서/숨김/너비를 한 묶음으로 받는다. Table은 이 객체를 통해서만 컬럼 상태를 다루며,
데이터 소스(useColumnPresets 등)에 대해서는 모른다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `columnOrder` (필수) | `string[]` |  | 헤더에 실제로 그릴 순서. excludeFromPreset 컬럼은 columns 정의 위치 기준으로 외부에서 끼워넣어야 한다. |
| `hiddenColumns` (필수) | `string[]` |  | 화면에서 숨길 컬럼 키. |
| `columnWidths` (필수) | `Record<string, number>` |  | 컬럼 키 → 픽셀 너비. 누락 키는 자동 계산값/컬럼 정의 사용. |
| `onColumnOrderChange` (필수) | `(next: string[]) => void` |  | 헤더 DnD 후 호출. 새 순서를 외부 store에 반영한다. |
| `onColumnWidthsChange` (필수) | `(widths: Record<string, number>) => void` |  | 헤더 리사이즈/드롭다운 너비 조정 후 호출. |

### SortDirection

컬럼 정렬 방향 타입

```ts
type SortDirection = "desc" | "asc" | null
```

### ColumnSort

컬럼 정렬 정보

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `key` (필수) | `string` |  |  |
| `direction` (필수) | `SortDirection` |  |  |

### UseVirtualTableOptions

가상화 테이블 훅 옵션

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `count` (필수) | `number` |  | 데이터 개수 |
| `estimateSize` | `number` | `50` | 예상 행 높이 (px) |
| `overscan` | `number` | `5` | 화면 밖 렌더링 범위 (overscan) |
| `scrollElement` | `HTMLElement \| null` |  | 스크롤 컨테이너 ref |

### UseVirtualTableReturn

가상화 테이블 훅 반환값

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `virtualizer` (필수) | `Virtualizer<HTMLElement, Element, Key>` |  | 가상화 인스턴스 |
| `parentRef` (필수) | `RefObject<HTMLDivElement \| null>` |  | 스크롤 컨테이너 ref |

### UseTableSortOptions

테이블 정렬 훅 옵션

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `initialSort` | `ColumnSort` |  | 초기 정렬 상태 |
| `sort` | `ColumnSort \| null` |  | null을 포함해 지정하면 외부 정렬 상태를 사용하고 변경은 onSort에 알린다. |
| `serverSide` | `boolean` | `false` | 서버 사이드 정렬 사용 여부 |
| `onSort` | `(sort: ColumnSort \| null) => void` |  | 서버 정렬 또는 controlled sort의 변경 콜백 |
| `cycle` | `"tri" \| "toggle"` |  | 정렬 순서. tri는 오름차순 → 내림차순 → 해제, toggle은 두 방향만 순환한다. |

### UseTableSortReturn

테이블 정렬 훅 반환값

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `sort` (필수) | `ColumnSort \| null` |  | 현재 정렬 상태 |
| `handleSort` (필수) | `(key: string) => void` |  | 정렬 핸들러 |
| `sortedData` (필수) | `<T>(data: T[], getValue: (row: T, key: string) => unknown) => T[]` |  | 정렬된 데이터 (클라이언트 사이드 정렬 시) |

### UseInfiniteScrollOptions

```ts
type UseInfiniteScrollOptions = InfiniteScrollOptions | LegacyInfiniteScrollOptions
```

### UseColumnPresetsOptions

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `columns` (필수) | `TableColumn<T>[]` |  |  |
| `pageKey` | `string` |  | localStorage 페이지 키. 미지정 시 메모리만 사용. |
| `columnGroups` | `TableColumnGroupMeta[]` |  | 컬럼 그룹 메타. 정의 시 columnOrder/hiddenColumns가 다루는 단위가 슬롯(그룹키 또는 컬럼키)이 된다. 옵션 2 정책 — 그룹은 묶음 고정. |
| `legacyStorageKey` | `string` |  | 기존 단일 키로 저장된 width 데이터를 프리셋 시스템으로 1회 마이그레이션. |

### UseColumnPresetsReturn

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `activePreset` (필수) | `PresetNumber` |  |  |
| `columnOrder` (필수) | `string[]` |  | 편집 중 상태(메모리). 헤더 DnD/리사이즈/드롭다운 편집은 여기에만 반영. |
| `hiddenColumns` (필수) | `string[]` |  |  |
| `columnWidths` (필수) | `Record<string, number>` |  |  |
| `isDirty` (필수) | `boolean` |  | 저장본과 편집본이 다를 때 true. |
| `hasPreset` (필수) | `(num: PresetNumber) => boolean` |  |  |
| `applyPreset` (필수) | `(num: PresetNumber) => void` |  | 다른 프리셋 활성화. 편집 중 변경분은 버려짐. |
| `saveActivePreset` (필수) | `() => boolean` |  | 현재 편집 중 상태를 저장본으로 commit. 빈 order 등으로 실패하면 false. |
| `saveAsPreset` (필수) | `(num: PresetNumber) => boolean` |  | 지정 프리셋에 현재 편집 중 상태를 저장하고 그 프리셋을 활성화. 실패 시 false. |
| `resetActivePreset` (필수) | `() => void` |  | 활성 프리셋을 기본값(빈 저장본)으로 되돌리고 편집본도 초기화. |
| `setColumnOrder` (필수) | `(next: string[]) => void` |  | 편집 중 상태 변경 (자동 persist 없음). |
| `setHiddenColumns` (필수) | `(next: string[]) => void` |  |  |
| `setColumnWidths` (필수) | `(next: Record<string, number>) => void` |  |  |
| `setColumnWidth` (필수) | `(key: string, width: number) => void` |  | 단일 키 너비 갱신. 0 이하면 키 제거(기본값 복원). |

### PresetNumber

테이블 컬럼 프리셋 저장 관리 유틸리티

모든 테이블의 컬럼 순서/숨김 프리셋을 하나의 localStorage 키로 통합 관리해요.
페이지마다 3개의 프리셋(1, 2, 3)을 저장할 수 있어요.

```ts
type PresetNumber = 2 | 3 | 1
```

### ColumnPresetData

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `columnOrder` (필수) | `string[]` |  |  |
| `hiddenColumns` (필수) | `string[]` |  |  |
| `columnWidths` | `Record<string, number>` |  | 컬럼 키 → 픽셀 너비 매핑. 사용자가 헤더를 드래그해 조정한 너비가 프리셋별로 저장된다. 누락된 키는 컬럼 정의의 width / 자동 계산값을 따른다. |

### PagePresets

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `activePreset` (필수) | `PresetNumber` |  |  |
| `presets` (필수) | `{ 2: string[] \| ColumnPresetData \| null; 3: string[] \| ColumnPresetData \| null; 1: string[] \| ColumnPresetData \| null; }` |  |  |
