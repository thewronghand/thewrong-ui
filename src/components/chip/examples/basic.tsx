import { Chip } from "@thewrong/ui/chip";
import { Stack } from "@thewrong/ui/stack";
import { useState } from "react";

const ALL = ["가방", "생활", "문구"];

/** 여러 개 고르기 */
export default function Example() {
  const [picked, setPicked] = useState(["가방"]);
  return (
    <Stack direction="row" gap="small">
      {ALL.map((name) => (
        <Chip
          key={name}
          selected={picked.includes(name)}
          onSelectedChange={(selected) => setPicked(selected ? [...picked, name] : picked.filter((item) => item !== name))}
        >
          {name}
        </Chip>
      ))}
    </Stack>
  );
}
