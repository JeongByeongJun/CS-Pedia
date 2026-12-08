import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/presentation/components/layout/site-header";
import { SiteFooter } from "@/presentation/components/layout/site-footer";
import { LocaleText } from "@/presentation/components/ui/locale-text";
import { COLUMNS } from "@/shared/constants/columns";
import { Box, ConfLink, H2, Note, Table } from "@/presentation/components/columns/article";

const COLUMN = COLUMNS.find((g) => g.slug === "conference-submission-timeline")!;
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
 * Figures come from src/infrastructure/seed/deadlines.json as of 2026-12-08: 420 submission
 * rounds (2025 editions onward) of the 209 tracked conferences. Fixed for this article on purpose.
 */

const TIMELINE: Array<{ step: string; gap: string; detail: string }> = [
  { step: "CFP 공개", gap: "", detail: "주제, 일정, 분량, 양식, 익명 규정이 공개됩니다." },
  { step: "초록 등록", gap: "", detail: "제목·저자·초록을 먼저 등록합니다. 60%의 학회가 받습니다." },
  { step: "논문 마감", gap: "초록 등록 후 보통 7일", detail: "본문과 부록을 제출합니다." },
  { step: "리뷰 · 저자 응답", gap: "", detail: "리뷰어가 배정되고, 학회에 따라 반론 기회가 있습니다." },
  { step: "결과 통보", gap: "마감 후 중앙값 78일", detail: "채택, 탈락, 또는 조건부 채택·수정 요청" },
  { step: "카메라 레디", gap: "통보 후 몇 주 안", detail: "리뷰를 반영한 최종본과 저작권 양식을 냅니다." },
  { step: "등록 · 발표", gap: "통보 후 중앙값 105일", detail: "저자 등록, 출장 준비, 구두·포스터 발표" },
];

const FIELD_GAPS: string[][] = [
  ["데이터베이스", "60일", "294일"],
  ["그래픽스", "66일", "179일"],
  ["프로그래밍 언어", "69일", "184일"],
  ["이론", "71일", "163일"],
  ["소프트웨어공학", "75일", "184일"],
  ["컴퓨터 비전", "76일", "201일"],
  ["AI/ML", "77일", "181일"],
  ["시스템", "78일", "180일"],
  ["보안", "83일", "201일"],
  ["로보틱스", "86일", "175일"],
  ["HCI", "87일", "202일"],
  ["네트워크", "89일", "198일"],
  ["아키텍처", "96일", "206일"],
  ["자연어처리", "100일", "177일"],
];

const EXAMPLES: string[][] = [
  ["CVPR 2027", "11.10", "11.16", "2.25", "6.20"],
  ["ICLR 2027", "9.18", "9.25", "12.16", "4.26"],
  ["CHI 2027", "—", "9.10", "12.17", "5.10"],
  ["STOC 2027", "—", "11.2", "2.1", "6.6"],
  ["ISCA 2027", "11.9", "11.16", "3.26", "6.5"],
  ["OSDI 2027", "12.1", "12.8", "3.16", "7.7"],
];

const MONTHS: Array<[string, number]> = [
  ["1월", 24], ["2월", 30], ["3월", 23], ["4월", 25], ["5월", 31], ["6월", 12],
  ["7월", 15], ["8월", 9], ["9월", 17], ["10월", 22], ["11월", 14], ["12월", 15],
];

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="mt-10 mb-3 flex items-baseline gap-2.5 text-xl font-bold text-zinc-900 tracking-[-0.02em]">
      <span className="font-mono text-sm font-medium text-indigo-400">{String(n).padStart(2, "0")}</span>
      {children}
    </h2>
  );
}

export default function SubmissionTimelineColumn() {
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
  const maxMonth = Math.max(...MONTHS.map(([, v]) => v));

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
              학회 투고는 어떤 순서로 진행될까
            </h1>
            <p className="mt-2 text-zinc-500">CFP 공개부터 학회 발표까지, 단계별 순서와 걸리는 기간</p>
            <p className="mt-3 text-xs text-zinc-400">
              <LocaleText ko="" en="This article is written in Korean." />
            </p>
          </div>

          <p>
            컴퓨터공학에서는 학회 논문이 저널 논문만큼, 분야에 따라서는 그보다 더 중요하게 평가받습니다. 그런데 학회마다
            마감 방식, 리뷰 절차, 분량 규정이 조금씩 달라서 처음 투고할 때는 전체 흐름을 잡기가 어렵습니다.
          </p>
          <p>
            세부 규칙은 결국 각 학회의 CFP(Call for Papers)를 봐야 하지만, 큰 순서는 대부분 같습니다. 이 글은 그 순서를 단계별로
            설명하고, CS-Pedia가 다루는 209개 학회의 투고 일정 420건으로 단계 사이에 보통 얼마나 걸리는지도 함께 정리했습니다.
          </p>

          <Box title="전체 흐름">
            <ol className="space-y-2">
              {TIMELINE.map((t, i) => (
                <li key={t.step} className="flex gap-3">
                  <span className="w-5 shrink-0 font-mono text-xs text-indigo-400 pt-0.5">{i + 1}</span>
                  <div>
                    <span className="font-semibold text-zinc-900">{t.step}</span>
                    {t.gap && <span className="ml-2 text-xs text-indigo-500">{t.gap}</span>}
                    <div className="text-zinc-500">{t.detail}</div>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-zinc-500">
              논문 마감에서 학회 개최까지는 중앙값 190일, 약 6개월이 걸립니다. 지금 쓰는 논문은 반년 뒤에 발표된다고 생각하면
              됩니다.
            </p>
          </Box>

          <Step n={1}>CFP 공개</Step>
          <p>
            모든 일정은 CFP에서 시작합니다. 보통 마감 3~6개월 전에 학회 홈페이지에 올라오고, 다음 내용을 담고 있습니다.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 my-4">
            <li>다루는 주제(topics of interest)와 트랙 구분</li>
            <li>초록 등록, 논문 마감, 결과 통보, 카메라 레디, 학회 개최 날짜와 마감 시간대</li>
            <li>분량 제한(참고문헌 포함 여부), 지정 LaTeX 템플릿, 부록 허용 여부</li>
            <li>익명 규정(double-blind 여부)과 중복 투고 금지 규정</li>
            <li>제출 시스템(HotCRP, OpenReview, Microsoft CMT, EasyChair 등)</li>
          </ul>
          <p>
            마감은 1년 내내 고르게 있지 않습니다. 2026년 논문 마감 237건을 월별로 세어 보면 1~5월에 56%가 몰려 있고, 6~8월은
            상대적으로 한산합니다.
          </p>
          <div className="my-5 flex items-end gap-1.5 h-32" aria-label="2026년 월별 논문 마감 수">
            {MONTHS.map(([m, v]) => (
              <div key={m} className="flex-1 flex flex-col items-center justify-end h-full">
                <span className="text-[10px] tabular-nums text-zinc-400">{v}</span>
                <div className="w-full rounded-t bg-indigo-400/80" style={{ height: `${(v / maxMonth) * 80}%` }} />
                <span className="mt-1 text-[10px] text-zinc-400">{m}</span>
              </div>
            ))}
          </div>
          <p>
            다음 회차 CFP가 아직 나오지 않았다면 지난 회차 일정을 참고하면 됩니다. 대부분의 학회는 매년 비슷한 시기에 마감합니다.
            CS-Pedia{" "}
            <Link href="/calendar" className="text-indigo-600 hover:underline">
              마감 캘린더
            </Link>
            는 이런 예상 일정을 따로 표시해 둡니다.
          </p>

          <Step n={2}>초록 등록</Step>
          <p>
            본문 마감 전에 제목, 저자, 초록, 주제 분야를 먼저 등록받는 단계입니다. 학회는 이 정보로 리뷰어를 미리 배정합니다.
            리뷰어가 초록을 보고 맡고 싶은 논문을 고르는 비딩(bidding)도 이때 이뤄집니다.
          </p>
          <p>
            일정 데이터에서 초록 마감이 따로 있는 경우는 60%였고, 그중 77%가 본문 마감 정확히 7일 전이었습니다. 초록을 등록하지
            않으면 본문을 낼 수 없는 학회가 많으니, 실제 마감은 본문 마감보다 1주 빠르다고 생각하는 편이 안전합니다. 등록 후
            제목이나 초록을 얼마나 고칠 수 있는지는 학회마다 다릅니다.
          </p>

          <Step n={3}>논문 제출</Step>
          <p>
            본문 마감 시간대는 83%가 AoE(Anywhere on Earth, UTC-12)입니다. 지구에서 그날이 가장 늦게 끝나는 곳의 자정이라는
            뜻이라, 23:59 AoE는 한국 시간으로 <strong className="text-zinc-900">다음 날 오후 8시 59분</strong>입니다. 나머지는
            미국 태평양 시간(PT)이나 동부 시간, UTC 등을 씁니다. 같은 날짜라도 시간대에 따라 한국 시간으로 하루가 달라질 수
            있습니다.
          </p>
          <p>제출할 때 자주 확인하는 항목은 다음과 같습니다.</p>
          <ul className="list-disc pl-5 space-y-1.5 my-4">
            <li>
              <strong className="text-zinc-900">양식과 분량</strong>: 지정 템플릿의 글꼴·여백을 바꾸면 심사 없이 탈락(desk
              reject)할 수 있습니다.
            </li>
            <li>
              <strong className="text-zinc-900">익명화</strong>: double-blind 학회는 저자 이름, 소속, 감사의 글, 자기 인용
              방식까지 익명 규정을 따라야 합니다.
            </li>
            <li>
              <strong className="text-zinc-900">부록과 코드</strong>: 본문과 별도로 부록이나 코드를 받는 학회가 많지만,
              리뷰어가 읽을 의무가 없는 경우가 대부분입니다.
            </li>
            <li>
              <strong className="text-zinc-900">arXiv 공개</strong>: 투고 전후 arXiv 공개를 허용하는지는 학회마다 다르니
              CFP의 익명 규정을 확인하세요.
            </li>
          </ul>

          <Step n={4}>리뷰와 저자 응답</Step>
          <p>
            제출된 논문은 보통 3명 이상의 리뷰어가 심사합니다. 많은 학회가 중간에 리뷰를 저자에게 먼저 보여 주고, 1주 안팎의
            기간 동안 오해를 바로잡거나 질문에 답할 기회(rebuttal, author response)를 줍니다. 응답 단계가 아예 없는 학회도
            있습니다.
          </p>
          <p>
            <ConfLink slug="iclr">ICLR</ConfLink>처럼 OpenReview에서 리뷰와 토론이 공개되는 학회도 있고, 일부 대형 ML
            학회는 저자 중 한 명이 리뷰어로 참여하도록 요구하기도 합니다. 투고 전에 CFP의 리뷰 규정을 함께 읽어 두는 것이
            좋습니다.
          </p>

          <Step n={5}>결과 통보</Step>
          <p>
            논문 마감에서 결과 통보까지는 중앙값 78일, 대략 11주가 걸립니다. 23%는 60일 안에 결과가 나오고, 120일 넘게
            걸리는 경우는 6%였습니다. 분야별로 보면 다음과 같습니다.
          </p>
          <Table
            head={["분야", "마감 → 통보", "마감 → 개최"]}
            rows={FIELD_GAPS}
            align={["left", "right", "right"]}
          />
          <p>
            데이터베이스는 통보가 가장 빠르지만 개최까지는 가장 깁니다. 1년에 여러 번 투고를 받기 때문에, 이른 회차에 낸
            논문은 결과를 받고도 학회까지 오래 기다리게 됩니다. 자연어처리는 통보일이 공개된 일정이 9건뿐이라 참고만 하는 편이 좋습니다.
          </p>
          <p>
            결과는 채택과 탈락만 있는 것이 아닙니다. 조건부 채택(shepherding)을 받아 담당 위원의 확인을 거쳐 최종 채택되거나,
            수정 요청(major revision)을 받고 정해진 기간 안에 고쳐서 다시 심사받는 학회도 있습니다.
          </p>
          <p>몇몇 주요 학회의 실제 일정은 다음과 같습니다.</p>
          <Table
            head={["학회", "초록", "논문", "통보", "개최"]}
            rows={EXAMPLES}
            align={["left", "right", "right", "right", "right"]}
          />

          <Step n={6}>카메라 레디</Step>
          <p>
            채택되면 보통 통보 후 몇 주 안에 최종본(camera-ready)을 냅니다. 리뷰에서 지적받은 내용을 반영하고, 익명화를 풀어
            저자 정보와 감사의 글을 넣습니다. 출판사 저작권 양식이나 오픈 액세스 라이선스 동의도 이 단계에서 합니다. 최종본에
            한 쪽을 더 허용하는 학회도 있지만 규정은 학회마다 다릅니다.
          </p>

          <Step n={7}>등록과 발표</Step>
          <p>
            대부분의 학회는 채택 논문마다 저자 한 명 이상이 정규 등록하고 직접 발표하도록 요구합니다. 등록하지 않으면 논문이
            프로시딩에서 빠질 수 있습니다. 조기 등록(early bird) 마감이 카메라 레디 마감과 비슷한 시기에 있는 경우가 많습니다.
          </p>
          <p>
            결과 통보에서 학회 개최까지는 중앙값 105일, 약 3개월 반입니다. 개최국에 따라 비자나 전자여행허가(미국 ESTA, 영국 ETA
            등)가 필요하고, 비자용 초청장 발급에도 시간이 걸리니 통보를 받으면 바로 출장 준비를 시작하는 것이 좋습니다. 발표
            형식(구두, 포스터, 스포트라이트)은 보통 통보 때 함께 알려 줍니다.
          </p>

          <H2>이 순서와 다르게 진행되는 학회들</H2>
          <ul className="list-disc pl-5 space-y-2 my-4">
            <li>
              <strong className="text-zinc-900">1년에 여러 번 받는 학회</strong>: 2026년에 마감이 두 번 이상 있는 학회는
              28개입니다. <ConfLink slug="sigmod">SIGMOD</ConfLink>는 4번,{" "}
              <ConfLink slug="sigmetrics">SIGMETRICS</ConfLink>는 3번,{" "}
              <ConfLink slug="usenix-security">USENIX Security</ConfLink>, <ConfLink slug="ccs">CCS</ConfLink>,{" "}
              <ConfLink slug="asplos">ASPLOS</ConfLink>는 2번 받고, <ConfLink slug="vldb">VLDB</ConfLink>는 매달 받습니다.
              이런 학회는 한 회차에서 수정 요청을 받으면 다음 회차에 고쳐 내는 구조인 경우가 많습니다.
            </li>
            <li>
              <strong className="text-zinc-900">ACL Rolling Review</strong>: <ConfLink slug="acl">ACL</ConfLink>,{" "}
              <ConfLink slug="emnlp">EMNLP</ConfLink>, <ConfLink slug="naacl">NAACL</ConfLink> 같은 자연어처리 학회는 먼저
              ARR에 논문을 내서 리뷰를 받은 뒤, 그 리뷰를 들고 원하는 학회에 &lsquo;커밋&rsquo;하는 두 단계 방식입니다.
              그래서 학회 마감이 두 종류(ARR 마감, 커밋 마감)로 나뉩니다.
            </li>
            <li>
              <strong className="text-zinc-900">저널에 실리는 학회</strong>: <ConfLink slug="popl">POPL</ConfLink>,{" "}
              <ConfLink slug="pldi">PLDI</ConfLink>, <ConfLink slug="oopsla">OOPSLA</ConfLink> 논문은 PACMPL 저널에, VLDB
              논문은 PVLDB에 실립니다. 투고와 심사는 학회처럼 진행되지만 출판은 저널 형태라, 조건부 채택이나 수정 후 재심사 단계가
              있기도 합니다.
            </li>
          </ul>

          <Box title="CS-Pedia에서 확인하기">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <Link href="/calendar" className="text-indigo-600 hover:underline">
                  마감 캘린더
                </Link>
                에서 향후 12개월 마감을 월별로 볼 수 있습니다.
              </li>
              <li>
                각 학회 페이지는 마감 시간을 한국 시간으로 바꿔 보여 주고, 채택률과 기관별 등급도 함께 보여 줍니다. 예:{" "}
                <ConfLink slug="cvpr">CVPR</ConfLink>, <ConfLink slug="neurips">NeurIPS</ConfLink>,{" "}
                <ConfLink slug="chi">CHI</ConfLink>
              </li>
              <li>
                어떤 학회가 국내 기관에서 우수학회로 인정되는지는{" "}
                <Link href="/columns/korean-top-conference-lists" className="text-indigo-600 hover:underline">
                  우수학회 목록 비교
                </Link>
                에 정리했습니다.
              </li>
            </ul>
          </Box>

          <Note>
            수치는 2026년 12월 8일 기준 CS-Pedia에 수록된 209개 학회의 2025년 이후 투고 일정 420건으로 계산했습니다. 통보일이
            공개된 385건, 개최일이 있는 420건을 각각 사용했습니다. 실제 규정과 일정은 매년 바뀔 수 있으니 투고 전에 해당 학회의
            최신 CFP를 기준으로 확인하세요.
          </Note>
        </article>

        <SiteFooter />
      </main>
    </div>
  );
}
