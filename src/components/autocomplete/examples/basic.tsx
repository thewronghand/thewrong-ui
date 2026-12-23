import { Autocomplete } from "@thewrong/ui/autocomplete";

/** City suggestions */
export default function Example() {
  return <Autocomplete size="small" aria-label="City" placeholder="City" options={["Seoul", "Busan", "Daegu", "Gwangju"]} />;
}
