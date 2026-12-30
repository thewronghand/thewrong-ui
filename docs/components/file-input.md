<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# FileInput

파일을 끌어다 놓거나 눌러서 고르는 영역.

```tsx
import { FileInput, formatFileSize } from "@thewrong/ui/file-input";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 업로드는 하지 않는다. 받은 `File` 목록을 호출부가 올린다.
- 제한에 걸린 파일은 목록에 들어가지 않는다. `onReject`의 `reason`으로 이유를 알린다.
- `accept`와 `maxSize`는 편의를 위한 검사다. 서버에서도 검사한다.

## FileInput

파일을 끌어다 놓거나 눌러서 고르는 영역. 업로드는 하지 않고 `File` 목록만 전달한다.

- `accept`는 끌어다 놓은 파일에도 적용한다. 확장자는 쉽게 바꿀 수 있으니 서버에서도 검사한다.
- `multiple`이면 새로 고른 파일이 뒤에 더해지고, 아니면 바뀐다.
- `name`을 주면 네이티브 폼 제출에도 고른 파일이 담긴다.

```tsx
<FileInput multiple accept="image/*" maxSize={5 * 1024 * 1024} maxFiles={10} description="이미지, 한 장에 5MB까지"
  value={files} onValueChange={setFiles} onReject={(rejections) => setError(describe(rejections))} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` | `File[]` |  | 고른 파일(제어). |
| `defaultValue` | `File[]` | `[]` |  |
| `onValueChange` | `(files: File[]) => void` |  |  |
| `maxSize` | `number` |  | 파일 하나의 최대 크기(바이트). |
| `maxFiles` | `number` |  | 최대 개수. `multiple`일 때만 쓴다. |
| `onReject` | `(rejections: FileRejection[]) => void` |  | 형식·용량·개수에 걸린 파일을 전달한다. 안내는 호출부가 한다. |
| `label` | `ReactNode` | `"Drop files here or click to choose"` | 영역의 첫 줄. |
| `description` | `ReactNode` |  | 둘째 줄. 형식과 용량 제한을 적는다. |
| `hasError` | `boolean` | `false` |  |
| `hasFileList` | `boolean` | `true` | 고른 파일 목록을 아래에 보인다. 직접 그리려면 끈다. |
| `className` | `string` |  | 바깥 상자에 병합하는 클래스. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `file-input` | `dragging`, `invalid`, `disabled` |
| `file-input-item` | `new` |

## 함수와 값

### formatFileSize

사람이 읽는 파일 크기. 1024 단위.

```ts
formatFileSize(bytes: number): string
```

## 타입

### FileRejection

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `file` (필수) | `File` |  |  |
| `reason` (필수) | `"type" \| "size" \| "count"` |  | type은 형식, size는 용량, count는 개수 제한에 걸렸다. |
