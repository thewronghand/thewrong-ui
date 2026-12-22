/** 대소문자와 앞뒤 공백을 무시한 포함 검사. 띄어 쓴 낱말은 순서와 상관없이 모두 들어 있어야 한다. */
export function matchesQuery(query: string, ...fields: Array<string | undefined>): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  // 붙여 쓴 검색어도 띄어 쓴 이름을 찾도록 공백을 뺀 글자도 함께 본다.
  const text = fields.filter(Boolean).join(" ").toLowerCase();
  const compact = text.replace(/\s+/g, "");
  return words.every((word) => text.includes(word) || compact.includes(word));
}
