import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/presentation/components/layout/site-header";
import { SiteFooter } from "@/presentation/components/layout/site-footer";
import { LocaleText } from "@/presentation/components/ui/locale-text";
import { COLUMNS } from "@/shared/constants/columns";

export const metadata: Metadata = {
  title: "칼럼",
  description: "CS-Pedia가 모은 학회·논문 데이터로 직접 분석하고 쓴 컴퓨터공학 연구 칼럼입니다.",
  alternates: { canonical: "https://cs-pedia.io/columns" },
};

export default function ColumnsPage() {
  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-4 py-8 sm:px-6">
        <div className="mb-6">
          <div className="text-[11px] tracking-[0.12em] uppercase text-indigo-400 mb-1.5 font-mono font-medium">Insights</div>
          <h1 className="font-bold text-2xl tracking-[-0.025em] text-zinc-900">
            <LocaleText ko="칼럼" en="Insights" />
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            <LocaleText
              ko="CS-Pedia가 모은 학회·논문 데이터로 직접 분석하고 정리한 글입니다."
              en="Articles written from CS-Pedia's own conference and paper data (in Korean)."
            />
          </p>
        </div>
        <ul className="space-y-3">
          {COLUMNS.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/columns/${g.slug}`}
                className="block rounded-2xl border border-zinc-200/80 p-5 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors"
              >
                <div className="text-xs text-zinc-400 tabular-nums">{g.published.replace(/-/g, ".")}</div>
                <h2 className="mt-1 font-semibold text-zinc-900">{g.title}</h2>
                <p className="mt-1 text-sm text-zinc-500 leading-relaxed">{g.description}</p>
              </Link>
            </li>
          ))}
        </ul>
        <SiteFooter />
      </main>
    </div>
  );
}
