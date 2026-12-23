import { Button } from "@thewrong/ui/button";
import { Toolbar } from "@thewrong/ui/toolbar";

/** Bar above a table */
export default function Example() {
  return (
    <Toolbar>
      <Toolbar.Title>47 orders</Toolbar.Title>
      <Toolbar.Right><Button size="small">Add order</Button></Toolbar.Right>
    </Toolbar>
  );
}
