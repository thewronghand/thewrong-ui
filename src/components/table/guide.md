---
title: Table
category: 데이터
summary: 정렬·선택·컬럼 이동을 지원하는 테이블 모음
---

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
