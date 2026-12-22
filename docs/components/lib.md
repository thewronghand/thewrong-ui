<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# 유틸

클래스 병합 cn, Portal, 오버레이 순서 관리.

```tsx
import { overlayStack, cn, formatYearMonth, Portal } from "@thewrong/ui/lib";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `cn`은 조건부 클래스를 합치고 겹치는 Tailwind 클래스는 뒤의 것을 남긴다. 라이브러리의 토큰 유틸도 인식한다.
- 직접 만든 오버레이가 `Modal`과 함께 ESC에 반응하면 `overlayStack`으로 맨 위인지 확인한다.

## Portal

Portal 컴포넌트

DOM 트리의 다른 위치(기본값은 document.body)에 자식 컴포넌트를 렌더링해요.
드롭다운, 모달, 툴팁 등이 부모 요소의 overflow: hidden에 가려지는 문제를 해결할 때 사용해요.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |
| `containerId` | `string` |  | 렌더링할 요소의 id. 생략하면 `document.body`에 그린다. |

## 함수와 값

### overlayStack

열린 오버레이의 순서. 직접 만든 오버레이가 Modal·Drawer와 함께 ESC를 다툴 때 쓴다.
열릴 때 `push(id)`, 닫힐 때 `pop(id)`하고 `isTop(id)`일 때만 ESC에 반응한다.

```ts
overlayStack: { push(id: string, priority?: number): void; pop(id: string): void; isTop(id: string): boolean; isEmpty(): boolean; }
```

### cn

Tailwind CSS 클래스를 병합하는 유틸리티 함수
clsx와 tailwind-merge를 결합하여 조건부 클래스와 중복 제거를 한 번에 처리.
커스텀 시맨틱 유틸리티(rounded-control-*, h-control-*, z-floating 등)도 충돌 판정에 포함된다.

```ts
cn(...inputs: ClassValue[]): string
```

### formatYearMonth

`{ year, month }` 또는 `(year, month)`를 "YYYY. MM." 형식으로 포맷한다.
통계/대시보드 등 월 단위 화면 라벨에 사용.

```ts
formatYearMonth(year: number, month: number): string
```

### ColumnPresetStorage

테이블 컬럼 순서·숨김·너비 프리셋을 localStorage에 저장한다. 보통은 `useColumnPresets`로 쓴다.

```ts
ColumnPresetStorage: typeof ColumnPresetStorage
```

## 타입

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
