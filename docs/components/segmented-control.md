<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# SegmentedControl

두세 개 중 하나를 고르는 알약형 선택.

```tsx
import { SegmentedControl } from "@thewrong/ui/segmented-control";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 두세 개의 짧은 선택지에 쓴다. 화면 내용을 바꾸는 탭에는 `Tabs`를 쓴다.
- 그룹에 `aria-label`이나 `aria-labelledby`를 준다.

## SegmentedControl

알약형 컨테이너 하나 안에 칸으로 나뉜 세그먼트 컨트롤.

2~3택 짧은 선택지가 여러 줄 쌓이는 설정 화면에 적합하다. 원형 indicator
없이 흰 바탕+테두리 컨테이너 안에서 칸이 폭을 균등 분배(2택=50%,
3택=33%)하며, 선택 표시는 각 칸의 배경이 아니라 컨테이너 안에서
미끄러지는 인디케이터 하나(`bg-bg-subtle`)가 담당한다.

네이티브 semantics(`role="radiogroup"` + sr-only `type="radio"` input)를
유지해 방향키 roving focus·Space 선택·스크린리더 announcement가 그대로
동작한다.

```tsx
<SegmentedControl
  aria-label="주기"
  value={period}
  onValueChange={setPeriod}
  options={[
    { value: "month", label: "월간" },
    { value: "year", label: "연간" },
  ]}
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `V` |  | 현재 선택된 값. |
| `options` (필수) | `readonly SegmentedControlOption<V>[]` |  | 표시할 옵션 목록. |
| `onValueChange` | `(value: V) => void` |  | 값이 바뀌면 호출됩니다. |
| `name` | `string` | `useId()로 생성된 고유 값` | 내부 네이티브 radio input들이 공유할 `name`. |
| `aria-label` | `string` |  | 그룹의 접근성 이름. 보이는 라벨이 없으면 반드시 준다. |
| `aria-labelledby` | `string` |  | 그룹 이름으로 쓸 요소의 id. |
| `disabled` | `boolean` |  | 전체 컨트롤을 비활성화합니다. |
| `className` | `string` |  | 컨테이너에 추가할 클래스. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onChange` — `onValueChange`를 쓴다. 인자는 같다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `segmented-control` |  |
| `segmented-control-indicator` |  |
| `segmented-control-option` |  |

## 타입

### SegmentedControlOption

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `V` |  | 이 칸이 나타내는 값. |
| `label` (필수) | `ReactNode` |  | 칸에 표시할 라벨. |
| `icon` | `ReactNode` |  | 라벨 앞에 표시할 선택적 아이콘. |
| `disabled` | `boolean` |  | 이 칸만 개별적으로 비활성화합니다. |
