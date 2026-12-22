<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Card

한 묶음의 내용을 담는 상자.

```tsx
import { Card } from "@thewrong/ui/card";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `href`나 `onClick`을 주면 카드 전체가 눌린다. 이때 `title`이 링크나 버튼의 이름이 되므로 꼭 준다.
- 눌리는 카드 안의 버튼과 링크는 따로 눌린다.
- 카드 안에 카드를 넣지 않는다. 안쪽 구분은 `Divider`나 여백으로 한다.

## Card

한 가지 대상의 내용을 묶는 상자.

- `href`나 `onClick`을 주면 카드 전체를 누를 수 있다. 실제 링크·버튼은 제목이라 스크린리더에는 제목만 읽히고,
  `headerAction`·`footer`의 버튼은 따로 눌린다. 본문에 둔 버튼은 `className="relative z-1"`로 올린다.
- 표는 `TableCard`를 쓴다.

```tsx
<Card title="이번 달 매출" headerAction={<IconButton aria-label="새로고침"><RefreshCw /></IconButton>}>…</Card>
<Card title="프로젝트 A" href="/projects/a" description="3일 전 수정" />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `href` (필수) | `string` |  | 카드 전체를 링크로 만든다. |
| `variant` | `"outlined" \| "elevated" \| "filled"` | `"outlined"` |  |
| `padding` | `"none" \| "small" \| "medium" \| "large"` | `"medium"` | 안쪽 여백. 표나 목록을 꽉 채우려면 none. |
| `description` | `ReactNode` |  | 제목 아래 보조 설명. |
| `headerAction` | `ReactNode` |  | 제목 오른쪽 동작. `IconButton`이나 `Menu`. |
| `media` | `ReactNode` |  | 여백 없이 맨 위에 붙는 이미지 등. |
| `footer` | `ReactNode` |  | 아래쪽 영역. |
| `titleAs` | `"h2" \| "h3" \| "h4" \| "div"` | `"h3"` | 제목 요소. 문서 구조에 맞춘다. |
| `isSelected` | `boolean` | `false` | 고른 카드임을 테두리로 보인다. |
| `renderLink` | `RenderLink` |  | `href` 카드를 라우터 링크로 그린다. |
| `title` | `ReactNode` |  | 누를 수 있는 카드는 제목이 링크나 버튼의 이름이 되므로 필수다. |
| `onClick` | `MouseEventHandler<HTMLAnchorElement> \| MouseEventHandler<HTMLButtonElement>` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `card` | `variant:outlined \| elevated \| filled`, `padding:none \| small \| medium \| large`, `interactive`, `selected` |
| `card-media` |  |
| `card-header` |  |
| `card-title` | `padding:none \| small \| medium \| large`, `top` |
| `card-description` |  |
| `card-body` |  |
| `card-footer` |  |
