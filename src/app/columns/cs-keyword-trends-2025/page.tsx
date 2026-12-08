import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/presentation/components/layout/site-header";
import { SiteFooter } from "@/presentation/components/layout/site-footer";
import { LocaleText } from "@/presentation/components/ui/locale-text";
import { COLUMNS } from "@/shared/constants/columns";

const COLUMN = COLUMNS.find((g) => g.slug === "cs-keyword-trends-2025")!;
const URL = `https://cs-pedia.io/columns/${COLUMN.slug}`;

export const metadata: Metadata = {
  title: COLUMN.title,
  description: COLUMN.description,
  openGraph: {
    title: `${COLUMN.title} — CS-Pedia`,
    description: COLUMN.description,
    url: URL,
    siteName: "CS-Pedia",
    locale: "ko_KR",
    type: "article",
  },
  alternates: { canonical: URL },
};

/*
 * Figures come from a one-off analysis of the DBLP XML dump (2026-12-07 release):
 * titles of 340,638 papers (2020–2025) from the 209 CS-Pedia conferences, run through
 * scripts/pipeline/keywords.ts. They are fixed for this report on purpose.
 */

const LLM_SHARE: Array<{ year: number; count: number; share: number }> = [
  { year: 2020, count: 6, share: 0.01 },
  { year: 2021, count: 13, share: 0.03 },
  { year: 2022, count: 71, share: 0.14 },
  { year: 2023, count: 900, share: 1.63 },
  { year: 2024, count: 4829, share: 7.09 },
  { year: 2025, count: 8654, share: 11.3 },
];

const RISERS: Array<{ keyword: string; y2022: number; y2025: number; share: number }> = [
  { keyword: "Diffusion", y2022: 161, y2025: 2803, share: 3.66 },
  { keyword: "Multimodal", y2022: 388, y2025: 2134, share: 2.79 },
  { keyword: "Reasoning", y2022: 403, y2025: 2057, share: 2.69 },
  { keyword: "Agent", y2022: 256, y2025: 1465, share: 1.91 },
  { keyword: "Vision-Language", y2022: 78, y2025: 1194, share: 1.56 },
  { keyword: "RAG", y2022: 17, y2025: 760, share: 0.99 },
  { keyword: "3D Gaussian Splatting", y2022: 0, y2025: 605, share: 0.79 },
  { keyword: "Foundation Model", y2022: 7, y2025: 570, share: 0.74 },
  { keyword: "State Space Model (Mamba)", y2022: 14, y2025: 440, share: 0.57 },
  { keyword: "Hallucination", y2022: 23, y2025: 303, share: 0.4 },
  { keyword: "Unlearning", y2022: 18, y2025: 257, share: 0.34 },
];

const FALLERS: Array<{ keyword: string; peak: string; now: number }> = [
  { keyword: "Transformer", peak: "2.28% (2022)", now: 1.69 },
  { keyword: "Adversarial", peak: "2.02% (2020)", now: 1.01 },
  { keyword: "Self-Supervised", peak: "1.04% (2022)", now: 0.55 },
  { keyword: "Few-Shot", peak: "1.02% (2022)", now: 0.57 },
  { keyword: "Contrastive Learning", peak: "0.89% (2023)", now: 0.56 },
  { keyword: "NeRF", peak: "0.47% (2023)", now: 0.17 },
  { keyword: "GAN", peak: "0.46% (2020)", now: 0.11 },
  { keyword: "BERT", peak: "0.40% (2021)", now: 0.05 },
  { keyword: "Machine Translation", peak: "0.50% (2020)", now: 0.17 },
];

const FIELDS: Array<{ field: string; papers: number; llm: number; top: string; rising: string }> = [
  { field: "NLP", papers: 9855, llm: 35.2, top: "Reasoning 8.6%", rising: "Reasoning, Agent, RAG" },
  { field: "SE", papers: 2569, llm: 19.7, top: "Testing 7.9%", rising: "Agent, Testing, Code Generation" },
  { field: "DB", papers: 3073, llm: 11.1, top: "Knowledge Graph 4.3%", rising: "RAG, Multimodal, SQL" },
  { field: "AI/ML", papers: 28069, llm: 10.6, top: "Diffusion 4.7%", rising: "Diffusion, Multimodal, Reasoning" },
  { field: "Architecture", papers: 2476, llm: 8.6, top: "Accelerator 7.4%", rising: "Quantization, PIM" },
  { field: "HCI", papers: 4224, llm: 7.2, top: "VR 9.4%", rising: "Generative, Agent" },
  { field: "Security", papers: 2738, llm: 6.2, top: "Privacy 6.4%", rising: "Privacy, Agent, Prompt" },
  { field: "Systems", papers: 1823, llm: 5.8, top: "GPU 9.2%", rising: "GPU, Kernel" },
  { field: "Networks", papers: 1949, llm: 5.1, top: "Cloud 4.4%", rising: "Cloud, Generative" },
  { field: "Robotics", papers: 4367, llm: 2.9, top: "Robot 24.6%", rising: "Diffusion, 3D Gaussian Splatting" },
  { field: "CV", papers: 11586, llm: 2.7, top: "Diffusion 9.7%", rising: "Diffusion, Vision-Language" },
  { field: "PL", papers: 595, llm: 2.4, top: "Compiler 4.7%", rising: "Testing, Compiler" },
  { field: "Graphics", papers: 1579, llm: 1.3, top: "VR 17.7%", rising: "Diffusion, 3D Gaussian Splatting" },
  { field: "Theory", papers: 1697, llm: 0, top: "Distributed 2.8%", rising: "Testing, Convex" },
];

const n = (x: number) => x.toLocaleString("en-US");

export default function KeywordTrendsReport() {
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: COLUMN.title,
    description: COLUMN.description,
    datePublished: COLUMN.published,
    dateModified: COLUMN.published,
    inLanguage: "ko",
    author: { "@type": "Organization", name: "CS-Pedia", url: "https://cs-pedia.io" },
    publisher: { "@type": "Organization", name: "CS-Pedia", url: "https://cs-pedia.io" },
    mainEntityOfPage: URL,
  };
  const maxShare = Math.max(...LLM_SHARE.map((d) => d.share));

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <SiteHeader />

      <main className="max-w-3xl mx-auto px-4 py-8 sm:px-6">
        <article className="text-[15px] text-zinc-700 leading-[1.85] [&>p]:my-4">
          <div className="mb-8">
            <div className="text-[11px] tracking-[0.12em] uppercase text-indigo-400 mb-1.5 font-mono font-medium">
              <Link href="/columns" className="hover:underline">
                <LocaleText ko="칼럼" en="Insights" />
              </Link>{" "}
              · {COLUMN.published.replace(/-/g, ".")}
            </div>
            <h1 className="font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-zinc-900 leading-snug">
              CS 연구 키워드 트렌드 2020–2025
            </h1>
            <p className="mt-2 text-zinc-500">209개 학회 논문 34만 편의 제목으로 본 6년간의 변화</p>
            <p className="mt-3 text-xs text-zinc-400">
              <LocaleText ko="" en="This report is written in Korean." />
            </p>
          </div>

          <p>
            논문 제목은 연구자가 자기 연구를 한 줄로 요약한 결과입니다. 어떤 단어가 제목에 들어가는지 해마다 세어 보면 분야의
            관심이 어디로 옮겨 가는지가 꽤 선명하게 보입니다. CS-Pedia가 다루는 209개 컴퓨터공학 학회에서 2020년부터
            2025년까지 발표된 논문 340,638편의 제목을 분석했습니다.
          </p>

          <Box title="핵심 요약">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>2025년 논문 9편 중 1편(11.3%)의 제목에 LLM이 들어갑니다. 2022년에는 0.14%였습니다.</li>
              <li>
                LLM 다음으로 크게 늘어난 키워드는 Diffusion, Multimodal, Reasoning, Agent, Vision-Language입니다. Reasoning과
                Agent는 2024년에서 2025년 사이 1년 만에 두 배가 넘었습니다.
              </li>
              <li>
                Transformer, GAN, BERT, Self-Supervised는 비중이 줄었습니다. 기술이 사라졌다기보다 제목에 내세울 만큼 새롭지
                않게 된 경우가 많습니다.
              </li>
              <li>
                분야별 차이가 큽니다. NLP 논문의 35%, 소프트웨어공학 논문의 20%가 제목에 LLM을 넣었지만 이론 분야는 0%입니다.
              </li>
            </ul>
          </Box>

          <H2>LLM: 3년 만에 0.1%에서 11%로</H2>
          <figure className="my-5">
            <div className="space-y-1.5">
              {LLM_SHARE.map((d) => (
                <div key={d.year} className="flex items-center gap-3 text-sm">
                  <span className="w-10 shrink-0 tabular-nums text-zinc-500">{d.year}</span>
                  <div className="flex-1 bg-zinc-100 rounded h-5 overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded"
                      style={{ width: `${Math.max((d.share / maxShare) * 100, 0.6)}%` }}
                    />
                  </div>
                  <span className="w-28 shrink-0 text-right tabular-nums text-zinc-700">
                    {d.share.toFixed(2)}% <span className="text-zinc-400 text-xs">({n(d.count)})</span>
                  </span>
                </div>
              ))}
            </div>
            <figcaption className="mt-2 text-xs text-zinc-400">
              연도별 전체 논문 중 제목에 LLM이 들어간 논문의 비율 (괄호는 편수)
            </figcaption>
          </figure>
          <p>
            2022년까지 LLM은 논문 제목에서 거의 보이지 않는 단어였습니다(71편, 0.14%). ChatGPT가 공개된 2022년 11월 이후 첫
            투고 주기를 거친 2023년에 900편(1.6%)으로 늘었고, 2024년 4,829편(7.1%), 2025년 8,654편(11.3%)이 됐습니다. 같은
            기간 전체 논문 수도 49,542편에서 76,600편으로 55% 늘었지만, LLM 논문이 그보다 훨씬 빠르게 늘면서 비중 자체가
            커졌습니다.
          </p>
          <p>
            학회 단위로 보면 변화가 더 급격합니다.{" "}
            <ConfLink slug="acl">ACL</ConfLink>은 2023년 3.2%에서 2024년 34.4%로 1년 만에 열 배가 됐고 2025년에는 36.6%입니다.
            소프트웨어공학의 <ConfLink slug="fse">FSE</ConfLink>는 2023년 3.9%에서 2025년 31.3%로,{" "}
            <ConfLink slug="icse">ICSE</ConfLink>는 0.9%에서 19.4%로 올랐습니다. 보안 학회인{" "}
            <ConfLink slug="usenix-security">USENIX Security</ConfLink>도 2024년 3.5%에서 2025년 10.5%로 뛰었습니다.
          </p>
          <Note>
            LLM, Large Language Model(s), ChatGPT, GPT는 하나의 키워드로 묶어 셌고, 한 제목에서는 한 번만 셉니다. 제목에
            &lsquo;Language Model&rsquo;만 쓴 논문은 따로 집계했습니다.
          </Note>

          <H2>함께 뜬 키워드</H2>
          <Table
            head={["키워드", "2022년", "2025년", "2025년 비중"]}
            rows={RISERS.map((r) => [r.keyword, n(r.y2022), n(r.y2025), `${r.share.toFixed(2)}%`])}
            align={["left", "right", "right", "right"]}
          />
          <p>
            이미지 생성에서 시작한 Diffusion은 2022년 161편에서 2025년 2,803편으로 17배가 됐습니다.{" "}
            <ConfLink slug="cvpr">CVPR</ConfLink>에서는 2025년 논문 열 편 중 한 편(10.7%)이 제목에 Diffusion을 넣었습니다.
          </p>
          <p>
            2025년에 가장 눈에 띄는 변화는 Reasoning과 Agent입니다. 두 키워드 모두 2024년에서 2025년 사이 두 배 넘게
            늘었습니다(Reasoning 878편→2,057편, Agent 662편→1,465편). &lsquo;LLM으로 무엇을 할 수 있는가&rsquo;에서
            &lsquo;LLM이 얼마나 잘 추론하고 스스로 행동할 수 있는가&rsquo;로 질문이 옮겨 가는 흐름으로 읽힙니다.
          </p>
          <p>
            LLM을 실제로 쓰면서 생기는 문제를 다루는 키워드도 함께 늘었습니다. 외부 문서를 검색해 답을 보완하는 RAG는 2022년
            17편에서 2025년 760편, 모델이 사실과 다른 내용을 지어내는 환각(Hallucination)은 23편에서 303편, 학습한 내용을
            지우는 Unlearning은 18편에서 257편이 됐습니다. Transformer의 대안으로 주목받은 State Space Model(Mamba 포함)도
            2024년 144편에서 2025년 440편으로 세 배가 됐습니다.
          </p>
          <p>
            3D 표현 기법에서는 세대교체가 보입니다. NeRF는 2023년 258편(0.47%)으로 정점을 찍은 뒤 2025년 133편으로 줄었고, 그
            자리를 3D Gaussian Splatting이 채웠습니다. 2024년 처음 254편이 나온 뒤 2025년 605편으로 늘었습니다.
          </p>

          <H2>제목에서 줄어드는 키워드</H2>
          <Table
            head={["키워드", "최고 비중 (연도)", "2025년 비중"]}
            rows={FALLERS.map((f) => [f.keyword, f.peak, `${f.now.toFixed(2)}%`])}
            align={["left", "right", "right"]}
          />
          <p>
            비중이 줄었다고 해서 그 연구가 끝났다는 뜻은 아닙니다. Transformer는 2022년 2.28%로 정점을 찍은 뒤 1.69%로
            내려왔지만, 지금도 대부분의 모델이 Transformer 구조를 씁니다. 너무 당연해져서 제목에 쓸 이유가 줄어든 쪽에
            가깝습니다. Self-Supervised, Few-Shot, Contrastive Learning도 비슷합니다. 2021~2022년에는 이런 학습 방식 자체가
            논문의 핵심 기여였다면, 지금은 대형 모델을 만들 때 기본으로 깔리는 기법이 됐습니다.
          </p>
          <p>
            반면 GAN(0.46%→0.11%)과 BERT(0.40%→0.05%)는 각각 Diffusion과 LLM에 자리를 내준 경우로 보입니다.
            기계번역(Machine Translation)이나 요약(Summarization)처럼 과제 이름을 내건 NLP 논문이 줄어든 것도, 개별 과제를
            하나의 LLM으로 푸는 흐름과 맞물려 있습니다.
          </p>

          <H2>분야별로 보면</H2>
          <Table
            head={["분야", "2025년 논문", "LLM 비중", "LLM 외 1위", "많이 늘어난 키워드"]}
            rows={FIELDS.map((f) => [f.field, n(f.papers), `${f.llm.toFixed(1)}%`, f.top, f.rising])}
            align={["left", "right", "right", "left", "left"]}
          />
          <p>
            <b className="text-zinc-900">NLP</b>는 LLM 자체가 연구 주제가 된 분야입니다. 2025년 NLP 논문의 35.2%가 제목에
            LLM을 넣었고 Reasoning(8.6%), Agent(4.4%)가 뒤를 잇습니다. 반대로 Pretraining은 2022년 4.9%에서 2025년 0.8%로
            줄었습니다. 모델을 직접 사전학습하기보다 이미 학습된 LLM을 가져다 쓰는 연구가 늘었다는 신호입니다.
          </p>
          <p>
            <b className="text-zinc-900">소프트웨어공학</b>은 LLM 비중이 두 번째로 높습니다(19.7%). 코드 생성(Code
            Generation)과 에이전트(Agent, Multi-Agent)가 함께 늘었고, 전통적인 주제인 테스트(Testing 7.9%)와 퍼징(Fuzzing
            2.6%)도 여전히 상위권입니다.
          </p>
          <p>
            <b className="text-zinc-900">아키텍처와 시스템</b>에서 LLM은 연구 대상이라기보다 효율적으로 돌려야 할 작업으로
            등장합니다. 아키텍처 논문의 8.6%가 LLM을 언급했고, 양자화(Quantization)는 2022년 0.6%에서 2025년 1.9%로,
            PIM(Processing-in-Memory)은 1.2%에서 2.3%로 늘었습니다. 시스템 분야에서는 GPU(9.2%)가 1위 키워드입니다.
          </p>
          <p>
            <b className="text-zinc-900">CV와 그래픽스</b>는 LLM보다 생성 모델과 3D 표현의 변화가 큽니다. CV 논문의 9.7%가
            Diffusion을 제목에 넣었고, 그래픽스에서는 3D Gaussian Splatting이 2023년 0편에서 2025년 3.8%까지 올라왔습니다.
          </p>
          <p>
            <b className="text-zinc-900">이론</b> 분야는 이 흐름이 닿지 않은 곳입니다. <ConfLink slug="stoc">STOC</ConfLink>{" "}
            논문 중 제목에 LLM이 들어간 것은 2022년부터 2025년까지 한 편도 없습니다.
          </p>

          <H2>분석 방법과 한계</H2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <b className="text-zinc-900">데이터</b>: DBLP 공개 XML 덤프(2026년 12월 7일판)에서 CS-Pedia 209개 학회의
              2020~2025년 논문을 모았습니다. POPL, PLDI, SIGMOD, VLDB처럼 논문을 저널(PACMPL, PACMMOD, PVLDB 등)에 싣는
              학회는 해당 호를 학회 논문으로 셌습니다.
            </li>
            <li>
              <b className="text-zinc-900">키워드</b>: CS-Pedia가 관리하는 약 300개 표현의 사전을 씁니다. 동의어는 하나로
              묶고(예: LLM·Large Language Model·ChatGPT), 복수형과 하이픈 표기 차이는 같은 단어로 보며, 한 제목에서 같은
              키워드는 한 번만 셉니다.
            </li>
            <li>
              <b className="text-zinc-900">한계</b>: 제목만 보기 때문에 초록이나 본문에서 다룬 주제는 잡히지 않고, 사전에
              없는 새 용어도 빠집니다. 일부 학회는 DBLP에서 워크숍이나 Findings 논문이 같은 항목에 묶여 있어 함께 집계됩니다.
              2026년은 아직 열리지 않은 학회가 있어 제외했습니다.
            </li>
          </ul>

          <Box title="더 보기">
            <p>
              학회별 키워드 추이는 <Link href="/trends" className="text-indigo-600 hover:underline">트렌드 페이지</Link>와 각
              학회 페이지의 Research Trend에서 연도별로 볼 수 있습니다. 투고 일정은{" "}
              <Link href="/calendar" className="text-indigo-600 hover:underline">학회 마감 캘린더</Link>에 정리돼 있습니다.
            </p>
          </Box>
        </article>

        <SiteFooter />
      </main>
    </div>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-10 mb-3 text-xl font-bold text-zinc-900 tracking-[-0.02em]">{children}</h2>;
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="my-6 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-5 text-sm">
      <h2 className="mb-2 font-semibold text-zinc-900">{title}</h2>
      {children}
    </section>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className="my-4 text-xs text-zinc-500 border-l-2 border-zinc-200 pl-3 leading-relaxed">{children}</p>;
}

function ConfLink({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <Link href={`/conferences/${slug}`} className="text-indigo-600 hover:underline">
      {children}
    </Link>
  );
}

function Table({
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
