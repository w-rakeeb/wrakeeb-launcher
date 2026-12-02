import { createContext, lazy, Suspense, useContext } from "react";
import {
  Activity as LucideActivity,
  ArrowDownToLine as LucideArrowDownToLine,
  ArrowLeft as LucideArrowLeft,
  ArrowRight as LucideArrowRight,
  Check as LucideCheck,
  ChevronDown as LucideChevronDown,
  FolderOpen as LucideFolderOpen,
  Grid2X2 as LucideGrid2X2,
  HardDrive as LucideHardDrive,
  LayoutList as LucideLayoutList,
  Library as LucideLibrary,
  LoaderCircle as LucideLoaderCircle,
  Plus as LucidePlus,
  Search as LucideSearch,
  Settings2 as LucideSettings2,
  ShieldCheck as LucideShieldCheck,
  Star as LucideStar,
  X as LucideX,
  Link2 as LucideLink2,
  RefreshCw as LucideRefreshCw,
  CircleHelp as LucideCircleHelp,
  GripVertical as LucideGripVertical,
  AlertCircle as LucideAlertCircle,
  CheckCircle2 as LucideCheckCircle2,
  Info as LucideInfo,
  WifiOff as LucideWifiOff,
  MoreHorizontal as LucideMoreHorizontal,
  Play as LucidePlay,
  Package as LucidePackage,
  Trash2 as LucideTrash2,
  Code2 as LucideCode2,
  Expand as LucideExpand,
  MessageSquare as LucideMessageSquare,
  Mic as LucideMic,
  PanelsTopLeft as LucidePanelsTopLeft,
  StickyNote as LucideStickyNote,
  ChevronLeft as LucideChevronLeft,
  ChevronRight as LucideChevronRight,
  Menu as LucideMenu,
  ArrowUpRight as LucideArrowUpRight,
  Download as LucideDownload,
  ExternalLink as LucideExternalLink,
  Github as LucideGithub,
  FileArchive as LucideFileArchive,
  FileCode2 as LucideFileCode2,
  FileText as LucideFileText,
  AppWindow as LucideAppWindow,
  LocateFixed as LucideLocateFixed,
  Square as LucideSquare,
  Palette as LucidePalette,
  Wrench as LucideWrench,
  Power as LucidePower,
  CheckCheck as LucideCheckCheck,
  Sun as LucideSun,
  Moon as LucideMoon,
  Monitor as LucideMonitor,
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { Preferences } from "./catalog";
import { tablerShapes } from "./tablerShapes";
export const IconPackContext = createContext<NonNullable<Preferences["iconPack"]>>("lucide");
const hoverIcons = {
  Activity: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Activity }))),
  Check: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Check }))),
  Download: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Download }))),
  ExternalLink: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.ExternalLink }))),
  Grid2X2: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Grid2X2 }))),
  LayoutList: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.LayoutList }))),
  Library: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Library }))),
  MoreHorizontal: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.MoreHorizontal }))),
  RefreshCw: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.RefreshCw }))),
  Search: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Search }))),
  Settings2: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Settings2 }))),
  ShieldCheck: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.ShieldCheck }))),
  Star: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Star }))),
  Trash2: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Trash2 }))),
  WifiOff: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.WifiOff }))),
  X: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.X }))),
  Moon: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.Moon }))),
  ArrowDownToLine: lazy(() => import("./hoverIcons").then((module) => ({ default: module.hoverIcons.ArrowDownToLine }))),
};

function icon(name: keyof typeof tablerShapes, Lucide: typeof LucideLibrary) {
  return function LauncherIcon({ size = 24, strokeWidth = 2, color = "currentColor", ...props }: LucideProps) {
    const pack = useContext(IconPackContext);
    if (pack === "lucide") {
      return <Lucide size={size} strokeWidth={strokeWidth} color={color} {...props} />;
    }
    const AnimatedIcon = pack === "its-hover" ? hoverIcons[name as keyof typeof hoverIcons] : undefined;
    const staticIcon = <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color}
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {tablerShapes[name]}
    </svg>;
    if (!AnimatedIcon || props.fill) return staticIcon;
    return (
      <Suspense fallback={staticIcon}>
        <AnimatedIcon size={size} strokeWidth={Number(strokeWidth)} color={color}
          className={["its-hover-glyph", props.className].filter(Boolean).join(" ")} />
      </Suspense>
    );
  };
}
export const Activity = icon("Activity", LucideActivity);
export const ArrowDownToLine = icon("ArrowDownToLine", LucideArrowDownToLine);
export const ArrowLeft = icon("ArrowLeft", LucideArrowLeft);
export const ArrowRight = icon("ArrowRight", LucideArrowRight);
export const Check = icon("Check", LucideCheck);
export const ChevronDown = icon("ChevronDown", LucideChevronDown);
export const FolderOpen = icon("FolderOpen", LucideFolderOpen);
export const Grid2X2 = icon("Grid2X2", LucideGrid2X2);
export const HardDrive = icon("HardDrive", LucideHardDrive);
export const LayoutList = icon("LayoutList", LucideLayoutList);
export const Library = icon("Library", LucideLibrary);
export const LoaderCircle = icon("LoaderCircle", LucideLoaderCircle);
export const Plus = icon("Plus", LucidePlus);
export const Search = icon("Search", LucideSearch);
export const Settings2 = icon("Settings2", LucideSettings2);
export const ShieldCheck = icon("ShieldCheck", LucideShieldCheck);
export const Star = icon("Star", LucideStar);
export const X = icon("X", LucideX);
export const Link2 = icon("Link2", LucideLink2);
export const RefreshCw = icon("RefreshCw", LucideRefreshCw);
export const CircleHelp = icon("CircleHelp", LucideCircleHelp);
export const GripVertical = icon("GripVertical", LucideGripVertical);
export const AlertCircle = icon("AlertCircle", LucideAlertCircle);
export const CheckCircle2 = icon("CheckCircle2", LucideCheckCircle2);
export const Info = icon("Info", LucideInfo);
export const WifiOff = icon("WifiOff", LucideWifiOff);
export const MoreHorizontal = icon("MoreHorizontal", LucideMoreHorizontal);
export const Play = icon("Play", LucidePlay);
export const Package = icon("Package", LucidePackage);
export const Trash2 = icon("Trash2", LucideTrash2);
export const Code2 = icon("Code2", LucideCode2);
export const Expand = icon("Expand", LucideExpand);
export const MessageSquare = icon("MessageSquare", LucideMessageSquare);
export const Mic = icon("Mic", LucideMic);
export const PanelsTopLeft = icon("PanelsTopLeft", LucidePanelsTopLeft);
export const StickyNote = icon("StickyNote", LucideStickyNote);
export const ChevronLeft = icon("ChevronLeft", LucideChevronLeft);
export const ChevronRight = icon("ChevronRight", LucideChevronRight);
export const Menu = icon("Menu", LucideMenu);
export const ArrowUpRight = icon("ArrowUpRight", LucideArrowUpRight);
export const Download = icon("Download", LucideDownload);
export const ExternalLink = icon("ExternalLink", LucideExternalLink);
export const Github = icon("Github", LucideGithub);
export const FileArchive = icon("FileArchive", LucideFileArchive);
export const FileCode2 = icon("FileCode2", LucideFileCode2);
export const FileText = icon("FileText", LucideFileText);
export const AppWindow = icon("AppWindow", LucideAppWindow);
export const LocateFixed = icon("LocateFixed", LucideLocateFixed);
export const Square = icon("Square", LucideSquare);
export const Palette = icon("Palette", LucidePalette);
export const Wrench = icon("Wrench", LucideWrench);
export const Power = icon("Power", LucidePower);
export const CheckCheck = icon("CheckCheck", LucideCheckCheck);
export const Sun = icon("Sun", LucideSun);
export const Moon = icon("Moon", LucideMoon);
export const Monitor = icon("Monitor", LucideMonitor);
