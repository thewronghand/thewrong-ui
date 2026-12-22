import { Avatar } from "@thewrong/ui/avatar";
import { List, ListItem } from "@thewrong/ui/list";

/** 사람 목록 */
export default function Example() {
  return (
    <List isDivided size="small">
      <ListItem leading={<Avatar name="김서연" size="small" />} description="디자인">김서연</ListItem>
      <ListItem leading={<Avatar name="박지훈" size="small" />} description="개발">박지훈</ListItem>
    </List>
  );
}
