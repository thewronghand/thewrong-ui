import { Input } from "@thewrong/ui/input";
import { useState } from "react";

/**
 * Label and error
 *
 * With both `hasError` and `help`, screen readers announce the help text as an error.
 */
export default function Example() {
  const [email, setEmail] = useState("me@");
  const isWrong = email !== "" && !/^\S+@\S+\.\S+$/.test(email);
  return (
    <Input
      label="Email"
      labelOption="sustain"
      value={email}
      onValueChange={setEmail}
      hasError={isWrong}
      help={isWrong ? "Enter a complete email address." : "We'll send your receipt here."}
      clearable
    />
  );
}
