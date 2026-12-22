import {
  ArrowDown as LucideArrowDown,
  ArrowLeft as LucideArrowLeft,
  ArrowUp as LucideArrowUp,
  ArrowUpDown as LucideArrowUpDown,
  Calendar as LucideCalendar,
  Check as LucideCheck,
  ChevronDown as LucideChevronDown,
  ChevronLeft as LucideChevronLeft,
  ChevronRight as LucideChevronRight,
  ChevronsLeft as LucideChevronsLeft,
  ChevronsRight as LucideChevronsRight,
  CircleCheck as LucideCircleCheck,
  CircleX as LucideCircleX,
  Clock as LucideClock,
  Copy as LucideCopy,
  Ellipsis as LucideEllipsis,
  Eye as LucideEye,
  EyeOff as LucideEyeOff,
  File as LucideFile,
  GripVertical as LucideGripVertical,
  Info as LucideInfo,
  Keyboard as LucideKeyboard,
  ListFilter as LucideListFilter,
  Loader2 as LucideLoader2,
  Menu as LucideMenu,
  Minus as LucideMinus,
  Pause as LucidePause,
  Play as LucidePlay,
  Plus as LucidePlus,
  RotateCcw as LucideRotateCcw,
  Save as LucideSave,
  Search as LucideSearch,
  Settings as LucideSettings,
  Square as LucideSquare,
  Star as LucideStar,
  TrendingDown as LucideTrendingDown,
  TrendingUp as LucideTrendingUp,
  TriangleAlert as LucideTriangleAlert,
  Upload as LucideUpload,
  Wrench as LucideWrench,
  X as LucideX,
  ZoomIn as LucideZoomIn,
  ZoomOut as LucideZoomOut,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import { forwardRef } from "react";

import type { IconName } from "@/theme/icons";

/**
 * 컴포넌트가 쓰는 아이콘. 테마의 `icons`가 바꿀 수 있게 `data-icon`을 붙인다.
 * 새 아이콘은 src/theme/icons.ts에 이름을 등록하고 여기에 더한다. lucide-react를 직접 불러오지 않는다.
 */
function themed(name: IconName, Icon: LucideIcon) {
  const Themed = forwardRef<SVGSVGElement, LucideProps>((props, ref) => <Icon data-icon={name} {...props} ref={ref} />);
  Themed.displayName = `Icon(${name})`;
  return Themed;
}

export const ArrowDown = /* @__PURE__ */ themed("arrow-down", LucideArrowDown);
export const ArrowLeft = /* @__PURE__ */ themed("arrow-left", LucideArrowLeft);
export const ArrowUp = /* @__PURE__ */ themed("arrow-up", LucideArrowUp);
export const ArrowUpDown = /* @__PURE__ */ themed("arrow-up-down", LucideArrowUpDown);
export const Calendar = /* @__PURE__ */ themed("calendar", LucideCalendar);
export const Check = /* @__PURE__ */ themed("check", LucideCheck);
export const ChevronDown = /* @__PURE__ */ themed("chevron-down", LucideChevronDown);
export const ChevronLeft = /* @__PURE__ */ themed("chevron-left", LucideChevronLeft);
export const ChevronRight = /* @__PURE__ */ themed("chevron-right", LucideChevronRight);
export const ChevronsLeft = /* @__PURE__ */ themed("chevrons-left", LucideChevronsLeft);
export const ChevronsRight = /* @__PURE__ */ themed("chevrons-right", LucideChevronsRight);
export const CircleCheck = /* @__PURE__ */ themed("circle-check", LucideCircleCheck);
export const CircleX = /* @__PURE__ */ themed("circle-x", LucideCircleX);
export const Clock = /* @__PURE__ */ themed("clock", LucideClock);
export const Copy = /* @__PURE__ */ themed("copy", LucideCopy);
export const Ellipsis = /* @__PURE__ */ themed("ellipsis", LucideEllipsis);
export const Eye = /* @__PURE__ */ themed("eye", LucideEye);
export const EyeOff = /* @__PURE__ */ themed("eye-off", LucideEyeOff);
export const File = /* @__PURE__ */ themed("file", LucideFile);
export const GripVertical = /* @__PURE__ */ themed("grip-vertical", LucideGripVertical);
export const Info = /* @__PURE__ */ themed("info", LucideInfo);
export const Keyboard = /* @__PURE__ */ themed("keyboard", LucideKeyboard);
export const ListFilter = /* @__PURE__ */ themed("list-filter", LucideListFilter);
export const Loader2 = /* @__PURE__ */ themed("loader", LucideLoader2);
export const Menu = /* @__PURE__ */ themed("menu", LucideMenu);
export const Minus = /* @__PURE__ */ themed("minus", LucideMinus);
export const Pause = /* @__PURE__ */ themed("pause", LucidePause);
export const Play = /* @__PURE__ */ themed("play", LucidePlay);
export const Plus = /* @__PURE__ */ themed("plus", LucidePlus);
export const RotateCcw = /* @__PURE__ */ themed("rotate-ccw", LucideRotateCcw);
export const Save = /* @__PURE__ */ themed("save", LucideSave);
export const Search = /* @__PURE__ */ themed("search", LucideSearch);
export const Settings = /* @__PURE__ */ themed("settings", LucideSettings);
export const Square = /* @__PURE__ */ themed("square", LucideSquare);
export const Star = /* @__PURE__ */ themed("star", LucideStar);
export const TrendingDown = /* @__PURE__ */ themed("trending-down", LucideTrendingDown);
export const TrendingUp = /* @__PURE__ */ themed("trending-up", LucideTrendingUp);
export const TriangleAlert = /* @__PURE__ */ themed("triangle-alert", LucideTriangleAlert);
export const Upload = /* @__PURE__ */ themed("upload", LucideUpload);
export const Wrench = /* @__PURE__ */ themed("wrench", LucideWrench);
export const X = /* @__PURE__ */ themed("x", LucideX);
export const ZoomIn = /* @__PURE__ */ themed("zoom-in", LucideZoomIn);
export const ZoomOut = /* @__PURE__ */ themed("zoom-out", LucideZoomOut);
