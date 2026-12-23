import { Button } from "@thewrong/ui/button";
import { useState } from "react";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Block repeat clicks while saving
 *
 * `loading` blocks repeat clicks and keeps focus. `disabled` drops it.
 */
export default function Example() {
  const [isSaving, setIsSaving] = useState(false);
  const save = async () => {
    setIsSaving(true);
    await wait(1500);
    setIsSaving(false);
  };
  return <Button loading={isSaving} onClick={save}>{isSaving ? "Saving" : "Save"}</Button>;
}
