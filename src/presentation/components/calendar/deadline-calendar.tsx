"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CalendarEntry } from "@/shared/utils/deadline-calendar";
import { ConferenceSearch } from "@/presentation/components/conferences/conference-search";
import { ConferenceFilters } from "@/presentation/components/conferences/conference-filters";
import { FieldBadge, FIELD_COLORS } from "@/presentation/components/conferences/field-badge";
import { useLocale } from "@/presentation/hooks/use-locale";

export interface CalendarMonthKey {
  key: string; // YYYY-MM
  year: number;
  month: number; // 1-12
}

interface DeadlineCalendarProps {
  months: CalendarMonthKey[];
  entries: CalendarEntry[];
  /** slug → institutions that rate the conference (tier present). */
  ratedBy: Record<string, string[]>;
  today: string; // YYYY-MM-DD
}

const WEEKDAYS_KO = ["일", "월", "화", "수", "목", "금", "토"];
const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MAX_CHIPS = 3;

const dotted = (d: string) => d.replace(/-/g, ".");

export function DeadlineCalendar({ months, entries, ratedBy, today }: DeadlineCalendarProps) {
  const { isKorean } = useLocale();
  const [search, setSearch] = useState("");
  const [field, setField] = useState("");
  const [institution, setInstitution] = useState("");
  const [showExpected, setShowExpected] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [monthIndex, setMonthIndex] = useState(0);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (!showExpected && e.status === "expected") return false;
      if (field && e.field !== field) return false;
      if (institution && !(ratedBy[e.slug] ?? []).includes(institution)) return false;
      if (q && !e.acronym.toLowerCase().includes(q) && !e.nameEn.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [entries, search, field, institution, showExpected, ratedBy]);

  const countByMonth = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of filtered) m.set(e.placeDate.slice(0, 7), (m.get(e.placeDate.slice(0, 7)) ?? 0) + 1);
    return m;
  }, [filtered]);

  const month = months[monthIndex];
  const monthEntries = useMemo(
    () =>
      filtered
        .filter((e) => e.placeDate.startsWith(month.key))
        .sort((a, b) => a.placeDate.localeCompare(b.placeDate) || a.acronym.localeCompare(b.acronym)),
    [filtered, month.key],
  );
  const byDay = useMemo(() => {
    const m = new Map<string, CalendarEntry[]>();
    for (const e of monthEntries) m.set(e.placeDate, [...(m.get(e.placeDate) ?? []), e]);
    return m;
  }, [monthEntries]);

  const firstWeekday = new Date(Date.UTC(month.year, month.month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(month.year, month.month, 0)).getUTCDate();
  const cells: Array<string | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month.key}-${String(i + 1).padStart(2, "0")}`),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const listEntries = selectedDay ? byDay.get(selectedDay) ?? [] : monthEntries;
  const activeFilterCount = [field, institution].filter(Boolean).length + (showExpected ? 0 : 1);
  const monthTitle = isKorean ? `${month.year}년 ${month.month}월` : `${MONTHS_EN[month.month - 1]} ${month.year}`;

  const goMonth = (i: number) => {
    setMonthIndex(i);
    setSelectedDay(null);
  };

  return (
    <div>
      {/* Search + filters */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex-1">
            <ConferenceSearch value={search} onChange={setSearch} />
          </div>
          <button
            className="md:hidden flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-100 text-zinc-500 hover:bg-zinc-200 transition-all shrink-0"
            onClick={() => setShowFilters((v) => !v)}
          >
            {isKorean ? "필터" : "Filter"}
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px]">
                {activeFilterCount}
              </span>
            )}
            <span className="text-[10px]">{showFilters ? "▲" : "▼"}</span>
          </button>
        </div>
        <div className={`${showFilters ? "block" : "hidden"} md:block space-y-3`}>
          <ConferenceFilters
            selectedField={field}
            selectedInstitution={institution}
            onFieldChange={setField}
            onInstitutionChange={setInstitution}
          />
          <label className="inline-flex items-center gap-2 text-xs text-zinc-500 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showExpected}
              onChange={(e) => setShowExpected(e.target.checked)}
              className="accent-indigo-600"
            />
            {isKorean ? "예상 일정 포함 (다음 회차 미발표 학회)" : "Include expected dates (next call not yet published)"}
          </label>
        </div>
      </div>

      {/* Month navigation */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => goMonth(monthIndex - 1)}
          disabled={monthIndex === 0}
          aria-label={isKorean ? "이전 달" : "Previous month"}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          ‹
        </button>
        <h2 className="text-lg font-bold text-zinc-900 tabular-nums">
          {monthTitle}
          <span className="ml-2 text-sm font-normal text-zinc-400">
            {isKorean ? `${monthEntries.length}건` : `${monthEntries.length}`}
          </span>
        </h2>
        <button
          onClick={() => goMonth(monthIndex + 1)}
          disabled={monthIndex === months.length - 1}
          aria-label={isKorean ? "다음 달" : "Next month"}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          ›
        </button>
      </div>
      <div className="flex gap-1 overflow-x-auto pb-2 mb-3 -mx-1 px-1">
        {months.map((m, i) => (
          <button
            key={m.key}
            onClick={() => goMonth(i)}
            className={`shrink-0 text-xs px-2.5 py-1 rounded-md tabular-nums transition-colors ${
              i === monthIndex ? "bg-indigo-600 text-white" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
            }`}
          >
            {isKorean ? `${m.month}월` : MONTHS_EN[m.month - 1].slice(0, 3)}{" "}
            <span className={i === monthIndex ? "text-indigo-200" : "text-zinc-400"}>{countByMonth.get(m.key) ?? 0}</span>
          </button>
        ))}
      </div>

      {/* Month grid */}
      <div className="grid grid-cols-7 border-t border-l border-zinc-200 rounded-lg overflow-hidden text-xs">
        {(isKorean ? WEEKDAYS_KO : WEEKDAYS_EN).map((w, i) => (
          <div
            key={w}
            className={`border-r border-b border-zinc-200 bg-zinc-50 py-1.5 text-center font-medium ${
              i === 0 ? "text-red-400" : i === 6 ? "text-blue-400" : "text-zinc-500"
            }`}
          >
            {w}
          </div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} className="border-r border-b border-zinc-200 bg-zinc-50/40 min-h-16 sm:min-h-24" />;
          const items = byDay.get(day) ?? [];
          const isToday = day === today;
          const isSelected = day === selectedDay;
          return (
            <div
              key={day}
              role={items.length ? "button" : undefined}
              tabIndex={items.length ? 0 : undefined}
              onClick={() => items.length && setSelectedDay(isSelected ? null : day)}
              onKeyDown={(e) => {
                if (items.length && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  setSelectedDay(isSelected ? null : day);
                }
              }}
              className={`border-r border-b border-zinc-200 min-h-16 sm:min-h-24 p-1 min-w-0 ${
                items.length ? "cursor-pointer hover:bg-indigo-50/40" : ""
              } ${isSelected ? "bg-indigo-50 ring-2 ring-inset ring-indigo-400" : ""} ${day < today ? "bg-zinc-50/60" : ""}`}
            >
              <div
                className={`mb-0.5 w-5 h-5 flex items-center justify-center rounded-full tabular-nums text-[11px] ${
                  isToday ? "bg-indigo-600 text-white font-semibold" : "text-zinc-500"
                }`}
              >
                {Number(day.slice(8))}
              </div>
              {/* Mobile: count only */}
              {items.length > 0 && (
                <div className="sm:hidden text-[10px] font-semibold text-indigo-600 text-center">{items.length}</div>
              )}
              {/* Desktop: chips */}
              <div className="hidden sm:flex flex-col gap-0.5">
                {items.slice(0, MAX_CHIPS).map((e) => (
                  <Chip key={`${e.slug}-${e.cycle ?? ""}-${e.year}`} e={e} />
                ))}
                {items.length > MAX_CHIPS && (
                  <span className="text-[10px] text-zinc-400 px-1">+{items.length - MAX_CHIPS}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[11px] text-zinc-400">
        <span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-indigo-100 border border-indigo-200 align-middle mr-1" />{isKorean ? "확정" : "Confirmed"}</span>
        <span><span className="inline-block w-2.5 h-2.5 rounded-sm border border-dashed border-zinc-400 align-middle mr-1" />{isKorean ? "예상 (지난 회차 기준)" : "Expected (previous edition)"}</span>
        <span><span className="line-through">ABC</span> {isKorean ? "마감됨" : "Closed"}</span>
      </div>

      {/* Day / month list */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-zinc-800">
            {selectedDay
              ? isKorean
                ? `${Number(selectedDay.slice(5, 7))}월 ${Number(selectedDay.slice(8))}일 마감`
                : `Deadlines on ${MONTHS_EN[Number(selectedDay.slice(5, 7)) - 1]} ${Number(selectedDay.slice(8))}`
              : isKorean
                ? `${monthTitle} 마감 목록`
                : `${monthTitle} deadlines`}
          </h3>
          {selectedDay && (
            <button onClick={() => setSelectedDay(null)} className="text-xs text-indigo-600 hover:underline">
              {isKorean ? "이번 달 전체 보기" : "Show whole month"}
            </button>
          )}
        </div>
        {listEntries.length === 0 ? (
          <p className="text-sm text-zinc-400 py-6 text-center">
            {isKorean ? "조건에 맞는 마감이 없습니다." : "No deadlines match these filters."}
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100 border-y border-zinc-100">
            {listEntries.map((e) => (
              <EntryRow key={`${e.slug}-${e.year}-${e.cycle ?? "main"}`} e={e} isKorean={isKorean} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Chip({ e }: { e: CalendarEntry }) {
  const colors = FIELD_COLORS[e.field] ?? "bg-zinc-100 text-zinc-600 border-zinc-200";
  const style =
    e.status === "expected"
      ? "border-dashed bg-white text-zinc-500 border-zinc-300"
      : e.status === "closed"
        ? `${colors} line-through opacity-50`
        : colors;
  return (
    <Link
      href={`/conferences/${e.slug}`}
      onClick={(ev) => ev.stopPropagation()}
      title={`${e.acronym} ${e.editionYear}${e.cycle ? ` (${e.cycle})` : ""}`}
      className={`block truncate rounded border px-1 py-px text-[11px] font-medium leading-tight hover:brightness-95 ${style}`}
    >
      {e.acronym}
    </Link>
  );
}

function EntryRow({ e, isKorean }: { e: CalendarEntry; isKorean: boolean }) {
  const expected = e.status === "expected";
  const closed = e.status === "closed";
  const tz = e.timezone ? ` ${e.timezone}` : "";
  const showCycle = e.cycle && !/^\d{4}-\d{2}$/.test(e.cycle);
  return (
    <li className="py-2.5 flex items-start gap-3 text-sm">
      <span
        className={`w-12 shrink-0 tabular-nums font-mono text-xs pt-0.5 ${
          expected || closed ? "text-zinc-400" : "text-zinc-800 font-semibold"
        }`}
      >
        {e.placeDate.slice(5).replace("-", ".")}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href={`/conferences/${e.slug}`} className="font-semibold text-zinc-900 hover:text-indigo-600">
            {e.acronym} {e.editionYear}
          </Link>
          {showCycle && <span className="text-xs text-zinc-400">{e.cycle}</span>}
          <FieldBadge field={e.field} />
          {e.kiise && (
            <span className="text-[11px] px-1.5 py-0.5 rounded border border-zinc-200 text-zinc-500">KIISE {e.kiise}</span>
          )}
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded ${
              expected || closed ? "bg-zinc-100 text-zinc-500" : "bg-indigo-50 text-indigo-600"
            }`}
          >
            {expected ? (isKorean ? "예상" : "Expected") : closed ? (isKorean ? "마감" : "Closed") : isKorean ? "확정" : "Confirmed"}
          </span>
        </div>
        <div className="mt-0.5 text-xs text-zinc-500">
          {expected
            ? isKorean
              ? `${e.year} 회차 마감 ${dotted(e.paperDate)}${tz} · ${e.editionYear} 일정 미발표`
              : `${e.year} deadline was ${e.paperDate}${tz} · ${e.editionYear} not announced`
            : isKorean
              ? `${e.abstractDate ? `초록 ${dotted(e.abstractDate)} · ` : ""}논문 ${dotted(e.paperDate)}${tz}`
              : `${e.abstractDate ? `Abstract ${e.abstractDate} · ` : ""}Paper ${e.paperDate}${tz}`}
        </div>
      </div>
    </li>
  );
}
