import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";
import { Stepper, useStepper } from "@thewrong/ui/stepper";
import { Text } from "@thewrong/ui/text";

const STEPS = [
  { id: "address", label: "Shipping", description: "Where it goes" },
  { id: "pay", label: "Payment", description: "Card or bank transfer" },
  { id: "done", label: "Review", description: "Your order" },
];

/**
 * Vertical
 *
 * `useStepper` handles the current step and moving back and forth.
 */
export default function Example() {
  const stepper = useStepper({ stepCount: STEPS.length });
  return (
    <Stepper
      aria-label="Orders"
      orientation="vertical"
      steps={STEPS}
      currentStep={stepper.currentStep}
      renderStepContent={({ status }) =>
        status === "current" && (
          <Stack gap="small" align="start">
            <Text size="small" color="muted">What to do in this step.</Text>
            <Stack direction="row" gap="small">
              <Button size="small" variant="tertiary" disabled={!stepper.canGoPrevious} onClick={stepper.previous}>Back</Button>
              <Button size="small" disabled={!stepper.canGoNext} onClick={stepper.next}>Next</Button>
            </Stack>
          </Stack>
        )
      }
    />
  );
}
