import { DecimalInput, Input } from "@thewrong/ui/input";
import { Stack } from "@thewrong/ui/stack";

/**
 * 금액과 소수
 *
 * `DecimalInput`은 정한 자릿수까지만 받고 위아래 키로 값을 바꾼다.
 */
export default function Example() {
  return (
    <Stack gap="small">
      <Input aria-label="금액" defaultValue="48000" suffix="원" inputMode="numeric" />
      <DecimalInput aria-label="할인율" defaultValue={12.5} decimalPlaces={1} step={0.5} min={0} max={100} suffix="%" />
    </Stack>
  );
}
