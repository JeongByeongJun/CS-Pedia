import Link from "next/link";

/* Building blocks shared by column (칼럼) articles. Server components. */

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-10 mb-3 text-xl font-bold text-zinc-900 tracking-[-0.02em]">{children}</h2>;
}

export function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="my-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-5 text-sm">
      <h2 className="mb-2 font-semibold text-zinc-900">{title}</h2>
      {children}
    </section>
  );
}

export function Note({ children }: { children: React.ReactNode }) {
  return <p className="my-4 text-xs text-zinc-500 border-l-2 border-zinc-200 pl-3 leading-relaxed">{children}</p>;
}

export function ConfLink({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <Link href={`/conferences/${slug}`} className="text-indigo-600 hover:underline">
      {children}
    </Link>
  );
}

export function Table({
  head,
  rows,
  align,
}: {
  head: string[];
  rows: string[][];
  align: Array<"left" | "right">;
}) {
  return (
    <div className="my-5 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-xs text-zinc-400">
            {head.map((h, i) => (
              <th key={h} className={`py-2 pr-3 font-medium whitespace-nowrap ${align[i] === "right" ? "text-right" : "text-left"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-zinc-100">
              {r.map((c, i) => (
                <td
                  key={i}
                  className={`py-2 pr-3 ${align[i] === "right" ? "text-right tabular-nums whitespace-nowrap" : "text-left"} ${
                    i === 0 ? "font-medium text-zinc-900 whitespace-nowrap" : "text-zinc-600"
                  }`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
