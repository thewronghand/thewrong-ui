import { Chip } from "@thewrong/ui/chip";
import { Stack } from "@thewrong/ui/stack";
import { useState } from "react";

const ALL = ["Bags", "Home", "Office"];

/** Pick several */
export default function Example() {
  const [picked, setPicked] = useState(["Bags"]);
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
