import { Button } from "@thewrong/ui/button";
import { useState } from "react";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 저장하는 동안 막기
 *
 * `loading`은 포커스를 유지한 채 다시 누르는 것을 막는다. `disabled`를 주면 포커스가 빠진다.
 */
export default function Example() {
  const [isSaving, setIsSaving] = useState(false);
  const save = async () => {
    setIsSaving(true);
    await wait(1500);
    setIsSaving(false);
  };
  return <Button loading={isSaving} onClick={save}>{isSaving ? "저장 중" : "저장"}</Button>;
}
