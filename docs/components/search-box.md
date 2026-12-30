<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# SearchBox

필드 배열로 만드는 목록 검색 영역.

```tsx
import { SearchBox, parseSearchValues, parseMultiSelectValue, parseDateRangeValue } from "@thewrong/ui/search-box";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`, `react-hot-toast`, `date-fns`

## 언제 어떻게 쓰나

- 목록 위 검색 조건에 쓴다. `fields` 배열로 글자, 단일·다중 선택, 날짜와 기간을 섞는다.
- 값은 URL 쿼리에 그대로 넣을 수 있는 문자열이다. 읽을 때는 `parseSearchValues`와 `parseDateRangeValue`를 쓴다.
- 불러오는 동안 `isSubmitting`을 주면 검색 버튼이 막혀 같은 요청을 두 번 보내지 않는다.

## SearchBox

공용 검색박스.

동작 요약:
- 입력 즉시 검색 X — [검색]/Enter/[적용](모바일 시트) 시점에만 commit
- select 활성값만 칩으로 표시
- 데스크톱: 페이지 배경 위에 투명하게 떠 있는 플로팅 라벨 필드 + 우측 액션 버튼
- 모바일: 헤더 없이 우측 [초기화][검색][필터] 아이콘 3개만. 필터 클릭 시 바텀시트로 본체 표시.
  바텀시트 안에서 입력 후 [적용]을 눌러야 commit (시트 외부 클릭/닫기는 입력 폐기).

페이지에서는 `fields` 배열만 정의해서 넘기고, draft 관리는 SearchBox 내부가 담당.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `fields` (필수) | `readonly SearchField[]` |  | 호출부가 `as const satisfies readonly SearchField[]` 패턴을 쓰면 parseSearchValues가 타입을 정확히 추론하므로 readonly 시그니처로 받는다. |
| `values` (필수) | `SearchValues` |  | 외부에서 적용된 값. 초기값 + 외부에서 강제 변경(예: URL 동기화) 시 반영. |
| `onSearch` (필수) | `(next: SearchValues) => void` |  | [검색] 또는 Enter로 commit. |
| `onClear` | `() => void` |  | [초기화]. 미지정 시 빈 객체로 onSearch 호출. |
| `isSubmitting` | `boolean` | `false` | 검색 요청 진행 중 — 검색 버튼 비활성화 + Enter/submit no-op. |
| `exactMatch` | `{ value: boolean; onChange: (next: boolean) => void; }` |  | "완전일치" 옵션 — 지정하면 검색/초기화 좌측에 토글 노출. value/onChange 같이 받는다. |
| `className` | `string` | `""` | className for outer wrapper. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `search-box` |  |
| `search-box-chip` |  |
| `search-box-field` | `active` |
| `search-box-panel` | `side:top \| right \| bottom \| left` |
| `search-box-option` | `selected` |

## 함수와 값

### parseSearchValues

SearchValues 전체를 fields 정의 기준으로 파싱.

```ts
parseSearchValues<const TFields extends readonly SearchField[]>(fields: TFields, values: SearchValues): ParsedSearchValues<TFields>
```

```ts
const SEARCH_FIELDS = [
  { type: "text", key: "name", label: "이름" },
  { type: "multiSelect", key: "type", label: "유형", options: [...] },
] as const satisfies readonly SearchField[];

const parsed = parseSearchValues(SEARCH_FIELDS, search);
//   ^? { name: string; type: string[] }

// 그대로 axios에 전달 — split 보일러플레이트 없음.
useApiQuery({ params: { name: parsed.name || undefined, type: parsed.type } });
```

### parseMultiSelectValue

multiSelect의 CSV 값을 array로 변환. 빈 값이면 `[]`.

SearchBox의 CSV 직렬화는 `Record<string, string>` 시그니처/URL 호환을 위한 내부 표현이고,
호출부는 array가 필요. 이 헬퍼로 매번 split 보일러플레이트를 줄인다.

```ts
parseMultiSelectValue(value: string | undefined): string[]
```

### parseDateRangeValue

SearchValues 문자열 → { from, to }

```ts
parseDateRangeValue(raw: string | undefined): DateRangeValue
```

### serializeDateRangeValue

양쪽 모두 빈 값이면 빈 문자열 (URL에서 자동 제거되도록).

```ts
serializeDateRangeValue(from: string, to: string): string
```

### DEFAULT_DATE_RANGE_PRESETS

기본 4종 프리셋 — 전일 / 당일 / 당월 / 전월. 호출 시점의 날짜 기준으로 계산. 글은 `LocaleProvider`를 따른다.

```ts
DEFAULT_DATE_RANGE_PRESETS: DateRangePreset[]
```

### getTodayDateRange

당일 from/to. 페이지 진입 시 기본 range로 사용.

```ts
getTodayDateRange(): { from: string; to: string; }
```

### getTodayDateRangeValue

"from~to" CSV 형태의 당일 SearchValues 값.

```ts
getTodayDateRangeValue(): string
```

## 타입

### DateRangeValue

dateRange 필드 직렬화 헬퍼.

SearchValues는 평면 `Record<string, string>`이라 from/to 두 값을 단일 키에 묶어야 한다.
형식: `"from~to"`. 한쪽만 있어도 OK (`"~2026-05-06"`, `"2026-05-01~"`).
빈 문자열은 미입력.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `from` (필수) | `string` |  |  |
| `to` (필수) | `string` |  |  |

### SearchField

검색 필드 정의 — discriminated union. 새 타입은 여기에 추가.

```ts
type SearchField = SearchFieldText | SearchFieldSelect | SearchFieldMultiSelect | SearchFieldDateRange | SearchFieldDateSingle | SearchFieldMonth
```

### SearchFieldText

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` (필수) | `"text"` |  |  |
| `key` (필수) | `string` |  | 결과 객체의 키. |
| `label` (필수) | `string` |  | 라벨 — 칩에서 prefix로 사용 가능. |
| `placeholder` | `string` |  | placeholder. 미지정 시 label. |
| `inputMode` | `"text" \| "numeric"` |  |  |
| `className` | `string` |  | 폼 영역에서의 폭. 미지정 시 자동(grid) 분배. 단위는 tailwind w-* 또는 임의 className. |
| `hidden` | `boolean` |  | true면 입력 UI/칩/parse/state 모든 곳에서 제외 — 권한 기반 가시성 분기에 사용. |

### SearchFieldSelect

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` (필수) | `"select"` |  |  |
| `options` (필수) | `SelectOption[]` |  |  |
| `key` (필수) | `string` |  | 결과 객체의 키. |
| `label` (필수) | `string` |  | 라벨 — 칩에서 prefix로 사용 가능. |
| `placeholder` | `string` |  | placeholder(첫 옵션 자동 생성용). 미지정 시 "{label} 전체". |
| `className` | `string` |  | 폼 영역에서의 폭. 미지정 시 자동(grid) 분배. 단위는 tailwind w-* 또는 임의 className. |
| `hidden` | `boolean` |  | true면 입력 UI/칩/parse/state 모든 곳에서 제외 — 권한 기반 가시성 분기에 사용. |

### SearchFieldMultiSelect

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` (필수) | `"multiSelect"` |  |  |
| `options` (필수) | `SelectOption[]` |  |  |
| `key` (필수) | `string` |  | 결과 객체의 키. |
| `label` (필수) | `string` |  | 라벨 — 칩에서 prefix로 사용 가능. |
| `placeholder` | `string` |  | placeholder. 미지정 시 "{label} 선택". |
| `className` | `string` |  | 폼 영역에서의 폭. 미지정 시 자동(grid) 분배. 단위는 tailwind w-* 또는 임의 className. |
| `hidden` | `boolean` |  | true면 입력 UI/칩/parse/state 모든 곳에서 제외 — 권한 기반 가시성 분기에 사용. |

### SearchFieldDateRange

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` (필수) | `"dateRange"` |  |  |
| `key` (필수) | `string` |  | 결과 객체의 키. |
| `label` (필수) | `string` |  | 라벨 — 칩에서 prefix로 사용 가능. |
| `presets` | `DateRangePreset[]` |  | 단일 key에 "from~to" CSV로 직렬화. parseSearchValues가 { from, to }로 풀어준다. |
| `className` | `string` |  | 폼 영역에서의 폭. 미지정 시 자동(grid) 분배. 단위는 tailwind w-* 또는 임의 className. |
| `hidden` | `boolean` |  | true면 입력 UI/칩/parse/state 모든 곳에서 제외 — 권한 기반 가시성 분기에 사용. |

### SearchFieldDateSingle

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` (필수) | `"dateSingle"` |  |  |
| `key` (필수) | `string` |  | 결과 객체의 키. |
| `label` (필수) | `string` |  | 라벨 — 칩에서 prefix로 사용 가능. |
| `presets` | `DateSinglePreset[]` |  | yyyy-MM-dd 단일 값. parseSearchValues가 그대로 string으로 반환. |
| `className` | `string` |  | 폼 영역에서의 폭. 미지정 시 자동(grid) 분배. 단위는 tailwind w-* 또는 임의 className. |
| `hidden` | `boolean` |  | true면 입력 UI/칩/parse/state 모든 곳에서 제외 — 권한 기반 가시성 분기에 사용. |

### DateRangePreset

날짜 범위 프리셋. label은 버튼 표기, range()는 호출 시점의 from/to(yyyy-MM-dd) 반환.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `string` |  |  |
| `range` (필수) | `() => { from: string; to: string; }` |  |  |

### DateSinglePreset

단일 날짜 프리셋. label은 버튼 표기, date()는 호출 시점의 yyyy-MM-dd 반환.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `string` |  |  |
| `date` (필수) | `() => string` |  |  |

### SearchValues

검색 값 형태. key → 값(빈 문자열 = 미입력).
- text/select: "값"
- multiSelect: "값1,값2" (CSV 직렬화. URL/zod schema와의 호환을 위해 string 일관성 유지)
- dateRange: "from~to" (둘 다 yyyy-MM-dd, 한쪽만 있어도 OK. 예: "2026-05-01~2026-05-06")
- dateSingle: "yyyy-MM-dd" 단일 값
- month: "yyyy-MM" 단일 값

```ts
type SearchValues = { [x: string]: string; }
```
