import { Button } from "@thewrong/ui/button";
import toast from "react-hot-toast";

/**
 * Show a toast
 *
 * Place `ToastProvider` once at the root of your app.
 */
export default function Example() {
  return <Button size="small" variant="tertiary" onClick={() => toast.success("Saved")}>Toast</Button>;
}
