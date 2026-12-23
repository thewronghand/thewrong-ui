# 변경 기록

## 0.16.0

### 새로 생긴 것

- 스크롤이 생기는 모든 자리와 `Textarea`의 스크롤바가 테마를 따른다. 표와 날짜 선택의 스크롤바도 같은 모양으로 맞췄다. Mac에서도 스크롤바가 항상 보인다.
- `--scrollbar-*` 토큰: 스크롤바의 굵기, 모서리, 색, 무늬를 테마에서 바꾼다.
- `ui-scrollbar` 클래스: 앱이 만든 스크롤 영역이나 페이지에 같은 스크롤바를 쓴다.

### `terminal`, `ink` 테마

- 스크롤바가 각진다. `terminal`은 점무늬 트랙 위에 막대를 그린다.

### 앱에서 바꿀 것

- 문서에 없던 내부 클래스 `scrollbar-table`과 `scrollbar-brand`를 지웠다. 앱에서 쓰고 있었다면 `ui-scrollbar`로 바꾼다.

## 0.15.0

### 새로 생긴 것

- `InfiniteTable`: 끝까지 내리면 다음 행을 불러오는 표. 화면에 보이는 행만 그린다.
- `MergedTable`: 이어진 행의 같은 값을 세로로 합쳐 보이는 표.
- 표의 `errorMessage`와 `onRetry`: 결과가 없는 것과 조회에 실패한 것을 구분하고 다시 시도 버튼을 보인다.
- `Table`, `PaginatedTable`의 `showHeaderFilters`와 컬럼의 `headerFilter`: 헤더 아래에 컬럼별 필터 행을 보인다.
- `columnGroups`의 `collapsible`: 컬럼 그룹을 첫 컬럼만 남기고 접는다. `collapsedGroupKeys`로 접힘을 직접 관리할 수 있다.
- `Table`의 `virtualized`, `scrollRef`, `scrollEndSlot`.

### 고친 것

- `Table`, `PaginatedTable`, `AccordionTable`에서 `sticky` 컬럼이 둘 이상이면 가로 스크롤할 때 서로 겹치던 것을 고쳤다. 이제 차례로 옆에 붙는다.
- `sticky` 컬럼이 고정된 동안 오른쪽 구분선이 사라지고 그 틈으로 뒤의 글자가 비치던 것을 고쳤다.
- `columnGroups`에 속한 컬럼의 `sticky`가 본문에만 적용돼 헤더와 어긋나던 것을 고쳤다. 그룹에 속한 컬럼은 고정되지 않는다.

## 0.14.0

### 새로 생긴 것

- `Drawer`의 `padding`: 본문 안쪽 여백. 기본은 지금처럼 여백이 없다.
- `--carousel-steps` 토큰: `Carousel`이 몇 번에 나눠 넘어갈지 정한다.
- 테마에서 고를 수 있는 자리 `toast`, `toast-icon`, `toast-message`.

### `terminal` 테마

- 토스트에 테두리가 생기고 아이콘 대신 `[ OK ]`, `[FAIL]`, `[INFO]`로 상태를 알린다. 한 줄씩 올라오고 닫으면 바로 사라진다. 확인 토스트에도 같은 테두리가 생긴다.
- 캐러셀이 여섯 번에 나눠 끊어지며 넘어간다.
- 달력에서 고른 날짜가 네모로 보인다.

### 고친 것

- 아이콘을 바꾼 테마(`terminal`, `ink`, `carrot`)에서 `Checkbox`의 체크를 풀어도 표시가 남던 것을 고쳤다.
- `terminal` 다크에서 `CheckboxGroup`과 `TableCheckbox`의 체크 표시가 어두워 보이지 않던 것을 고쳤다.
- `motion: "none"`인 테마에서 `Carousel`이 계속 부드럽게 넘어가던 것을 고쳤다.

## 0.13.0

### 새로 생긴 것

- `Icon`: 테마를 따르는 아이콘 컴포넌트. `<Icon name="play" size={16} />`
- `ICONS`에 아이콘 24개를 더했다: `archive`, `arrow-right`, `bell`, `bold`, `calendar-days`, `file-plus`, `file-text`, `folder`, `house`, `image`, `inbox`, `italic`, `link`, `mic`, `moon`, `package`, `paintbrush`, `pencil`, `share`, `sun`, `trash`, `truck`, `underline`, `users`.
- `createIcon`과 테마의 `appIcons`: 라이브러리에 없는 아이콘을 앱에서 등록하고, 테마마다 다른 그림을 넣는다.
- `pixelIcon`: `#`과 `.`으로 그린 도트 그림을 아이콘 SVG로 바꾼다.
- `--slider-*` 토큰: `Slider`와 `RangeSlider`의 트랙, 손잡이, 눈금의 모양을 테마에서 바꾼다.

### `terminal` 테마

- 슬라이더가 각진 트랙과 세로 막대 손잡이로 보인다. 남은 부분은 `Progress`와 같은 점무늬다.
- 레벨 미터의 칸, 물음표 도움말, 빈 화면의 아이콘 자리, 스켈레톤이 각진다.
- 로딩 표시가 부드럽게 돌지 않고 여덟 칸으로 끊어 돈다.
- 아이콘 67개를 모두 12칸 도트 그림으로 다시 그렸다.

`Timeline`을 빼면 다른 테마의 모양은 그대로다.

### 고친 것

- `carrot` 테마에서 `Timeline`의 아이콘 없는 점이 흰색이라 보이지 않던 것을 고쳤다. `timeline-marker` 이름표에 아이콘이 있을 때의 `icon` 상태가 생겼다.

### 앱에서 바꿀 것

꼭 바꿔야 하는 것은 없다. `terminal`을 쓰는 앱은 아래를 확인한다.

- 비활성 슬라이더의 트랙 색을 덮은 CSS(`.ui-slider:disabled::-webkit-slider-runnable-track` 등)를 지운다. 남겨 두면 채운 부분과 점무늬가 한 색으로 덮인다.
- `lucide-react`에서 직접 불러온 아이콘 가운데 `ICONS`에 있는 것은 `Icon`으로 바꾼다.
- `appIcons`에 위의 24개와 같은 이름을 쓸 수 없다. 0.13.0부터 라이브러리에 있는 이름이라, 그림을 바꾸려면 `icons`에 적는다.
- `ICONS`에 없는 아이콘은 `createIcon`으로 감싸고 `appIcons`에 도트 그림을 넣는다. 방법은 [테마 만들기](docs/components/theme.md)의 "앱의 아이콘도 바꾸기"에 있다.
