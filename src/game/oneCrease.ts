import { LEVELS } from "./levels";

/** Local time. The App Store event uses the same window. */
const START = new Date(2027, 0, 26, 0, 0, 0, 0);
const END = new Date(2027, 1, 8, 23, 59, 59, 999);
const PREVIEW_KEY = "fold.oneCrease.preview";

export function oneCreaseLevels() {
  return LEVELS.filter((level) => level.section === "oneCrease");
}

export function oneCreaseStartIndex(): number {
  return LEVELS.findIndex((level) => level.section === "oneCrease");
}

const ONE_CREASE_LABELS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

/** A–J, so these postcards are not numbered like campaign levels 1–10. */
export function oneCreaseLabel(levelId: number): string {
  const index = oneCreaseLevels().findIndex((level) => level.id === levelId);
  return ONE_CREASE_LABELS[index] ?? "";
}

export function oneCreaseOpen(now = new Date()): boolean {
  if (import.meta.env?.DEV) {
    try {
      if (localStorage.getItem(PREVIEW_KEY) === "1") return true;
    } catch {
      /* private mode */
    }
  }
  const time = now.getTime();
  return time >= START.getTime() && time <= END.getTime();
}

/** Dev builds only. Production ignores the flag. */
export function enableOneCreasePreview(): void {
  if (!import.meta.env?.DEV) return;
  localStorage.setItem(PREVIEW_KEY, "1");
}

export function isOneCreaseUrl(url: string): boolean {
  return /one-crease/i.test(url);
}

export function oneCreaseStatus(cleared: number[] | undefined): { done: number; total: number } {
  const ids = new Set(oneCreaseLevels().map((level) => level.id));
  const done = (cleared ?? []).filter((id) => ids.has(id)).length;
  return { done, total: ids.size };
}
