import { LocaleProvider, en, ko } from "@thewrong/ui/locale-provider";
import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { Select } from "@thewrong/ui/select";
import { Stack } from "@thewrong/ui/stack";
import { useState } from "react";

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "ko", label: "Korean" },
];

const COUNTRIES = [
  { value: "kr", label: "Korea" },
  { value: "us", label: "United States" },
];

/** Switching the built-in text to Korean */
export default function Example() {
  const [language, setLanguage] = useState("ko");
  const [country, setCountry] = useState("");
  return (
    <LocaleProvider messages={language === "ko" ? ko : en}>
      <Stack gap="small">
        <SegmentedControl aria-label="Language" options={LANGUAGES} value={language} onValueChange={setLanguage} />
        <Select aria-label="Country" options={COUNTRIES} value={country} onValueChange={setCountry} />
      </Stack>
    </LocaleProvider>
  );
}
