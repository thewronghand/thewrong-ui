<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Select

단일 선택 Select와 다중 선택 MultiSelect. 검색과 서버 검색 지원.

```tsx
import { Select, MultiSelect } from "@thewrong/ui/select";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 하나를 고르면 `Select`, 여러 개를 고르면 `MultiSelect`를 쓴다. 선택지가 두세 개면 `SegmentedControl`이나 `Radio`가 낫다.
- 입력해서 거르려면 `searchable`을 켠다. `onSearchChange`를 주면 클라이언트 필터가 꺼지고 호출부가 `options`를 갱신한다.
- 서버 검색이나 무한 스크롤에서는 고른 옵션을 `options` 맨 앞에 남겨 둔다. 없으면 열고 바로 Enter를 누를 때 값이 바뀌고, 맨 뒤에 두면 다음 쪽이 이어질 때 자리가 밀린다.
- `MultiSelect`의 서버 검색은 한 번 받은 옵션을 기억한다. 고른 값이 `options`에서 빠져도 값과 이름이 남고, 값은 고른 순서대로다. `options`로 받은 적이 없는 값은 지키지만 이름이 보이지 않으므로, 처음부터 고른 값의 옵션도 `options`에 넣는다.
- 비울 수 없는 칸이면 `clearable`을 켜지 않는다. X도 없고 Backspace와 Delete로도 지워지지 않는다.
- 바깥 폭은 `containerProps={{ className: "w-40" }}`로 정한다. 폭이 내용에 꼭 맞춰지는 자리(늘어나지 않는 flex 칸 등)에서는 `MultiSelect`가 개수 글보다 긴 이름을 개수로 보인다. 이름을 보이려면 폭을 정한다.
- 접근성 이름은 `aria-labelledby`, `aria-label`, `label` 순으로 쓴다. 보이는 라벨이 있으면 이름에 그 글자를 포함한다.
- 옵션의 `action`과 `status`는 `Select`만 그린다.
- `labelMode="floating"`은 box 모양에서만 쓴다. 이때 `className`은 트리거가 아니라 바깥 틀에 붙는다.

## Select

단일 선택 Select. floating-ui 기반으로 트리거 폭과 패널 폭이 정합되며 a11y 표준 키보드 동작을 갖춘다.

- 트리거 외관(슬롯/사이즈/variant)은 Input과 동일 토큰을 공유.
- searchable: 옵션 안 검색 input. `onSearchChange` 제공 시 외부 검색(서버), 미제공 시 클라이언트 필터.
- 열면 고른 값에서 시작하고 그 옵션이 보이게 스크롤한다. 값이 없거나 비활성이면 고를 수 있는 첫 옵션에서 시작한다.
  시작 위치는 열 때 한 번만 정하므로 열린 동안 옵션이 뒤에 추가돼도 옮긴 위치를 유지한다.
- description/trailing은 옵션 리스트에서만 노출 — 트리거에는 label만.
- 옵션의 `action`: 항목 우측 아이콘 버튼. 눌러도 선택·닫힘이 일어나지 않고, 키보드는 활성 옵션에서 Shift+Enter
  (활성 행에 `⇧↵` 힌트). 버튼은 포인터 전용이고 보조기술에는 옵션 설명·`aria-keyshortcuts`로 노출한다(listbox는 option만 담는다).
- 옵션의 `status`: 액션 자리의 상태 표시(예: 설치 진행 "37%").

```tsx
<Select
  options={[{ value: "kr", label: "한국" }]}
  value={value}
  onValueChange={setValue}
  placeholder="국가 선택"
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `options` (필수) | `SelectOption[]` |  | 선택 옵션 목록. |
| `value` (필수) | `string` |  | 선택된 값. 제어 컴포넌트로 사용. 빈 문자열이면 placeholder 노출. 패널은 이 값의 옵션에서 시작한다. `options`에 이 값이 없으면(외부 검색·무한스크롤로 아직 못 받은 경우) 첫 옵션에서 시작해, 키보드로 열고 바로 Enter를 누르면 값이 바뀐다. 고른 옵션을 `options`에 보존하되 맨 앞에 둔다 — 맨 뒤에 두면 다음 쪽이 이어질 때 자리가 밀려 활성 위치가 다른 옵션을 가리킨다. 나중에 받은 쪽에 같은 옵션이 있으면 맨 앞 것을 두고 뒤쪽 것을 뺀다. |
| `label` | `string` |  | Select 필드의 상단의 라벨 |
| `aria-describedby` | `string` |  | 추가로 연결할 설명 요소의 id. `help`와 `FieldMessage`는 자동으로 연결된다. |
| `aria-label` | `string` |  | 트리거의 접근성 이름. 명시된 aria 속성은 시각 label보다 우선한다. 보이는 라벨이 있으면 그 텍스트를 포함한다(WCAG 2.5.3). |
| `aria-labelledby` | `string` |  | 참조한 요소로 접근성 이름을 지정한다. aria-label보다 우선하며 보이는 라벨 텍스트를 포함해야 한다. |
| `disabled` | `boolean` | `false` | Select 필드의 비활성화 여부 |
| `variant` | `"big" \| "line" \| "box" \| "hero"` | `"box"` | Select 필드의 모양 |
| `size` | `"small" \| "mini" \| "medium" \| "large"` | `"medium"` | Select 필드의 크기 |
| `trailingIcon` | `ReactNode` |  | 우측 트레일링 아이콘 (lucide-react 등). suffix 다음, clearable 앞. |
| `placeholder` | `string` | `"Select"` | placeholder 텍스트 (첫 번째 옵션의 라벨로 표시) |
| `hasError` | `boolean` | `false` | Select 필드의 에러 여부 |
| `clearable` | `boolean` | `false` | 값이 있을 때 우측에 X 버튼(CircleX)을 노출. 클릭 시 onValueChange로 빈 값을 emit. disabled에서는 노출하지 않는다. trailingIcon 다음, badge 앞. 닫힌 칸에서 Backspace와 Delete로도 비운다. 끄면 키보드로도 비울 수 없다. |
| `badge` | `ReactNode` |  | chevron 바로 앞에 표시할 뱃지/라벨 ReactNode. |
| `help` | `ReactNode` |  | Select 필드의 하단의 도움말 |
| `containerProps` | `Omit<DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">` |  | 컨테이너의 추가 props. className은 기본 클래스와 병합한다(예: { className: "w-40" }). |
| `labelOption` | `"appear" \| "sustain"` | `"appear"` | label 표시 방식 'appear': value가 있을 때만 label이 보여요 'sustain': 항상 label이 보여요 |
| `labelMode` | `"floating"` |  | 라벨 모드. `"floating"`이면 라벨이 필드 안(placeholder 자리)에 있다가 값이 있거나 포커스·열림이면 위 테두리의 노치(테두리가 끊긴 틈)로 작게 떠오른다. 필드 위 라벨 줄이 없어 세로 공간을 아낀다. - 이 모드에서는 `labelOption`을 보지 않는다(필드 위 라벨을 따로 그리지 않음). `<label for>` 연결은 같다. - 라벨이 placeholder 자리를 대신하므로 placeholder는 떠오른 뒤(포커스·열림이고 값이 없을 때)에만 보인다. - 노치는 테두리를 끊어 만들므로 필드 바깥 배경색과 무관하다(배경 띠를 깔지 않는다). - 쉬는 라벨은 트리거 텍스트 영역 폭까지만 쓰고 넘치면 말줄임한다(suffix·trailingIcon·badge·clearable과 겹치지 않게 폭을 잰다). 긴 라벨은 떠오른 뒤 온전히 보인다. - **box variant 전용** — line/big/hero는 테두리 모양이 달라 노치를 만들 수 없으므로 무시하고 `labelOption`대로 그린다. - 떠오른 라벨은 노치가 위 테두리에 걸치므로 필드 위로 약 7px(라벨 줄 상자 기준) 나온다. `overflow-hidden` 부모 안에 두면 잘리므로 필드 위에 그만큼 여백(예: 부모 `pt-2`)을 둔다. - Select에는 `readOnly`가 없다. - 이 모드에서 `className`은 트리거가 아니라 노치 프레임에 붙는다(`className` 참고). - `Select`·`MultiSelect`가 같은 계약을 쓴다. |
| `floatingLabelFilled` | `boolean` | `false` | 플로팅 라벨이 떠올랐을 때 비활성 필드라면 라벨 뒤를 필드색(`bg-bg-disabled`)으로 채워 탭처럼 보이게 한다. 기본은 채우지 않는다(노치만). 비활성일 때만 채운다. |
| `suffix` | `string` |  | 트리거 텍스트 뒤에 붙는 단위 텍스트 (예: "원"). chevron 앞쪽 슬롯의 가장 좌측. |
| `containerRef` | `Ref<HTMLDivElement>` |  | 컨테이너의 ref |
| `data-testid` | `string` |  | 테스트 ID (data-testid) |
| `onValueChange` | `(value: string) => void` |  | 값 변경 콜백. clearable로 비울 때도 빈 문자열로 호출. |
| `panelClassName` | `string` | `""` | 드롭다운 패널 추가 className. 긴 라벨이 패널을 뷰포트 밖으로 밀어내지 않도록 인라인 maxWidth가 패널 폭을 `max(트리거 폭, min(가용 폭, 420px))`로 제한하므로 `max-w-*`/`min-w-*`로 이 범위를 넘길 수 없다. 범위 안에서는 `w-*`로 지정하고, 더 큰 폭이 필요하면 트리거 폭을 조정한다. |
| `className` | `string` | `""` | 트리거 추가 className. `labelMode="floating"`(box variant)이면 트리거가 아니라 노치 프레임(필드 외관·테두리를 그리는 바깥 요소)에 붙는다 — 이 모드에서는 필드 외관(높이·배경·테두리)을 프레임이 갖고 트리거는 그 안을 채우는 영역이기 때문이다. 제약: 좌우 안쪽 여백은 트리거가 갖고 프레임은 `px-0`이라, 여기에 `px-*`를 주면 트리거 글자만 밀리고 절대 위치인 쉬는 라벨은 그대로여서 라벨과 값 위치가 어긋난다. `w-*`·`m*-*`는 프레임에만 걸려 라벨·help를 담은 컨테이너와 폭이 갈린다. 대안: 폭·바깥 여백 조정은 `containerProps.className`을 쓴다. |
| `id` | `string` |  | id (label htmlFor 연결용). |
| `name` | `string` |  | name (form 제출용 hidden input). |
| `open` | `boolean` |  | 지정하면 드롭다운 열림 상태를 제어한다. 생략하면 내부 상태를 사용한다. |
| `onOpenChange` | `(open: boolean) => void` |  | 드롭다운 열기·닫기 요청을 전달한다. open을 제어할 때는 이 값으로 상태를 갱신한다. |
| `searchable` | `boolean` | `false` | 트리거에 직접 입력해 옵션을 거른다. |
| `searchPlaceholder` | `string` | `"Search…"` | 트리거 input의 검색 placeholder. selected 있을 때 fallback으로 노출. |
| `onSearchChange` | `(query: string) => void` |  | 외부 검색(서버) 콜백. 제공 시 클라이언트 필터를 끄고 입력만 외부에 전달. |
| `isSearchLoading` | `boolean` | `false` | 외부 검색 로딩 상태. true면 트리거 우측에 스피너 + 무한스크롤 sentinel 동작 가드. |
| `onLoadMore` | `() => void` |  | 무한스크롤: 옵션 패널 끝에 도달하면 호출. 호출부가 다음 페이지 fetch + options append. `hasMore=true`일 때만 sentinel이 활성화되며, `isSearchLoading` 상태에서는 중복 호출 안 함. |
| `hasMore` | `boolean` | `false` | 무한스크롤: 더 가져올 페이지가 있는지. true일 때만 sentinel 노출. |
| `searchDebounceMs` | `number \| false` | `300` | `onSearchChange` 호출 디바운스 (ms). 0 또는 false면 즉시 호출. 클라이언트 필터(`onSearchChange` 미제공)에는 영향 없음. |
| `openOnFocus` | `boolean` | `false` | searchable 입력에 포커스만 해도 패널을 연다. |
| `validateSearchQuery` | `(query: string) => boolean` |  | searchable 입력의 다음 검색어를 검사한다. false면 검색어와 검색 콜백에 반영하지 않는다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## MultiSelect

다중 선택 Select. 옵션 리스트에 체크박스를 표시하고 토글 방식으로 동작.
트리거/패널/슬롯/사이즈 정합은 단일 `Select`와 동일.

- searchable: 옵션 안 검색. `onSearchChange` 제공 시 외부 검색.
- value는 string[]. options 순서를 보존해 emit. 외부 검색에서는 고른 순서.
- 트리거에는 라벨을 콤마로 연결 — 길어지면 `formatTrigger`로 커스텀.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `options` (필수) | `SelectOption[]` |  | 선택 옵션 목록. |
| `value` (필수) | `string[]` |  | 선택된 값들. 빈 배열이면 placeholder 노출. |
| `label` | `string` |  | Select 필드의 상단의 라벨 |
| `aria-describedby` | `string` |  | 추가로 연결할 설명 요소의 id. `help`와 `FieldMessage`는 자동으로 연결된다. |
| `aria-label` | `string` |  | 트리거의 접근성 이름. 명시된 aria 속성은 시각 label보다 우선한다. 보이는 라벨이 있으면 그 텍스트를 포함한다(WCAG 2.5.3). |
| `aria-labelledby` | `string` |  | 참조한 요소로 접근성 이름을 지정한다. aria-label보다 우선하며 보이는 라벨 텍스트를 포함해야 한다. |
| `disabled` | `boolean` | `false` | Select 필드의 비활성화 여부 |
| `variant` | `"big" \| "line" \| "box" \| "hero"` | `"box"` | Select 필드의 모양 |
| `size` | `"small" \| "mini" \| "medium" \| "large"` | `"medium"` | Select 필드의 크기 |
| `trailingIcon` | `ReactNode` |  | 우측 트레일링 아이콘 (lucide-react 등). suffix 다음, clearable 앞. |
| `placeholder` | `string` | `"Select"` | placeholder 텍스트 (첫 번째 옵션의 라벨로 표시) |
| `hasError` | `boolean` | `false` | Select 필드의 에러 여부 |
| `clearable` | `boolean` | `false` | 값이 있을 때 우측에 X 버튼(CircleX)을 노출. 클릭 시 onValueChange로 빈 값을 emit. disabled에서는 노출하지 않는다. trailingIcon 다음, badge 앞. 닫힌 칸에서 Backspace와 Delete로도 비운다. 끄면 키보드로도 비울 수 없다. |
| `badge` | `ReactNode` |  | chevron 바로 앞에 표시할 뱃지/라벨 ReactNode. |
| `help` | `ReactNode` |  | Select 필드의 하단의 도움말 |
| `containerProps` | `Omit<DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">` |  | 컨테이너의 추가 props. className은 기본 클래스와 병합한다(예: { className: "w-40" }). |
| `labelOption` | `"appear" \| "sustain"` | `"appear"` | label 표시 방식 'appear': value가 있을 때만 label이 보여요 'sustain': 항상 label이 보여요 |
| `labelMode` | `"floating"` |  | 라벨 모드. `"floating"`이면 라벨이 필드 안(placeholder 자리)에 있다가 값이 있거나 포커스·열림이면 위 테두리의 노치(테두리가 끊긴 틈)로 작게 떠오른다. 필드 위 라벨 줄이 없어 세로 공간을 아낀다. - 이 모드에서는 `labelOption`을 보지 않는다(필드 위 라벨을 따로 그리지 않음). `<label for>` 연결은 같다. - 라벨이 placeholder 자리를 대신하므로 placeholder는 떠오른 뒤(포커스·열림이고 값이 없을 때)에만 보인다. - 노치는 테두리를 끊어 만들므로 필드 바깥 배경색과 무관하다(배경 띠를 깔지 않는다). - 쉬는 라벨은 트리거 텍스트 영역 폭까지만 쓰고 넘치면 말줄임한다(suffix·trailingIcon·badge·clearable과 겹치지 않게 폭을 잰다). 긴 라벨은 떠오른 뒤 온전히 보인다. - **box variant 전용** — line/big/hero는 테두리 모양이 달라 노치를 만들 수 없으므로 무시하고 `labelOption`대로 그린다. - 떠오른 라벨은 노치가 위 테두리에 걸치므로 필드 위로 약 7px(라벨 줄 상자 기준) 나온다. `overflow-hidden` 부모 안에 두면 잘리므로 필드 위에 그만큼 여백(예: 부모 `pt-2`)을 둔다. - Select에는 `readOnly`가 없다. - 이 모드에서 `className`은 트리거가 아니라 노치 프레임에 붙는다(`className` 참고). - `Select`·`MultiSelect`가 같은 계약을 쓴다. |
| `floatingLabelFilled` | `boolean` | `false` | 플로팅 라벨이 떠올랐을 때 비활성 필드라면 라벨 뒤를 필드색(`bg-bg-disabled`)으로 채워 탭처럼 보이게 한다. 기본은 채우지 않는다(노치만). 비활성일 때만 채운다. |
| `suffix` | `string` |  | 트리거 텍스트 뒤에 붙는 단위 텍스트 (예: "원"). chevron 앞쪽 슬롯의 가장 좌측. |
| `containerRef` | `Ref<HTMLDivElement>` |  | 컨테이너의 ref |
| `data-testid` | `string` |  | 테스트 ID (data-testid) |
| `onValueChange` | `(values: string[]) => void` |  | 값 변경 콜백. options 순서를 보존한 배열로 전달. 서버 검색(`onSearchChange`)에서는 고른 순서대로이고, options에서 빠진 값도 남는다. |
| `className` | `string` | `""` | 트리거 추가 className. `labelMode="floating"`(box variant)이면 트리거가 아니라 노치 프레임(필드 외관·테두리를 그리는 바깥 요소)에 붙는다 — 이 모드에서는 필드 외관(높이·배경·테두리)을 프레임이 갖고 트리거는 그 안을 채우는 영역이기 때문이다. 제약: 좌우 안쪽 여백은 트리거가 갖고 프레임은 `px-0`이라, 여기에 `px-*`를 주면 트리거 글자만 밀리고 절대 위치인 쉬는 라벨은 그대로여서 라벨과 값 위치가 어긋난다. `w-*`·`m*-*`는 프레임에만 걸려 라벨·help를 담은 컨테이너와 폭이 갈린다. 대안: 폭·바깥 여백 조정은 `containerProps.className`을 쓴다. |
| `panelClassName` | `string` | `""` | 드롭다운 패널 추가 className. 긴 라벨이 패널을 뷰포트 밖으로 밀어내지 않도록 인라인 maxWidth가 패널 폭을 `max(트리거 폭, min(가용 폭, 420px))`로 제한하므로 `max-w-*`/`min-w-*`로 이 범위를 넘길 수 없다. 범위 안에서는 `w-*`로 지정하고, 더 큰 폭이 필요하면 트리거 폭을 조정한다. |
| `formatTrigger` | `(selectedOptions: SelectOption[]) => string` |  | 트리거에 보여줄 풀 텍스트 포맷터. 기본은 라벨을 콤마로 연결. 폭이 부족하면 자동으로 `formatCollapsed`로 폴백 (`disableAutoCollapse`로 끄기 가능). |
| `formatCollapsed` | `(selectedOptions: SelectOption[]) => string` |  | 폭 부족 시 폴백 텍스트 포맷터. 기본은 `${count} selected`. 호출부 사용 예: `(sel) => sel.length > 0 ? `${sel.length}건 선택` : ""` |
| `disableAutoCollapse` | `boolean` | `false` | 트리거 폭에 풀 텍스트가 안 들어갈 때 자동으로 `formatCollapsed`로 전환하는 동작 비활성화. 항상 풀 텍스트 + truncate ellipsis로 보고 싶을 때. 전환이 켜져 있으면, 폭이 내용에 꼭 맞춰지는 자리(늘어나지 않는 flex 칸 등)에서는 개수 글보다 긴 이름이 개수로 보인다. 긴 이름이 옆 칸을 밀어내지 않게 하기 위해서다. 그런 자리에서 이름을 모두 보이려면 `containerProps.className`으로 폭을 정한다. |
| `showSelectAll` | `boolean` | `false` | 패널 상단에 "전체 선택/해제" 토글 버튼 노출. searchable 모드에서는 검색 결과(`filteredOptions`) 기준으로 동작. disabled 옵션은 자동 제외. |
| `id` | `string` |  | id (label htmlFor 연결용). |
| `name` | `string` |  | name (form 제출용 hidden input. CSV 직렬화). |
| `searchable` | `boolean` | `false` | 패널 위에 검색칸을 두고 옵션을 거른다. |
| `searchPlaceholder` | `string` | `"Search…"` | 패널 검색 input placeholder. |
| `onSearchChange` | `(query: string) => void` |  | 외부 검색(서버) 콜백. 제공 시 클라이언트 필터를 끄고 입력만 외부에 전달. 마운트 시점에는 호출되지 않으며, 한 번 열렸다 닫힐 때 빈 문자열로 호출된다. 초기 옵션은 소비자가 직접 불러온다. |
| `isSearchLoading` | `boolean` | `false` | 외부 검색 로딩 상태. 패널 검색 input 옆 LoadingDots. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `select` | `variant:box \| line \| big \| hero`, `size:mini \| small \| medium \| large`, `multiple`, `open`, `invalid`, `disabled`, `floating` |
| `select-label` |  |
| `select-help` |  |
| `select-panel` | `side:top \| right \| bottom \| left`, `closing` |
| `select-list` | `gliding` |
| `select-option` | `active`, `selected`, `disabled` |

## 타입

### SelectTriggerRef

ref 타입은 trigger element를 가리킨다. searchable=false면 button, searchable=true면 input.
외부에서 보통 `.focus()` 정도만 사용하므로 union으로 정직하게 노출.

```ts
type SelectTriggerRef = HTMLButtonElement | HTMLInputElement
```

### SelectOption

Select Option 타입

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string \| number` |  |  |
| `label` (필수) | `string` |  |  |
| `description` | `string` |  | 라벨 아래에 작게 표시되는 보조 설명. 두 줄 옵션이 필요할 때 사용. 트리거(닫힌 상태)에는 노출되지 않고 드롭다운 옵션 리스트에서만 보인다. |
| `trailing` | `string` |  | 라벨 우측에 작게 표시되는 보조 정보. 잔고/금액 등 정렬해서 보여주고 싶을 때. 트리거에는 노출되지 않고 드롭다운 옵션 리스트에서만 보인다. |
| `disabled` | `boolean` |  |  |
| `status` | `ReactNode` |  | 항목 액션 자리의 상태 표시(예: 설치 진행 "37%", 스피너+텍스트). 옵션 우측 끝, `action` 버튼과 같은 자리에 그린다. **`Select`만 그린다** — `MultiSelect`·`SearchBoxFloatingSelect`·`SearchBoxMultiSelect`는 무시한다. - 옵션의 접근성 이름에 포함되므로 읽을 수 있는 텍스트를 담는다(아이콘만 넣으면 이름에 안 들어간다). - 옵션 안은 표현용 영역이라 버튼·링크 같은 상호작용 요소는 넣지 않는다 — 항목 안 버튼은 `action`을 쓴다. - 진행 중에는 `action`을 빼고 `status`만 둔다(둘 다 주면 status 뒤에 버튼이 붙는다). - 값이 바뀌어도 스크린리더가 자동으로 읽지 않는다. 진행률 변화 낭독(live region)은 소비자 몫이다. - `trailing`(string)과 별도 필드인 이유: `trailing`을 ReactNode로 넓히면 그 값을 읽는 소비자 (예: MultiSelect `formatTrigger`에서 문자열로 쓰는 코드)에 타입 breaking이 되므로 새 필드로 둔다. |
| `action` | `SelectOptionAction` |  | 항목 액션 — 옵션 우측 끝의 아이콘 버튼(예: 미설치 모델의 "설치"). **`Select`만 그린다** — `MultiSelect`·`SearchBoxFloatingSelect`·`SearchBoxMultiSelect`는 무시한다. - 버튼을 눌러도(마우스·터치) 항목 선택·목록 닫힘·포커스 이동이 일어나지 않고 `onAction`만 실행된다. 목록은 열린 채 남는다. - `disabled` 옵션에서도 액션은 동작한다. 실행 가능한 액션이 있으면 키보드 탐색에서도 건너뛰지 않는다(액션에 닿게 하기 위해). - 키보드: 활성 옵션에서 `Shift+Enter`로 실행한다. 실행 가능할 때만 옵션에 `aria-keyshortcuts`가 붙고, 설명(라벨+단축키)이 `aria-describedby`로 연결된다. 시각적으로는 활성 행에만 `⇧↵` 힌트가 보인다. - 버튼 자체는 포인터 전용(포커스 불가 요소 + `aria-hidden`)이다 — listbox는 option만 담고, option 안의 포커스 가능 요소는 nested-interactive가 되므로 키보드·보조기술은 옵션 설명 + 단축키로 접근한다. 단축키 대신 버튼에 직접 포커스해야 한다면 listbox가 아니라 grid 패턴이 필요하다 — 이 Select의 범위 밖이므로 그런 화면은 목록 밖(예: 옵션 선택 후 별도 버튼)에 액션을 둔다. - 진행 상태는 `action`을 빼고 같은 자리의 `status`(예: "37%")로 보여준다. |

### SelectOptionAction

Select 옵션의 항목 액션. 자세한 동작 정책은 `SelectOption.action` 참고.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `string` |  | 액션 이름. 툴팁(title)과 옵션의 접근성 설명에 쓰인다. 예: "설치" |
| `icon` (필수) | `ReactNode` |  | 버튼에 그릴 아이콘(lucide-react 등). 장식으로 취급한다. |
| `onAction` (필수) | `() => void` |  | 버튼 클릭 또는 활성 옵션에서 Shift+Enter 시 호출된다. |
| `disabled` | `boolean` | `false` | 액션만 비활성화한다. 옵션 자체의 disabled와 독립이다. |
