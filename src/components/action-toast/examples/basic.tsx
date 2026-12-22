import { showActionToast } from "@thewrong/ui/action-toast";
import { Button } from "@thewrong/ui/button";
import toast from "react-hot-toast";

const confirmDelete = () =>
  showActionToast({
    message: "상품을 지울까요?",
    actions: [
      { label: "취소", variant: "tertiary", appearance: "filled", onClick: () => {} },
      { label: "지우기", variant: "danger", appearance: "filled", onClick: () => toast.success("지웠습니다") },
    ],
  });

/** 지우기 전에 묻기 */
export default function Example() {
  return <Button size="small" variant="tertiary" onClick={confirmDelete}>지우기</Button>;
}
