import { Button } from "@thewrong/ui/button";
import { ThemeScope } from "@thewrong/ui/theme-scope";

/** 이 부분만 다른 테마 */
export default function Example() {
  return (
    <ThemeScope theme="carrot" mode="dark" style={{ padding: 12 }}>
      <Button size="small">다른 테마</Button>
    </ThemeScope>
  );
}
