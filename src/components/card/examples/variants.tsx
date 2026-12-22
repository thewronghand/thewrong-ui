import { Card } from "@thewrong/ui/card";
import { Grid } from "@thewrong/ui/grid";

/**
 * 종류
 *
 * 화면 하나에는 한 종류만 쓰고, 가장 중요한 카드만 `elevated`로 띄운다.
 */
export default function Example() {
  return (
    <Grid minItemWidth={160} gap="small">
      <Card title="outlined">테두리로 나눈다</Card>
      <Card variant="elevated" title="elevated">그림자로 띄운다</Card>
      <Card variant="filled" title="filled">바탕색으로 묶는다</Card>
    </Grid>
  );
}
