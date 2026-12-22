import { Badge } from "@thewrong/ui/badge";
import { List, ListItem } from "@thewrong/ui/list";
import { useState } from "react";

const MAILS = [
  { id: "a", title: "12월 정산 안내", from: "회계팀", isNew: true },
  { id: "b", title: "연말 휴무 일정", from: "운영팀", isNew: false },
];

/** 누르는 항목 */
export default function Example() {
  const [openId, setOpenId] = useState("a");
  return (
    <List>
      {MAILS.map((mail) => (
        <ListItem
          key={mail.id}
          description={mail.from}
          trailing={mail.isNew && <Badge size="small" color="primary">새 글</Badge>}
          isSelected={mail.id === openId}
          onClick={() => setOpenId(mail.id)}
        >
          {mail.title}
        </ListItem>
      ))}
    </List>
  );
}
