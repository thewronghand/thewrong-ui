import { NumberInput } from "@thewrong/ui/number-input";

/** 수량 */
export default function Example() {
  return <NumberInput size="small" aria-label="수량" defaultValue={2} min={1} max={9} />;
}
