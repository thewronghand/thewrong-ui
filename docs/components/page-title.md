<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# PageTitle

페이지 제목과 한 줄 설명.

```tsx
import { PageTitle } from "@thewrong/ui/page-title";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 화면 머리글의 왼쪽에 둔다. 좁아지면 설명이 먼저 줄어든다.

## PageTitle

페이지 헤더 좌측에 표시되는 타이틀 영역.

Breadcrumb 자리를 대체. 라우트 뎁스가 얕을 때 빵부스러기보단 굵은 타이틀 + 부제목이
페이지 식별에 적합. subtitle은 title 옆에 baseline 정렬로 가로 배치 — 좁은 화면에서는 wrap.

subtitle 매핑은 `usePageTitle` 훅이 메뉴 데이터의 `description` 필드를 읽어 전달.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `title` (필수) | `string` |  | 메인 타이틀. 페이지 식별의 1순위 정보. |
| `subtitle` | `string` |  | 한 줄 설명. title 옆에 baseline 정렬로 표시(없으면 생략). |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `page-title` |  |
| `page-title-subtitle` |  |
