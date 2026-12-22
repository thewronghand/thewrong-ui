import { MultiSelect } from "@thewrong/ui/select";
import { useState } from "react";

const TEAMS = ["디자인", "개발", "운영", "마케팅"].map((name) => ({ value: name, label: name }));

/**
 * 여러 개 고르기
 *
 * 고른 이름이 칸보다 길어지면 "3개 선택"으로 줄어든다.
 */
export default function Example() {
  const [teams, setTeams] = useState(["디자인", "개발"]);
  return <MultiSelect aria-label="팀" options={TEAMS} value={teams} onValueChange={setTeams} showSelectAll />;
}
