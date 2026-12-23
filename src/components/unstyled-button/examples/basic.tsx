import { UnstyledButton } from "@thewrong/ui/unstyled-button";

/** A button you style yourself */
export default function Example() {
  return <UnstyledButton style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>No styles attached</UnstyledButton>;
}
