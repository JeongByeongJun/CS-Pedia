/** Columns (editorial articles and reports) under /columns. Newest first. */
export interface Column {
  slug: string;
  title: string;
  description: string;
  published: string; // YYYY-MM-DD
}

export const COLUMNS: Column[] = [
  {
    slug: "cs-keyword-trends-2025",
    title: "CS 연구 키워드 트렌드 2020–2025: 논문 34만 편 제목 분석",
    description:
      "209개 컴퓨터공학 학회의 2020~2025년 논문 340,638편 제목을 분석했습니다. LLM은 3년 만에 0.1%에서 11%로 늘었고, Reasoning·Agent·Diffusion이 뒤를 이었습니다. 분야별 변화와 줄어든 키워드까지 정리했습니다.",
    published: "2026-12-08",
  },
];
