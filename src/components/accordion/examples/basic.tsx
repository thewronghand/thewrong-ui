import { Accordion } from "@thewrong/ui/accordion";

/** 자주 묻는 질문 */
export default function Example() {
  return (
    <Accordion
      defaultValue={["ship"]}
      items={[
        { value: "ship", title: "언제 도착하나요?", content: "보통 이틀 걸립니다." },
        { value: "back", title: "반품할 수 있나요?", content: "7일 안에 신청하세요." },
      ]}
    />
  );
}
