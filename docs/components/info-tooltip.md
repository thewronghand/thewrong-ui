<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# InfoTooltip

라벨 옆 물음표 도움말.

```tsx
import { InfoTooltip } from "@thewrong/ui/info-tooltip";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 라벨 옆 보조 설명에 쓴다. 마우스를 올려야만 보이므로 꼭 필요한 정보는 화면에 적는다.

## InfoTooltip

정보 툴팁 컴포넌트

`?` 아이콘에 마우스 호버 시 툴팁을 표시해요. CSS group-hover 기반의 단순 구현.

라벨 옆 보조 설명에 쓴다. `content`가 ReactNode라 강조·줄바꿈이 자유롭다(string만이면 `Tooltip`).

```tsx
<label>정산 주기 <InfoTooltip content={<>영업일 기준 <b>D+2</b></>} /></label>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `content` (필수) | `ReactNode` |  | 도움말 내용. |
| `position` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 뜨는 방향. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `info-tooltip` |  |
| `info-tooltip-content` |  |
