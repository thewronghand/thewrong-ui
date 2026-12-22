import { Button } from "@thewrong/ui/button";
import { ButtonGroup } from "@thewrong/ui/button-group";

/** 붙어 있는 버튼 */
export default function Example() {
  return (
    <ButtonGroup aria-label="보기">
      <Button size="small" appearance="outlined">일</Button>
      <Button size="small" appearance="outlined">주</Button>
      <Button size="small" appearance="outlined">월</Button>
    </ButtonGroup>
  );
}
