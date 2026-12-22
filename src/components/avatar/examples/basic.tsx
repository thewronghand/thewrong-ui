import { Avatar, AvatarGroup } from "@thewrong/ui/avatar";

const PEOPLE = ["김서연", "박지훈", "이도윤", "최하린"];

/** 겹쳐 놓기 */
export default function Example() {
  return (
    <AvatarGroup max={3} size="small">
      {PEOPLE.map((name) => <Avatar key={name} name={name} size="small" />)}
    </AvatarGroup>
  );
}
