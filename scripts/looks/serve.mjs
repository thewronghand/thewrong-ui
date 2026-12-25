import { preview } from "vite";

/** 빌드한 사이트를 연다. */
export async function serveSite(folder) {
  const server = await preview({ configFile: false, root: folder, build: { outDir: "." }, preview: { host: "127.0.0.1", port: 0 }, logLevel: "silent" });
  return { url: server.resolvedUrls.local[0], close: () => server.close() };
}
