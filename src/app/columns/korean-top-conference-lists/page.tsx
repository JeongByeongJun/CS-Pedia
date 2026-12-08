import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/presentation/components/layout/site-header";
import { SiteFooter } from "@/presentation/components/layout/site-footer";
import { LocaleText } from "@/presentation/components/ui/locale-text";
import { COLUMNS } from "@/shared/constants/columns";
import { Box, ConfLink, H2, Note, Table } from "@/presentation/components/columns/article";

const COLUMN = COLUMNS.find((g) => g.slug === "korean-top-conference-lists")!;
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
 * Figures come from src/infrastructure/seed/institution-ratings.json as of 2026-12-08,
 * restricted to the 209 conferences CS-Pedia tracks. They are fixed for this article on purpose.
 */

const LISTS: string[][] = [
  ["BK21 (한국연구재단)", "2018.03", "인정 IF 4·3·2·1점", "188개", "177개"],
  ["KIISE (한국정보과학회)", "2024", "최우수 · 우수", "216개 (최우수 73)", "172개"],
  ["KAIST 전산학부", "2014.11", "최우수 · 우수", "273개 (최우수 65)", "168개"],
  ["서울대 컴퓨터공학부", "2024.04", "등급 없음", "87개", "85개"],
  ["POSTECH 컴퓨터공학과", "2026.01", "최우수 · 우수", "224개 (최우수 85)", "166개"],
];

const AGREEMENT: string[][] = [
  ["KIISE ↔ POSTECH", "158개", "151개", "95.6%"],
  ["KAIST ↔ POSTECH", "151개", "134개", "88.7%"],
  ["KIISE ↔ KAIST", "150개", "132개", "88.0%"],
  ["KAIST ↔ BK21", "164개", "133개", "81.1%"],
  ["KIISE ↔ BK21", "158개", "123개", "77.8%"],
  ["POSTECH ↔ BK21", "153개", "118개", "77.1%"],
];

const ALL_TOP: Array<{ field: string; confs: Array<[string, string]> }> = [
  { field: "AI/ML", confs: [["neurips", "NeurIPS"], ["icml", "ICML"], ["aaai", "AAAI"], ["kdd", "KDD"], ["www", "WWW"], ["sigir", "SIGIR"]] },
  { field: "NLP · CV", confs: [["acl", "ACL"], ["cvpr", "CVPR"], ["iccv", "ICCV"]] },
  { field: "시스템", confs: [["sosp", "SOSP"], ["osdi", "OSDI"], ["rtss", "RTSS"]] },
  { field: "아키텍처", confs: [["isca", "ISCA"], ["micro", "MICRO"], ["hpca", "HPCA"], ["asplos", "ASPLOS"]] },
  { field: "네트워크", confs: [["sigcomm", "SIGCOMM"], ["nsdi", "NSDI"], ["mobicom", "MobiCom"]] },
  { field: "보안 · 암호", confs: [["ccs", "CCS"], ["sp", "S&P"], ["crypto", "CRYPTO"], ["eurocrypt", "EUROCRYPT"]] },
  { field: "프로그래밍 언어", confs: [["pldi", "PLDI"], ["popl", "POPL"], ["oopsla", "OOPSLA"]] },
  { field: "소프트웨어공학", confs: [["icse", "ICSE"], ["fse", "FSE"]] },
  { field: "데이터베이스", confs: [["sigmod", "SIGMOD"], ["vldb", "VLDB"]] },
  { field: "이론", confs: [["focs", "FOCS"], ["stoc", "STOC"]] },
  { field: "HCI · 그래픽스", confs: [["chi", "CHI"], ["siggraph", "SIGGRAPH"], ["ieee-vis", "IEEE VIS"]] },
];

const BK21_GAP: string[][] = [
  ["ICLR", "목록에 없음", "최우수", "목록에 없음", "최우수"],
  ["ECCV", "2점", "최우수", "최우수", "최우수"],
  ["NAACL", "2점", "최우수", "우수", "최우수"],
  ["EuroSys", "2점", "최우수", "최우수", "최우수"],
  ["NDSS", "2점", "최우수", "최우수", "최우수"],
  ["UIST", "2점", "최우수", "최우수", "최우수"],
  ["MICCAI", "1점", "최우수", "우수", "최우수"],
];

const NO_KOREAN: string[][] = [
  ["HRI", "A*", "—"],
  ["ER", "A", "C"],
  ["DIS", "A", "C"],
  ["ASSETS", "A", "C"],
  ["ESEM", "A", "B"],
  ["ITCS", "A", "—"],
  ["FG", "B", "C"],
  ["MDM", "B", "C"],
  ["INTERACT", "B", "C"],
  ["ACML", "C", "C"],
  ["ISRR", "C", "—"],
  ["EGSR", "—", "B"],
  ["3DV", "—", "C"],
  ["AACL", "—", "—"],
  ["CASE", "—", "—"],
];

export default function KoreanListsColumn() {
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
              우수학회 목록, 어디를 기준으로 봐야 할까
            </h1>
            <p className="mt-2 text-zinc-500">BK21·정보과학회·KAIST·서울대·POSTECH 목록을 209개 학회로 나란히 비교했습니다</p>
            <p className="mt-3 text-xs text-zinc-400">
              <LocaleText ko="" en="This article is written in Korean." />
            </p>
          </div>

          <p>
            국내에서 &ldquo;최우수 학회&rdquo;라고 할 때 기준이 되는 목록은 하나가 아닙니다. 연구재단의 BK21 목록,
            한국정보과학회(KIISE) 목록, 그리고 KAIST·서울대·POSTECH 같은 학과가 자체적으로 쓰는 목록이 따로 있습니다. 졸업
            요건, 성과 평가, 채용 심사에서 어느 목록을 쓰느냐에 따라 같은 논문의 평가가 달라질 수 있습니다.
          </p>
          <p>
            CS-Pedia가 다루는 209개 학회를 기준으로 다섯 목록을 나란히 놓고, 어디서 일치하고 어디서 갈리는지 정리했습니다.
            해외에서 많이 보는 CORE, CCF, CSRankings와의 차이도 함께 봤습니다.
          </p>

          <Box title="핵심 요약">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>다섯 목록이 모두 최상위로 꼽는 학회는 35개입니다. 분야마다 대표 학회 2~6개씩입니다.</li>
              <li>
                목록끼리 차이가 나는 가장 큰 이유는 개정 시점입니다. BK21 목록은 2018년, KAIST 목록은 2014년 이후 바뀌지 않아서
                ICLR은 두 목록 모두에 없고, ECCV·EuroSys·NDSS는 BK21에서 2점입니다.
              </li>
              <li>정보과학회와 POSTECH 목록은 최상위 판정이 95.6% 일치합니다. 다섯 목록 중 가장 비슷합니다.</li>
              <li>
                서울대 목록은 등급 없이 87개만 인정합니다. 정보과학회 최우수 73개 중 68개가 들어 있고, 정보과학회
                &lsquo;우수&rsquo; 등급인 IJCAI, COLT, SenSys 같은 학회 17개도 들어 있습니다.
              </li>
            </ul>
          </Box>

          <H2>다섯 목록 한눈에 보기</H2>
          <p>
            목록마다 만든 시기와 등급 체계가 다릅니다. BK21은 논문 한 편에 인정 IF(4~1점)를 주는 점수 체계이고, 정보과학회·KAIST·
            POSTECH은 최우수와 우수 두 단계, 서울대는 인정 여부만 나눕니다. 마지막 열은 CS-Pedia가 다루는 209개 학회 중 해당
            목록에 들어 있는 학회 수입니다.
          </p>
          <Table
            head={["목록", "기준 시점", "등급", "원본 규모", "209개 중"]}
            rows={LISTS}
            align={["left", "left", "left", "right", "right"]}
          />
          <p>
            KAIST 목록은 2014년 11월 한국정보과학회가 작성한 문서를 KAIST 전산학부가 인정 기준으로 쓰는 것입니다. 그래서 같은
            정보과학회 목록이라도 2014년판(KAIST)과 2024년판(KIISE)이 다른 결과를 내는 경우가 있습니다.
          </p>

          <H2>모든 목록이 최상위로 꼽는 35개 학회</H2>
          <p>
            BK21 4점, 정보과학회·KAIST·POSTECH 최우수, 서울대 인정. 다섯 조건을 모두 만족하는 학회는 35개입니다. 어느 기준으로
            평가받든 최상위로 인정받는 학회입니다.
          </p>
          <div className="my-5 rounded-2xl border border-zinc-200/80 divide-y divide-zinc-100 text-sm">
            {ALL_TOP.map((g) => (
              <div key={g.field} className="flex gap-3 px-4 py-2.5">
                <div className="w-28 shrink-0 text-zinc-400">{g.field}</div>
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {g.confs.map(([slug, label]) => (
                    <ConfLink key={slug} slug={slug}>
                      {label}
                    </ConfLink>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p>
            BK21 기준을 3점까지 넓히면 52개로 늘어납니다. 나머지 네 목록에서는 모두 최상위인데 BK21에서만 3점인 학회가
            17개 있고, USENIX Security, FAST, ICDE, SODA, SIGMETRICS, PODS 등이 여기에 해당합니다.
          </p>

          <H2>목록끼리 얼마나 일치할까</H2>
          <p>
            두 목록에 모두 들어 있는 학회만 놓고, 한쪽이 최상위(BK21은 4점, 나머지는 최우수)로 판정한 학회를 다른 쪽도 최상위로
            판정했는지 비교했습니다. 서울대 목록은 등급이 없어서 이 비교에서 뺐습니다.
          </p>
          <Table
            head={["비교", "공통 학회", "판정 일치", "일치율"]}
            rows={AGREEMENT}
            align={["left", "right", "right", "right"]}
          />
          <p>
            정보과학회와 POSTECH이 가장 비슷하고, BK21이 다른 목록들과 가장 많이 어긋납니다. 어긋나는 이유는 대부분 하나로
            설명됩니다. BK21 목록이 2018년에 멈춰 있다는 점입니다.
          </p>

          <H2>차이 1. 개정 시점: 2018년에 멈춘 BK21</H2>
          <p>
            정보과학회 최우수 학회 73개 중 BK21에서 4점을 받는 학회는 37개뿐입니다. 21개는 3점, 13개는 2점 이하이고, ICLR과
            SIGGRAPH Asia는 BK21 목록에 아예 없습니다. 2018년 이후 빠르게 커진 학회들이 주로 여기에 해당합니다.
          </p>
          <Table
            head={["학회", "BK21", "KIISE", "KAIST", "POSTECH"]}
            rows={BK21_GAP}
            align={["left", "left", "left", "left", "left"]}
          />
          <p>
            <ConfLink slug="iclr">ICLR</ConfLink>은 가장 극단적인 예입니다. 정보과학회와 POSTECH은 최우수, 서울대도 인정하고,
            CORE A*에 CSRankings 집계 대상이기도 하지만 BK21과 KAIST 목록에는 없습니다. 두 목록이 ICLR이 지금의 위상을
            갖추기 전에 만들어졌기 때문입니다. <ConfLink slug="eccv">ECCV</ConfLink>도 정보과학회·KAIST·POSTECH 모두
            최우수인데 BK21에서는 2점입니다.
          </p>
          <p>
            반대 방향의 예외는 하나뿐입니다. BK21 4점 학회 38개 중 37개는 정보과학회 최우수인데, 나머지 하나인{" "}
            <ConfLink slug="ijcai">IJCAI</ConfLink>는 정보과학회와 POSTECH에서 우수 등급입니다. 반면 KAIST는 최우수, CORE는
            A*, CCF는 A로 봅니다. 목록마다 평가가 가장 크게 갈리는 학회입니다.
          </p>

          <H2>차이 2. KAIST 목록은 2014년판 정보과학회 목록</H2>
          <p>
            KAIST와 정보과학회 2024년판은 최상위 판정이 88% 일치합니다. 다른 부분은 대부분 10년 사이의 변화입니다. 2024년판에서
            최우수로 올라간 <ConfLink slug="emnlp">EMNLP</ConfLink>, <ConfLink slug="naacl">NAACL</ConfLink>,{" "}
            <ConfLink slug="miccai">MICCAI</ConfLink>, <ConfLink slug="ubicomp">UbiComp</ConfLink>,{" "}
            <ConfLink slug="wsdm">WSDM</ConfLink>, <ConfLink slug="cav">CAV</ConfLink> 등은 KAIST 목록에서 아직 우수입니다.
            반대로 KAIST에서 최우수지만 2024년판에서 우수인 학회는 IJCAI, COLING, HPDC, EDBT, Eurographics, ISWC 여섯 개입니다.
          </p>

          <H2>차이 3. 등급이 없는 서울대 목록</H2>
          <p>
            서울대 컴퓨터공학부 목록은 87개 학회를 등급 없이 인정합니다. 209개 학회 중 85개가 들어 있고, 정보과학회 최우수
            73개 중 68개가 포함됩니다. 빠진 다섯 개는 NAACL, ISSTA, SoCG, IEEE VR, ISMAR입니다.
          </p>
          <p>
            눈여겨볼 점은 서울대 목록이 정보과학회 최우수의 부분집합이 아니라는 것입니다. 정보과학회에서 우수 등급인 IJCAI, UAI,
            COLT, HPDC, ICS, CSCW, SenSys, MobiHoc, ICCAD, SPAA, RECOMB 등 17개 학회도 서울대 목록에는 들어 있습니다. 서울대
            기준으로는 이 학회들도 최상위 학회와 똑같이 인정받습니다.
          </p>

          <H2>차이 4. POSTECH과 정보과학회의 일곱 개 차이</H2>
          <p>
            POSTECH 목록은 2026년 1월판으로 다섯 목록 중 가장 최신이고, 정보과학회 2024년판과 거의 같습니다. 둘 다 등급을 매긴
            158개 학회 중 최상위 판정이 다른 학회는 일곱 개입니다. COLT, HPDC, SenSys, TACAS는 POSTECH에서만 최우수이고, WSDM,
            PODC, ISMAR는 정보과학회에서만 최우수입니다.
          </p>

          <H2>해외 목록과 비교하면</H2>
          <p>
            해외 지원이나 국제 공동연구에서는 호주의 CORE(현 ICORE), 중국컴퓨터학회의 CCF 목록, 미국 대학 순위 사이트인
            CSRankings가 자주 쓰입니다. 국내 목록과는 대체로 비슷하지만 몇 군데서 갈립니다.
          </p>
          <ul className="list-disc pl-5 space-y-2 my-4">
            <li>
              <strong className="text-zinc-900">CORE A*</strong> 59개 중 51개가 정보과학회 최우수입니다. 나머지에는 IJCAI,
              COLT, ICALP, ICRA, PerCom처럼 정보과학회 우수 학회와 ICAPS, KR, HRI처럼 정보과학회 목록에 없는 학회가 섞여
              있습니다.
            </li>
            <li>
              <strong className="text-zinc-900">CCF A</strong> 55개 중 53개가 정보과학회 최우수로, 해외 목록 중 국내 기준과
              가장 잘 맞습니다. 예외는 IJCAI와 CSCW 두 개입니다.
            </li>
            <li>
              <strong className="text-zinc-900">CSRankings</strong>는 등급표가 아니라 대학 순위를 매길 때 세는 학회 목록입니다.
              분야마다 2~3개만 고르기 때문에 정보과학회 최우수인 WSDM, CIKM, ICDM, MICCAI, INFOCOM, PPoPP, PODC 등이 빠져
              있습니다. 대신 ICRA, IROS, RSS 같은 로보틱스 학회와 IMC, SenSys, EMSOFT는 정보과학회에서 우수 등급인데도
              집계 대상입니다.
            </li>
          </ul>

          <H2>국내 목록에 하나도 없는 학회</H2>
          <p>
            209개 학회 중 15개는 다섯 국내 목록 어디에도 없습니다. 대부분 규모가 작거나 특정 주제에 집중하는 학회지만, 해외
            기준으로는 상위권인 곳도 있습니다. 특히 <ConfLink slug="hri">HRI</ConfLink>는 CORE A*인데 국내 목록에는 없습니다.
          </p>
          <Table head={["학회", "CORE", "CCF"]} rows={NO_KOREAN} align={["left", "left", "left"]} />
          <p>
            이런 학회에 투고할 계획이라면, 졸업이나 평가에서 실적으로 인정되는지 소속 학과나 사업단에 미리 확인해 두는 편이
            안전합니다.
          </p>

          <H2>결국 어떤 목록을 봐야 할까</H2>
          <p>
            정답은 &ldquo;나를 평가하는 곳이 쓰는 목록&rdquo;입니다. 졸업 요건이라면 소속 학과의 내규와 그 내규가 지정한 목록의
            판본을, 사업단 성과라면 사업단이 공지한 기준을 확인해야 합니다. 같은 기관이라도 시기에 따라 다른 판본을 쓸 수
            있으니, 학교 홈페이지나 공지에서 기준 연도를 꼭 확인하세요.
          </p>
          <p>
            어떤 목록이 적용될지 아직 모른다면, 이 글에서 본 35개처럼 모든 목록이 최상위로 꼽는 학회가 가장 안전한 선택입니다.
            반대로 ICLR이나 IJCAI처럼 목록마다 평가가 크게 갈리는 학회는 투고 전에 내게 적용되는 기준부터 확인하는 것이
            좋습니다.
          </p>

          <Box title="CS-Pedia에서 확인하기">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                각 학회 페이지에서 8개 기관의 등급을 나란히 볼 수 있습니다. 예:{" "}
                <ConfLink slug="iclr">ICLR</ConfLink>, <ConfLink slug="ijcai">IJCAI</ConfLink>,{" "}
                <ConfLink slug="eccv">ECCV</ConfLink>
              </li>
              <li>
                <Link href="/" className="text-indigo-600 hover:underline">
                  학회 목록
                </Link>
                에서 기관 필터를 걸면 특정 목록에 들어 있는 학회만 모아 볼 수 있습니다.
              </li>
              <li>
                목록별 원본 파일과 기준 연도는{" "}
                <Link href="/references" className="text-indigo-600 hover:underline">
                  출처 페이지
                </Link>
                에 정리되어 있습니다.
              </li>
            </ul>
          </Box>

          <Note>
            수치는 2026년 12월 8일 기준 CS-Pedia에 수록된 209개 학회만 대상으로 계산했습니다. 원본 목록 전체(예: KAIST
            273개)와는 학회 수가 다릅니다. 각 기관이 목록을 개정하면 결과도 달라질 수 있으며, 실제 인정 여부는 해당 기관의 공식
            문서를 기준으로 판단하세요.
          </Note>
        </article>

        <SiteFooter />
      </main>
    </div>
  );
}
