import { Button } from "@thewrong/ui/button";
import { Toolbar } from "@thewrong/ui/toolbar";

/** 표 위의 막대 */
export default function Example() {
  return (
    <Toolbar>
      <Toolbar.Title>주문 47건</Toolbar.Title>
      <Toolbar.Right><Button size="small">주문 추가</Button></Toolbar.Right>
    </Toolbar>
  );
}
