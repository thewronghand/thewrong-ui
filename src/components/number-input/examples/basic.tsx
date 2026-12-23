import { NumberInput } from "@thewrong/ui/number-input";

/** Quantity */
export default function Example() {
  return <NumberInput size="small" aria-label="Quantity" defaultValue={2} min={1} max={9} />;
}
