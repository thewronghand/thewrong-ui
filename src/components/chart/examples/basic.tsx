import { BarChart } from "@thewrong/ui/chart";

const orders = [
  { day: "Mon", count: 42 },
  { day: "Tue", count: 58 },
  { day: "Wed", count: 51 },
  { day: "Thu", count: 74 },
  { day: "Fri", count: 96 },
];

/** Orders per day */
export default function Example() {
  return <BarChart aria-label="Orders per day" data={orders} category="day" series={[{ key: "count", label: "Orders" }]} height={180} hasValues />;
}
