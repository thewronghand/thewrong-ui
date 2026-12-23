import { Alert } from "@thewrong/ui/alert";
import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";

/** Colors and actions */
export default function Example() {
  return (
    <Stack gap="small">
      <Alert color="success" title="Saved">Your changes are live.</Alert>
      <Alert color="warning" title="Only 3 left in stock" actions={<Button size="mini" appearance="outlined">Reorder</Button>}>
        They may run out this week.
      </Alert>
      <Alert color="error" title="Payment failed" onClose={() => {}}>Check your card details and try again.</Alert>
    </Stack>
  );
}
