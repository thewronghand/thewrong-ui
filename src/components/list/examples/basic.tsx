import { Avatar } from "@thewrong/ui/avatar";
import { List, ListItem } from "@thewrong/ui/list";

/** People */
export default function Example() {
  return (
    <List isDivided size="small">
      <ListItem leading={<Avatar name="Maya Chen" size="small" />} description="Design">Maya Chen</ListItem>
      <ListItem leading={<Avatar name="Leo Park" size="small" />} description="Engineering">Leo Park</ListItem>
    </List>
  );
}
