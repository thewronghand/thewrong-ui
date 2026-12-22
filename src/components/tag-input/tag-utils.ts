export interface AddTagsOptions {
  maxTags?: number;
  validate?: (tag: string) => boolean;
}

/**
 * 쉼표·줄바꿈으로 나눈 글자를 태그로 더한다. 앞뒤 공백을 없애고, 빈 것·이미 있는 것·검사에 걸린 것은 뺀다.
 * `rejected`는 `validate`나 개수 제한에 걸려 남은 글자다.
 */
export function addTags(
  tags: readonly string[],
  text: string,
  { maxTags = Infinity, validate }: AddTagsOptions = {},
): { tags: string[]; rejected: string[] } {
  const next = [...tags];
  const rejected: string[] = [];
  for (const part of text.split(/[,\n]/)) {
    const tag = part.trim();
    if (!tag || next.includes(tag)) continue;
    if (next.length >= maxTags || (validate && !validate(tag))) rejected.push(tag);
    else next.push(tag);
  }
  return { tags: next, rejected };
}
