import { TransferList } from "@thewrong/ui/transfer-list";

const PEOPLE = ["김서연", "박지훈", "이도윤"].map((name) => ({ value: name, label: name }));

/** 담당자 옮기기 */
export default function Example() {
  return <TransferList aria-label="담당자" listHeight={110} options={PEOPLE} defaultValue={["김서연"]} />;
}
