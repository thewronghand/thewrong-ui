import { Card } from "@thewrong/ui/card";
import { Grid } from "@thewrong/ui/grid";

/** Three columns */
export default function Example() {
  return (
    <Grid columns={3} gap="small">
      {[1, 2, 3, 4, 5, 6].map((number) => <Card key={number} variant="filled" padding="none">{number}</Card>)}
    </Grid>
  );
}
