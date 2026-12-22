import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";
import toast from "react-hot-toast";

const upload = () => new Promise((resolve) => setTimeout(resolve, 1500));

/** 실패와 진행 */
export default function Example() {
  return (
    <Stack direction="row" gap="small" wrap="wrap">
      <Button variant="tertiary" onClick={() => toast.error("저장하지 못했습니다")}>실패</Button>
      <Button
        variant="tertiary"
        onClick={() => toast.promise(upload(), { loading: "올리는 중", success: "올렸습니다", error: "올리지 못했습니다" })}
      >
        진행
      </Button>
    </Stack>
  );
}
