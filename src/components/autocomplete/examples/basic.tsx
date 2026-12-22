import { Autocomplete } from "@thewrong/ui/autocomplete";

/** 도시 추천 */
export default function Example() {
  return <Autocomplete size="small" aria-label="도시" placeholder="도시" options={["서울", "부산", "대구", "광주"]} />;
}
