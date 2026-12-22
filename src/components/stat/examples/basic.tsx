import { Stat } from "@thewrong/ui/stat";

/** 이번 달 매출 */
export default function Example() {
  return <Stat size="small" label="매출" value="1,248" unit="만원" change="8.2%" trend="up" />;
}
