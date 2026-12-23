import { EditableText } from "@thewrong/ui/editable-text";
import { useState } from "react";

/** Edit a title */
export default function Example() {
  const [title, setTitle] = useState("Year-end audit");
  return <EditableText aria-label="Event name" value={title} onCommit={(next) => setTitle(next)} />;
}
