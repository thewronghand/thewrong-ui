<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# List

같은 모양의 항목을 세로로 늘어놓기.

```tsx
import { List, ListItem } from "@thewrong/ui/list";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 열이 여러 개거나 정렬이 필요하면 `Table`을 쓴다.
- `trailing`은 눌리는 영역 밖이라 버튼이나 메뉴를 넣어도 된다. `leading`과 본문에는 넣지 않는다.
- 라우터 링크는 항목마다 `renderLink`로 연결한다.

## List

같은 종류의 항목을 세로로 늘어놓는 목록. 열이 여러 개면 `Table`, 이름과 값의 쌍이면 `DescriptionList`를 쓴다.

```tsx
<List isDivided>
  {users.map((user) => (
    <ListItem key={user.id} leading={<Avatar name={user.name} />} description={user.email} href={`/users/${user.id}`}
      trailing={<IconButton aria-label={`${user.name} 삭제`}><Trash2 /></IconButton>}>
      {user.name}
    </ListItem>
  ))}
</List>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | `ListItem`들. |
| `size` | `"small" \| "medium"` | `"medium"` |  |
| `isDivided` | `boolean` | `false` | 항목 사이 선. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## ListItem

`List`의 항목. `href`나 `onClick`이 없으면 누를 수 없는 글자다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 첫 줄. |
| `description` | `ReactNode` |  | 둘째 줄. |
| `leading` | `ReactNode` |  | 왼쪽 아이콘·아바타. |
| `trailing` | `ReactNode` |  | 오른쪽 글자·버튼. 항목의 링크·버튼 밖에 놓이므로 따로 눌린다. |
| `href` | `string` |  | 항목을 링크로 만든다. |
| `onClick` | `MouseEventHandler<HTMLElement>` |  | 항목을 버튼으로 만든다. `href`와 함께 주면 링크의 클릭 콜백이다. |
| `isSelected` | `boolean` | `false` | 고른 항목 표시. |
| `disabled` | `boolean` | `false` |  |
| `renderLink` | `RenderLink` |  | 라우터 링크로 그린다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `list` | `size:small \| medium`, `divided` |
| `list-item` | `size:small \| medium`, `interactive`, `selected`, `disabled` |
