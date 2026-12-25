import { Button } from "@thewrong/ui/button";
import { useConfirm } from "@thewrong/ui/confirm-dialog";
import { Stack } from "@thewrong/ui/stack";
import { StatusText } from "@thewrong/ui/status-text";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 900));

/** Ask before deleting */
export default function Example() {
  const { confirm, dialog } = useConfirm();
  const [result, setResult] = useState("");
  const remove = async () => {
    const isDeleted = await confirm({
      title: "Delete project",
      description: "12 files will be deleted too. This can't be undone.",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      onConfirm: wait,
    });
    setResult(isDeleted ? "Deleted" : "Kept");
  };
  return (
    <Stack gap="small" align="start">
      <Button size="small" variant="danger" onClick={remove}>Delete project</Button>
      <StatusText size="mini">{result}</StatusText>
      {dialog}
    </Stack>
  );
}
