import { createContext, useContext } from "react";

import { en, type Messages } from "./en";

export const MessagesContext = createContext<Messages>(en);

/** 컴포넌트가 스스로 쓰는 글. `LocaleProvider`로 감싸지 않았으면 영어다. */
export const useMessages = () => useContext(MessagesContext);
