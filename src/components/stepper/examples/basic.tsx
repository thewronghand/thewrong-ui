import { Stepper } from "@thewrong/ui/stepper";

const STEPS = [
  { id: "info", label: "정보" },
  { id: "photo", label: "사진" },
  { id: "open", label: "공개" },
];

/** 지금 단계 */
export default function Example() {
  return <Stepper aria-label="상품 등록" steps={STEPS} currentStep={1} />;
}
