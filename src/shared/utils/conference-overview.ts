import { deadlineToUTC, isKnownDeadlineTimezone } from "@/shared/utils/date";

/**
 * Builds a compact, data-driven "at a glance" summary for a conference detail
 * page: one intro sentence plus label/value rows. Every row is derived from the
 * conference's own data (ratings, acceptance rates, deadlines, keyword trends,
 * best papers) and only emitted when that data exists, so the content differs
 * naturally per conference.
 */

export interface OverviewInput {
  acronym: string;
  nameEn: string;
  field: string;
  subField: string | null;
  institutionRatings: Array<{ institution: string; tier: string | null }>;
  acceptanceRates: Array<{ year: number; accepted: number | null; submitted: number | null; rate: number | null }>;
  deadlines: Array<{
    year: number;
    cycle: string;
    abstractDeadline: string | null;
    paperDeadline: string | null;
    notificationDate: string | null;
    conferenceStart: string | null;
    conferenceEnd: string | null;
    venue: string | null;
    timezone: string | null;
  }>;
  keywordTrends: Array<{ year: number; keyword: string; count: number }>;
  bestPapers: Array<{ year: number; paperTitle: string; awardType: string }>;
}

export interface OverviewRow {
  label: string;
  value: string;
}

export interface Overview {
  intro: { ko: string; en: string };
  rows: { ko: OverviewRow[]; en: OverviewRow[] };
}

const FIELD_KO: Record<string, string> = {
  "AI/ML": "인공지능·머신러닝",
  NLP: "자연어처리",
  CV: "컴퓨터 비전",
  Systems: "컴퓨터 시스템",
  Security: "보안",
  SE: "소프트웨어 공학",
  DB: "데이터베이스",
  HCI: "인간-컴퓨터 상호작용(HCI)",
  Theory: "이론 전산학",
  Networks: "네트워크",
  Architecture: "컴퓨터 구조",
  Graphics: "컴퓨터 그래픽스",
  PL: "프로그래밍 언어",
  Robotics: "로보틱스",
};

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Stored dates are "local time in the deadline's timezone, with a Z suffix",
// so UTC getters return the wall-clock values as published.
function parts(iso: string) {
  const d = new Date(iso);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
}
function koDate(iso: string) {
  const p = parts(iso);
  return `${p.y}년 ${p.m}월 ${p.d}일`;
}
function enDate(iso: string) {
  const p = parts(iso);
  return `${MONTHS_EN[p.m - 1]} ${p.d}, ${p.y}`;
}
function koRange(start: string, end: string | null) {
  if (!end || end === start) return koDate(start);
  const s = parts(start), e = parts(end);
  if (s.y === e.y && s.m === e.m) return `${s.y}년 ${s.m}월 ${s.d}~${e.d}일`;
  if (s.y === e.y) return `${s.y}년 ${s.m}월 ${s.d}일~${e.m}월 ${e.d}일`;
  return `${koDate(start)}~${koDate(end)}`;
}
function enRange(start: string, end: string | null) {
  if (!end || end === start) return enDate(start);
  const s = parts(start), e = parts(end);
  if (s.y === e.y && s.m === e.m) return `${MONTHS_EN[s.m - 1]} ${s.d}–${e.d}, ${s.y}`;
  if (s.y === e.y) return `${MONTHS_EN[s.m - 1]} ${s.d} – ${MONTHS_EN[e.m - 1]} ${e.d}, ${s.y}`;
  return `${enDate(start)} – ${enDate(end)}`;
}
function isPast(iso: string, timezone: string | null, now: Date) {
  return deadlineToUTC(new Date(iso), timezone).getTime() < now.getTime();
}
function dayIsPast(isoDay: string, now: Date) {
  return isoDay.slice(0, 10) < now.toISOString().slice(0, 10);
}
const round1 = (n: number) => Math.round(n * 10) / 10;
const fmt = (n: number) => n.toLocaleString("en-US");

type Push = (ko: OverviewRow, en: OverviewRow) => void;

function ratings(input: OverviewInput, push: Push) {
  const r = new Map(input.institutionRatings.filter((x) => x.tier).map((x) => [x.institution, x.tier as string]));
  const ko: string[] = [];
  const en: string[] = [];

  if (r.has("BK21")) {
    ko.push(`BK21 ${r.get("BK21")}점`);
    en.push(`BK21 ${r.get("BK21")}`);
  }
  // Group KIISE / KAIST / POSTECH by tier.
  const byTier = new Map<string, string[]>();
  for (const inst of ["KIISE", "KAIST", "POSTECH"]) {
    const t = r.get(inst);
    if (t) byTier.set(t, [...(byTier.get(t) ?? []), inst]);
  }
  for (const [tier, insts] of byTier) {
    ko.push(`${insts.join("·")} ${tier}`);
    const tierEn = tier === "최우수" ? "Top" : tier === "우수" ? "Excellent" : tier;
    en.push(`${insts.join("/")} ${tierEn}`);
  }
  if (r.has("SNU")) {
    ko.push("서울대 인정");
    en.push("SNU listed");
  }
  if (ko.length) push({ label: "국내 인정", value: ko.join(" · ") }, { label: "Korean lists", value: en.join(" · ") });

  const intl: string[] = [];
  if (r.has("CORE")) intl.push(`CORE ${r.get("CORE")}`);
  if (r.has("CCF")) intl.push(`CCF ${r.get("CCF")}`);
  const csr = r.has("CSRankings");
  if (intl.length || csr) {
    push(
      { label: "해외 등급", value: [...intl, ...(csr ? ["CSRankings 포함"] : [])].join(" · ") },
      { label: "International", value: [...intl, ...(csr ? ["in CSRankings"] : [])].join(" · ") }
    );
  }
  if (!ko.length && !intl.length && !csr) {
    push({ label: "기관 인정", value: "추적 중인 목록에 없음" }, { label: "Rankings", value: "Not in tracked lists" });
  }
}

function acceptance(input: OverviewInput, push: Push) {
  const valid = input.acceptanceRates
    .filter((a) => a.rate != null && a.submitted != null && a.accepted != null)
    .sort((a, b) => a.year - b.year);
  if (!valid.length) return;

  const last = valid[valid.length - 1];
  push(
    { label: "채택률", value: `${last.rate}% (${last.year}년, ${fmt(last.submitted!)}편 중 ${fmt(last.accepted!)}편)` },
    { label: "Acceptance", value: `${last.rate}% (${last.year}, ${fmt(last.accepted!)} of ${fmt(last.submitted!)})` }
  );
  if (valid.length < 3) return;

  const first = valid[0];
  const avg = round1(valid.reduce((s, a) => s + a.rate!, 0) / valid.length);
  const min = valid.reduce((m, a) => (a.rate! < m.rate! ? a : m));
  const earlier = valid.slice(0, -1);
  const diff = last.rate! - earlier.reduce((s, a) => s + a.rate!, 0) / earlier.length;
  const trendKo = diff <= -1.5 ? "하락세" : diff >= 1.5 ? "상승세" : "보합";
  const trendEn = diff <= -1.5 ? "trending down" : diff >= 1.5 ? "trending up" : "stable";
  push(
    { label: "채택률 추이", value: `${first.year}~${last.year}년 평균 ${avg}% · 최저 ${min.rate}%(${min.year}) · ${trendKo}` },
    { label: "Rate trend", value: `${first.year}–${last.year} avg ${avg}% · low ${min.rate}% (${min.year}) · ${trendEn}` }
  );
  const ratio = last.submitted! / first.submitted!;
  if (ratio >= 1.3) {
    push(
      { label: "제출 수", value: `${fmt(first.submitted!)}편 → ${fmt(last.submitted!)}편 (${first.year}→${last.year}, 약 ${round1(ratio)}배)` },
      { label: "Submissions", value: `${fmt(first.submitted!)} → ${fmt(last.submitted!)} (${first.year}→${last.year}, ~${round1(ratio)}×)` }
    );
  }
}

function schedule(input: OverviewInput, push: Push, now: Date) {
  if (!input.deadlines.length) return;
  const years = [...new Set(input.deadlines.map((d) => d.year))].sort((a, b) => a - b);
  const year = years[years.length - 1];
  const rows = input.deadlines
    .filter((d) => d.year === year)
    .sort((a, b) => (a.paperDeadline ?? "9").localeCompare(b.paperDeadline ?? "9"));
  const withStart = rows.find((d) => d.conferenceStart);

  if (withStart?.conferenceStart) {
    const ended = dayIsPast(withStart.conferenceEnd ?? withStart.conferenceStart, now);
    const venue = withStart.venue;
    push(
      { label: `${year} 학회`, value: `${koRange(withStart.conferenceStart, withStart.conferenceEnd)}${venue ? ` · ${venue}` : ""}${ended ? " (종료)" : ""}` },
      { label: `${year} edition`, value: `${enRange(withStart.conferenceStart, withStart.conferenceEnd)}${venue ? ` · ${venue}` : ""}${ended ? " (ended)" : ""}` }
    );
  }

  const papers = rows.filter((d) => d.paperDeadline);
  if (papers.length > 1) {
    const list = papers.map((d) => d.paperDeadline as string);
    push(
      { label: "논문 마감", value: `연 ${papers.length}회 · ${list.map(koDate).join(" · ")}` },
      { label: "Paper deadline", value: `${papers.length} cycles · ${list.map(enDate).join(" · ")}` }
    );
    return;
  }
  if (papers.length === 0) {
    if (withStart) push({ label: "논문 마감", value: "미공개" }, { label: "Paper deadline", value: "Not announced" });
    return;
  }

  const d = papers[0];
  const tz = isKnownDeadlineTimezone(d.timezone) ? d.timezone : null;
  const passed = isPast(d.paperDeadline!, d.timezone, now);
  push(
    { label: "논문 마감", value: `${koDate(d.paperDeadline!)}${tz ? ` ${tz}` : ""}${passed ? " (마감)" : ""}` },
    { label: "Paper deadline", value: `${enDate(d.paperDeadline!)}${tz ? ` ${tz}` : ""}${passed ? " (closed)" : ""}` }
  );
  if (d.notificationDate) {
    push({ label: "결과 발표", value: koDate(d.notificationDate) }, { label: "Notification", value: enDate(d.notificationDate) });
  }

  // Estimate the next deadline only when the pattern is established: the
  // previous edition (1 or 2 years earlier) also had a single paper deadline
  // in roughly the same month. Otherwise annual vs. biennial is unknowable.
  if (!passed) return;
  const prevYear = years.length > 1 ? years[years.length - 2] : null;
  const gap = prevYear != null ? year - prevYear : 0;
  if (gap !== 1 && gap !== 2) return;
  const prevPapers = input.deadlines.filter((x) => x.year === prevYear && x.paperDeadline);
  if (prevPapers.length !== 1) return;
  const p = parts(d.paperDeadline!);
  const q = parts(prevPapers[0].paperDeadline!);
  if (Math.abs(p.y * 12 + p.m - (q.y * 12 + q.m) - gap * 12) > 1) return;
  const estY = p.y + gap;
  if (estY * 12 + p.m <= now.getUTCFullYear() * 12 + now.getUTCMonth() + 1) return;
  push(
    { label: "다음 마감(추정)", value: `${estY}년 ${p.m}월 무렵 · ${year + gap}년 회차, 지난 회차 기준` },
    { label: "Next deadline (est.)", value: `around ${MONTHS_EN[p.m - 1]} ${estY} · ${year + gap} edition, based on past editions` }
  );
}

function keywords(input: OverviewInput, push: Push) {
  if (!input.keywordTrends.length) return;
  const years = [...new Set(input.keywordTrends.map((k) => k.year))].sort((a, b) => a - b);
  const latest = years[years.length - 1];
  const counts = (y: number) => new Map(input.keywordTrends.filter((k) => k.year === y).map((k) => [k.keyword, k.count]));
  const cur = counts(latest);
  const top = [...cur].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  if (top.length < 2) return;
  push(
    { label: `주요 키워드`, value: `${top.join(", ")} (${latest}년 채택 논문 제목)` },
    { label: "Top keywords", value: `${top.join(", ")} (${latest} accepted titles)` }
  );

  const baseYear = years.find((y) => y >= latest - 2 && y < latest);
  if (baseYear == null) return;
  const base = counts(baseYear);
  const rising = [...cur]
    .filter(([k, c]) => c >= 5 && !top.includes(k))
    .map(([k, c]) => ({ k, from: base.get(k) ?? 0, to: c }))
    .filter((x) => x.to - x.from >= 4 && x.to >= x.from * 2)
    .sort((a, b) => b.to - b.from - (a.to - a.from))
    .slice(0, 2);
  if (!rising.length) return;
  push(
    { label: "급상승 키워드", value: `${rising.map((x) => `${x.k} ${x.from}→${x.to}회`).join(", ")} (${baseYear}년 대비)` },
    { label: "Rising keywords", value: `${rising.map((x) => `${x.k} ${x.from}→${x.to}`).join(", ")} (vs ${baseYear})` }
  );
}

function awards(input: OverviewInput, push: Push) {
  if (!input.bestPapers.length) return;
  const years = input.bestPapers.map((b) => b.year);
  const y0 = Math.min(...years), y1 = Math.max(...years);
  const n = input.bestPapers.length;
  const latest = input.bestPapers
    .filter((b) => b.year === y1)
    .sort((a, b) => (a.awardType === "best_paper" ? -1 : b.awardType === "best_paper" ? 1 : 0))[0];
  const isBest = latest.awardType === "best_paper";
  const range = y0 === y1 ? `${y0}` : `${y0}~${y1}`;
  push(
    { label: "수상 논문", value: `${range}년 ${n}편 정리 · ${y1} ${isBest ? "Best Paper" : "수상작"} 「${latest.paperTitle}」` },
    { label: "Award papers", value: `${n} from ${y0 === y1 ? y0 : `${y0}–${y1}`} · ${y1} ${isBest ? "Best Paper" : "award"}: “${latest.paperTitle}”` }
  );
}

export function buildConferenceOverview(input: OverviewInput, now: Date = new Date()): Overview {
  const fieldKo = FIELD_KO[input.field] ?? input.field;
  const sub = input.subField && input.subField !== input.field ? input.subField : null;
  const out: Overview = {
    intro: {
      // Particle-free phrasing: Korean 은/는 depends on how the acronym is read.
      ko: `${fieldKo}${sub ? `(${sub})` : ""} 분야 국제 학술대회인 ${input.acronym}(${input.nameEn})의 주요 정보를 정리했습니다.`,
      en: `Key facts about ${input.acronym} (${input.nameEn}), an international conference in ${sub ?? input.field}.`,
    },
    rows: { ko: [], en: [] },
  };
  const push: Push = (ko, en) => {
    out.rows.ko.push(ko);
    out.rows.en.push(en);
  };
  ratings(input, push);
  acceptance(input, push);
  schedule(input, push, now);
  keywords(input, push);
  awards(input, push);
  return out;
}
