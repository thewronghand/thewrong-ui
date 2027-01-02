import { Button } from "@thewrong/ui/button";
import { CoachMark } from "@thewrong/ui/coach-mark";
import { Stack } from "@thewrong/ui/stack";
import { useRef, useState } from "react";

const STEPS = [
  { title: "Write it down", text: "Start with a rough draft." },
  { title: "Send it", text: "You can undo for ten seconds." },
];

/** First-run tour */
export default function Example() {
  const [step, setStep] = useState(0);
  const targets = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)];
  const current = STEPS[step - 1];
  return (
    <Stack gap="large" align="center">
      <Stack direction="row" gap="large">
        <Button ref={targets[0]} size="small" variant="secondary">Draft</Button>
        <Button ref={targets[1]} size="small" variant="secondary">Send</Button>
      </Stack>
      <Button size="small" appearance="link" onClick={() => setStep(1)}>Show me around</Button>
      <CoachMark
        open={step > 0}
        onOpenChange={() => setStep(0)}
        target={targets[step - 1] ?? null}
        step={step}
        stepCount={STEPS.length}
        title={current?.title}
        actions={<Button size="small" onClick={() => setStep((step + 1) % (STEPS.length + 1))}>{step === STEPS.length ? "Done" : "Next"}</Button>}
      >
        {current?.text}
      </CoachMark>
    </Stack>
  );
}
