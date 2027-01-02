<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# LocaleProvider

컴포넌트가 스스로 쓰는 글을 한국어나 다른 언어로 바꾸기.

```tsx
import { LocaleProvider, en, ko } from "@thewrong/ui/locale-provider";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 앱의 가장 바깥을 한 번만 감싼다. `ToastProvider`도 이 안에 두어야 토스트의 닫기 버튼까지 바뀐다.
- 기본은 영어(`en`)이고 한국어(`ko`)가 함께 들어 있다.
- 몇 개만 바꾸려면 펼쳐서 덮는다. `messages={{ ...ko, close: "창 닫기" }}`
- Next.js의 `app/layout.tsx` 같은 서버 컴포넌트에서는 `messages={ko}`를 그대로 넘긴다. 일부를 덮거나 다른 언어를 만들었으면 감싸는 부분을 `"use client"`가 있는 파일로 옮긴다.
- 다른 언어는 `Messages` 타입에 맞춘 객체를 만든다. 새 버전에서 글이 늘면 타입 검사가 빠진 것을 알려 준다. `{ ...en, close: "Fermer" }`처럼 펼쳐 쓰면 빠진 것은 영어로 나온다.
- 객체는 컴포넌트 밖에 두거나 `useMemo`로 만든다. 그릴 때마다 새로 만들면 글을 쓰는 컴포넌트가 모두 다시 그려진다.
- 한 곳의 글만 바꾸려면 그 컴포넌트의 prop을 쓴다. prop이 우선한다.
- 날짜와 숫자의 형식 중 `DateInput`에 입력하는 순서는 바뀌지 않는다.

## LocaleProvider

컴포넌트가 스스로 쓰는 글의 언어를 정한다. 감싸지 않으면 영어다.

- 달력의 요일, 표의 페이지 줄, 빈 목록 안내처럼 화면에 보이는 글과 스크린리더가 읽는 이름이 함께 바뀐다.
- 컴포넌트에 직접 준 글(`placeholder`, `closeLabel`, `emptyMessage` 등)이 우선한다.

```tsx
<LocaleProvider messages={ko}>
  <App />
</LocaleProvider>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `messages` (필수) | `Messages` |  | 컴포넌트가 스스로 쓰는 글. `ko`를 넘기거나, 펼쳐서 몇 개만 바꾼다. |
| `children` (필수) | `ReactNode` |  |  |

## 함수와 값

### en

영어. `LocaleProvider`로 감싸지 않으면 이 글을 쓴다.

```ts
en: Messages
```

### ko

한국어. `LocaleProvider`에 넘긴다.

```ts
ko: Messages
```

## 타입

### Messages

컴포넌트가 스스로 쓰는 글. 화면에 보이는 글과 스크린리더가 읽는 이름이 함께 있다. 다른 언어를 만들 때 이 타입에 맞춘다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `close` (필수) | `string` |  |  |
| `cancel` (필수) | `string` |  |  |
| `apply` (필수) | `string` |  |  |
| `retry` (필수) | `string` |  |  |
| `previous` (필수) | `string` |  |  |
| `next` (필수) | `string` |  |  |
| `back` (필수) | `string` |  |  |
| `menu` (필수) | `string` |  |  |
| `openItem` (필수) | `(name: string) => string` |  |  |
| `actions` (필수) | `string` |  |  |
| `help` (필수) | `string` |  |  |
| `reset` (필수) | `string` |  |  |
| `save` (필수) | `string` |  |  |
| `search` (필수) | `string` |  |  |
| `searchPlaceholder` (필수) | `string` |  |  |
| `searching` (필수) | `string` |  |  |
| `loading` (필수) | `string` |  |  |
| `loadingList` (필수) | `string` |  |  |
| `loadingOptions` (필수) | `string` |  |  |
| `loadingData` (필수) | `string` |  |  |
| `loadingMore` (필수) | `string` |  |  |
| `noData` (필수) | `string` |  |  |
| `noItems` (필수) | `string` |  |  |
| `noOptions` (필수) | `string` |  |  |
| `noResults` (필수) | `string` |  |  |
| `remove` (필수) | `string` |  |  |
| `removeItem` (필수) | `(name: string) => string` |  |  |
| `clearInput` (필수) | `string` |  |  |
| `optional` (필수) | `string` |  |  |
| `errorOccurred` (필수) | `string` |  |  |
| `reload` (필수) | `string` |  |  |
| `select` (필수) | `string` |  |  |
| `selectPlaceholder` (필수) | `string` |  |  |
| `selectAll` (필수) | `string` |  |  |
| `deselectAll` (필수) | `string` |  |  |
| `selectRow` (필수) | `string` |  |  |
| `clearSelection` (필수) | `string` |  |  |
| `clearAllSelections` (필수) | `string` |  |  |
| `selectedCount` (필수) | `(count: number) => string` |  |  |
| `optionCount` (필수) | `(count: number) => string` |  |  |
| `actionUnavailable` (필수) | `(action: string) => string` |  |  |
| `available` (필수) | `string` |  |  |
| `selected` (필수) | `string` |  |  |
| `all` (필수) | `string` |  |  |
| `searchIn` (필수) | `(list: string) => string` |  |  |
| `moveTo` (필수) | `(list: string) => string` |  |  |
| `moveBackTo` (필수) | `(list: string) => string` |  |  |
| `movedTo` (필수) | `(count: number, list: string) => string` |  |  |
| `copy` (필수) | `string` |  |  |
| `copyItem` (필수) | `(name: string) => string` |  |  |
| `copyCode` (필수) | `string` |  |  |
| `copied` (필수) | `string` |  |  |
| `copyFailed` (필수) | `string` |  |  |
| `copiedToast` (필수) | `(name?: string) => string` |  | `CopyableText`의 토스트. `name`은 `label`을 줄 때만 있다. |
| `copyFailedToast` (필수) | `(name?: string) => string` |  |  |
| `clickToCopy` (필수) | `string` |  |  |
| `clickToCopyItem` (필수) | `(name: string) => string` |  |  |
| `increase` (필수) | `string` |  |  |
| `decrease` (필수) | `string` |  |  |
| `increaseItem` (필수) | `(name: string) => string` |  |  |
| `decreaseItem` (필수) | `(name: string) => string` |  |  |
| `minimum` (필수) | `string` |  |  |
| `maximum` (필수) | `string` |  |  |
| `showPassword` (필수) | `string` |  |  |
| `hidePassword` (필수) | `string` |  |  |
| `showCode` (필수) | `string` |  |  |
| `hideCode` (필수) | `string` |  |  |
| `editValue` (필수) | `(label: string, value: string) => string` |  |  |
| `dropFiles` (필수) | `string` |  |  |
| `chosenFiles` (필수) | `string` |  |  |
| `tagsAdded` (필수) | `(names: string) => string` |  |  |
| `tagRemoved` (필수) | `(name: string) => string` |  |  |
| `rating` (필수) | `(score: number, max: number) => string` |  |  |
| `ratingOption` (필수) | `(score: number) => string` |  |  |
| `weekdays` (필수) | `string[]` |  |  |
| `weekdayNames` (필수) | `string[]` |  |  |
| `yearTitle` (필수) | `(year: number) => string` |  |  |
| `monthTitle` (필수) | `(year: number, month: number) => string` |  | 달력 머리글. |
| `monthName` (필수) | `(year: number, month: number) => string` |  |  |
| `monthShort` (필수) | `(month: number) => string` |  | 월을 고르는 칸. |
| `dayName` (필수) | `(year: number, month: number, day: number, weekday: number) => string` |  |  |
| `previousMonth` (필수) | `string` |  |  |
| `nextMonth` (필수) | `string` |  |  |
| `previousYear` (필수) | `string` |  |  |
| `nextYear` (필수) | `string` |  |  |
| `chooseMonthInCalendar` (필수) | `string` |  |  |
| `backToDays` (필수) | `string` |  |  |
| `chooseDate` (필수) | `string` |  |  |
| `chooseDates` (필수) | `string` |  |  |
| `chooseMonth` (필수) | `string` |  |  |
| `chooseMonths` (필수) | `string` |  |  |
| `chooseTime` (필수) | `string` |  |  |
| `chooseFromCalendar` (필수) | `string` |  |  |
| `chooseItemFromCalendar` (필수) | `(name: string) => string` |  |  |
| `monthPlaceholder` (필수) | `string` |  | `SearchBox`에서 아직 고르지 않은 월. |
| `chooseItem` (필수) | `(name: string) => string` |  |  |
| `dateUnavailable` (필수) | `string` |  |  |
| `time` (필수) | `string` |  |  |
| `hour` (필수) | `string` |  |  |
| `minute` (필수) | `string` |  |  |
| `second` (필수) | `string` |  |  |
| `exactMatch` (필수) | `string` |  |  |
| `filters` (필수) | `string` |  |  |
| `removeFilter` (필수) | `(name: string) => string` |  |  |
| `startDate` (필수) | `string` |  |  |
| `endDate` (필수) | `string` |  |  |
| `endBeforeStart` (필수) | `(name: string) => string` |  |  |
| `yesterday` (필수) | `string` |  |  |
| `today` (필수) | `string` |  |  |
| `thisMonth` (필수) | `string` |  |  |
| `lastMonth` (필수) | `string` |  |  |
| `actionNeeded` (필수) | `string` |  |  |
| `confirmFailed` (필수) | `string` |  |  |
| `skipToContent` (필수) | `string` |  |  |
| `contextMenu` (필수) | `string` |  |  |
| `commandPlaceholder` (필수) | `string` |  |  |
| `results` (필수) | `string` |  |  |
| `conversation` (필수) | `string` |  |  |
| `message` (필수) | `string` |  |  |
| `messagePlaceholder` (필수) | `string` |  |  |
| `send` (필수) | `string` |  |  |
| `stop` (필수) | `string` |  |  |
| `typing` (필수) | `string` |  |  |
| `scrollToBottom` (필수) | `string` |  |  |
| `breadcrumbs` (필수) | `string` |  |  |
| `showHiddenLevels` (필수) | `string` |  |  |
| `steps` (필수) | `string` |  |  |
| `stepName` (필수) | `(position: number, label: string) => string` |  |  |
| `stepOf` (필수) | `(step: number, count: number) => string` |  |  |
| `guide` (필수) | `string` |  |  |
| `closeGuide` (필수) | `string` |  |  |
| `skipped` (필수) | `string` |  |  |
| `willBeSkipped` (필수) | `string` |  |  |
| `moreAvatars` (필수) | `(count: number) => string` |  |  |
| `increased` (필수) | `string` |  |  |
| `decreased` (필수) | `string` |  |  |
| `unchanged` (필수) | `string` |  |  |
| `resize` (필수) | `string` |  |  |
| `carousel` (필수) | `string` |  |  |
| `slide` (필수) | `string` |  |  |
| `slides` (필수) | `string` |  |  |
| `slidePosition` (필수) | `(position: number, total: number) => string` |  |  |
| `goToSlide` (필수) | `(position: number) => string` |  |  |
| `startAutoPlay` (필수) | `string` |  |  |
| `stopAutoPlay` (필수) | `string` |  |  |
| `imageViewer` (필수) | `string` |  |  |
| `imagePosition` (필수) | `(position: number, total: number, alt: string) => string` |  |  |
| `previousImage` (필수) | `string` |  |  |
| `nextImage` (필수) | `string` |  |  |
| `zoomIn` (필수) | `string` |  |  |
| `zoomOut` (필수) | `string` |  |  |
| `addedLine` (필수) | `string` |  |  |
| `removedLine` (필수) | `string` |  |  |
| `linesAdded` (필수) | `(count: number) => string` |  |  |
| `linesRemoved` (필수) | `(count: number) => string` |  |  |
| `showUnchangedLines` (필수) | `(count: number) => string` |  |  |
| `noChanges` (필수) | `string` |  |  |
| `arrowUp` (필수) | `string` |  |  |
| `arrowDown` (필수) | `string` |  |  |
| `arrowLeft` (필수) | `string` |  |  |
| `arrowRight` (필수) | `string` |  |  |
| `tableScrollArea` (필수) | `string` |  |  |
| `resizeColumn` (필수) | `string` |  |  |
| `reorderColumnHint` (필수) | `string` |  |  |
| `toggleColumns` (필수) | `(count: number, isCollapsed: boolean) => string` |  |  |
| `pagination` (필수) | `string` |  |  |
| `totalCount` (필수) | `(count: number) => string` |  |  |
| `summaryTotal` (필수) | `(count: number, name: string, unit?: string) => string` |  | `Toolbar.Summary`의 합계. `unit`은 앱이 `totalUnit`을 줄 때만 있다. |
| `expandSummary` (필수) | `string` |  |  |
| `collapseSummary` (필수) | `string` |  |  |
| `perPage` (필수) | `string` |  |  |
| `rowsPerPage` (필수) | `string` |  |  |
| `goToPage` (필수) | `string` |  |  |
| `pageNumber` (필수) | `(total: number) => string` |  |  |
| `firstPage` (필수) | `string` |  |  |
| `previousPage` (필수) | `string` |  |  |
| `nextPage` (필수) | `string` |  |  |
| `lastPage` (필수) | `string` |  |  |
| `pageKeysHint` (필수) | `string` |  |  |
| `pageKeysLabel` (필수) | `string` |  |  |
| `pageKeysActive` (필수) | `string` |  |  |
| `columnSettings` (필수) | `string` |  |  |
| `columnName` (필수) | `string` |  |  |
| `columnOrder` (필수) | `string` |  |  |
| `columnWidth` (필수) | `string` |  |  |
| `columnHidden` (필수) | `string` |  |  |
| `columnGroupSize` (필수) | `(count: number) => string` |  |  |
| `hideColumn` (필수) | `(name: string) => string` |  |  |
| `columnWidthOf` (필수) | `(name: string) => string` |  |  |
| `needOneColumn` (필수) | `string` |  |  |
| `presetPrefix` (필수) | `string` |  | 프리셋 버튼에서 숫자 앞에 붙는 글. 좁은 화면에서는 숫자만 남는다. 띄어 쓰는 언어는 끝에 빈칸을 넣는다. |
| `presetName` (필수) | `(name: string) => string` |  |  |
| `choosePreset` (필수) | `string` |  |  |
| `presetSettings` (필수) | `string` |  |  |
| `presetSettingsOf` (필수) | `(number: number) => string` |  |  |
| `presetUnsaved` (필수) | `string` |  |  |
| `presetActive` (필수) | `string` |  |  |
| `applyPreset` (필수) | `(number: number) => string` |  |  |
| `startPreset` (필수) | `(number: number) => string` |  |  |
| `presetApplied` (필수) | `(number: number) => string` |  |  |
| `presetSaved` (필수) | `(number: number) => string` |  |  |
| `presetReset` (필수) | `(number: number) => string` |  |  |
| `presetNotSaved` (필수) | `string` |  |  |
