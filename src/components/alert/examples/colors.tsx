import { Alert } from "@thewrong/ui/alert";
import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";

/** 색과 동작 */
export default function Example() {
  return (
    <Stack gap="small">
      <Alert color="success" title="저장했습니다">바뀐 설정은 바로 적용됩니다.</Alert>
      <Alert color="warning" title="재고가 3개 남았습니다" actions={<Button size="mini" appearance="outlined">주문하기</Button>}>
        이번 주 안에 떨어질 수 있습니다.
      </Alert>
      <Alert color="error" title="결제하지 못했습니다" onClose={() => {}}>카드 정보를 확인해 주세요.</Alert>
    </Stack>
  );
}
