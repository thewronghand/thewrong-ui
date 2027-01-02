<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# 훅

화면 크기, 스크롤, 포커스, 무한 스크롤 등 화면 코드에서 쓰는 훅.

```tsx
import { useClickOutside, useMediaQuery, useIsMobile, MOBILE_MEDIA_QUERY } from "@thewrong/ui/hooks";
```

함께 설치할 패키지: `motion`, `@tanstack/react-virtual`

## 언제 어떻게 쓰나

- 이 진입점은 모든 훅을 한 번에 불러온다. `useBottomSheetDrag`는 `motion`, `useVirtualRows`는 `@tanstack/react-virtual`이 필요하다.
- `useAwaitableOverlay`를 쓸 때는 오버레이가 닫히는 모든 경로에서 취소를 알린다. 빠뜨리면 기다리는 Promise가 끝나지 않는다.

## 함수와 값

### useClickOutside

외부 클릭 감지 훅

특정 요소 외부를 클릭했을 때 핸들러를 실행해요.
모달, 드롭다운, 사이드바 등에서 사용할 수 있어요.
마우스, 터치, 펜 모두 누르는 순간(`pointerdown`)에 한 번 실행하고, 비활성 버튼을 눌러도 실행해요.

```ts
useClickOutside<T extends HTMLElement = HTMLElement>(ref: RefObject<T | null>, handler: (event: PointerEvent) => void, enabled?: boolean): void
```

```tsx
const ref = useRef<HTMLDivElement>(null);
useClickOutside(ref, () => {
  console.log("외부 클릭됨");
});
```

### useMediaQuery

미디어 쿼리 매칭 여부를 추적하는 훅.

서버와 `matchMedia`가 없는 테스트 환경에서는 false다.

```ts
useMediaQuery(query: string): boolean
```

```tsx
const isMobile = useMediaQuery("(max-width: 639px)");
```

### useIsMobile

화면 폭이 640px 미만인지. 라이브러리의 모바일 분기와 같은 기준이다.

```ts
useIsMobile(): boolean
```

### MOBILE_MEDIA_QUERY

Tailwind sm 브레이크포인트(640px) 미만 여부.
모바일 분기에 일관되게 사용.

```ts
MOBILE_MEDIA_QUERY: "(max-width: 639px)"
```

### useBottomSheetDrag

아래로 끌어 닫는 시트. `BottomSheet`가 쓰는 것과 같은 동작이며, 시트를 직접 만들 때 쓴다.

`sheetProps`는 시트인 `motion.div`에, `handleProps`는 손잡이에 펼친다. 손잡이에서만 끌기가 시작되므로 본문 스크롤과
다투지 않는다. 덜 끌고 놓으면 제자리로 돌아가고, 그 움직임은 테마를 따른다.

```ts
useBottomSheetDrag({ onDismiss, disabled }: UseBottomSheetDragArgs): { sheetProps: { drag: false | "y"; dragListener: boolean; dragControls: DragControls; dragConstraints: { top: number; bottom: number; }; dragElastic: { top: number; bottom: number; }; dragTransition: InertiaOptions | undefined; onDragEnd: (_: PointerEvent, info: PanInfo) => void; }; handleProps: { className: string; onPointerDown: (event: ReactPointerEvent) => void; onMouseDown: (event: ReactMouseEvent) => void; }; }
```

```tsx
const { sheetProps, handleProps } = useBottomSheetDrag({ onDismiss: () => setOpen(false) });

<motion.div {...sheetProps}>
  <div {...handleProps}>{handle}</div>
  {children}
</motion.div>
```

### useScrollLock

`enabled`가 true일 때 body 스크롤을 잠근다. 컴포넌트 언마운트 또는 enabled가
false로 바뀌면 자동 해제. 동시 잠금이 여러 개여도 마지막 해제 시점까지 유지된다.

```ts
useScrollLock(enabled: boolean): void
```

```tsx
useScrollLock(isModalOpen);
```

### useFocusTrap

열린 컨테이너 안에서 Tab 포커스를 순환하고 닫힐 때 이전 포커스를 복원한다.
Portal처럼 노드가 늦게 연결되면 `container`에 연결된 노드를 전달한다.
열리면 첫 tabbable에 포커스한다. 이미 내부에 포커스가 있으면 유지하고, 대상이 없으면 컨테이너 자체에 포커스한다.
`canTrap`은 중첩 오버레이에서 현재 트랩이 Tab을 처리할 수 있는지 판정한다.
닫힐 때 포커스가 컨테이너·부유 레이어 안이거나 body이면 열기 직전 요소로 복원하고,
소비자가 배경의 다른 요소로 옮겨 둔 포커스는 그대로 둔다. 컨테이너가 부모 dialog 안에 있고
열기 직전 요소가 그 부모 밖이면(부모와 함께 열린 서브뷰 등) 부모의 첫 tabbable로 복원한다.
겹친 컨테이너가 한꺼번에 닫히면 맨 아래 것을 열기 직전 요소로 복원한다.
`trapFocus`가 false여도 초기 포커스와 이 복원 규칙은 유지한다.
`cover`는 부모 dialog 시트의 일부만 덮는 서브뷰용이다. 덮는 요소를 전달하면 Tab 고리는
부모 시트에서 덮인 영역을 뺀 나머지(헤더·footer 등)와 컨테이너를 DOM 순서로 잇는다.
덮인 영역은 `cover`의 offsetParent(없으면 부모 요소)로 판정한다 — 절대 위치로 덮는 범위가
곧 그 기준 요소이기 때문이다.
부유 레이어는 `aria-controls`로 연결된 Floating UI 포털 또는 `data-focus-trap-layer`가
붙은 포털만 인정한다. 연결을 알 수 없는 포털의 Tab은 컨테이너로 돌아오므로 해당 포털에
표식을 붙이거나 `trapFocus: false`를 사용한다. 표식은 문서 전체에서 찾으므로 현재 트랩에
편입할 포털에만 붙인다. `role="dialog"` + `aria-modal="true"`인 포털(서드파티 다이얼로그 등)은
자기 트랩을 가진 별도 모달로 보고 표식이 있어도 편입하지 않는다 — 그 위에서 조작해야 하면
`trapFocus: false`를 사용한다.
가드 없는 부유 레이어(Popover·표식 포털)는 트리거 바로 뒤가 아닌 컨테이너의
모든 tabbable 뒤에 붙는다. 포털 DOM 위치와 무관하게 순환을 일정하게 하기 위해 트리거에서
Tab을 누르면 다음 필드로 가고, 패널은 한 바퀴의 마지막에 지난다. 열자마자 패널을 조작하려면
패널 안으로 바로 포커스를 옮기는 컴포넌트나 Select·DatePicker처럼 floating-ui 포커스 관리가 있는 패널을 쓴다.
액션 토스트가 top이면 트랩은 양보한다. 그동안에는 Tab이 컨테이너 밖으로 나갈 수 있다
(`backdrop: false` 알림성 토스트 포함).
Tab 이동으로 범위·편입 레이어·토스트 밖(배경, 서브뷰에 덮인 본문 등)에 떨어진 포커스는
진행 방향의 다음 고리 요소로 되돌린다 — 라디오 그룹·스크롤 컨테이너처럼 브라우저의 Tab 순서를
미리 알 수 없는 경로도 고리를 벗어나지 않게 하기 위해서다. Tab 키가 일으킨 이동(브라우저 UI로
나갔다 키보드로 돌아오는 경우 포함)에만 반응하고, 클릭·터치, 다른 키, 프로그램 `focus()`로 옮긴
포커스(Enter로 연 포털, 닫는 핸들러의 `focus()` 등)는 건드리지 않는다 — 연결·표식 없는 포털도
클릭하면 조작할 수 있다. 그 포털을 Tab으로도 오가야 하면 표식을 붙인다.
포커스가 있던 레이어나 토스트가 사라져 포커스가 body로 유실되면 연결 트리거, 컨테이너에서
마지막으로 포커스됐던 요소, 컨테이너 첫 tabbable 순으로 되돌린다. 포커스 이동 도중에는
잠시 body가 활성 요소가 되므로, 복구는 다음 태스크에서도 body일 때만 한다.

열려 있는 채로 내용이 바뀌어 포커스가 사라졌으면 돌려받은 `focusInside`로 다시 넣는다(안에 있으면 그대로 둔다).
닫히기를 기다리지 않고 바로 돌려줘야 하면 `restoreFocus`를 부른다.

```ts
useFocusTrap(container: HTMLElement | null, { enabled, canTrap, trapFocus, cover, initialFocus, fallbackFocus }: UseFocusTrapOptions): { focusInside: () => void; restoreFocus: () => void; }
```

```tsx
const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
useFocusTrap(sheet, { enabled: open });
return <div ref={setSheet} tabIndex={-1}>...</div>;
```

### useInfiniteScroll

IntersectionObserver로 스크롤 끝의 sentinel을 감지해 다음 데이터를 요청한다.
sentinel을 실제 스크롤 영역 끝에 렌더해야 감지되며, ref가 없으면 감시가 시작되지 않는다.
컨테이너를 쓰면 scrollElementRef를 지정하고, 뷰포트 스크롤이면 생략한다.

```ts
useInfiniteScroll(options: UseInfiniteScrollOptions): UseInfiniteScrollReturn
```

### useFillEmptyRows

컨테이너 잔여 공간만큼 빈 행을 채우기 위한 개수/높이를 계산한다.

`Table`(단순)과 `AccordionTable`(펼침 포함) 모두에서 동일한 측정 흐름을 공유하되,
측정 대상 행 셀렉터와 잔여 공간 계산 방식만 옵션으로 다르게 받는다.

```ts
useFillEmptyRows({ enabled, containerRef, theadRef, tbodyRef, excludeRowsSelector, remainingMode, observeTbody, deps, }: UseFillEmptyRowsOptions): UseFillEmptyRowsReturn
```

### useTableDragSelection

표의 다중 행을 드래그로 선택하거나 해제한다.

동작:
- mouseDown(row 인덱스 i): 드래그 시작. row의 현재 선택 상태를 뒤집은 값을 모드로 잡고, 그 row를 그 모드로 적용
- mouseEnter(row 인덱스 j): 드래그 중이면 [lastIndex, j] 범위의 모든 row를 모드와 다른 항목만 토글
- mouseUp/mouseLeave(window): 드래그 종료
- 드래그 중 컨테이너 상/하 edgeSize 안에 마우스가 들어오면 매 프레임 자동 스크롤

드래그 도중 데이터가 refetch 등으로 흔들려도 마지막 식별자(lastIdRef)를 기준으로 인덱스를 다시 찾아
어긋남 위험을 줄인다.

```ts
useTableDragSelection<T>({ rows, getRowId, isSelected, setSelected, enabled, scrollContainerRef, edgeSize, maxSpeed, }: UseTableDragSelectionOptions<T>): { onRowMouseDown: (index: number) => void; onRowMouseEnter: (index: number) => void; }
```

### useVirtualRows

행 수와 스크롤 요소로 가상 항목과 스페이서를 계산한다.
스크롤 영역에 고정 높이와 overflow가 필요하다. 고급 측정은 반환된 virtualizer를 사용한다.

```ts
useVirtualRows({ scrollElementRef, scrollElement, count, estimateSize, overscan, }: UseVirtualRowsOptions): UseVirtualRowsReturn
```

### useAwaitableOverlay

오버레이 응답을 Promise로 기다린다. 내용과 표시 방식은 호출부가 관리한다.
중복 open과 언마운트는 이전 요청을 cancel로 완료한다. ESC·백드롭 등 모든 닫기 경로에서
settle({ type: "cancel" })을 호출해야 열린 Promise가 남지 않는다.

```ts
useAwaitableOverlay<TResult = void>(): { isOpen: boolean; open: () => Promise<AwaitableOverlayResult<TResult>>; settle: (result: AwaitableOverlayResult<TResult>) => void; }
```

### useStepper

0부터 시작하는 단계 상태를 관리한다. 검증과 제출은 호출부에서 처리한다.
기본 이동은 한 단계로 제한되며 임의 이동이 필요하면 allowNonLinear를 켠다.

```ts
useStepper({ stepCount, initialStep, allowNonLinear, }: UseStepperOptions): StepperState
```

## 타입

### UseFocusTrapOptions

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `enabled` (필수) | `boolean` |  |  |
| `canTrap` | `() => boolean` |  |  |
| `trapFocus` | `boolean` |  |  |
| `cover` | `HTMLElement \| null` |  |  |
| `initialFocus` | `RefObject<HTMLElement \| null> \| false` |  | 열 때 지정한 컨테이너 내부 요소에 우선 포커스한다. `false`면 포커스를 옮기지 않는다. 사용자가 안으로 들어오면 들어오기 직전 요소를 기억했다가, 포커스가 안에 있는 채로 닫힐 때만 돌려준다. |
| `fallbackFocus` | `() => HTMLElement \| null` |  | 닫힐 때 열기 직전 요소가 없거나 포커스를 받지 못하면 대신 포커스할 요소를 준다. |

### UseInfiniteScrollOptions

```ts
type UseInfiniteScrollOptions = InfiniteScrollOptions | LegacyInfiniteScrollOptions
```

### UseInfiniteScrollReturn

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `sentinelRef` (필수) | `RefObject<HTMLDivElement \| null>` |  | 스크롤 영역 끝에 렌더할 감지 요소의 ref. |

### InfiniteScrollOptions

콜백과 스크롤 컨테이너 ref를 받는 범용 옵션.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `onLoadMore` (필수) | `() => void` |  |  |
| `hasMore` (필수) | `boolean` |  |  |
| `isFetching` (필수) | `boolean` |  |  |
| `scrollElementRef` | `RefObject<HTMLElement \| null>` |  | 없거나 current가 null이면 뷰포트에서 감지한다. |
| `enabled` | `boolean` |  | 감지 활성 여부. 기본 true. |
| `rootMarginPx` | `number` |  | 경계보다 일찍 감지할 거리(px). 새 API의 기본값은 120, 기존 API는 100. |

### LegacyInfiniteScrollOptions

기존 테이블 사용자와 호환되는 옵션.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `fetchNextPage` (필수) | `() => void` |  |  |
| `hasNextPage` (필수) | `boolean` |  |  |
| `isFetchingNextPage` (필수) | `boolean` |  |  |
| `scrollElement` | `HTMLElement \| null` |  |  |
| `threshold` | `number` |  | 기존 API에서 실제로 사용되지 않았던 값. 선제 감지는 rootMarginPx를 쓴다. |
| `enabled` | `boolean` |  | 감지 활성 여부. 기본 true. |
| `rootMarginPx` | `number` |  | 경계보다 일찍 감지할 거리(px). 새 API의 기본값은 120, 기존 API는 100. |

### UseFillEmptyRowsOptions

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `enabled` (필수) | `boolean` |  | 활성 여부. false면 빈 행 0으로 고정. |
| `containerRef` (필수) | `RefObject<HTMLElement \| null>` |  | 스크롤 컨테이너 ref — 가용 높이의 기준. |
| `theadRef` (필수) | `RefObject<HTMLElement \| null>` |  | thead ref — 헤더 높이만큼 가용 영역에서 제외. |
| `tbodyRef` (필수) | `RefObject<HTMLElement \| null>` |  | tbody ref — 평균 행 높이 측정 + 잔여 공간 계산. |
| `excludeRowsSelector` (필수) | `string` |  | 평균 행 높이 측정에서 제외할 행을 가리키는 CSS selector. 예: `"tr:not([data-empty-row])"`, `"tr:not([data-empty-row]):not([data-expanded-row])"` |
| `remainingMode` (필수) | `"sum-real-rows" \| "tbody-height"` |  | 잔여 공간 계산 방식. - `sum-real-rows`: 측정 대상 행들의 높이 합을 뺀다 (펼침 없는 단순 테이블). - `tbody-height`: 빈 행을 뺀 tbody 높이를 뺀다 (펼침 행이 있는 경우). |
| `observeTbody` | `boolean` | `false` | tbody 자체도 ResizeObserver로 감시할지. 펼침 토글 등 tbody 높이가 변하는 경우 true. |
| `deps` | `readonly unknown[]` |  | effect deps에 함께 묶을 추가 값들. data/visibleColumns 등 측정에 영향 주는 외부 값. **중요**: 호출처에서 안정 참조로 넘겨야 한다. 매 렌더마다 새 배열/객체가 들어오면 effect가 매 렌더 재구독되어 ResizeObserver가 반복 생성/해제된다. - 배열/객체: `useMemo`로 메모이즈 - 원시값(length, key 등): 그대로 전달 OK - 펼침 토글 등 DOM 변화는 `observeTbody` ResizeObserver가 잡으므로 deps에 두지 말 것. |

### UseFillEmptyRowsReturn

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `emptyRowCount` (필수) | `number` |  | 빈 행으로 채워야 할 개수. |
| `measuredRowHeight` (필수) | `number \| null` |  | 측정된 평균 행 높이(px). 빈 행의 height에 그대로 적용 가능. |

### UseTableDragSelectionOptions

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `rows` (필수) | `T[]` |  | 현재 표에 그려진 row들 (순서대로). |
| `getRowId` (필수) | `(row: T) => string \| number` |  | row의 안정 식별자. |
| `isSelected` (필수) | `(row: T) => boolean` |  | 어떤 row가 현재 선택되었는지 알려준다 — 드래그 시작 시 모드(check/uncheck)를 결정한다. |
| `setSelected` (필수) | `(row: T, next: boolean) => void` |  | 단일 row의 선택 상태를 next로 강제 설정. |
| `enabled` | `boolean` |  | 훅을 활성화할지 여부. false면 window 리스너를 등록하지 않는다. |
| `scrollContainerRef` | `RefObject<HTMLElement \| null>` |  | 자동 스크롤 컨테이너 ref (window 리스너 + 좌표 비교). |
| `edgeSize` | `number` |  | 자동 스크롤 트리거 영역(컨테이너 상/하단 px). 기본 60. |
| `maxSpeed` | `number` |  | 자동 스크롤 최대 속도(px/frame). 기본 14. |

### UseVirtualRowsOptions

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `scrollElementRef` (필수) | `RefObject<HTMLElement \| null>` |  | 스크롤 컨테이너 ref. null이면 스크롤 영역을 아직 측정할 수 없다. |
| `count` (필수) | `number` |  | 가상화할 행 수. |
| `scrollElement` | `HTMLElement \| null` |  | 기존 테이블의 직접 전달 요소. 없으면 scrollElementRef를 사용한다. |
| `estimateSize` | `number` | `48` | 예상 행 높이(px). 실제 행 높이와 다르면 virtualizer가 동적 보정한다. |
| `overscan` | `number` | `5` | 뷰포트 밖 미리 렌더할 행 수(위아래 각각). 스크롤이 빠를수록 높은 값이 유리하나, 과하면 DOM 노드 수 증가. |

### UseVirtualRowsReturn

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `virtualizer` (필수) | `Virtualizer<HTMLElement, Element, Key>` |  |  |
| `virtualItems` (필수) | `VirtualItem<Key>[]` |  | 현재 렌더해야 할 가상 행 목록. 각 아이템의 `index`로 원본 데이터 배열에 접근한다. |
| `totalSize` (필수) | `number` |  | 전체 스크롤 영역 높이(px). 스크롤 컨테이너 자식의 `height` 또는 `minHeight`에 적용한다. |
| `topSpacerHeight` (필수) | `number` |  | 첫 번째 가상 행 위의 빈 공간 높이(px). `<tr style={{ height: topSpacerHeight }} />` 또는 paddingTop에 사용. |
| `bottomSpacerHeight` (필수) | `number` |  | 마지막 가상 행 아래의 빈 공간 높이(px). `<tr style={{ height: bottomSpacerHeight }} />` 또는 paddingBottom에 사용. |

### AwaitableOverlayResult

```ts
type AwaitableOverlayResult = { type: "confirm"; value: TResult; } | { type: "cancel"; }
```

### UseStepperOptions

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `stepCount` (필수) | `number` |  |  |
| `initialStep` | `number` |  |  |
| `allowNonLinear` | `boolean` |  |  |

### StepperState

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `currentStep` (필수) | `number` |  |  |
| `direction` (필수) | `1 \| -1` |  |  |
| `canGoNext` (필수) | `boolean` |  |  |
| `canGoPrevious` (필수) | `boolean` |  |  |
| `next` (필수) | `() => void` |  |  |
| `previous` (필수) | `() => void` |  |  |
| `goTo` (필수) | `(step: number) => void` |  |  |
| `reset` (필수) | `() => void` |  |  |
