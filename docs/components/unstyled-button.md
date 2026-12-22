<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# UnstyledButton

모양 없는 네이티브 버튼. 타임라인 블록, 손잡이, 목록 행에 사용.

```tsx
import { UnstyledButton } from "@thewrong/ui/unstyled-button";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `Button`의 높이·여백·색이 맞지 않는 조작부에 `<button>` 대신 쓴다. 일반 버튼에는 `Button`을 쓴다.
- 호버·`aria-pressed`·비활성의 모양은 호출부가 준다.
- 부모가 `overflow-hidden`이거나 옆 요소가 붙어 바깥 포커스 링이 잘리면 `focusRing="inset"`을 쓴다.
- 배경은 자식이 아니라 버튼에 준다. 배경색이 있는 자식이 버튼을 꽉 채우면 안쪽 링이 가려진다.

## UnstyledButton

모양 없는 버튼. 키보드·포커스·비활성 동작은 네이티브 `<button>` 그대로 두고 모양은 전부 호출부가 정한다.
타임라인 블록, 늘이기 손잡이, 목록 행, 글자 속 토글처럼 `Button`의 높이·여백·색이 맞지 않는 조작부에 쓴다.
일반적인 저장·취소·삭제 버튼에는 `Button`을 쓴다.

- 라이브러리가 정하는 것은 세 가지다: `type="button"` 기본값, 키보드 포커스 링, 비활성 커서.
- 배경·테두리·안쪽 여백이 없고 글꼴·글자 크기·글자색은 부모를 상속한다. 글자 정렬은 브라우저 기본값(가운데)이므로
  목록 행에는 `text-left`를 준다.
- 호버·눌림(`aria-pressed`)·비활성의 모양은 정하지 않는다. 상태가 눈에 보이도록 `hover:`·`aria-pressed:`·`disabled:`
  클래스를 호출부가 준다.
- `className`은 tailwind-merge로 병합되어 `absolute` 배치·크기·커서를 정할 수 있다(`disabled:cursor-default`도 이긴다).
- 바깥 링은 2px이다. 부모가 `overflow-hidden`이어도 버튼 둘레에 2px 여백이 있으면 잘리지 않는다. 여백이 없으면
  `focusRing="inset"`을 쓴다.
- `inset` 링은 버튼 배경 위, 자식 아래에 그려진다. 배경색이 있는 자식이 버튼을 꽉 채우면 링이 가려지므로
  배경은 자식 대신 버튼에 준다. 가장자리에 손잡이를 겹치는 블록도 안쪽 링이 가려지므로 바깥 링을 쓴다.
- 보이는 글자가 없으면(손잡이 등) `aria-label`을 준다.

```tsx
<UnstyledButton aria-pressed={selected} className="absolute inset-y-0 cursor-grab px-3 text-left" onPointerDown={beginDrag}>
  1. 첫 소절
</UnstyledButton>
<UnstyledButton focusRing="inset" className="flex w-full items-center gap-3 px-6 py-3 text-left">최근 프로젝트</UnstyledButton>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `focusRing` | `"outside" \| "inset"` | `"outside"` | 키보드 포커스 링 위치. 부모가 `overflow-hidden`이거나 옆 요소가 붙어 있어 바깥 링이 잘리거나 가려지면 `"inset"`을 쓴다. 반대로 버튼 가장자리에 늘이기 손잡이 같은 요소가 겹치면 안쪽 링이 가려지므로 `"outside"`를 쓴다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.
