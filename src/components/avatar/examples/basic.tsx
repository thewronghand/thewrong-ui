import { Avatar, AvatarGroup } from "@thewrong/ui/avatar";

const PEOPLE = ["Maya Chen", "Leo Park", "Nora Diaz", "Sam Reed"];

/** Stacked */
export default function Example() {
  return (
    <AvatarGroup max={3} size="small">
      {PEOPLE.map((name) => <Avatar key={name} name={name} size="small" />)}
    </AvatarGroup>
  );
}
