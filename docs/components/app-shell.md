<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# AppShell

머리글, 사이드바, 본문으로 이루어진 앱 화면 틀.

```tsx
import { AppShell } from "@thewrong/ui/app-shell";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 앱에 하나만 둔다. 본문이 `<main>`이므로 안에 `<main>`을 또 쓰지 않는다.
- 좁은 화면에서는 사이드바가 메뉴 버튼으로 여는 창이 된다. 안쪽 링크를 누르면 닫힌다.
- 사이드바에는 보통 `SideNav`를 넣는다.

## AppShell

헤더·옆 메뉴·본문으로 이루어진 앱의 껍데기.

- 헤더와 옆 메뉴는 고정되고 페이지가 스크롤된다.
- 첫 Tab은 "본문 바로가기" 링크다.
- 모바일 메뉴 안의 링크를 누르면 패널이 닫힌다. 버튼으로 이동하는 메뉴는 `open`과 `onOpenChange`로 직접 닫는다.
- 화면에 한 번만 쓴다. `<main>`과 `<header>`를 그리므로 안에 다시 두지 않는다.

```tsx
<AppShell header={<Heading level={1} size="small">관리자</Heading>} sidebar={<SideNav aria-label="주 메뉴" sections={sections} />}>
  <Outlet />
</AppShell>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 본문. `<main>` 안에 그린다. |
| `header` | `ReactNode` |  | 위쪽 막대의 내용. 모바일에서는 왼쪽에 메뉴 버튼이 붙는다. |
| `sidebar` | `ReactNode` |  | 왼쪽 내비게이션. 보통 `SideNav`. 768px 미만에서는 메뉴 버튼으로 여는 패널이 된다. |
| `footer` | `ReactNode` |  | 본문 아래. |
| `sidebarWidth` | `number` | `240` | 옆 메뉴 폭(px). |
| `open` | `boolean` |  | 모바일 메뉴 열림(제어). |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `navigationLabel` | `string` | `"Menu"` | 모바일 메뉴 패널과 여는 버튼의 이름. |
| `className` | `string` |  | 바깥 틀에 병합하는 클래스. |
| `mainClassName` | `string` |  | 본문(`<main>`)에 병합하는 클래스. 기본 안쪽 여백을 바꿀 때 쓴다. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `app-shell` |  |
| `app-shell-header` |  |
| `app-shell-sidebar` |  |
| `app-shell-main` |  |
| `app-shell-footer` |  |
| `app-shell-navigation` | `closing` |
| `app-shell-backdrop` | `closing` |
