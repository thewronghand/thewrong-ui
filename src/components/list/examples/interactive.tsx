import { Badge } from "@thewrong/ui/badge";
import { List, ListItem } from "@thewrong/ui/list";
import { useState } from "react";

const MAILS = [
  { id: "a", title: "December statement", from: "Finance", isNew: true },
  { id: "b", title: "Holiday schedule", from: "Operations", isNew: false },
];

/** Clickable items */
export default function Example() {
  const [openId, setOpenId] = useState("a");
  return (
    <List>
      {MAILS.map((mail) => (
        <ListItem
          key={mail.id}
          description={mail.from}
          trailing={mail.isNew && <Badge size="small" color="primary">New</Badge>}
          isSelected={mail.id === openId}
          onClick={() => setOpenId(mail.id)}
        >
          {mail.title}
        </ListItem>
      ))}
    </List>
  );
}
