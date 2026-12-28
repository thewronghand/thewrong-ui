import { PieChart } from "@thewrong/ui/chart";
import { Text } from "@thewrong/ui/text";

const sources = [
  { label: "Search", value: 1240 },
  { label: "Direct", value: 760 },
  { label: "Social", value: 430 },
  { label: "Email", value: 210 },
];

/**
 * Parts of a whole
 *
 * Values and percentages are always listed next to the chart.
 */
export default function Example() {
  return (
    <PieChart
      aria-label="Traffic sources"
      variant="donut"
      data={sources}
      center={<Text weight="semibold">2,640</Text>}
    />
  );
}
