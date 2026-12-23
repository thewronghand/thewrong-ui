import { Input } from "@thewrong/ui/input";
import { Search } from "lucide-react";

/** Search field */
export default function Example() {
  return <Input size="small" aria-label="Search products" placeholder="Search products" trailingIcon={<Search size={16} />} />;
}
