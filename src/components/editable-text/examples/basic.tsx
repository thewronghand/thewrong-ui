import { EditableText } from "@thewrong/ui/editable-text";
import { useState } from "react";

/** 제목 고치기 */
export default function Example() {
  const [title, setTitle] = useState("연말 점검");
  return <EditableText aria-label="일정 이름" value={title} onCommit={(next) => setTitle(next)} />;
}
