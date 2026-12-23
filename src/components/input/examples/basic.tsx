import { Icon } from "@thewrong/ui/icon";
import { Input } from "@thewrong/ui/input";

/** Search field */
export default function Example() {
  return <Input size="small" aria-label="Search products" placeholder="Search products" trailingIcon={<Icon name="search" size={16} />} />;
}
