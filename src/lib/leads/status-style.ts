import { LEGACY_STATUS_MAP } from "@/lib/leads/lifecycle";

/** Badge colours per lead status, shared by the leads sheet and the lead page. */
const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-800 ring-blue-600/30",
  IN_PROGRESS: "bg-teal-100 text-teal-800 ring-teal-600/30",
  INTERESTED: "bg-indigo-100 text-indigo-800 ring-indigo-600/30",
  DEMO_REQUIRED: "bg-purple-100 text-purple-800 ring-purple-600/30",
  ADMITTED: "bg-green-600 text-white ring-green-700/40",
  NOT_INTERESTED: "bg-red-100 text-red-800 ring-red-600/30",
  NO_RESPONSE: "bg-amber-100 text-amber-900 ring-amber-600/40",
  CLOSED: "bg-slate-600 text-white ring-slate-700/40",
};

export function leadStatusStyle(status: string | null | undefined): string {
  if (!status) return "";
  return STATUS_STYLES[status] ?? STATUS_STYLES[LEGACY_STATUS_MAP[status] ?? ""] ?? "";
}

/**
 * Tinted tiles for the status strip on the leads list: the badge's hue, as a
 * soft background with a matching border, number colour and active ring.
 */
const STATUS_TILE_STYLES: Record<string, { tile: string; active: string; value: string }> = {
  NEW: { tile: "border-blue-200 bg-blue-50 hover:bg-blue-100/70", active: "ring-2 ring-blue-500 border-blue-400", value: "text-blue-700" },
  IN_PROGRESS: { tile: "border-teal-200 bg-teal-50 hover:bg-teal-100/70", active: "ring-2 ring-teal-500 border-teal-400", value: "text-teal-700" },
  INTERESTED: { tile: "border-indigo-200 bg-indigo-50 hover:bg-indigo-100/70", active: "ring-2 ring-indigo-500 border-indigo-400", value: "text-indigo-700" },
  DEMO_REQUIRED: { tile: "border-purple-200 bg-purple-50 hover:bg-purple-100/70", active: "ring-2 ring-purple-500 border-purple-400", value: "text-purple-700" },
  ADMITTED: { tile: "border-green-200 bg-green-50 hover:bg-green-100/70", active: "ring-2 ring-green-600 border-green-400", value: "text-green-700" },
  NOT_INTERESTED: { tile: "border-red-200 bg-red-50 hover:bg-red-100/70", active: "ring-2 ring-red-500 border-red-400", value: "text-red-700" },
  NO_RESPONSE: { tile: "border-amber-200 bg-amber-50 hover:bg-amber-100/70", active: "ring-2 ring-amber-500 border-amber-400", value: "text-amber-800" },
  CLOSED: { tile: "border-slate-300 bg-slate-100 hover:bg-slate-200/70", active: "ring-2 ring-slate-500 border-slate-400", value: "text-slate-700" },
};

export function leadStatusTileStyle(status: string) {
  return (
    STATUS_TILE_STYLES[status] ?? {
      tile: "border-slate-200 bg-white hover:bg-slate-50",
      active: "ring-2 ring-slate-400",
      value: "text-slate-800",
    }
  );
}
