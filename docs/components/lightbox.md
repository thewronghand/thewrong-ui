<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Lightbox

이미지를 화면 가득 크게 보기.

```tsx
import { Lightbox } from "@thewrong/ui/lightbox";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 여는 작은 이미지는 `<button>`으로 감싼다.
- `alt`에는 이미지가 보여 주는 것을 적는다. 넘길 때마다 읽힌다.
- 이미지가 아닌 내용은 `Modal`을 쓴다.

## Lightbox

이미지를 화면 가득 크게 보는 창. 상품 사진이나 첨부 이미지를 누를 때 연다.

- ←·→로 넘기고 ESC로 닫는다. 이미지를 누르면 두 배로 커지고, 커진 채 끌면 옮겨진다. 터치에서는 옆으로 밀어 넘긴다.
- 여는 작은 이미지는 `<button>`으로 감싸 키보드로도 누를 수 있게 한다.

```tsx
<Lightbox images={photos} open={open} onOpenChange={setOpen} value={index} onValueChange={setIndex} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `images` (필수) | `readonly LightboxImage[]` |  |  |
| `open` (필수) | `boolean` |  |  |
| `onOpenChange` (필수) | `(open: boolean) => void` |  |  |
| `value` | `number` |  | 보고 있는 이미지의 위치(0부터, 제어). |
| `defaultValue` | `number` | `0` |  |
| `onValueChange` | `(index: number) => void` |  |  |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `lightbox` |  |
| `lightbox-backdrop` |  |
| `lightbox-control` |  |
| `lightbox-caption` |  |

## 타입

### LightboxImage

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `src` (필수) | `string` |  |  |
| `alt` (필수) | `string` |  | 이미지가 보여 주는 것. 장식이 아니므로 비우지 않는다. |
| `caption` | `ReactNode` |  | 아래에 보일 설명. |
