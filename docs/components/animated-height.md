<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# AnimatedHeight

내용이 바뀔 때 높이를 부드럽게 바꾸는 래퍼.

```tsx
import { AnimatedHeight } from "@thewrong/ui/animated-height";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 모달 본문이나 조건부 영역처럼 높이가 바뀌는 곳을 감싼다.

## AnimatedHeight

자식 콘텐츠 높이가 변할 때 부드럽게 이행시키는 wrapper.

모드 토글이나 행 추가/삭제 같은 가벼운 변화에 부드러운 트랜지션으로 UX 품질을 높인다.
구현은 ResizeObserver로 자식 높이를 측정해 motion height로 이행. **첫 측정은 transition 0**으로
적용해 진입 시점 점프를 방지한다 (motion-discussions#1884의 표준 패턴).

모달 외곽이 아니라 **모달 안의 콘텐츠 영역**을 감싸야 한다. 외곽 모달에 직접 적용하면 진입/퇴장
모션과 충돌한다.

```tsx
<AnimatedHeight>
  <ModeToggle />
  {showAdvanced && <AdvancedOptions />}
  <RowList rows={rows} />
</AnimatedHeight>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |
| `durationMs` | `number` | `220` | 트랜지션 시간(ms). 기본 220. |
| `ease` | `[number, number, number, number]` |  | cubic-bezier 커브(motion). 기본 ease-out. |
| `className` | `string` | `""` | 외부 wrapper 추가 className. |
