import { showActionToast } from "@thewrong/ui/action-toast";
import { BottomSheet } from "@thewrong/ui/bottom-sheet";
import { Button } from "@thewrong/ui/button";
import { CoachMark } from "@thewrong/ui/coach-mark";
import { CommandPalette } from "@thewrong/ui/command-palette";
import { ConfirmDialog } from "@thewrong/ui/confirm-dialog";
import { ContextMenu } from "@thewrong/ui/context-menu";
import { Drawer } from "@thewrong/ui/drawer";
import { Icon } from "@thewrong/ui/icon";
import { InfoTooltip } from "@thewrong/ui/info-tooltip";
import { Lightbox } from "@thewrong/ui/lightbox";
import { Menu, type MenuEntry } from "@thewrong/ui/menu";
import { Modal, ModalActions, ModalSubView, StandardModal } from "@thewrong/ui/modal";
import { Popover } from "@thewrong/ui/popover";
import { ResponsiveOverlay } from "@thewrong/ui/responsive-overlay";
import { SpeedDial } from "@thewrong/ui/speed-dial";
import { Text } from "@thewrong/ui/text";
import type { ToastProvider } from "@thewrong/ui/toast";
import { Tooltip } from "@thewrong/ui/tooltip";
import { useState, type ComponentProps, type ReactNode } from "react";
import toast from "react-hot-toast";

import { OFF_ON, ON_OFF, sheet, type Sheet } from "./define";
import { idle, LASTING, Opener, PLUS, REASON, trigger } from "./parts";

const PADDINGS = ["none", "small", "medium", "large"] as const;
const MODAL_SIZES = [undefined, "small", "medium", "large", "xlarge"] as const;
const SIDES = { top: ["top", "bottom", "left", "right"], bottom: ["bottom", "top", "left", "right"] } as const;
/** 창이 함께 받지만 모양이 없는 것. */
const OVERLAY = { open: REASON.open, trapFocus: "키보드로 옮기는 곳만 정한다" };
const body = <Text>12 items ship on Monday.</Text>;
/** 닫기 버튼과 ESC를 막은 창도 닫을 수 있게 늘 놓는다. */
const closer = (close: () => void) => <Button size="small" onClick={close}>Done</Button>;

/** 메뉴의 모든 항목 상태. */
const ENTRIES: MenuEntry[] = [
  { type: "label", label: "Order" },
  { label: "Rename", icon: <Icon name="pencil" />, shortcut: "R", onSelect: idle },
  { label: "Print", description: "Two pages", onSelect: idle },
  { label: "Archive", disabled: true, onSelect: idle },
  { label: "Show prices", checked: true, onCheckedChange: idle },
  { label: "Show notes", checked: false, onCheckedChange: idle },
  { label: "Show drafts", checked: true, disabled: true, onCheckedChange: idle },
  { label: "Move to", children: [{ label: "Paid", onSelect: idle }] },
  { type: "separator" },
  { label: "Delete", isDanger: true, onSelect: idle },
  { label: "Delete all", isDanger: true, disabled: true, onSelect: idle },
];
const photo = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="${color}"/></svg>`)}`;
const PHOTOS = [{ src: photo("#0f766e"), alt: "Green", caption: "First photo" }, { src: photo("#b45309"), alt: "Brown", caption: "Second photo" }, { src: photo("#4338ca"), alt: "Blue" }];

/** 토스트는 컴포넌트가 아니라 함수로 띄우므로 종류를 직접 적는다. */
const TOASTS = {
  success: () => toast.success("Saved", { duration: LASTING }),
  error: () => toast.error("Could not save", { duration: LASTING }),
  loading: () => toast.loading("Saving", { duration: LASTING }),
  blank: () => toast("A new version is out", { duration: LASTING }),
};
/** 여는 버튼을 강조한다. */
function Guided({ children }: { children: (overlay: { open: boolean; onOpenChange: (open: boolean) => void; target: HTMLElement | null }) => ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [open, onOpenChange] = useState(false);
  return <><Button ref={setTarget} size="small" variant="tertiary" onClick={() => onOpenChange(true)}>Open</Button>{children({ open, onOpenChange, target })}</>;
}
type ToastProps = ComponentProps<typeof ToastProvider> & { type?: keyof typeof TOASTS };
type ActionToastProps = Partial<Parameters<typeof showActionToast>[0]>;

export const overlays: Sheet[] = [
  sheet<ComponentProps<typeof Modal>>({
    name: "Modal",
    alone: { size: MODAL_SIZES, bodyPadded: OFF_ON, dismissible: ON_OFF, loading: OFF_ON },
    skipped: OVERLAY,
    opens: { by: "click" },
    draw: (props) => <Opener>{(overlay, close) => <Modal title="Ship order" footer={closer(close)} {...props} {...overlay}>{body}</Modal>}</Opener>,
  }),
  sheet<ComponentProps<typeof StandardModal>>({
    name: "StandardModal",
    alone: {
      size: MODAL_SIZES,
      bodyNoPadding: OFF_ON,
      dismissible: ON_OFF,
      loading: OFF_ON,
    },
    skipped: OVERLAY,
    opens: { by: "click" },
    draw: (props) => (
      <Opener>{(overlay, close) => <StandardModal title="Ship order" primaryAction={{ label: "Ship", onClick: close }} secondaryAction={{ label: "Cancel", onClick: close }} leftAction={{ label: "Delete", variant: "danger", onClick: close }} {...props} {...overlay}>{body}</StandardModal>}</Opener>
    ),
  }),
  sheet<ComponentProps<typeof ModalActions>>({
    name: "ModalActions",
    looks: {
      "~actions": {
        both: {},
        loading: { primaryAction: { label: "Ship", loading: true, onClick: idle } },
        disabled: { primaryAction: { label: "Ship", disabled: true, onClick: idle } },
        "with a left action": { leftAction: { label: "Delete", variant: "danger", onClick: idle } },
      },
    },
    width: 360,
    draw: (props) => <ModalActions primaryAction={{ label: "Ship", onClick: idle }} secondaryAction={{ label: "Cancel", onClick: idle }} {...props} />,
  }),
  sheet<ComponentProps<typeof ModalSubView>>({
    name: "ModalSubView",
    looks: { variant: ["full", "drawer"] },
    alone: { bodyPadded: ON_OFF, contentPadded: ON_OFF },
    skipped: { open: REASON.open },
    opens: { by: "click" },
    draw: (props) => (
      <Opener>
        {(overlay, close) => (
          <Modal title="Ship order" size="medium" {...overlay} subView={<ModalSubView title="Address" {...props} open onBack={close}>{body}</ModalSubView>}>
            <div style={{ height: 240 }}>{body}</div>
          </Modal>
        )}
      </Opener>
    ),
  }),
  sheet<ComponentProps<typeof Drawer>>({
    name: "Drawer",
    alone: { padding: PADDINGS, dismissible: ON_OFF, loading: OFF_ON },
    skipped: OVERLAY,
    opens: { by: "click" },
    draw: (props) => <Opener>{(overlay, close) => <Drawer title="Ship order" footer={closer(close)} {...props} {...overlay}>{body}</Drawer>}</Opener>,
  }),
  sheet<ComponentProps<typeof BottomSheet>>({
    name: "BottomSheet",
    alone: { padding: PADDINGS, dismissible: ON_OFF, loading: OFF_ON },
    skipped: OVERLAY,
    opens: { by: "click" },
    draw: (props) => <Opener>{(overlay, close) => <BottomSheet title="Ship order" footer={closer(close)} {...props} {...overlay}>{body}</BottomSheet>}</Opener>,
  }),
  sheet<ComponentProps<typeof ResponsiveOverlay>>({
    name: "ResponsiveOverlay",
    looks: { variant: ["modal", "standard-modal", "drawer"] },
    skipped: {
      ...OVERLAY,
      ...Object.fromEntries(["size", "bodyPadded", "bodyNoPadding", "dismissible", "loading", "padding"].map((name) => [name, "넘겨받는 Modal, StandardModal, Drawer의 장에서 본다"])),
    },
    opens: { by: "click" },
    draw: ({ variant }) => (
      <Opener>
        {(overlay, close) =>
          variant === "standard-modal" ? (
            <ResponsiveOverlay variant={variant} title="Ship order" primaryAction={{ label: "Ship", onClick: close }} {...overlay}>{body}</ResponsiveOverlay>
          ) : (
            <ResponsiveOverlay variant={variant} title="Ship order" footer={closer(close)} {...overlay}>{body}</ResponsiveOverlay>
          )
        }
      </Opener>
    ),
  }),
  sheet<ComponentProps<typeof ConfirmDialog>>({
    name: "ConfirmDialog",
    looks: { variant: ["danger", "primary"] },
    skipped: { open: REASON.open },
    opens: { by: "click" },
    draw: (props) => <Opener>{(overlay, close) => <ConfirmDialog title="Delete order?" description="This can't be undone." confirmLabel="Delete" onConfirm={close} {...props} {...overlay} />}</Opener>,
  }),
  sheet<ComponentProps<typeof CommandPalette>>({
    name: "CommandPalette",
    looks: { "~results": { some: {}, none: { groups: [] }, loading: { loading: true, groups: [] } } },
    skipped: { open: REASON.open },
    opens: { by: "click" },
    draw: (props) => (
      <Opener>
        {(overlay) => (
          <CommandPalette
            groups={[
              { label: "Go to", items: [{ value: "home", label: "Home", icon: <Icon name="house" />, shortcut: "mod+h", onSelect: idle }, { value: "orders", label: "Orders", description: "47 open", onSelect: idle }] },
              { label: "Create", items: [{ value: "new", label: "New order", disabled: true, onSelect: idle }] },
            ]}
            {...props}
            {...overlay}
          />
        )}
      </Opener>
    ),
  }),
  sheet<ComponentProps<typeof Lightbox>>({
    name: "Lightbox",
    looks: { "~photo": { first: { value: 0 }, middle: { value: 1 }, last: { value: 2 } } },
    skipped: { open: REASON.open },
    opens: { by: "click" },
    draw: (props) => <Opener>{(overlay) => <Lightbox images={PHOTOS} onValueChange={idle} {...props} {...overlay} />}</Opener>,
  }),
  sheet<ComponentProps<typeof Menu>>({
    name: "Menu",
    skipped: { open: REASON.open, defaultOpen: REASON.open, placement: "뜨는 자리만 바꾼다" },
    opens: { by: "click" },
    draw: (props) => <Menu trigger={trigger} items={ENTRIES} {...props} />,
  }),
  sheet<ComponentProps<typeof ContextMenu>>({
    name: "ContextMenu",
    skipped: { disabled: "눌러도 열리지 않게 할 뿐 감싼 것은 앱이 그린다" },
    opens: { by: "contextmenu" },
    draw: (props) => <ContextMenu items={ENTRIES} {...props}><Text size="small">Right-click me</Text></ContextMenu>,
  }),
  sheet<ComponentProps<typeof Popover>>({
    name: "Popover",
    looks: { placement: SIDES.bottom },
    skipped: { open: REASON.open, defaultOpen: REASON.open },
    opens: { by: "click" },
    draw: (props) => <Popover trigger={trigger} content={<div style={{ padding: 12 }}>{body}</div>} {...props} />,
  }),
  sheet<ComponentProps<typeof CoachMark>>({
    name: "CoachMark",
    looks: { placement: SIDES.bottom },
    alone: { "~content": { full: {}, "text only": { title: undefined, step: undefined, actions: undefined } } },
    skipped: { open: REASON.open, step: "stepCount와 함께 늘 보인다", stepCount: "step과 함께 늘 보인다" },
    opens: { by: "click" },
    draw: (props) => <Guided>{(overlay) => <CoachMark title="Ship order" step={1} stepCount={3} actions={<Button size="small" onClick={() => overlay.onOpenChange(false)}>Next</Button>} {...props} {...overlay}>{body}</CoachMark>}</Guided>,
  }),
  sheet<ComponentProps<typeof Tooltip>>({
    name: "Tooltip",
    looks: { position: SIDES.top },
    opens: { by: "hover" },
    draw: (props) => <Tooltip content="Copies the link" {...props}><Button size="small" variant="tertiary">Hover me</Button></Tooltip>,
  }),
  sheet<ComponentProps<typeof InfoTooltip>>({
    name: "InfoTooltip",
    looks: { position: SIDES.top },
    opens: { by: "hover", on: '[role="button"]' },
    draw: (props) => <InfoTooltip aria-label="Average help" content="Average of the last 30 days." {...props} />,
  }),
  sheet<ComponentProps<typeof SpeedDial>>({
    name: "SpeedDial",
    skipped: { open: REASON.open, defaultOpen: REASON.open, isFixed: "화면 구석에 붙이면 칸을 벗어난다" },
    opens: { by: "click", isInside: true },
    // 칸 안에서 위로 펼쳐지고 이름은 왼쪽에 뜬다. 자리를 비워 두지 않으면 스크롤되는 장의 가장자리에서 잘린다.
    draw: (props) => <div style={{ padding: "130px 0 0 100px" }}><SpeedDial isFixed={false} aria-label="Create" icon={PLUS} actions={[{ label: "Document", icon: <Icon name="file-text" />, onSelect: idle }, { label: "Photo", icon: <Icon name="image" />, disabled: true, onSelect: idle }]} {...props} /></div>,
  }),
  sheet<ToastProps>({
    name: "ToastProvider",
    looks: { type: ["success", "error", "loading", "blank"] },
    opens: { by: "click" },
    draw: ({ type = "success" }) => <Button size="small" variant="tertiary" onClick={TOASTS[type]}>Open</Button>,
  }),
  sheet<ActionToastProps>({
    name: "showActionToast",
    looks: { tone: ["warning", "info", "danger"] },
    alone: { "~content": { plain: {}, "text input": { input: { type: "text", placeholder: "Reason" } }, "long input": { input: { type: "textarea", placeholder: "Reason" } }, "no backdrop": { backdrop: false } } },
    opens: { by: "click" },
    draw: (props) => (
      <Button size="small" variant="tertiary" onClick={() => showActionToast({ message: "Cancel this order?", actions: [{ label: "Keep", variant: "tertiary", onClick: idle }, { label: "Cancel order", onClick: idle }, { label: "Refund", disabled: true, onClick: idle }], ...props })}>Open</Button>
    ),
  }),
];
