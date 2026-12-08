/**
 * Builds a rolling 12-month paper-deadline calendar from seed data.
 *
 * Each conference contributes the deadlines of its latest edition. A deadline
 * inside the window is "confirmed". When the latest edition's deadline has
 * already passed, the next edition is assumed to follow the same schedule
 * (shifted by the conference's usual gap in years); it is listed as
 * "expected" with the previous edition's real date, and only if that
 * projection falls inside the window. Biennial or discontinued conferences
 * therefore drop out on their own.
 */

export interface CalendarDeadlineRow {
  conference_slug: string;
  year: number;
  cycle: string;
  abstract_deadline: string | null;
  paper_deadline: string | null;
  timezone: string | null;
}

export interface CalendarConference {
  slug: string;
  acronym: string | null;
  name_en: string;
  field: string;
}

export interface CalendarEntry {
  slug: string;
  acronym: string;
  nameEn: string;
  field: string;
  cycle: string | null;
  /** Edition the dates belong to. */
  year: number;
  /** Edition the entry stands for (year + gap when expected). */
  editionYear: number;
  abstractDate: string | null; // YYYY-MM-DD, local to timezone
  paperDate: string; // YYYY-MM-DD, local to timezone
  timezone: string | null;
  /** confirmed: official date ahead · closed: official date passed this month · expected: previous edition's date */
  status: "confirmed" | "closed" | "expected";
  kiise: string | null;
}

export interface CalendarMonth {
  key: string; // YYYY-MM
  year: number;
  month: number; // 1-12
  entries: CalendarEntry[];
}

const day = (iso: string) => iso.slice(0, 10);

/** Conferences held every other year; one edition of data is not enough to tell. */
const BIENNIAL = new Set(["eccv", "iccv", "accv", "isrr", "interact", "lrec", "ijcar"]);

function addYears(date: string, years: number): string {
  return `${Number(date.slice(0, 4)) + years}${date.slice(4)}`;
}

export function buildDeadlineCalendar(
  conferences: CalendarConference[],
  deadlines: CalendarDeadlineRow[],
  kiiseBySlug: Map<string, string>,
  today: string, // YYYY-MM-DD
): CalendarMonth[] {
  const windowStart = `${today.slice(0, 7)}-01`;
  const windowEnd = addYears(windowStart, 1); // exclusive

  const months: CalendarMonth[] = [];
  for (let i = 0; i < 12; i++) {
    const y = Number(windowStart.slice(0, 4));
    const m0 = Number(windowStart.slice(5, 7)) - 1 + i;
    const year = y + Math.floor(m0 / 12);
    const month = (m0 % 12) + 1;
    months.push({ key: `${year}-${String(month).padStart(2, "0")}`, year, month, entries: [] });
  }
  const byKey = new Map(months.map((m) => [m.key, m]));

  const yearsBySlug = new Map<string, Set<number>>();
  const rowsBySlug = new Map<string, CalendarDeadlineRow[]>();
  for (const r of deadlines) {
    const ys = yearsBySlug.get(r.conference_slug) ?? new Set<number>();
    ys.add(r.year);
    yearsBySlug.set(r.conference_slug, ys);
    if (!r.paper_deadline && !r.abstract_deadline) continue;
    const list = rowsBySlug.get(r.conference_slug) ?? [];
    list.push(r);
    rowsBySlug.set(r.conference_slug, list);
  }

  for (const conf of conferences) {
    const rows = rowsBySlug.get(conf.slug);
    if (!rows) continue;
    // Editions on record, including announced ones without dates yet (e.g. ICCV 2027).
    const allYears = [...(yearsBySlug.get(conf.slug) ?? [])].sort((a, b) => a - b);
    const datedYear = Math.max(...rows.map((r) => r.year));
    const gap = BIENNIAL.has(conf.slug)
      ? 2
      : allYears.length >= 2
        ? allYears[allYears.length - 1] - allYears[allYears.length - 2]
        : 1;
    const datedRows = rows.filter((r) => r.year === datedYear);
    const multiCycle = datedRows.length > 1;

    for (const r of datedRows) {
      const paperDate = day((r.paper_deadline ?? r.abstract_deadline)!);
      const abstractDate = r.paper_deadline && r.abstract_deadline ? day(r.abstract_deadline) : null;

      let placeDate = paperDate;
      let editionYear = r.year;
      let status: CalendarEntry["status"];
      if (paperDate >= today) {
        status = "confirmed";
      } else if (paperDate >= windowStart) {
        status = "closed"; // passed earlier this month
      } else {
        // The next edition: one already on record without dates (e.g. ICCV 2027), else year + usual gap.
        const next = allYears.find((y) => y > r.year) ?? r.year + gap;
        if (next - r.year < 1 || next - r.year > 2) continue;
        placeDate = addYears(paperDate, next - r.year);
        editionYear = next;
        status = "expected";
      }
      // An expected date that is already behind us tells nothing reliable.
      if (status === "expected" && placeDate < today) continue;
      if (placeDate < windowStart || placeDate >= windowEnd) continue;

      const bucket = byKey.get(placeDate.slice(0, 7));
      if (!bucket) continue;
      bucket.entries.push({
        slug: conf.slug,
        acronym: conf.acronym ?? conf.slug.toUpperCase(),
        nameEn: conf.name_en,
        field: conf.field,
        cycle: multiCycle ? r.cycle : null,
        year: r.year,
        editionYear,
        abstractDate,
        paperDate,
        timezone: r.timezone,
        status,
        kiise: kiiseBySlug.get(conf.slug) ?? null,
      });
    }
  }

  // Sort by the day-of-month the deadline lands on, then acronym.
  for (const m of months) {
    m.entries.sort((a, b) => a.paperDate.slice(5).localeCompare(b.paperDate.slice(5)) || a.acronym.localeCompare(b.acronym));
  }
  return months;
}

export interface MonthSummary {
  total: number;
  confirmed: number;
  fields: Array<{ field: string; count: number }>;
  topTier: string[];
}

export function summarizeMonth(m: CalendarMonth): MonthSummary {
  const fieldCounts = new Map<string, number>();
  for (const e of m.entries) fieldCounts.set(e.field, (fieldCounts.get(e.field) ?? 0) + 1);
  return {
    total: m.entries.length,
    confirmed: m.entries.filter((e) => e.status !== "expected").length,
    fields: [...fieldCounts]
      .map(([field, count]) => ({ field, count }))
      .sort((a, b) => b.count - a.count || a.field.localeCompare(b.field)),
    topTier: [...new Set(m.entries.filter((e) => e.kiise === "최우수").map((e) => e.acronym))],
  };
}
