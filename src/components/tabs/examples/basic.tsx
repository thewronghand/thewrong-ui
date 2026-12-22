import { Tabs } from "@thewrong/ui/tabs";

/** 내용 바꾸기 */
export default function Example() {
  return (
    <Tabs
      aria-label="알림"
      items={[
        { value: "all", label: "전체", content: "알림 12개" },
        { value: "mail", label: "이메일", content: "알림 3개" },
      ]}
    />
  );
}
