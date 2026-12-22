import { Button } from "@thewrong/ui/button";
import { ButtonGroup } from "@thewrong/ui/button-group";
import { IconButton } from "@thewrong/ui/icon-button";
import { Menu } from "@thewrong/ui/menu";
import { ChevronDown } from "lucide-react";

/**
 * 분할 버튼
 *
 * 자주 쓰는 동작은 바로 누르고 나머지는 메뉴로 연다.
 */
export default function Example() {
  return (
    <ButtonGroup aria-label="저장">
      <Button>저장</Button>
      <Menu
        trigger={<IconButton aria-label="다른 저장 방법" variant="primary" appearance="filled"><ChevronDown /></IconButton>}
        items={[
          { label: "다른 이름으로 저장", onSelect: () => {} },
          { label: "저장하고 닫기", onSelect: () => {} },
        ]}
      />
    </ButtonGroup>
  );
}
