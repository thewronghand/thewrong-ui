import { Button } from "@thewrong/ui/button";
import { ThemeScope } from "@thewrong/ui/theme-scope";

/** A different theme for one part */
export default function Example() {
  return (
    <ThemeScope theme="carrot" mode="dark" style={{ padding: 12 }}>
      <Button size="small">Another theme</Button>
    </ThemeScope>
  );
}
