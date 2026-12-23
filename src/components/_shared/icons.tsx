import {
  Archive as LucideArchive,
  ArrowDown as LucideArrowDown,
  ArrowLeft as LucideArrowLeft,
  ArrowRight as LucideArrowRight,
  ArrowUp as LucideArrowUp,
  ArrowUpDown as LucideArrowUpDown,
  Bell as LucideBell,
  Bold as LucideBold,
  Calendar as LucideCalendar,
  CalendarDays as LucideCalendarDays,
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
  FilePlus as LucideFilePlus,
  FileText as LucideFileText,
  Folder as LucideFolder,
  GripVertical as LucideGripVertical,
  House as LucideHouse,
  Image as LucideImage,
  Inbox as LucideInbox,
  Info as LucideInfo,
  Italic as LucideItalic,
  Keyboard as LucideKeyboard,
  Link2 as LucideLink2,
  ListFilter as LucideListFilter,
  Loader2 as LucideLoader2,
  Menu as LucideMenu,
  Mic as LucideMic,
  Minus as LucideMinus,
  Moon as LucideMoon,
  Package as LucidePackage,
  Paintbrush as LucidePaintbrush,
  Pause as LucidePause,
  Pencil as LucidePencil,
  Play as LucidePlay,
  Plus as LucidePlus,
  RotateCcw as LucideRotateCcw,
  Save as LucideSave,
  Search as LucideSearch,
  Settings as LucideSettings,
  Share2 as LucideShare2,
  Square as LucideSquare,
  Star as LucideStar,
  Sun as LucideSun,
  Trash2 as LucideTrash2,
  TrendingDown as LucideTrendingDown,
  TrendingUp as LucideTrendingUp,
  TriangleAlert as LucideTriangleAlert,
  Truck as LucideTruck,
  Underline as LucideUnderline,
  Upload as LucideUpload,
  Users as LucideUsers,
  Wrench as LucideWrench,
  X as LucideX,
  ZoomIn as LucideZoomIn,
  ZoomOut as LucideZoomOut,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

import { createIcon } from "@/components/icon/create-icon";
import type { IconName } from "@/theme/icons";

/**
 * 컴포넌트가 쓰는 아이콘. 테마의 `icons`가 바꿀 수 있게 `data-icon`을 붙인다.
 * 새 아이콘은 src/theme/icons.ts에 이름을 등록하고 여기에 더한다. lucide-react를 직접 불러오지 않는다.
 */
const themed = (name: IconName, Icon: LucideIcon) => createIcon<LucideProps>(name, Icon);

export const Archive = /* @__PURE__ */ themed("archive", LucideArchive);
export const ArrowDown = /* @__PURE__ */ themed("arrow-down", LucideArrowDown);
export const ArrowLeft = /* @__PURE__ */ themed("arrow-left", LucideArrowLeft);
export const ArrowRight = /* @__PURE__ */ themed("arrow-right", LucideArrowRight);
export const ArrowUp = /* @__PURE__ */ themed("arrow-up", LucideArrowUp);
export const ArrowUpDown = /* @__PURE__ */ themed("arrow-up-down", LucideArrowUpDown);
export const Bell = /* @__PURE__ */ themed("bell", LucideBell);
export const Bold = /* @__PURE__ */ themed("bold", LucideBold);
export const Calendar = /* @__PURE__ */ themed("calendar", LucideCalendar);
export const CalendarDays = /* @__PURE__ */ themed("calendar-days", LucideCalendarDays);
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
export const FilePlus = /* @__PURE__ */ themed("file-plus", LucideFilePlus);
export const FileText = /* @__PURE__ */ themed("file-text", LucideFileText);
export const Folder = /* @__PURE__ */ themed("folder", LucideFolder);
export const GripVertical = /* @__PURE__ */ themed("grip-vertical", LucideGripVertical);
export const House = /* @__PURE__ */ themed("house", LucideHouse);
export const Image = /* @__PURE__ */ themed("image", LucideImage);
export const Inbox = /* @__PURE__ */ themed("inbox", LucideInbox);
export const Info = /* @__PURE__ */ themed("info", LucideInfo);
export const Italic = /* @__PURE__ */ themed("italic", LucideItalic);
export const Keyboard = /* @__PURE__ */ themed("keyboard", LucideKeyboard);
export const Link2 = /* @__PURE__ */ themed("link", LucideLink2);
export const ListFilter = /* @__PURE__ */ themed("list-filter", LucideListFilter);
export const Loader2 = /* @__PURE__ */ themed("loader", LucideLoader2);
export const Menu = /* @__PURE__ */ themed("menu", LucideMenu);
export const Mic = /* @__PURE__ */ themed("mic", LucideMic);
export const Minus = /* @__PURE__ */ themed("minus", LucideMinus);
export const Moon = /* @__PURE__ */ themed("moon", LucideMoon);
export const Package = /* @__PURE__ */ themed("package", LucidePackage);
export const Paintbrush = /* @__PURE__ */ themed("paintbrush", LucidePaintbrush);
export const Pause = /* @__PURE__ */ themed("pause", LucidePause);
export const Pencil = /* @__PURE__ */ themed("pencil", LucidePencil);
export const Play = /* @__PURE__ */ themed("play", LucidePlay);
export const Plus = /* @__PURE__ */ themed("plus", LucidePlus);
export const RotateCcw = /* @__PURE__ */ themed("rotate-ccw", LucideRotateCcw);
export const Save = /* @__PURE__ */ themed("save", LucideSave);
export const Search = /* @__PURE__ */ themed("search", LucideSearch);
export const Settings = /* @__PURE__ */ themed("settings", LucideSettings);
export const Share2 = /* @__PURE__ */ themed("share", LucideShare2);
export const Square = /* @__PURE__ */ themed("square", LucideSquare);
export const Star = /* @__PURE__ */ themed("star", LucideStar);
export const Sun = /* @__PURE__ */ themed("sun", LucideSun);
export const Trash2 = /* @__PURE__ */ themed("trash", LucideTrash2);
export const TrendingDown = /* @__PURE__ */ themed("trending-down", LucideTrendingDown);
export const TrendingUp = /* @__PURE__ */ themed("trending-up", LucideTrendingUp);
export const TriangleAlert = /* @__PURE__ */ themed("triangle-alert", LucideTriangleAlert);
export const Truck = /* @__PURE__ */ themed("truck", LucideTruck);
export const Underline = /* @__PURE__ */ themed("underline", LucideUnderline);
export const Upload = /* @__PURE__ */ themed("upload", LucideUpload);
export const Users = /* @__PURE__ */ themed("users", LucideUsers);
export const Wrench = /* @__PURE__ */ themed("wrench", LucideWrench);
export const X = /* @__PURE__ */ themed("x", LucideX);
export const ZoomIn = /* @__PURE__ */ themed("zoom-in", LucideZoomIn);
export const ZoomOut = /* @__PURE__ */ themed("zoom-out", LucideZoomOut);
