import { SegmentedCodeInput } from "@thewrong/ui/segmented-code-input";
import { useState } from "react";

/** 인증번호 */
export default function Example() {
  const [code, setCode] = useState("482");
  return <SegmentedCodeInput aria-label="인증번호" length={5} masked={false} value={code} onValueChange={setCode} />;
}
