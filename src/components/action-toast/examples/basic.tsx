import { showActionToast } from "@thewrong/ui/action-toast";
import { Button } from "@thewrong/ui/button";
import toast from "react-hot-toast";

const confirmDelete = () =>
  showActionToast({
    message: "Delete this item?",
    actions: [
      { label: "Cancel", variant: "tertiary", appearance: "filled", onClick: () => {} },
      { label: "Delete", variant: "danger", appearance: "filled", onClick: () => toast.success("Deleted") },
    ],
  });

/** Ask before deleting */
export default function Example() {
  return <Button size="small" variant="tertiary" onClick={confirmDelete}>Delete</Button>;
}
