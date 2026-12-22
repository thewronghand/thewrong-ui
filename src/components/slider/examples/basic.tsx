import { Slider } from "@thewrong/ui/slider";
import { useState } from "react";

/** 음량 */
export default function Example() {
  const [volume, setVolume] = useState(40);
  return <Slider aria-label="음량" value={volume} onValueChange={setVolume} />;
}
