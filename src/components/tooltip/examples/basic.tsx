import { Button } from "@thewrong/ui/button";
import { Tooltip } from "@thewrong/ui/tooltip";

/** 짧은 힌트 */
export default function Example() {
  return (
    <Tooltip content="주소를 복사합니다">
      <Button size="small" variant="tertiary">올려 보기</Button>
    </Tooltip>
  );
}
