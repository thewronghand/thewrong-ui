<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# LoadingOverlay

그려 둔 내용을 반투명하게 덮는 로딩 표시.

```tsx
import { LoadingOverlay } from "@thewrong/ui/loading-overlay";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 불러온 값으로 채울 폼에 쓴다. 빈 폼을 먼저 그려 두면 값이 와도 자리가 움직이지 않는다.
- 미리 그릴 내용이 없으면 `LoadingSpinner`, 모양만 알면 `Skeleton`을 쓴다. 덮개 안에 `Skeleton`을 넣지 않는다.
- `Modal`, `Drawer`, `BottomSheet`, `ResponsiveOverlay`의 본문에는 감싸지 말고 `loading`을 준다. 본문이 길어도 스피너가 가운데에 있고 닫기 버튼은 계속 쓸 수 있다.
- `Modal`의 `footer`를 직접 만들었으면 저장 버튼을 직접 비활성으로 둔다. `StandardModal`은 `loading`이면 주 액션을 비활성으로 둔다.
- 불러오지 못했으면 `loading`을 끄고 `Alert`와 다시 시도 버튼을 보인다. 덮인 내용은 누를 수 없다.
- 목록을 다시 불러오는 동안 행을 비우지 않는다. 이전 값을 그대로 두고 덮는다. 행의 버튼으로 연 모달이 닫히면서 그 행까지 사라지면 포커스가 돌아갈 곳이 없다.
- 덮개 밖의 버튼을 눌러 불러오면 그 버튼에는 `disabled` 대신 `Button`의 `loading`을 준다. 덮개는 덮은 내용 안에 있던 포커스만 돌려준다.
- 펼쳐진 `Select`, `Menu`, `Popover`의 패널은 덮개가 막지 않는다. 닫은 뒤 `loading`을 켠다.
- 덮개는 0.2초 뒤에 그리고, 그린 뒤에는 적어도 0.4초 남긴다. 조작은 `loading`이 되는 즉시 막는다.
- 스피너와 문구는 높이 60px쯤을 차지한다. 입력 한 칸처럼 낮은 내용은 `message=""`로 문구를 빼거나 더 넓은 영역을 덮는다.
- 덮개는 감싼 내용의 크기만큼만 덮는다. 카드나 패널에 담긴 폼은 폼이 아니라 여백이 있는 상자를 감싸야 여백까지 덮인다. `className="rounded-surface"`를 주면 덮개의 모서리가 상자와 맞는다. 여백 없이 감싸면 체크박스가 오른쪽 끝에 붙었을 때 `paper`의 체크 표시가 조금 삐져나온다.
- 바깥 상자를 감쌀 수 없으면 `className="-m-3 p-3 rounded-surface"`처럼 여백만큼 덮개를 넓힌다.
- 제목이 있는 `Card`는 카드 안에서 본문만 감싼다. 기다리는 동안에도 무엇을 불러오는지 읽힌다. 제목을 카드의 윗선에 끼우는 테마(`terminal`)에서는 카드째 감싸면 제목이 덮개 밖으로 반쯤 나온다.
- 바로 옆의 요소와는 8px 이상 띄운다. 손으로 그은 선을 쓰는 테마(`paper`)는 덮개를 몇 px 넓게 그려 가까운 요소의 가장자리를 가린다.

## LoadingOverlay

내용을 그대로 둔 채 그 위를 덮는 로딩 표시. 빈 폼을 먼저 그려 두면 값이 와도 자리가 움직이지 않는다.

- `loading`이 되는 즉시 내용을 누르거나 포커스할 수 없다. 덮개는 200ms 뒤에 그리므로 금방 끝나면 보이지 않고,
  한 번 그리면 적어도 400ms 동안 남는다.
- 안에 있던 포커스는 끝난 뒤 제자리로 돌아온다. 그 요소가 사라졌으면 내용의 첫 조작부로 간다.
  안에서 연 모달이나 메뉴가 닫히면서 덮여도 연 버튼으로 돌아온다. 기다리는 동안 다른 조작부로 옮긴 포커스는 그대로 둔다.
- 안에서 연 모달이 닫히면서 덮일 때 연 버튼까지 사라지면 돌아갈 곳이 없다. 목록은 다시 불러오는 동안 비우지 않고 이전 값을 덮어 둔다.
- 덮은 내용 밖의 포커스는 건드리지 않는다. 밖에서 누른 버튼을 로딩 때문에 끄면 포커스를 잃으므로 `disabled` 대신 `Button`의 `loading`을 쓴다.
- 이미 펼쳐진 `Select`, `Menu`, `Popover`의 패널은 막지 않는다. 패널은 내용 밖에 떠 있어 덮개가 닿지 않는다.
  패널에서 고른 값으로 다시 불러올 때는 패널을 닫은 뒤 `loading`을 켠다.
- 내용이 화면보다 길어도 스피너는 보이는 곳에 머문다.
- 덮개의 모서리는 `className`에 준 둥글기를 따른다.

`Modal`, `Drawer`, `BottomSheet`, `ResponsiveOverlay`의 본문은 이 컴포넌트로 감싸지 않고 `loading`을 준다.

```tsx
<LoadingOverlay loading={query.isLoading} className="rounded-surface">
  <Card><ProfileForm value={query.data ?? EMPTY_PROFILE} /></Card>
</LoadingOverlay>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `loading` (필수) | `boolean` |  | 불러오는 중인지. `true`가 되는 즉시 내용을 누르거나 포커스할 수 없고, 덮개가 걷히면 다시 쓸 수 있다. |
| `children` (필수) | `ReactNode` |  | 덮을 내용. 불러오는 동안에도 빈 값으로 그대로 그린다. |
| `message` | `string` | `"Loading"` | 스피너 아래 문구. 빈 문자열이면 스크린리더만 "Loading"으로 읽는다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `loading-overlay` |  |
| `loading-overlay-indicator` |  |
