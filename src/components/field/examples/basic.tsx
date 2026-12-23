import { Field } from "@thewrong/ui/field";
import { Input } from "@thewrong/ui/input";

/** Label and required mark */
export default function Example() {
  return (
    <Field label="Name" required>
      <Input size="small" placeholder="Jane Doe" />
    </Field>
  );
}
