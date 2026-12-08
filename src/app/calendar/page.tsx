import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/presentation/components/layout/site-header";
import { SiteFooter } from "@/presentation/components/layout/site-footer";
import { FieldBadge } from "@/presentation/components/conferences/field-badge";
import { LocaleText } from "@/presentation/components/ui/locale-text";
import conferences from "@/infrastructure/seed/conferences.json";
import deadlines from "@/infrastructure/seed/deadlines.json";
import ratings from "@/infrastructure/seed/institution-ratings.json";
import {
  buildDeadlineCalendar,
  summarizeMonth,
  type CalendarDeadlineRow,
  type CalendarEntry,
  type CalendarMonth,
} from "@/shared/utils/deadline-calendar";

const TITLE = "CS 학회 마감 캘린더 — 월별 논문 데드라인";
const DESCRIPTION =
  "향후 12개월 동안 마감하는 CS 학회 논문 데드라인을 월별로 정리했습니다. 확정 일정과 지난 회차 기준 예상 일정, 분야, KIISE 등급을 함께 확인하세요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: `${TITLE} — CS-Pedia`,
    description: DESCRIPTION,
    url: "https://cs-pedia.io/calendar",
    siteName: "CS-Pedia",
    locale: "ko_KR",
    type: "website",
  },
  alternates: { canonical: "https://cs-pedia.io/calendar" },
};

export const revalidate = 86400;

const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const FAQ: Array<{ q: { ko: string; en: string }; a: { ko: string; en: string } }> = [
  {
    q: { ko: "AoE 마감은 한국 시간으로 언제인가요?", en: "When is an AoE deadline in my time zone?" },
    a: {
      ko: "AoE(Anywhere on Earth)는 UTC-12 기준입니다. 지구에서 가장 늦게 그날이 끝나는 지역의 자정 직전이 마감이라는 뜻입니다. 23:59 AoE는 한국 시간(KST, UTC+9)으로 다음 날 오후 8시 59분입니다.",
      en: "AoE (Anywhere on Earth) is UTC-12: the deadline passes only once the day has ended everywhere. 23:59 AoE equals 11:59 UTC on the following day. Each conference page converts the deadline to your local time.",
    },
  },
  {
    q: { ko: "초록 마감과 논문 마감은 무엇이 다른가요?", en: "What is the difference between the abstract and paper deadlines?" },
    a: {
      ko: "많은 학회가 본문 마감보다 며칠에서 1주 정도 먼저 제목·저자·초록 등록을 받습니다. 초록을 등록하지 않으면 본문을 제출할 수 없는 학회가 많으니 두 날짜를 모두 확인하세요. 캘린더에는 초록 마감이 있으면 함께 적었습니다.",
      en: "Many conferences ask for the title, authors, and abstract a few days to a week before the full paper, and often refuse papers without a registered abstract. When a conference has an abstract deadline, the calendar lists it next to the paper deadline.",
    },
  },
  {
    q: { ko: "'예상'으로 표시된 일정은 무엇인가요?", en: "What does \"expected\" mean?" },
    a: {
      ko: "다음 회차 CFP가 아직 공개되지 않은 학회입니다. 대부분의 학회는 매년 비슷한 시기에 마감하기 때문에 지난 회차 마감일이 놓였던 달에 표시하고, 실제로 적힌 날짜는 지난 회차의 공식 마감일입니다. 날짜는 바뀔 수 있으니 투고 계획은 공식 CFP가 나온 뒤에 확정하세요.",
      en: "The next call for papers has not been published yet. Most conferences keep a similar schedule each year, so the entry is placed in the month of the previous edition's deadline and shows that edition's official date. Dates can move, so confirm with the official CFP once it is out.",
    },
  },
  {
    q: { ko: "같은 학회가 여러 달에 보이는 이유는요?", en: "Why does the same conference appear in several months?" },
    a: {
      ko: "SIGMOD, VLDB, USENIX Security처럼 1년에 여러 번 투고를 받는 학회는 회차마다 따로 표시합니다. VLDB(PVLDB)는 매달 마감이 있어서 모든 달에 나옵니다.",
      en: "Conferences with several submission cycles per year, such as SIGMOD, VLDB, and USENIX Security, are listed once per cycle. VLDB (PVLDB) has a deadline every month.",
    },
  },
  {
    q: { ko: "ECCV나 ICCV가 안 보이는 달이 있어요.", en: "Why are ECCV or ICCV missing?" },
    a: {
      ko: "격년으로 열리는 학회는 다음 회차가 이 12개월 안에 없으면 표시하지 않습니다. 예를 들어 ECCV는 짝수 해, ICCV는 홀수 해에 열립니다.",
      en: "Biennial conferences are shown only when their next edition falls within these 12 months. ECCV runs in even years and ICCV in odd years.",
    },
  },
];

function todayKst(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

const mmdd = (d: string) => `${d.slice(5, 7)}.${d.slice(8, 10)}`;

function monthLabel(m: CalendarMonth) {
  return { ko: `${m.year}년 ${m.month}월`, en: `${MONTHS_EN[m.month - 1]} ${m.year}` };
}

export default function CalendarPage() {
  const today = todayKst();
  const kiise = new Map<string, string>();
  for (const r of ratings as Array<{ conference_slug: string; institution: string; tier: string | null }>) {
    if (r.institution === "KIISE" && r.tier) kiise.set(r.conference_slug, r.tier);
  }
  const months = buildDeadlineCalendar(conferences, deadlines as CalendarDeadlineRow[], kiise, today);
  const total = months.reduce((n, m) => n + m.entries.length, 0);
  const confirmed = months.reduce((n, m) => n + m.entries.filter((e) => e.status !== "expected").length, 0);
  const first = monthLabel(months[0]);
  const last = monthLabel(months[months.length - 1]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question",
      name: f.q.ko,
      acceptedAnswer: { "@type": "Answer", text: f.a.ko },
    })),
  };

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <SiteHeader />

      <main className="max-w-3xl mx-auto px-4 py-8 sm:px-6">
        <div className="mb-6">
          <div className="text-[11px] tracking-[0.12em] uppercase text-indigo-400 mb-1.5 font-mono font-medium">
            <LocaleText ko="캘린더" en="Calendar" />
          </div>
          <h1 className="font-bold text-2xl tracking-[-0.025em] text-zinc-900">
            <LocaleText ko="CS 학회 마감 캘린더" en="CS Conference Deadline Calendar" />
          </h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200/80 p-6 mb-4 text-sm text-zinc-600 leading-relaxed space-y-3">
          <p>
            <LocaleText
              ko={`${first.ko}부터 ${last.ko}까지 마감하는 논문 데드라인 ${total}건을 월별로 모았습니다. 이 중 ${confirmed}건은 공식 CFP로 확정된 일정이고, 나머지는 다음 회차가 아직 발표되지 않아 지난 회차 마감일을 기준으로 표시한 예상 일정입니다.`}
              en={`${total} paper deadlines from ${first.en} to ${last.en}, grouped by month. ${confirmed} are confirmed by an official call for papers; the rest are expected dates based on the previous edition, because the next call has not been published yet.`}
            />
          </p>
          <p>
            <LocaleText
              ko="날짜는 각 학회가 공지한 시간대 기준입니다. 학회 이름을 누르면 한국 시간 환산, 채택률, 기관별 등급을 볼 수 있습니다."
              en="Dates are in each conference's announced time zone. Open a conference for the local-time conversion, acceptance rates, and rankings."
            />
          </p>
        </div>

        <nav className="flex flex-wrap gap-1.5 mb-8" aria-label="months">
          {months.map((m) => (
            <a
              key={m.key}
              href={`#m-${m.key}`}
              className="text-xs px-2.5 py-1 rounded-md border border-zinc-200 text-zinc-600 hover:bg-zinc-50 tabular-nums"
            >
              <LocaleText ko={`${m.month}월`} en={MONTHS_EN[m.month - 1].slice(0, 3)} /> {m.entries.length}
            </a>
          ))}
        </nav>

        <div className="space-y-10">
          {months.map((m) => (
            <MonthSection key={m.key} month={m} />
          ))}
        </div>

        <section className="mt-12">
          <h2 className="text-lg font-bold text-zinc-900 mb-4">
            <LocaleText ko="자주 묻는 질문" en="FAQ" />
          </h2>
          <div className="space-y-5">
            {FAQ.map((f) => (
              <div key={f.q.en}>
                <h3 className="text-sm font-semibold text-zinc-800">
                  <LocaleText ko={f.q.ko} en={f.q.en} />
                </h3>
                <p className="mt-1 text-sm text-zinc-600 leading-relaxed">
                  <LocaleText ko={f.a.ko} en={f.a.en} />
                </p>
              </div>
            ))}
          </div>
        </section>

        <SiteFooter />
      </main>
    </div>
  );
}

function MonthSection({ month }: { month: CalendarMonth }) {
  const label = monthLabel(month);
  const s = summarizeMonth(month);
  const fieldLine = s.fields.map((f) => `${f.field} ${f.count}`).join(" · ");

  return (
    <section id={`m-${month.key}`} className="scroll-mt-20">
      <h2 className="text-lg font-bold text-zinc-900">
        <LocaleText ko={label.ko} en={label.en} />
      </h2>

      {s.total === 0 ? (
        <p className="mt-2 text-sm text-zinc-400">
          <LocaleText ko="등록된 마감이 없습니다." en="No deadlines listed." />
        </p>
      ) : (
        <>
          <dl className="mt-2 mb-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
            <dt className="text-zinc-400"><LocaleText ko="마감" en="Deadlines" /></dt>
            <dd className="text-zinc-600">
              <LocaleText
                ko={`${s.total}건 (확정 ${s.confirmed} · 예상 ${s.total - s.confirmed})`}
                en={`${s.total} (${s.confirmed} confirmed · ${s.total - s.confirmed} expected)`}
              />
            </dd>
            <dt className="text-zinc-400"><LocaleText ko="분야" en="Fields" /></dt>
            <dd className="text-zinc-600">{fieldLine}</dd>
            {s.topTier.length > 0 && (
              <>
                <dt className="text-zinc-400"><LocaleText ko="KIISE 최우수" en="KIISE top tier" /></dt>
                <dd className="text-zinc-600">{s.topTier.join(", ")}</dd>
              </>
            )}
          </dl>

          <ul className="divide-y divide-zinc-100 border-y border-zinc-100">
            {month.entries.map((e) => (
              <EntryRow key={`${e.slug}-${e.year}-${e.cycle ?? "main"}`} e={e} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function EntryRow({ e }: { e: CalendarEntry }) {
  const expected = e.status === "expected";
  const closed = e.status === "closed";
  return (
    <li className="py-2.5 flex items-start gap-3 text-sm">
      <span className={`w-12 shrink-0 tabular-nums font-mono text-xs pt-0.5 ${expected || closed ? "text-zinc-400" : "text-zinc-800 font-semibold"}`}>
        {mmdd(e.paperDate)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href={`/conferences/${e.slug}`} className="font-semibold text-zinc-900 hover:text-indigo-600">
            {e.acronym} {e.editionYear}
          </Link>
          {e.cycle && !/^\d{4}-\d{2}$/.test(e.cycle) && <span className="text-xs text-zinc-400">{e.cycle}</span>}
          <FieldBadge field={e.field} />
          {e.kiise && (
            <span className="text-[11px] px-1.5 py-0.5 rounded border border-zinc-200 text-zinc-500">
              KIISE {e.kiise}
            </span>
          )}
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded ${expected || closed ? "bg-zinc-100 text-zinc-500" : "bg-indigo-50 text-indigo-600"}`}
          >
            {expected ? (
              <LocaleText ko="예상" en="Expected" />
            ) : closed ? (
              <LocaleText ko="마감" en="Closed" />
            ) : (
              <LocaleText ko="확정" en="Confirmed" />
            )}
          </span>
        </div>
        <div className="mt-0.5 text-xs text-zinc-500">
          {expected ? (
            <LocaleText
              ko={`${e.year} 회차 마감 ${e.paperDate.replace(/-/g, ".")}${e.timezone ? ` ${e.timezone}` : ""} · ${e.editionYear} 일정 미발표`}
              en={`${e.year} deadline was ${e.paperDate}${e.timezone ? ` ${e.timezone}` : ""} · ${e.editionYear} not announced`}
            />
          ) : (
            <LocaleText
              ko={`${e.abstractDate ? `초록 ${e.abstractDate.replace(/-/g, ".")} · ` : ""}논문 ${e.paperDate.replace(/-/g, ".")}${e.timezone ? ` ${e.timezone}` : ""}`}
              en={`${e.abstractDate ? `Abstract ${e.abstractDate} · ` : ""}Paper ${e.paperDate}${e.timezone ? ` ${e.timezone}` : ""}`}
            />
          )}
        </div>
      </div>
    </li>
  );
}
