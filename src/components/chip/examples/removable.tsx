import { Chip } from "@thewrong/ui/chip";
import { Stack } from "@thewrong/ui/stack";
import { useState } from "react";

/** Remove one by one */
export default function Example() {
  const [names, setNames] = useState(["Seoul", "Busan", "Daegu"]);
  return (
    <Stack direction="row" gap="small" wrap="wrap">
      {names.map((name) => (
        <Chip key={name} onRemove={() => setNames(names.filter((item) => item !== name))}>{name}</Chip>
      ))}
    </Stack>
  );
}
