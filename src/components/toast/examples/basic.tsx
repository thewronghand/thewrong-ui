import { Button } from "@thewrong/ui/button";
import toast from "react-hot-toast";

/**
 * 알림 띄우기
 *
 * 앱의 가장 바깥에 `ToastProvider`를 한 번 둔다.
 */
export default function Example() {
  return <Button size="small" variant="tertiary" onClick={() => toast.success("저장했습니다")}>띄우기</Button>;
}
