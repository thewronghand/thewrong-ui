import { Badge } from "@thewrong/ui/badge";
import { Stack } from "@thewrong/ui/stack";

const COLORS = ["primary", "secondary", "success", "warning", "error", "info", "neutral"] as const;

/**
 * Colors
 *
 * Use `fill` for the one that must stand out and `weak` when a list has many.
 */
export default function Example() {
  return (
    <Stack gap="small">
      {(["fill", "weak"] as const).map((variant) => (
        <Stack key={variant} direction="row" gap="small" wrap="wrap">
          {COLORS.map((color) => <Badge key={color} variant={variant} color={color}>{color}</Badge>)}
        </Stack>
      ))}
    </Stack>
  );
}
