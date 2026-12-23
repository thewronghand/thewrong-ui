import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";
import toast from "react-hot-toast";

const upload = () => new Promise((resolve) => setTimeout(resolve, 1500));

/** Failure and progress */
export default function Example() {
  return (
    <Stack direction="row" gap="small" wrap="wrap">
      <Button variant="tertiary" onClick={() => toast.error("Could not save")}>Fail</Button>
      <Button
        variant="tertiary"
        onClick={() => toast.promise(upload(), { loading: "Uploading", success: "Uploaded", error: "Upload failed" })}
      >
        Upload
      </Button>
    </Stack>
  );
}
