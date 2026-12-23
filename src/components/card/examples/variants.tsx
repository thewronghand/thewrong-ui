import { Card } from "@thewrong/ui/card";
import { Grid } from "@thewrong/ui/grid";

/**
 * Variants
 *
 * Stick to one variant per screen and lift only the most important card with `elevated`.
 */
export default function Example() {
  return (
    <Grid minItemWidth={160} gap="small">
      <Card title="outlined">Set apart by a border</Card>
      <Card variant="elevated" title="elevated">Lifted by a shadow</Card>
      <Card variant="filled" title="filled">Grouped by a fill</Card>
    </Grid>
  );
}
