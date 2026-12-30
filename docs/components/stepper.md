<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Stepper

단계 표시와 단계별 콘텐츠 전환.

```tsx
import { Stepper, StepperContent, useStepper } from "@thewrong/ui/stepper";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 단계 이동과 검증은 호출부가 한다. 상태는 `useStepper`로 관리할 수 있다.
- 여러 단계를 건너뛰려면 `useStepper`와 `Stepper` 양쪽에 `allowNonLinear`를 준다.
- 목록 이름은 `aria-label`이나 `aria-labelledby`로 정한다. 기본은 "Steps"다.
- 건너뛴 단계는 `steps[].skipped`로 표시한다.

## Stepper

단계 표시는 상태와 검증을 소유하지 않는다. 유효한 단계와 이동 검증은 호출부에서 관리하고,
여러 단계를 건너뛰려면 훅과 표시 양쪽에 allowNonLinear를 지정한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `steps` (필수) | `readonly StepperStep[]` |  | 단계 목록. |
| `currentStep` (필수) | `number` |  | 현재 단계의 위치. 0부터 센다. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 배치 방향. |
| `allowNonLinear` | `boolean` | `false` | 단계 표시를 눌러 이동할 수 있게 한다. |
| `onStepChange` | `(step: number) => void` |  | 단계를 누르면 그 위치로 호출한다. `allowNonLinear`와 함께 줘야 누를 수 있다. |
| `renderStepContent` | `(context: StepperStepContentContext) => ReactNode` |  | 세로형 단계 콘텐츠. 대기와 건너뜀 예정(skipped-pending)은 숨긴다. |
| `stepContentTransition` | `"height" \| "none"` | `"height"` | 세로형 단계 콘텐츠의 펼침·접힘 전환. 기본 height. |
| `className` | `string` |  | 바깥 요소에 병합하는 클래스. |
| `aria-label` | `string` |  | 단계 목록의 이름. aria-labelledby가 있으면 그 이름이 우선한다. |
| `aria-labelledby` | `string` |  | 목록 이름으로 쓸 요소의 id. |

## StepperContent

단계 콘텐츠를 전환한다. stepKey는 단계마다 고유해야 종료와 진입을 구분한다.
움직임을 원치 않으면 transition="none"을 쓰며 시스템의 동작 줄이기도 따른다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `stepKey` (필수) | `string` |  | 현재 콘텐츠의 키. 바뀌면 전환한다. |
| `children` (필수) | `ReactNode` |  |  |
| `direction` | `1 \| -1` | `1` | 앞으로 가면 1, 뒤로 가면 -1. |
| `transition` | `"none" \| "fade" \| "scale" \| "slide"` | `"fade"` | 전환 모양. |
| `slideDirection` | `"left" \| "right" \| "up" \| "down"` | `"left"` | `slide`일 때 움직이는 방향. |
| `className` | `string` |  | 바깥 요소에 병합하는 클래스. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `stepper` | `orientation:horizontal \| vertical` |
| `stepper-step` | `orientation:horizontal \| vertical`, `status:completed \| current \| pending \| skipped \| skipped-pending` |
| `stepper-marker` | `status:completed \| current \| pending \| skipped \| skipped-pending` |
| `stepper-connector` | `orientation:horizontal \| vertical`, `status:completed \| current \| pending \| skipped \| skipped-pending` |

## 함수와 값

### useStepper

0부터 시작하는 단계 상태를 관리한다. 검증과 제출은 호출부에서 처리한다.
기본 이동은 한 단계로 제한되며 임의 이동이 필요하면 allowNonLinear를 켠다.

```ts
useStepper({ stepCount, initialStep, allowNonLinear, }: UseStepperOptions): StepperState
```

## 타입

### StepperStep

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `id` (필수) | `string` |  |  |
| `label` (필수) | `string` |  |  |
| `description` | `string` |  |  |
| `skipped` | `boolean` |  | 지난 단계는 건너뜀, 앞으로 올 단계는 건너뜀 예정으로 표시한다. 현재 단계가 우선한다. |

### StepperStepContentContext

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `step` (필수) | `StepperStep` |  |  |
| `index` (필수) | `number` |  |  |
| `status` (필수) | `"completed" \| "current" \| "pending" \| "skipped" \| "skipped-pending"` |  |  |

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
