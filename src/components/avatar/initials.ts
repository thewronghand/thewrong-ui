const HANGUL = /^[가-힣]+$/;

/**
 * 이름에서 대체 글자를 뽑는다.
 * 붙여 쓴 한글은 사람이면 성을 뺀 뒤 두 글자(홍길동 → 길동), 팀·회사면 앞 두 글자(디자인팀 → 디자)다. 그 밖에는 첫 단어와 마지막 단어의 첫 글자다.
 */
export function getInitials(name: string, isGroup = false): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1 && HANGUL.test(words[0])) return isGroup ? words[0].slice(0, 2) : words[0].slice(-2);
  const first = Array.from(words[0])[0] ?? "";
  const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? "") : "";
  return (first + last).toUpperCase();
}
