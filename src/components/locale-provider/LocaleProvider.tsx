import type { ReactNode } from "react";

import { MessagesContext } from "@/locale/context";
import type { Messages } from "@/locale/en";

export interface LocaleProviderProps {
  /** 컴포넌트가 스스로 쓰는 글. `ko`를 넘기거나, 펼쳐서 몇 개만 바꾼다. */
  messages: Messages;
  children: ReactNode;
}

/**
 * 컴포넌트가 스스로 쓰는 글의 언어를 정한다. 감싸지 않으면 영어다.
 *
 * - 달력의 요일, 표의 페이지 줄, 빈 목록 안내처럼 화면에 보이는 글과 스크린리더가 읽는 이름이 함께 바뀐다.
 * - 컴포넌트에 직접 준 글(`placeholder`, `closeLabel`, `emptyMessage` 등)이 우선한다.
 *
 * @example
 * ```tsx
 * <LocaleProvider messages={ko}>
 *   <App />
 * </LocaleProvider>
 * ```
 */
export function LocaleProvider({ messages, children }: LocaleProviderProps) {
  return <MessagesContext.Provider value={messages}>{children}</MessagesContext.Provider>;
}
