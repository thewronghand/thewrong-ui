import { DecimalInput, Input } from "@thewrong/ui/input";
import { Stack } from "@thewrong/ui/stack";

/**
 * Amounts and decimals
 *
 * `DecimalInput` limits the decimal places and steps with the arrow keys.
 */
export default function Example() {
  return (
    <Stack gap="small">
      <Input aria-label="Amount" defaultValue="48.00" prefix="$" inputMode="decimal" />
      <DecimalInput aria-label="Discount" defaultValue={12.5} decimalPlaces={1} step={0.5} min={0} max={100} suffix="%" />
    </Stack>
  );
}
