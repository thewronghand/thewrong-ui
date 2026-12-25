<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TruncatedText

잘렸을 때만 툴팁이 뜨는 말줄임 글자.

```tsx
import { TruncatedText } from "@thewrong/ui/truncated-text";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 파일 이름, 제목, 경로처럼 길이를 알 수 없는 글을 좁은 자리에 넣을 때 쓴다. 표에서는 열에 `width`가 있어야 잘린다. `MiniTable`은 `width`를 줘도 글에 맞춰 열이 늘어나므로 폭을 정한 요소로 감싼다.
- 글자와 아이콘만 넣는다. 툴팁에도 같은 내용을 그린다.
- `flex` 줄에서는 `className="flex-1"`을 준다. 남은 폭을 쓰고 그보다 길면 잘린다.
- 버튼이나 링크 안에 넣으면 버튼에 포커스해도 툴팁이 뜨지 않는다. 키보드로도 봐야 하면 버튼을 `Tooltip`으로 감싼다.
- 뒤쪽이 중요한 글(확장자, 마지막 폴더)은 말줄임으로 가려진다. 그 부분은 따로 떼어 잘리지 않게 둔다.
- 툴팁 없이 줄 수만 제한하면 `Text`의 `maxLines`, 눌러서 복사하는 값이면 `CopyableText`를 쓴다.

## TruncatedText

자리가 모자라면 말줄임하고, 잘렸을 때만 마우스를 올리면 전체 글을 툴팁으로 보이는 글자. 파일 이름, 곡 제목, 경로에 쓴다.

- 글자 크기와 색은 놓인 자리를 따른다. `flex` 줄에서는 남은 폭만 쓰도록 `className="flex-1"`을 준다.
- 스크린리더는 잘린 글도 끝까지 읽는다.
- **기본으로는 키보드로 툴팁을 열 수 없다.** 목록의 모든 글에 Tab이 멈추면 다음 버튼까지 가기 어렵다.
  꼭 봐야 하는 글이면 `tabIndex={0}`을 주거나, 상세 화면처럼 전체를 보일 곳을 따로 둔다.
- 툴팁 없이 줄 수만 제한하려면 `Text`의 `maxLines`를 쓴다.

```tsx
<TruncatedText>{file.path}</TruncatedText>
<TruncatedText maxLines={2} position="right">{song.title}</TruncatedText>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 보일 글. 잘리면 툴팁에도 그대로 그리므로 글자와 아이콘만 넣는다. |
| `maxLines` | `2 \| 3 \| 4 \| 1` | `1` | 이 줄 수를 넘으면 말줄임한다. |
| `position` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 툴팁이 뜨는 방향. |
| `tabIndex` | `number` |  | 키보드로도 전체 글을 봐야 하면 0을 준다. 글마다 Tab이 멈추므로 표나 긴 목록에서는 주지 않는다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `truncated-text` |  |
