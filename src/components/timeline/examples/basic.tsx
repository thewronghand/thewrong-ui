import { Timeline } from "@thewrong/ui/timeline";

/** 배송 과정 */
export default function Example() {
  return (
    <Timeline
      items={[
        { title: "배송 출발", time: "09:20", color: "primary" },
        { title: "상품 준비", time: "어제", color: "success" },
        { title: "주문 접수", time: "어제" },
      ]}
    />
  );
}
