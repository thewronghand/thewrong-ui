# @thewrong/ui

> React 18 이상에서 쓰는 UI 컴포넌트 라이브러리. CSS가 포함되어 있어 Tailwind 없이도 쓸 수 있다.
> 이 파일은 색인이다. 컴포넌트를 쓰기 전에 아래 목록에서 해당 문서를 읽는다.
> 설치된 프로젝트에서는 `npx @thewrong/ui docs Button`으로 같은 문서를 볼 수 있다.

## 설치와 import

```tsx
// 스타일은 앱 진입점에서 한 번만 불러온다.
import "@thewrong/ui/styles.css";

// 컴포넌트는 폴더별 경로에서 가져온다. 그 컴포넌트가 쓰는 패키지만 설치하면 된다.
import { Button } from "@thewrong/ui/button";
import { Modal } from "@thewrong/ui/modal";
```

- 모두 이름으로 내보낸다. default export는 없다.
- `@thewrong/ui`에서 한꺼번에 가져올 수도 있다. 이때는 컴포넌트 하나만 써도 선택 peer 패키지를 모두 설치해야 한다.
  `npm install motion @floating-ui/react react-hot-toast date-fns @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities @tanstack/react-virtual`
- Next.js 서버 컴포넌트에서도 바로 가져올 수 있다. 함수 props를 넘기는 파일에는 직접 `"use client"`를 붙인다.
- 타입 선언은 ESM용이다. `moduleResolution`은 `"bundler"`나 `"nodenext"`를 쓴다. CJS의 `require`는 실행만 지원하며, `node16` CJS에서 타입을 쓰면 TS1479나 TS1471이 난다.
- 빠진 스타일과 패키지는 `npx @thewrong/ui doctor`로 찾는다.

## 꼭 지킬 것

- 상태 prop은 `open`과 `onOpenChange`, `value`와 `onValueChange`, `checked`와 `onCheckedChange`다.
- 폼을 제출하는 `Button`에는 `type="submit"`을 준다. 기본값은 `"button"`이다.
- 라벨과 오류 메시지는 `Field`와 `FieldMessage`로 붙인다. `id`를 직접 잇지 않아도 된다.
- 지우거나 버리는 확인은 `StandardModal`로 묻는다. 모달 위에는 이 확인만 띄우고, 편집 화면은 `ModalSubView`로 넘긴다.
- 화면을 짜기 전에 [화면 구성](docs/patterns.md)을 읽는다. 설명 글을 어디에 둘지, 꺼진 버튼을 어떻게 알릴지가 있다.
- 강조색과 컴포넌트 모양은 `npx @thewrong/ui theme`으로, 그 밖의 색은 토큰을 덮어써서 바꾼다. 컴포넌트 하나의 폭과 여백만 `className`으로 바꾼다.
