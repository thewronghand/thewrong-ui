import { Stepper } from "@thewrong/ui/stepper";

const STEPS = [
  { id: "info", label: "Info" },
  { id: "photo", label: "Photo" },
  { id: "open", label: "Publish" },
];

/** Current step */
export default function Example() {
  return <Stepper aria-label="Add a product" steps={STEPS} currentStep={1} />;
}
