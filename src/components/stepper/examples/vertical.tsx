import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";
import { Stepper, useStepper } from "@thewrong/ui/stepper";
import { Text } from "@thewrong/ui/text";

const STEPS = [
  { id: "address", label: "배송지", description: "받는 곳" },
  { id: "pay", label: "결제", description: "카드나 계좌 이체" },
  { id: "done", label: "확인", description: "주문 내용" },
];

/**
 * 세로로 펼치기
 *
 * `useStepper`가 현재 단계와 앞뒤 이동을 맡는다.
 */
export default function Example() {
  const stepper = useStepper({ stepCount: STEPS.length });
  return (
    <Stepper
      aria-label="주문"
      orientation="vertical"
      steps={STEPS}
      currentStep={stepper.currentStep}
      renderStepContent={({ status }) =>
        status === "current" && (
          <Stack gap="small" align="start">
            <Text size="small" color="muted">이 단계에서 할 일을 적습니다.</Text>
            <Stack direction="row" gap="small">
              <Button size="small" variant="tertiary" disabled={!stepper.canGoPrevious} onClick={stepper.previous}>이전</Button>
              <Button size="small" disabled={!stepper.canGoNext} onClick={stepper.next}>다음</Button>
            </Stack>
          </Stack>
        )
      }
    />
  );
}
