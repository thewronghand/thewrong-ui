import { createIcon } from "@thewrong/ui/icon";
import type { IconName } from "@thewrong/ui/theme";
import * as lucide from "lucide-react";

import type { pixelIcons } from "./pixel-icons";

/**
 * 사이트와 예제에서 `lucide-react`를 불러오면 이 파일이 대신 들어온다(vite.config.ts).
 * 그래서 예제에는 평범한 lucide 아이콘이 적혀 있어도 테마를 바꾸면 그림이 함께 바뀐다.
 * 여기에 없는 아이콘을 쓰면 사이트 빌드가 실패하고, 도트 그림이 없는 이름을 적으면 타입 오류가 난다.
 */
const themed = (name: IconName | keyof typeof pixelIcons, Drawing: lucide.LucideIcon) => createIcon(name, Drawing);

export const Archive = themed("archive", lucide.Archive);
export const ArrowRight = themed("arrow-right", lucide.ArrowRight);
export const Bell = themed("bell", lucide.Bell);
export const Bold = themed("bold", lucide.Bold);
export const CalendarDays = themed("calendar-days", lucide.CalendarDays);
export const ChevronDown = themed("chevron-down", lucide.ChevronDown);
export const Copy = themed("copy", lucide.Copy);
export const FilePlus = themed("file-plus", lucide.FilePlus);
export const FileText = themed("file-text", lucide.FileText);
export const Folder = themed("folder", lucide.Folder);
export const Home = themed("house", lucide.Home);
export const Image = themed("image", lucide.Image);
export const Inbox = themed("inbox", lucide.Inbox);
export const Italic = themed("italic", lucide.Italic);
export const Link2 = themed("link-2", lucide.Link2);
export const Mic = themed("mic", lucide.Mic);
export const Moon = themed("moon", lucide.Moon);
export const MoreHorizontal = themed("ellipsis", lucide.MoreHorizontal);
export const Package = themed("package", lucide.Package);
export const Paintbrush = themed("paintbrush", lucide.Paintbrush);
export const Pencil = themed("pencil", lucide.Pencil);
export const Plus = themed("plus", lucide.Plus);
export const Search = themed("search", lucide.Search);
export const Settings = themed("settings", lucide.Settings);
export const Share2 = themed("share-2", lucide.Share2);
export const Sun = themed("sun", lucide.Sun);
export const Trash2 = themed("trash-2", lucide.Trash2);
export const Truck = themed("truck", lucide.Truck);
export const Underline = themed("underline", lucide.Underline);
export const Users = themed("users", lucide.Users);
