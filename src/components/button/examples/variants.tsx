import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";

const VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;

/**
 * Color and fill
 *
 * `variant` sets the role, `appearance` sets the fill. Use `danger` for actions that cannot be undone.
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
