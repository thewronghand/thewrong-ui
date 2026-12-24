import { showActionToast } from "@thewrong/ui/action-toast";
import { Button } from "@thewrong/ui/button";
import toast from "react-hot-toast";

const askToReload = () =>
  showActionToast({
    message: "A new version is ready. Reload now?",
    tone: "info",
    actions: [
      { label: "Later", variant: "tertiary", appearance: "filled", onClick: () => {} },
      { label: "Reload", variant: "primary", appearance: "filled", onClick: () => toast.success("Reloaded") },
    ],
  });

/** Ask a short question */
export default function Example() {
  return <Button size="small" variant="tertiary" onClick={askToReload}>Check for updates</Button>;
}
