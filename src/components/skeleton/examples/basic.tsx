import { Skeleton } from "@thewrong/ui/skeleton";
import { Stack } from "@thewrong/ui/stack";

/** Placeholder for text */
export default function Example() {
  return (
    <Stack gap="small">
      <Skeleton style={{ height: 16, width: "50%" }} />
      <Skeleton style={{ height: 16 }} />
      <Skeleton style={{ height: 16, width: "75%" }} />
    </Stack>
  );
}
