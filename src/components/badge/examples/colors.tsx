import { Badge } from "@thewrong/ui/badge";
import { Stack } from "@thewrong/ui/stack";

const COLORS = ["primary", "secondary", "success", "warning", "error", "info", "neutral"] as const;

/**
 * 색
 *
 * `fill`은 눈에 띄어야 하는 하나에, `weak`는 목록에 여러 개가 있을 때 쓴다.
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
