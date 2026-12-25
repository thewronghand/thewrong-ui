import type { TypingDotsProps } from "./types";
import { slot } from "@/components/_shared/slot";

const DOT_COUNT = 3;
/** 옆 점이 늦게 시작하는 시간. `ui-typing-dot`의 한 주기(1.2초)를 점 수로 나눠야 파도가 끊기지 않는다. */
const STAGGER_MS = 400;

/**
 * 값이 아직 없는 자리에 놓는 점 3개 인디케이터입니다. 채팅의 "입력 중"과
 * 값 로딩("잔고를 불러오는 중")에 모두 씁니다.
 *
 * **색과 크기를 스스로 정하지 않습니다.** 점은 `currentColor`를 쓰고 지름은
 * `em`이라 놓인 자리의 글자색·글자크기를 그대로 따릅니다.
 * 색을 바꾸려면 부모의 text 색을 바꿉니다.
 */
export function TypingDots({ label }: TypingDotsProps) {
  return (
    <span
      {...slot("typing-dots")}
      role="status"
      aria-label={label}
      // baseline 정렬 — 텍스트 자리를 대신 채우므로 옆 글자와 밑선을 맞춘다.
      className="inline-flex items-center gap-[0.2em] align-baseline"
    >
      {Array.from({ length: DOT_COUNT }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="ui-typing-dot inline-block size-[0.35em] rounded-full bg-current"
          // 음수로 주어 처음부터 저마다 다른 높이에서 움직인다.
          style={{ animationDelay: `${(index - DOT_COUNT) * STAGGER_MS}ms` }}
        />
      ))}
    </span>
  );
}
