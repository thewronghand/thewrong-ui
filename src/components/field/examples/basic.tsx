import { Field } from "@thewrong/ui/field";
import { Input } from "@thewrong/ui/input";

/** 라벨과 필수 표시 */
export default function Example() {
  return (
    <Field label="이름" required>
      <Input size="small" placeholder="홍길동" />
    </Field>
  );
}
