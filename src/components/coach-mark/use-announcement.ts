import { useEffect, useRef, useState, type RefObject } from "react";

interface AnnouncementOptions {
  /** 말풍선이 눈에 보이는지. 가려진 동안에는 읽지 않고, 처음 보일 때 읽는다. */
  isVisible: boolean;
  open: boolean;
  target: HTMLElement | null;
  title: RefObject<HTMLElement | null>;
  text: RefObject<HTMLElement | null>;
  /** 단계를 읽는 글. */
  step?: string;
}

/** 알림 영역이 화면에 놓인 뒤에 글이 들어와야 스크린 리더가 읽는다. */
const SETTLE_MS = 100;

const readText = (node: HTMLElement | null) => (node?.innerText ?? "").replace(/\s+/g, " ").trim();
const endSentence = (text: string) => (/[.!?。…]$/.test(text) ? text : `${text}.`);

/**
 * 열릴 때와 단계가 바뀔 때 알림 영역에 넣을 글. 단계, 대상, 제목 가운데 하나가 바뀌면 다른 단계로 본다.
 * 내용만 바뀐 것은 다시 읽지 않는다. 진행률이 오를 때마다 처음부터 읽게 된다.
 */
export function useAnnouncement({ isVisible, open, target, title, text, step }: AnnouncementOptions): string {
  const [message, setMessage] = useState("");
  const announced = useRef<{ target: HTMLElement | null; heading: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (open) return;
    clearTimeout(timer.current);
    announced.current = null;
    setMessage("");
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // 제목은 그릴 때마다 새 요소일 수 있어 그려진 글로 견준다.
  useEffect(() => {
    if (!isVisible) return;
    const heading = `${step ?? ""}\n${readText(title.current)}`;
    if (announced.current?.target === target && announced.current.heading === heading) return;
    announced.current = { target, heading };
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setMessage([readText(title.current), readText(text.current), step ?? ""].filter(Boolean).map(endSentence).join(" "));
    }, SETTLE_MS);
  });
  return message;
}
