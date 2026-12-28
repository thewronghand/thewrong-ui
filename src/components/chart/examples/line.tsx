import { LineChart } from "@thewrong/ui/chart";

const visitors = [
  { date: "Mar 1", web: 820, app: 410 },
  { date: "Mar 5", web: 932, app: 480 },
  { date: "Mar 9", web: 901, app: 575 },
  { date: "Mar 13", web: 1034, app: 610 },
  { date: "Mar 17", web: 1290, app: 742 },
  { date: "Mar 21", web: 1180, app: 890 },
  { date: "Mar 25", web: 1320, app: 1015 },
];

/**
 * Lines over time
 *
 * Hover, tap, or use the arrow keys to read every series at one point.
 */
export default function Example() {
  return (
    <LineChart
      aria-label="Visitors by channel"
      data={visitors}
      category="date"
      series={[{ key: "web", label: "Web" }, { key: "app", label: "App" }]}
      hasArea
    />
  );
}
