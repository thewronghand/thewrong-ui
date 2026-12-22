import { useState } from "react";
import { createRoot } from "react-dom/client";

import { Button, type ButtonVariant } from "@/components/button";
import { Chip } from "@/components/chip";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { ThemeScope } from "@/components/theme-scope";
import "@/styles/index.css";
import { buildThemeCss, defineTheme } from "@/theme";

const themes = [
  defineTheme({
    name: "a",
    radius: "large",
    tokens: { "--color-primary": "#ff0000", "--color-bg-page": ["#fff0f0", "#200000"] },
    components: { stack: { base: { letterSpacing: "3px" } } },
    variants: { button: { brand: { backgroundColor: "#112233", color: "#ffffff", ":hover": { backgroundColor: "#445566" } } } },
    icons: { x: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg>' },
  }),
  defineTheme({ name: "b", tokens: { "--color-primary": "#0000ff" } }),
  defineTheme({ name: "still", motion: "none", conditions: [{ when: { width: { below: 640 } }, text: { base: 20 } }] }),
];

/** 테마 규칙과 토큰이 닿는지 재는 요소. */
const Probe = ({ id }: { id: string }) => <div id={id} data-ui="stack">{id}</div>;
const noop = () => {};
// 앱에서는 CLI가 만든 타입 선언이 이 이름을 허용한다.
const brand = "brand" as ButtonVariant;

function ModalButton({ id }: { id: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button id={id} onClick={() => setIsOpen(true)}>모달</Button>
      <Modal open={isOpen} onOpenChange={setIsOpen} title="설정"><Button>확인</Button></Modal>
    </>
  );
}

function Page() {
  return (
    <div data-ready="">
      <Probe id="plain" />
      <ModalButton id="open-plain" />
      <Button id="primary-off" disabled>비활성</Button>
      <ThemeScope mode="dark">
        <Probe id="dark" />
        <ThemeScope mode="light">
          <Probe id="dark-light" />
          <ThemeScope mode="dark"><Probe id="dark-light-dark" /></ThemeScope>
        </ThemeScope>
        <ThemeScope theme="a"><Probe id="dark-a" /></ThemeScope>
      </ThemeScope>
      <ThemeScope theme="a">
        <Probe id="a" />
        <Menu trigger={<Button id="open-menu">메뉴</Button>} items={[{ label: "이름 바꾸기", onSelect: noop }]} />
        <Button id="brand" variant={brand}>브랜드</Button>
        <Button id="brand-off" variant={brand} disabled>브랜드</Button>
        <span id="remove"><Chip onRemove={noop}>지우기</Chip></span>
        <ThemeScope mode="dark">
          <Probe id="a-dark" />
          <ModalButton id="open-modal" />
          <ThemeScope mode="light"><Probe id="a-dark-light" /></ThemeScope>
        </ThemeScope>
        <ThemeScope theme="b">
          <Probe id="a-b" />
          <ThemeScope mode="dark"><Probe id="a-b-dark" /></ThemeScope>
          <ThemeScope theme="a"><Probe id="a-b-a" /></ThemeScope>
        </ThemeScope>
        <ThemeScope theme="default"><Probe id="a-default" /></ThemeScope>
      </ThemeScope>
    </div>
  );
}

const style = document.createElement("style");
style.textContent = themes.map((theme) => buildThemeCss(theme).css).join("\n");
document.head.append(style);
createRoot(document.getElementById("root")!).render(<Page />);
