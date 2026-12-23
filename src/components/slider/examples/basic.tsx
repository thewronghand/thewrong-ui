import { Slider } from "@thewrong/ui/slider";
import { useState } from "react";

/** Volume */
export default function Example() {
  const [volume, setVolume] = useState(40);
  return <Slider aria-label="Volume" value={volume} onValueChange={setVolume} />;
}
