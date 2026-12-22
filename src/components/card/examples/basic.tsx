import { Button } from "@thewrong/ui/button";
import { Card } from "@thewrong/ui/card";

/** 제목과 버튼 */
export default function Example() {
  return (
    <Card title="주간 보고" description="12월 셋째 주" footer={<Button size="small">열기</Button>}>
      끝낸 일 12건
    </Card>
  );
}
