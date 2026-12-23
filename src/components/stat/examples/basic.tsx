import { Stat } from "@thewrong/ui/stat";

/** Sales this month */
export default function Example() {
  return <Stat size="small" label="Sales" value="1,248" unit="orders" change="8.2%" trend="up" />;
}
