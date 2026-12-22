<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TablePageLayout

검색·요약·표가 있는 목록 화면의 바깥 틀.

```tsx
import { TablePageLayout, PageHeader, TableCard, useHeaderButtonSize } from "@thewrong/ui/table-page-layout";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `PageHeader`를 첫 자식으로, `TableCard`를 마지막 자식으로 둔다. 마지막 자식이 남은 높이를 채운다.

## TablePageLayout

검색/요약/테이블이 있는 표준 페이지 외곽 레이아웃.
children 첫 자식이 PageHeader면 풀폭으로(=본문 padding 밖에) 분리해 렌더하고,
나머지 자식들은 본문 영역에서 일정 gap으로 배치. 마지막 자식은 남은 공간을 채운다.

식별은 `type === PageHeader` 직접 비교 — memo/forwardRef wrapper로 감싸도 안전하고
displayName 문자열 캐스팅이 필요 없다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |

## PageHeader

표준 페이지 헤더 — 풀폭 + 하단 구분선. 좌측 제목, 우측 액션.
모바일(sm 미만): 폰트/패딩 축소, 제목 길면 truncate로 우측 액션 자리 보존.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `title` (필수) | `ReactNode` |  | 페이지 제목. |
| `children` | `ReactNode` |  | 우측 액션 영역(버튼 등). 비우면 우측이 비워진 채 헤더만 렌더된다. |

## TableCard

테이블을 감싸는 표준 카드. TablePageLayout의 마지막 자식으로 사용.
카드 자체가 안쪽 padding + 자식 gap을 책임진다. Toolbar/Table/mini SummaryBar 등
모든 자식이 동일 여백을 공유하도록.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `table-page-layout` |  |
| `table-page-layout-header` |  |
| `table-page-layout-card` |  |

## 함수와 값

### useHeaderButtonSize

페이지 헤더/툴바의 액션 버튼 크기 — 모바일은 mini, 그 외 small.
헤더 자체는 폰트/패딩이 Tailwind 반응형으로 줄어들지만 Button size prop은
클래스 토글이 아니라서 별도 훅으로 제공.

```ts
useHeaderButtonSize(): "mini" | "small"
```
