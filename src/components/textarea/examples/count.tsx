import { Textarea } from "@thewrong/ui/textarea";

/** 글자 수 */
export default function Example() {
  return <Textarea label="상품 소개" maxLength={200} showCount defaultValue="가볍고 튼튼한 매일 가방" />;
}
