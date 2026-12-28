import { BarChart } from "@thewrong/ui/chart";

const tickets = [
  { team: "Payments", done: 34, open: 9, blocked: 3 },
  { team: "Search and discovery", done: 27, open: 14, blocked: 1 },
  { team: "Mobile", done: 22, open: 6, blocked: 5 },
];

/**
 * Stacked rows
 *
 * Horizontal bars leave room for long names. Status colors carry their usual meaning.
 */
export default function Example() {
  return (
    <BarChart
      aria-label="Tickets by team"
      data={tickets}
      category="team"
      orientation="horizontal"
      isStacked
      hasValues
      series={[
        { key: "done", label: "Done", color: "success" },
        { key: "open", label: "Open", color: "neutral" },
        { key: "blocked", label: "Blocked", color: "error" },
      ]}
    />
  );
}
