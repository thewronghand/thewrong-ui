import { Input } from "@thewrong/ui/input";
import { useState } from "react";

/**
 * 라벨과 오류
 *
 * `hasError`와 `help`를 함께 주면 스크린리더도 도움말을 오류로 읽는다.
 */
export default function Example() {
  const [email, setEmail] = useState("me@");
  const isWrong = email !== "" && !/^\S+@\S+\.\S+$/.test(email);
  return (
    <Input
      label="이메일"
      labelOption="sustain"
      value={email}
      onValueChange={setEmail}
      hasError={isWrong}
      help={isWrong ? "이메일 주소를 끝까지 적어 주세요." : "이 주소로 영수증을 보냅니다."}
      clearable
    />
  );
}
