<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Avatar

사람이나 팀의 그림과 겹쳐 놓는 묶음.

```tsx
import { Avatar, AvatarGroup } from "@thewrong/ui/avatar";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 사진이 없거나 못 불러오면 `name`에서 뽑은 글자를 보인다. 붙여 쓴 한글 이름은 성을 뺀 두 글자다.
- 팀이나 회사는 `shape="square"`로 구분한다. 이때는 앞 두 글자를 쓴다.
- 바로 옆에 이름이 글자로 있으면 `aria-hidden`을 준다. 같은 이름이 두 번 읽히지 않는다.
- 온라인 표시는 `indicator`에 `StatusDot`을 `aria-label`과 함께 넣는다.

## Avatar

사람이나 팀을 나타내는 이미지. 이미지가 없으면 이름에서 뽑은 글자를 보인다.

- 바로 옆에 이름이 글자로 있으면 두 번 읽히지 않도록 `aria-hidden`을 준다.
- 여러 명은 `AvatarGroup`으로 겹쳐 놓는다.

```tsx
<Avatar name="홍길동" src={user.photoUrl} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `name` (필수) | `string` |  | 사람이나 대상의 이름. 접근성 이름과 이미지가 없을 때의 글자로 쓴다. |
| `src` | `string \| null` |  | 이미지 주소. 없거나 불러오지 못하면 이름 글자를 보인다. |
| `icon` | `ReactNode` |  | 이름 글자 대신 보일 아이콘. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` |  |
| `shape` | `"circle" \| "square"` | `"circle"` | 사람은 circle, 팀·앱은 square. |
| `indicator` | `ReactNode` |  | 오른쪽 아래에 얹는 표시. `StatusDot` 등. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## AvatarGroup

겹쳐 놓은 Avatar 묶음. `aria-label`로 묶음의 이름을 준다("참여자").

```tsx
<AvatarGroup aria-label="참여자" max={3} size="small">
  {users.map((user) => <Avatar key={user.id} size="small" name={user.name} />)}
</AvatarGroup>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | `Avatar`들. size는 하나로 맞춘다. |
| `max` | `number` |  | 이 수를 넘는 사람은 "+N"으로 줄인다. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` | "+N"의 크기. 안의 Avatar와 같게 준다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `avatar` | `size:mini \| small \| medium \| large`, `shape:circle \| square` |
| `avatar-group` |  |
| `avatar-count` | `size:mini \| small \| medium \| large` |
