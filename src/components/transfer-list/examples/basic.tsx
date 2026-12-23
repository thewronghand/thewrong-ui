import { TransferList } from "@thewrong/ui/transfer-list";

const PEOPLE = ["Maya Chen", "Leo Park", "Nora Diaz"].map((name) => ({ value: name, label: name }));

/** Move people */
export default function Example() {
  return <TransferList aria-label="Assignees" sourceLabel="Available" targetLabel="Selected" listHeight={110} options={PEOPLE} defaultValue={["Maya Chen"]} />;
}
