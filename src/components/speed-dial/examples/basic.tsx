import { SpeedDial } from "@thewrong/ui/speed-dial";
import { FileText, Image, Plus } from "lucide-react";

/**
 * 새로 만들기
 *
 * 화면 구석에 고정하려면 `isFixed`를 뺀다.
 */
export default function Example() {
  return (
    <SpeedDial
      isFixed={false}
      aria-label="새로 만들기"
      icon={<Plus />}
      actions={[
        { label: "문서", icon: <FileText />, onSelect: () => {} },
        { label: "사진", icon: <Image />, onSelect: () => {} },
      ]}
    />
  );
}
