import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";

const VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;

/**
 * 색과 채움
 *
 * `variant`는 색의 역할, `appearance`는 채우는 정도다. 되돌릴 수 없는 동작에는 `danger`를 쓴다.
 */
export default function Example() {
  return (
    <Stack gap="small">
      {VARIANTS.map((variant) => (
        <Stack key={variant} direction="row" gap="small" wrap="wrap">
          <Button variant={variant}>{variant}</Button>
          <Button variant={variant} appearance="outlined">outlined</Button>
          <Button variant={variant} appearance="transparent">transparent</Button>
          <Button variant={variant} appearance="link">link</Button>
        </Stack>
      ))}
    </Stack>
  );
}
