import { UnstyledButton } from "@thewrong/ui/unstyled-button";

/** 모양을 직접 정하는 버튼 */
export default function Example() {
  return <UnstyledButton style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>모양 없는 버튼</UnstyledButton>;
}
