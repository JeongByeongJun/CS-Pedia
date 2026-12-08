import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/presentation/components/layout/site-header";
import { SiteFooter } from "@/presentation/components/layout/site-footer";
import { LocaleText } from "@/presentation/components/ui/locale-text";
import { COLUMNS } from "@/shared/constants/columns";
import { Box, ConfLink, H2, Note, Table } from "@/presentation/components/columns/article";

const COLUMN = COLUMNS.find((g) => g.slug === "acl-rolling-review")!;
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
 * Facts checked against aclrollingreview.org (/cfp, /authors, /dates) and the ACL
 * Sustainable Reviewing Policy announcement (aclweb.org, 2026-09-11) on 2026-12-08.
 */

const CYCLES: string[][] = [
  ["2026년 5월", "5.25", "7.8–7.14", "7.30", "EMNLP 2026 · AACL 2026"],
  ["2026년 8월", "8.3", "9.14–9.24", "10.8", "EACL 2027"],
  ["2026년 10월", "10.12", "11.24–11.30", "12.17", "NAACL 2027 · COLING 2027"],
  ["2027년 1월", "1.4", "2.14–2.20", "3.9", "ACL 2027"],
];

const SOURCES: Array<[string, string]> = [
  ["ARR Call for Papers", "https://aclrollingreview.org/cfp"],
  ["ARR Author Guidelines", "https://aclrollingreview.org/authors"],
  ["ARR Dates and Venues", "https://aclrollingreview.org/dates"],
  ["ACL Sustainable Reviewing Policy", "https://aclweb.org/portal/content/acl-sustainable-reviewing-policy"],
];

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
      {children}
    </a>
  );
}

export default function ArrColumn() {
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
              ACL Rolling Review는 어떻게 돌아갈까
            </h1>
            <p className="mt-2 text-zinc-500">
              ACL·EMNLP·NAACL의 공통 심사 시스템, 그리고 2026년 10월부터 바뀐 리뷰 정책
            </p>
            <p className="mt-3 text-xs text-zinc-400">
              <LocaleText ko="" en="This article is written in Korean." />
            </p>
          </div>

          <p>
            자연어처리 분야의 주요 학회인 <ConfLink slug="acl">ACL</ConfLink>, <ConfLink slug="emnlp">EMNLP</ConfLink>,{" "}
            <ConfLink slug="naacl">NAACL</ConfLink>은 논문을 학회에 직접 받지 않습니다. 먼저 ACL Rolling Review(ARR)라는 공통
            심사 시스템에 논문을 내서 리뷰를 받고, 그 리뷰를 가지고 원하는 학회에 &lsquo;커밋&rsquo;하는 두 단계 방식입니다.
          </p>
          <p>
            처음 보면 마감이 두 번 있고 용어도 낯설어서 헷갈리기 쉽습니다. 이 글은 ARR이 어떤 순서로 돌아가는지 설명하고,
            2026년 10월 회차부터 적용된 새 리뷰 정책(Sustainable Reviewing Policy)이 투고자에게 무엇을 요구하는지 정리했습니다.
          </p>

          <Box title="핵심 요약">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>ARR은 리뷰만 하고, 채택 여부는 논문을 커밋받은 학회가 결정합니다.</li>
              <li>1년에 보통 다섯 번 회차가 열리고, 회차마다 이어지는 학회가 정해져 있습니다.</li>
              <li>
                리뷰 결과가 아쉬우면 고쳐서 다음 회차에 다시 낼 수 있고, 메타리뷰 공개 후 6개월 안에는 그 리뷰로 학회에 커밋할 수
                있습니다.
              </li>
              <li>
                2026년 10월 회차부터는 논문마다 자격을 갖춘 리뷰 봉사자(service contributor)를 지정해야 심사가 보장됩니다.
                지정하지 못한 논문은 추첨으로 심사 여부가 정해지고, 뽑히지 않으면 데스크 리젝됩니다.
              </li>
            </ul>
          </Box>

          <H2>ARR 투고는 이런 순서로 진행됩니다</H2>
          <ol className="list-decimal pl-5 space-y-3 my-4">
            <li>
              <strong className="text-zinc-900">ARR 회차에 제출</strong>: OpenReview로 논문을 냅니다. 이때 내는 마감이 흔히
              말하는 &lsquo;ACL 마감&rsquo;, &lsquo;EMNLP 마감&rsquo;입니다. Responsible NLP 체크리스트는 마감 후 48시간
              안에, 모든 저자의 OpenReview 프로필은 1주일 안에 완성해야 합니다.
            </li>
            <li>
              <strong className="text-zinc-900">리뷰</strong>: 논문마다 최소 3명의 리뷰어가 배정되고, 영역 의장(Area Chair,
              AC)이 이를 관리합니다.
            </li>
            <li>
              <strong className="text-zinc-900">저자 응답</strong>: 리뷰가 공개되면 약 1주 동안 응답할 수 있습니다. 전체 응답 1개와
              리뷰별 응답을 각각 5,000자까지 쓸 수 있고, 외부 링크는 넣을 수 없습니다. 새 실험 결과는 작은 보충 정도만
              허용됩니다.
            </li>
            <li>
              <strong className="text-zinc-900">메타리뷰</strong>: AC가 리뷰와 응답을 종합해 메타리뷰와 점수를 냅니다. ARR의
              역할은 여기까지입니다.
            </li>
            <li>
              <strong className="text-zinc-900">학회에 커밋</strong>: 리뷰와 메타리뷰를 보고, 학회가 정한 커밋 마감까지 해당
              학회의 커밋 양식으로 논문을 넘깁니다.
            </li>
            <li>
              <strong className="text-zinc-900">학회의 결정</strong>: 학회의 시니어 영역 의장(SAC)과 프로그램 의장(PC)이 ARR
              리뷰를 바탕으로 본 학회 채택, Findings 채택, 탈락을 결정합니다.
            </li>
          </ol>
          <p>
            중요한 점은 리뷰를 받는 단계와 채택이 결정되는 단계가 분리되어 있다는 것입니다. 메타리뷰 점수가 같아도 어느 학회에
            커밋하느냐, 그 학회에 얼마나 많은 논문이 몰리느냐에 따라 결과가 달라질 수 있습니다.
          </p>

          <H2>회차와 학회는 이렇게 이어집니다</H2>
          <p>
            ARR은 보통 1년에 다섯 번 회차를 엽니다. 각 학회는 특정 회차를 자기 학회의 &lsquo;마지막 제출 회차&rsquo;로
            지정하고, 그 회차 메타리뷰가 나온 직후에 커밋 마감을 둡니다. 현재 공개된 일정은 다음과 같습니다.
          </p>
          <Table
            head={["ARR 회차", "제출 마감", "저자 응답", "메타리뷰", "이어지는 학회"]}
            rows={CYCLES}
            align={["left", "right", "right", "right", "left"]}
          />
          <p>
            예를 들어 <ConfLink slug="naacl">NAACL 2027</ConfLink>과 <ConfLink slug="coling">COLING 2027</ConfLink>은 2026년
            10월 회차를 이어받고, 커밋 마감은 2026년 12월 23일입니다. <ConfLink slug="acl">ACL 2027</ConfLink>은 2027년 1월 4일
            마감인 1월 회차를 이어받습니다. CS-Pedia의 학회 페이지와{" "}
            <Link href="/calendar" className="text-indigo-600 hover:underline">
              마감 캘린더
            </Link>
            는 이 ARR 제출 마감을 논문 마감으로 표시합니다.
          </p>
          <p>
            꼭 마지막 회차에 낼 필요는 없습니다. 메타리뷰가 나온 날부터 6개월 안이라면 더 이른 회차에서 받은 리뷰로도 커밋할 수
            있습니다. 다만 ARR에서 심사 중인 논문은 학회에 커밋할 수 없고, 커밋 중인 논문을 ARR에 다시 낼 수도 없습니다.
          </p>

          <H2>리뷰가 아쉬우면: 수정 후 재제출</H2>
          <p>
            ARR의 가장 큰 특징은 학회에 커밋하지 않고 논문을 고쳐서 다음 회차에 다시 낼 수 있다는 점입니다. 재제출 규칙은 다음과
            같습니다.
          </p>
          <ul className="list-disc pl-5 space-y-2 my-4">
            <li>
              이전 제출을 반드시 연결해야 합니다. 이전 버전을 숨기고 새 논문처럼 내면 데스크 리젝됩니다. 방법을 개선하거나
              실험을 추가하거나 단편을 장편으로 늘린 것도 &lsquo;수정본&rsquo;으로 봅니다.
            </li>
            <li>
              변경 사항 개요와 리뷰어가 지적한 약점·제안에 대한 항목별 답변을 담은 수정 설명서(PDF)를 함께 냅니다.
            </li>
            <li>
              같은 리뷰어에게 다시 받을지, 리뷰어를 모두 바꿀지 고를 수 있습니다. 메타리뷰어도 마찬가지입니다. 기본값은 가능한
              한 같은 리뷰어입니다.
            </li>
            <li>
              재제출 횟수 제한은 없지만, 메타리뷰 점수가 1.5인 논문은 바로 다음 회차에 낼 수 없고, 1점인 논문은 다시 낼 수
              없습니다.
            </li>
            <li>
              철회는 언제든 할 수 있지만, 제출 마감 48시간 이후에 철회하면 다음 회차 재제출이 제한됩니다. 리뷰를 하나라도 받은
              논문은 철회 후 새 논문으로 다시 낼 수 없습니다.
            </li>
          </ul>

          <H2>원고 형식에서 자주 걸리는 부분</H2>
          <ul className="list-disc pl-5 space-y-2 my-4">
            <li>
              <strong className="text-zinc-900">분량</strong>: 장편(long)은 본문 8쪽, 단편(short)은 4쪽까지입니다. 참고문헌,
              Limitations 절, 윤리 고려 사항, 부록은 분량에 포함되지 않습니다.
            </li>
            <li>
              <strong className="text-zinc-900">Limitations 절은 필수</strong>입니다. 빠지면 데스크 리젝됩니다. 이 절에 새로운
              방법이나 결과를 넣어 분량 제한을 피하는 것도 금지됩니다.
            </li>
            <li>
              <strong className="text-zinc-900">Responsible NLP 체크리스트</strong>: 부정확하거나 빠진 항목이 있으면 데스크
              리젝될 수 있습니다. 생성형 AI를 사용했다면 체크리스트와 감사의 글에 밝혀야 합니다.
            </li>
            <li>
              <strong className="text-zinc-900">프리프린트</strong>: 2024년 2월 15일부터 익명 기간(anonymity period)이
              없어져서 arXiv 등에 공개해도 됩니다. 대신 제출할 때 공개 여부를 밝혀야 합니다.
            </li>
          </ul>

          <H2>2026년 10월부터 바뀐 것: Sustainable Reviewing Policy</H2>
          <p>
            투고가 급증하면서 리뷰어가 부족해지자 ACL은 새 정책을 만들었고, 2026년 10월 회차(NAACL·COLING 2027)부터
            적용했습니다. 핵심은 &ldquo;심사받을 논문 수를 리뷰 인력에 맞춘다&rdquo;는 것입니다.
          </p>
          <ul className="list-disc pl-5 space-y-2 my-4">
            <li>
              <strong className="text-zinc-900">서비스 기여자 지정</strong>: 논문마다 리뷰어, AC 등으로 봉사할 자격 있는
              사람(qualified service contributor)을 지정해야 심사가 보장됩니다. 기여자는 그 논문이 최상위 학회에 낼 만큼
              준비됐다고 보증해야 합니다. 저자가 아니어도 되지만 논문 내용을 잘 알아야 합니다.
            </li>
            <li>
              <strong className="text-zinc-900">기여자 한 명당 논문 2편까지</strong>입니다. 리뷰어라면 최대 10편 리뷰, AC라면
              최대 16편 메타리뷰에 해당하는 분량입니다. 지정 등록은 제출 마감 후 48시간 안에 해야 합니다.
            </li>
            <li>
              <strong className="text-zinc-900">기여자가 없는 논문은 추첨</strong>입니다. 남는 리뷰 인력만큼 추첨으로 심사할
              논문을 고르고, 뽑히지 않은 논문은 데스크 리젝됩니다.
            </li>
            <li>
              <strong className="text-zinc-900">기여 의무를 못 지키면</strong> 대체 인력을 직접 구해야 하고, 그러지 못하면 그
              사람이 지정된 논문이 데스크 리젝됩니다. 이전처럼 예외를 인정받기는 어렵습니다.
            </li>
            <li>
              <strong className="text-zinc-900">저자당 제출 상한</strong>: 한 회차에 저자 한 명이 낼 수 있는 논문은 20편, 그중
              제1저자(공동 제1저자 포함)는 5편까지입니다.
            </li>
          </ul>
          <p>
            기여자 자격은 학위와 실적으로 정해집니다. 기본적으로 ACL, EMNLP, NAACL, TACL 같은 주요 ACL 계열 학회·저널이나
            NeurIPS, ICML, ICLR, CVPR 같은 주요 ML 학회에 논문이 2편 이상 있어야 하고, 박사과정생과 석사 학위를 가진 산업계
            연구자에게는 조건이 더 붙습니다. 자격이 안 되는 사람도 보조 리뷰어로는 참여할 수 있지만 혼자 기여자로 지정될 수는
            없습니다.
          </p>

          <Box title="투고자에게 달라지는 점">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                투고 전에 &lsquo;누가 이 논문의 기여자가 될지&rsquo;를 정해야 합니다. 대개 지도교수나 실적이 있는 연구실 선배가
                맡게 됩니다.
              </li>
              <li>
                연구실에 자격 있는 사람이 적은데 논문은 많다면, 한 명당 2편 상한 때문에 일부 논문은 추첨에 맡겨야 할 수 있습니다.
              </li>
              <li>
                기여자로 지정된 사람이 리뷰를 제때 못 하면 그 사람이 맡은 논문 전체가 위험해집니다. 리뷰 일정도 투고 일정만큼
                챙겨야 합니다.
              </li>
              <li>제도가 막 시작된 만큼 세부 운영은 회차마다 바뀔 수 있습니다. 투고 전에 ARR 공지를 꼭 확인하세요.</li>
            </ul>
          </Box>

          <H2>데스크 리젝되는 흔한 경우</H2>
          <p>ARR 안내문에 적힌 데스크 리젝 사유 중 자주 걸리는 것만 모았습니다. 데스크 리젝은 회차 중 언제든 일어날 수 있습니다.</p>
          <ul className="list-disc pl-5 space-y-1.5 my-4">
            <li>분량 초과, Limitations 절 누락, 공식 템플릿 미사용</li>
            <li>부록을 2단 형식으로 쓰지 않거나, 관련 연구처럼 핵심 내용을 부록으로만 뺀 경우</li>
            <li>Responsible NLP 체크리스트 오류, 저자 OpenReview 프로필 미완성(ORCID, 소속 이력 등)</li>
            <li>이전 제출을 밝히지 않은 재제출, 익명 규정 위반, 다른 곳과의 중복 투고</li>
            <li>존재하지 않는 참고문헌(hallucitation), 리뷰용 AI를 노린 프롬프트 삽입</li>
            <li>저자 응답에 외부 링크를 넣은 경우</li>
          </ul>

          <Box title="CS-Pedia에서 확인하기">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                ARR을 쓰는 학회 페이지: <ConfLink slug="acl">ACL</ConfLink>, <ConfLink slug="emnlp">EMNLP</ConfLink>,{" "}
                <ConfLink slug="naacl">NAACL</ConfLink>, <ConfLink slug="eacl">EACL</ConfLink>,{" "}
                <ConfLink slug="aacl">AACL</ConfLink>, <ConfLink slug="coling">COLING</ConfLink>
              </li>
              <li>
                학회 투고 전반의 순서는{" "}
                <Link href="/columns/conference-submission-timeline" className="text-indigo-600 hover:underline">
                  학회 투고는 어떤 순서로 진행될까
                </Link>
                에 정리했습니다.
              </li>
            </ul>
          </Box>

          <Note>
            이 글은 2026년 12월 기준 ARR 공식 안내를 바탕으로 썼습니다. ARR 규정은 회차마다 조정되니, 투고 전에 아래 원문을
            확인하세요.{" "}
            {SOURCES.map(([label, href], i) => (
              <span key={href}>
                {i > 0 && " · "}
                <Ext href={href}>{label}</Ext>
              </span>
            ))}
          </Note>
        </article>

        <SiteFooter />
      </main>
    </div>
  );
}
