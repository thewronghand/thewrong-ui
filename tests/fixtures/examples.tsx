import { useEffect, type ComponentType } from "react";
import { createRoot } from "react-dom/client";

import { ErrorBoundary } from "@/components/error-boundary";
import { ToastProvider } from "@/components/toast";
import { buildThemeCss } from "@/theme";
import * as themes from "@/themes";
import "@/styles/index.css";

// 모든 컴포넌트의 예제를 한 화면에 그린다. `?only=button`을 붙이면 그 컴포넌트만 그린다.
const modules = import.meta.glob<ComponentType>("../../src/components/*/examples/*.tsx", { import: "default", eager: true });
const only = new URLSearchParams(location.search).get("only");
const examples = Object.entries(modules)
  .map(([path, Component]) => ({ id: path.replace(/^.*components\/(.+)\/examples\/(.+)\.tsx$/, "$1/$2"), Component }))
  .filter(({ id }) => !only || id.startsWith(`${only}/`));

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);

function Examples() {
  useEffect(() => {
    document.documentElement.setAttribute("data-ready", "");
  }, []);
  return (
    <>
      {examples.map(({ id, Component }) => (
        <section key={id} data-example={id} aria-label={id} className="p-4">
          <ErrorBoundary fallbackRender={() => <p data-failed>{id}</p>}>
            <Component />
          </ErrorBoundary>
        </section>
      ))}
      <ToastProvider />
    </>
  );
}

document.body.className = "bg-bg-page text-fg-default";
createRoot(document.getElementById("root")!).render(<Examples />);
