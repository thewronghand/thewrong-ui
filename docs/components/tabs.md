<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Tabs

가로 탭과 패널.

```tsx
import { Tabs } from "@thewrong/ui/tabs";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 같은 자리의 내용을 바꿀 때 쓴다. 값만 고르는 자리에는 `SegmentedControl`을 쓴다.
- 기본은 고른 패널만 마운트하므로 옮기면 입력 상태가 사라진다. 유지하려면 `keepMounted`를 켠다.
- `keepMounted`로 숨긴 폼 필드도 제출과 검증에 포함된다. 빼려면 필드를 비활성화한다.
- `value`가 켜진 항목에 없으면 첫 탭을 보이지만 `onValueChange`는 부르지 않는다. 부모가 값을 맞춘다.

## Tabs

가로 탭. 기본적으로 선택된 패널 내용만 마운트하며 keepMounted를 켜면 숨긴 패널의 상태를 유지한다.
자동 활성화는 패널 내용이 즉시 준비될 때 적합하다. 지연이 있으면 manual을 사용한다.
탭 목록의 접근성 이름은 aria-label 또는 aria-labelledby로 지정한다.
value가 활성 항목에 없으면 첫 활성 탭을 표시하며 onValueChange는 호출하지 않는다. 부모에서 값을 맞춘다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `items` (필수) | `readonly TabItem<V>[]` |  | 탭과 패널 목록. |
| `value` | `V` |  | 활성 항목에 없으면 첫 활성 탭을 표시하며 콜백은 호출하지 않는다. 부모에서 값을 맞춘다. |
| `defaultValue` | `V` |  | 제어하지 않을 때 처음 선택할 탭. |
| `onValueChange` | `(value: V) => void` |  | 탭을 고르면 그 값으로 호출한다. |
| `keepMounted` | `boolean` | `false` | 비선택 패널도 숨긴 채 마운트를 유지한다. 숨긴 폼 필드는 제출·검증에 남으므로 제외하려면 비활성화하거나 기본 언마운트를 사용한다. 기본 false. |
| `activation` | `"auto" \| "manual"` | `"auto"` | auto는 화살표·Home·End 이동 시 선택하고 manual은 Enter 또는 Space로 선택한다. 기본 auto. |
| `aria-label` | `string` |  | 탭 목록의 접근성 이름. |
| `aria-labelledby` | `string` |  | 탭 목록 이름으로 쓸 요소의 id. |
| `className` | `string` |  | 바깥 요소에 병합하는 클래스. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `tabs` |  |
| `tabs-list` | `gliding` |
| `tabs-tab` | `selected` |
| `tabs-panel` |  |

## 타입

### TabItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `V` |  |  |
| `label` (필수) | `ReactNode` |  |  |
| `content` (필수) | `ReactNode` |  |  |
| `disabled` | `boolean` |  |  |
