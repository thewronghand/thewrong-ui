import { Skeleton } from "@thewrong/ui/skeleton";
import { Stack } from "@thewrong/ui/stack";

/** 글이 들어올 자리 */
export default function Example() {
  return (
    <Stack gap="small">
      <Skeleton style={{ height: 16, width: "50%" }} />
      <Skeleton style={{ height: 16 }} />
      <Skeleton style={{ height: 16, width: "75%" }} />
    </Stack>
  );
}
