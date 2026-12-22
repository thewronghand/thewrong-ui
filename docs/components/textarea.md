<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Textarea

여러 줄 입력. 글자 수 표시 지원.

```tsx
import { Textarea } from "@thewrong/ui/textarea";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 글자 수는 `showCount`와 `maxLength`를 함께 준다.
- 값은 `onValueChange(value)`로 받는다. 크기 조절 손잡이는 `resize`를 켜야 나온다.

## Textarea

Textarea 컴포넌트. `label`과 `help`는 이름과 설명으로 자동 연결되고, `hasError`는 `aria-invalid`로 전달된다.

```tsx
<Textarea label="메모" placeholder="내용을 입력하세요" rows={4} />
<Textarea hasError help="필수 항목이에요" />
<Textarea maxLength={200} showCount />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `'medium'` | 사이즈 — Button/Input/Select와 정렬. |
| `onValueChange` | `(value: string) => void` |  | 값이 바뀌면 새 값을 전달한다. 이벤트가 필요하면 `onChange`를 쓴다. |
| `label` | `string` |  | 상단 라벨 |
| `help` | `ReactNode` |  | 하단 도움말 |
| `hasError` | `boolean` | `false` | 에러 상태 |
| `showCount` | `boolean` | `false` | 글자 수 카운터 표시 여부. maxLength prop이 있어야 의미가 있음 (예: `12 / 200`). |
| `resize` | `boolean` | `false` | 사용자가 크기 조절 가능 여부. 기본은 false — 모달/드로어/고정 레이아웃 안에서 UI 깨짐 방지. 자유 메모처럼 늘려쓸 필요가 있는 곳에서만 true. |
| `containerClassName` | `string` | `""` | 컨테이너 추가 클래스 |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `textareaSize` — `size`를 쓴다. 둘 다 주면 `size`가 우선한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `textarea` | `size:mini \| small \| medium \| large`, `invalid`, `disabled` |
| `textarea-label` |  |
| `textarea-help` |  |
