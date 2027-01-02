import { DecimalInput } from "@thewrong/ui/input";
import { useState } from "react";

/**
 * Step buttons
 *
 * `showStepButtons` puts up and down buttons inside the field. Hold one to keep stepping.
 */
export default function Example() {
  const [volume, setVolume] = useState("-6");
  return (
    <DecimalInput
      showStepButtons
      aria-label="Volume"
      size="small"
      value={volume}
      onValueChange={setVolume}
      allowNegative
      decimalPlaces={1}
      step={0.5}
      min={-30}
      max={6}
      suffix="dB"
      containerProps={{ style: { width: 120 } }}
    />
  );
}
