import { defineTheme } from "@/theme";

/** 색뿐 아니라 컴포넌트의 모양까지 바꾼 예시. 툴바의 Theme에서 Honey를 고르면 보인다. */
export const exampleTheme = defineTheme({
  name: "honey",
  accent: "#ffd54a",
  radius: "full",
  components: {
    button: {
      base: { fontWeight: "700", letterSpacing: "0.01em" },
      "variant:primary appearance:filled": {
        boxShadow: "0 3px 0 #b8860b",
        ":active": { transform: "translateY(2px)", boxShadow: "0 1px 0 #b8860b" },
        ":disabled": { boxShadow: "none" },
      },
      "variant:primary pending": { boxShadow: "none" },
      "appearance:outlined": { borderWidth: "2px" },
    },
    "icon-button": {
      "variant:primary appearance:filled": { boxShadow: "0 3px 0 #b8860b", ":disabled": { boxShadow: "none" } },
    },
    card: {
      base: { boxShadow: ["0 4px 0 #f3e3a8", "0 4px 0 #0b0f19"] },
      "variant:outlined": { borderWidth: "2px" },
    },
    badge: { base: { textTransform: "uppercase", letterSpacing: "0.04em" } },
    modal: { base: { borderRadius: "28px" } },
  },
});
