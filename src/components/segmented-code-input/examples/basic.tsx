import { SegmentedCodeInput } from "@thewrong/ui/segmented-code-input";
import { useState } from "react";

/** Verification code */
export default function Example() {
  const [code, setCode] = useState("482");
  return <SegmentedCodeInput aria-label="Verification code" length={5} masked={false} value={code} onValueChange={setCode} />;
}
