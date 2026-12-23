import { MultiSelect } from "@thewrong/ui/select";
import { useState } from "react";

const TEAMS = ["Design", "Engineering", "Operations", "Marketing"].map((name) => ({ value: name, label: name }));

/**
 * Pick several
 *
 * When the names outgrow the field, they collapse into a count.
 */
export default function Example() {
  const [teams, setTeams] = useState(["Design", "Engineering"]);
  return <MultiSelect aria-label="Team" options={TEAMS} value={teams} onValueChange={setTeams} showSelectAll />;
}
