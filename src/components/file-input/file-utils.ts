export type FileRejectReason = "type" | "size" | "count";

export interface FileRejection {
  file: File;
  /** type은 형식, size는 용량, count는 개수 제한에 걸렸다. */
  reason: FileRejectReason;
}

export interface FileLimits {
  /** `<input accept>`와 같은 형식. */
  accept?: string;
  /** 파일 하나의 최대 크기(바이트). */
  maxSize?: number;
  /** 최대 개수. */
  maxFiles?: number;
}

/** `accept` 형식(`.png`, `image/*`, `application/pdf`)에 맞는지. 끌어다 놓은 파일은 브라우저가 거르지 않는다. */
export function matchesAccept(file: Pick<File, "name" | "type">, accept?: string): boolean {
  const patterns = accept?.split(",").map((pattern) => pattern.trim().toLowerCase()).filter(Boolean) ?? [];
  if (patterns.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return patterns.some((pattern) => {
    if (pattern.startsWith(".")) return name.endsWith(pattern);
    if (pattern === "*" || pattern === "*/*") return true;
    if (pattern.endsWith("/*")) return type.startsWith(pattern.slice(0, -1));
    return type === pattern;
  });
}

/** 새로 고른 파일을 제한에 맞는 것과 아닌 것으로 나눈다. `existingCount`는 이미 담긴 개수다. */
export function splitFiles(files: readonly File[], existingCount: number, { accept, maxSize, maxFiles = Infinity }: FileLimits) {
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  for (const file of files) {
    if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" });
    else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: "size" });
    else if (existingCount + accepted.length >= maxFiles) rejected.push({ file, reason: "count" });
    else accepted.push(file);
  }
  return { accepted, rejected };
}

/** 사람이 읽는 파일 크기. 1024 단위. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  const units = ["KB", "MB", "GB", "TB"];
  let size = bytes;
  let unit = -1;
  do {
    size /= 1024;
    unit += 1;
  } while (size >= 1024 && unit < units.length - 1);
  return `${size >= 10 ? Math.round(size) : Number(size.toFixed(1))}${units[unit]}`;
}

/** 파일마다 key를 붙인다. 앞의 것을 지워도 뒤의 key가 바뀌지 않게, 같은 파일을 두 번 고른 때에만 순번으로 가른다. */
export function withKeys(files: readonly File[]) {
  const counts = new Map<string, number>();
  return files.map((file) => {
    const name = `${file.name}-${file.size}-${file.lastModified}`;
    const count = counts.get(name) ?? 0;
    counts.set(name, count + 1);
    return { file, key: `${name}-${count}` };
  });
}
