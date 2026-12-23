import { Button } from "@thewrong/ui/button";
import { Card } from "@thewrong/ui/card";

/** Title and button */
export default function Example() {
  return (
    <Card title="Weekly report" description="Third week of December" footer={<Button size="small">Open</Button>}>
      12 tasks done
    </Card>
  );
}
