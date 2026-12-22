<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Skeleton

불러오는 동안 자리를 채우는 블록.

```tsx
import { Skeleton } from "@thewrong/ui/skeleton";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 크기는 `className="h-4 w-32"`처럼 준다. 장식이므로 로딩 상태는 감싸는 영역의 `aria-busy`로 알린다.

## Skeleton

장식용 로딩 블록. 크기와 레이아웃은 소비자가 className으로 지정한다.
보조기기에는 숨겨지므로 로딩 상태 설명이 필요하면 별도 상태 문구를 제공한다.

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `skeleton` |  |
