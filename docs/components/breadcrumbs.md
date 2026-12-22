<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Breadcrumbs

지금 화면까지의 경로.

```tsx
import { Breadcrumbs } from "@thewrong/ui/breadcrumbs";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 마지막 항목이 현재 화면이다. `href`를 주지 않는다.
- 단계가 많으면 `maxItems`로 가운데를 접는다. 접힌 단계는 버튼으로 펼친다.
- 라우터 링크는 `renderLink`로 연결한다.

## Breadcrumbs

현재 페이지까지의 경로. 두 단계 이상 깊은 페이지에 쓰고, 얕으면 `PageTitle`만 둔다.

```tsx
<Breadcrumbs items={[{ label: "상품", href: "/products" }, { label: "겨울 코트" }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `items` (필수) | `readonly BreadcrumbItem[]` |  | 최상위부터 현재 페이지까지. |
| `maxItems` | `number` |  | 이 수를 넘으면 가운데를 "…" 버튼으로 접는다. 처음 1개와 끝의 나머지를 남긴다. 2 이상. |
| `separator` | `ReactNode` | `오른쪽 꺾쇠` | 항목 사이 기호. |
| `renderLink` | `RenderLink` |  | 라우터 링크로 그린다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `breadcrumbs` |  |
| `breadcrumbs-item` | `current` |

## 타입

### BreadcrumbItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `ReactNode` |  |  |
| `href` | `string` |  | 없으면 글자로만 보인다. 마지막 항목은 있어도 링크로 만들지 않는다. |
| `icon` | `ReactNode` |  |  |
