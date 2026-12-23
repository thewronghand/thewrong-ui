import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";
import { ArrowRight } from "lucide-react";

/** Save, cancel, share */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Button size="small" trailingIcon={<ArrowRight size={16} />}>Save</Button>
      <Button size="small" variant="secondary">Cancel</Button>
      <Button size="small" appearance="outlined">Share</Button>
    </Stack>
  );
}
