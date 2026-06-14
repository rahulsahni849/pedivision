const COUNTER_KEY = "pedivision_mrn_counter";

function getCounter(): number {
  if (typeof window === "undefined") return Date.now() % 100000;
  const stored = localStorage.getItem(COUNTER_KEY);
  const next = (stored ? parseInt(stored) : 0) + 1;
  localStorage.setItem(COUNTER_KEY, next.toString());
  return next;
}

export function generateMRN(): string {
  const year = new Date().getFullYear();
  const seq = String(getCounter()).padStart(6, "0");
  return `PEDI-${year}-${seq}`;
}

export function formatMRN(mrn: string): string {
  return mrn;
}

export function parseMRN(mrn: string): { year: number; seq: number } | null {
  const match = mrn.match(/^PEDI-(\d{4})-(\d{6})$/);
  if (!match) return null;
  return { year: parseInt(match[1]), seq: parseInt(match[2]) };
}
