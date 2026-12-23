/** 글자가 검은 로고라 다크에서는 밝기만 뒤집고 밑줄의 빨강은 남긴다. */
export function Logo({ className = "" }: { className?: string }) {
  return <img src="./logo.png" alt="" className={`dark:invert dark:hue-rotate-180 ${className}`} />;
}
