/** Columns (editorial articles and reports) under /columns. Newest first. */
export interface Column {
  slug: string;
  title: string;
  description: string;
  published: string; // YYYY-MM-DD
}

export const COLUMNS: Column[] = [
  {
    slug: "acl-rolling-review",
    title: "ACL Rolling Review(ARR) 정리: 투고 순서, 재제출, 2026년 새 리뷰 정책",
    description:
      "ACL·EMNLP·NAACL이 함께 쓰는 ACL Rolling Review가 어떤 순서로 진행되는지, 회차와 학회가 어떻게 이어지는지, 재제출 규칙과 2026년 10월부터 적용된 Sustainable Reviewing Policy(서비스 기여자 지정, 추첨제)까지 정리했습니다.",
    published: "2026-12-15",
  },
  {
    slug: "conference-submission-timeline",
    title: "학회 투고는 어떤 순서로 진행될까: CFP부터 발표까지 단계별 정리",
    description:
      "CFP 공개, 초록 등록, 논문 제출, 리뷰와 저자 응답, 결과 통보, 카메라 레디, 등록과 발표까지 국제학회 투고 순서를 정리했습니다. 209개 CS 학회 일정 420건으로 단계별 소요 기간과 분야별 차이도 함께 봤습니다.",
    published: "2026-12-08",
  },
  {
    slug: "korean-top-conference-lists",
    title: "우수학회 인정 기준 비교: BK21·정보과학회·KAIST·서울대·POSTECH 목록은 어떻게 다를까",
    description:
      "국내 5개 우수학회 목록을 209개 CS 학회 기준으로 비교했습니다. 모든 목록이 최상위로 꼽는 35개 학회, 2018년에 멈춘 BK21 목록 때문에 생기는 차이, ICLR·IJCAI처럼 평가가 갈리는 학회, CORE·CCF·CSRankings와의 차이를 정리했습니다.",
    published: "2026-12-08",
  },
  {
    slug: "cs-keyword-trends-2025",
    title: "CS 연구 키워드 트렌드 2020–2025: 논문 34만 편 제목 분석",
    description:
      "209개 컴퓨터공학 학회의 2020~2025년 논문 340,638편 제목을 분석했습니다. LLM은 3년 만에 0.1%에서 11%로 늘었고, Reasoning·Agent·Diffusion이 뒤를 이었습니다. 분야별 변화와 줄어든 키워드까지 정리했습니다.",
    published: "2026-12-08",
  },
];
