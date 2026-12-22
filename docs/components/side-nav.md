<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# SideNav

세로 메뉴. 묶음과 하위 항목 지원.

```tsx
import { SideNav } from "@thewrong/ui/side-nav";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `value`에는 현재 화면의 값을 준다. 하위 항목이면 그 부모가 저절로 펼쳐진다.
- 하위 항목이 있는 항목은 접고 펼치기만 하며 이동하지 않는다.
- 같은 화면 안의 내용을 바꾸면 `Tabs`를 쓴다.

## SideNav

앱의 세로 주 메뉴. `AppShell`의 `sidebar`에 넣어 쓴다.

- `aria-label`을 준다("주 메뉴"). 한 화면에 내비게이션이 여럿이면 이름으로 구별된다.
- 화면 안의 내용을 바꾸는 것은 `Tabs`를 쓴다.

```tsx
<SideNav aria-label="주 메뉴" value={pathname} sections={[{ items: [{ value: "/orders", href: "/orders", label: "주문", icon: <Package /> }] }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `sections` (필수) | `readonly SideNavSection[]` |  |  |
| `value` | `string` |  | 현재 항목의 value. 이 항목을 품은 묶음은 자동으로 펼친다. |
| `onValueChange` | `(value: string) => void` |  | 항목을 누르면 부른다. 링크는 이동도 함께 일어난다. |
| `renderLink` | `RenderLink` |  | 라우터 링크로 그린다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `side-nav` |  |
| `side-nav-label` |  |
| `side-nav-item` | `current`, `expanded`, `disabled` |

## 타입

### SideNavItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | 항목을 구별하는 값. 현재 항목(`value`)과 비교한다. |
| `label` (필수) | `ReactNode` |  |  |
| `href` | `string` |  | 이동할 주소. 없으면 버튼으로 그리고 `onValueChange`만 부른다. |
| `icon` | `ReactNode` |  |  |
| `badge` | `ReactNode` |  | 오른쪽 끝 표시. 개수 `Badge` 등. |
| `disabled` | `boolean` |  |  |
| `children` | `readonly SideNavItem[]` |  | 하위 항목. 있으면 이 항목은 펼치고 접는 버튼이 되고 `href`는 쓰지 않는다. |

### SideNavSection

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `items` (필수) | `readonly SideNavItem[]` |  |  |
| `label` | `string` |  | 묶음 제목. |
