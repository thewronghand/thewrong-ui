import { forwardRef, type ComponentPropsWithoutRef } from "react";

import * as drawings from "@/components/_shared/icons";
import type { IconName } from "@/theme/icons";

const BY_NAME: Record<IconName, (typeof drawings)["X"]> = {
  archive: drawings.Archive,
  "arrow-down": drawings.ArrowDown,
  "arrow-left": drawings.ArrowLeft,
  "arrow-right": drawings.ArrowRight,
  "arrow-up": drawings.ArrowUp,
  "arrow-up-down": drawings.ArrowUpDown,
  bell: drawings.Bell,
  bold: drawings.Bold,
  calendar: drawings.Calendar,
  "calendar-days": drawings.CalendarDays,
  check: drawings.Check,
  "chevron-down": drawings.ChevronDown,
  "chevron-left": drawings.ChevronLeft,
  "chevron-right": drawings.ChevronRight,
  "chevrons-left": drawings.ChevronsLeft,
  "chevrons-right": drawings.ChevronsRight,
  "circle-check": drawings.CircleCheck,
  "circle-x": drawings.CircleX,
  clock: drawings.Clock,
  copy: drawings.Copy,
  ellipsis: drawings.Ellipsis,
  eye: drawings.Eye,
  "eye-off": drawings.EyeOff,
  file: drawings.File,
  "file-plus": drawings.FilePlus,
  "file-text": drawings.FileText,
  folder: drawings.Folder,
  "grip-vertical": drawings.GripVertical,
  house: drawings.House,
  image: drawings.Image,
  inbox: drawings.Inbox,
  info: drawings.Info,
  italic: drawings.Italic,
  keyboard: drawings.Keyboard,
  link: drawings.Link2,
  "list-filter": drawings.ListFilter,
  loader: drawings.Loader2,
  menu: drawings.Menu,
  mic: drawings.Mic,
  minus: drawings.Minus,
  moon: drawings.Moon,
  package: drawings.Package,
  paintbrush: drawings.Paintbrush,
  pause: drawings.Pause,
  pencil: drawings.Pencil,
  play: drawings.Play,
  plus: drawings.Plus,
  "rotate-ccw": drawings.RotateCcw,
  save: drawings.Save,
  search: drawings.Search,
  settings: drawings.Settings,
  share: drawings.Share2,
  square: drawings.Square,
  star: drawings.Star,
  sun: drawings.Sun,
  trash: drawings.Trash2,
  "trending-down": drawings.TrendingDown,
  "trending-up": drawings.TrendingUp,
  "triangle-alert": drawings.TriangleAlert,
  truck: drawings.Truck,
  underline: drawings.Underline,
  upload: drawings.Upload,
  users: drawings.Users,
  wrench: drawings.Wrench,
  x: drawings.X,
  "zoom-in": drawings.ZoomIn,
  "zoom-out": drawings.ZoomOut,
};

export interface IconProps extends Omit<ComponentPropsWithoutRef<"svg">, "name" | "children"> {
  /** 그릴 아이콘. 전체 목록은 `@thewrong/ui/theme`의 `ICONS`다. */
  name: IconName;
  /** 가로세로 크기(px). `className`의 `size-4`가 있으면 그것이 이긴다. @default 24 */
  size?: number;
}

/**
 * 테마를 따르는 아이콘. 글자색으로 그린다.
 *
 * - 그림만으로 뜻을 전할 때는 `role="img"`와 `aria-label`을 준다. 글자 옆의 아이콘은 스크린리더가 읽지 않는다.
 * - 목록에 없는 아이콘은 `createIcon`으로 만든다.
 *
 * @example
 * ```tsx
 * <Icon name="play" size={16} />
 * ```
 */
export const Icon = forwardRef<SVGSVGElement, IconProps>(({ name, size = 24, ...props }, ref) => {
  const Drawing = BY_NAME[name];
  return <Drawing size={size} {...props} ref={ref} />;
});

Icon.displayName = "Icon";
