import { RangeSlider } from "@thewrong/ui/range-slider";

/** 가격 구간 */
export default function Example() {
  return <RangeSlider aria-label="가격" defaultValue={[20, 70]} />;
}
