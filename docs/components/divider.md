<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Divider

구역을 나누는 선. 가운데 글자 지원.

```tsx
import { Divider } from "@thewrong/ui/divider";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 여백만으로 나뉘면 쓰지 않는다.
- 세로선은 높이가 있는 가로 배치 안에서만 보인다.

## Divider

내용을 나누는 선.

```tsx
<Divider />
<Divider>또는</Divider>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | vertical은 부모가 flex일 때 부모 높이를 채운다. |
| `children` | `ReactNode` |  | 선 가운데 글자. horizontal에서만 보인다. 예: "또는". |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `divider` | `orientation:horizontal \| vertical` |
