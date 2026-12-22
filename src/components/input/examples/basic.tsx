import { Input } from "@thewrong/ui/input";
import { Search } from "lucide-react";

/** 검색 칸 */
export default function Example() {
  return <Input size="small" aria-label="상품 찾기" placeholder="상품 찾기" trailingIcon={<Search size={16} />} />;
}
