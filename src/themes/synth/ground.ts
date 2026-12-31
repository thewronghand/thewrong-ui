import { createGround, GROUND_INSIDE, type GroundToken } from "@/themes/ground";

import { NIGHT_INK, ui } from "./light";

/** 색으로 채운 면(보낸 말풍선, 토스트, 툴팁) 안에 놓은 것이 읽히게 색 토큰을 그 면에서 다시 만든다. */

interface Face { where: string; face: string; text: string; away: string }
const own = (face: string, text: string, toward: (share: number) => string, beyond: (share: number) => string): GroundToken[] => [
  [text, "primary", "primary-indicator", "fg-toast", "fg-toast-hover"],
  [toward(80), "primary-hover", "primary-active", "fg-toast-muted"],
  [face, "fg-on-primary", "bg-tooltip", "bg-toast"],
  [beyond(12), "bg-page"],
];
const ground = ({ where, face, text, away }: Face) => {
  const { toward, beyond, tokens } = createGround({ face, text, away });
  return `${where}:theme ${GROUND_INSIDE} {\n${tokens(own(face, text, toward, beyond))}\n}`;
};

export const GROUND = [
  { where: `${ui("chat-bubble")}[data-side="sent"]`, face: "#ff7a59", text: NIGHT_INK, away: "#fff" },
  { where: ui("toast", "action-toast"), face: "var(--color-bg-toast)", text: "var(--color-fg-toast)", away: "#000" },
].map(ground).join("\n");
