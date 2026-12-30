export const BALL_MAX = 45;
export const PICK_COUNT = 6;
export const RECENT_WINDOW = 20;
export const TYPICAL_SUM: [number, number] = [100, 175];
export const LOW_MAX = 22;

export const BANDS = [
  { id: 0, label: "1–10", min: 1, max: 10 },
  { id: 1, label: "11–20", min: 11, max: 20 },
  { id: 2, label: "21–30", min: 21, max: 30 },
  { id: 3, label: "31–40", min: 31, max: 40 },
  { id: 4, label: "41–45", min: 41, max: 45 },
] as const;

export const RANK_LABEL: Record<number, string> = {
  0: "낙첨",
  1: "1등",
  2: "2등",
  3: "3등",
  4: "4등",
  5: "5등",
};

export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const OFFICIAL_RESULT_URL = "https://www.dhlottery.co.kr/lt645/result";
export const officialResultUrl = (drawNo?: number) =>
  drawNo ? `${OFFICIAL_RESULT_URL}?drwNo=${drawNo}` : OFFICIAL_RESULT_URL;
/** GPT(OpenAI) 호출 스위치. 비용 방지를 위해 꺼 둠. 켤 때는 nginx의 /oa-api 연결도 필요. */
export const GPT_ENABLED: boolean = false;
export const GPT_OFF_MESSAGE = "AI 추첨은 지금 꺼져 있습니다. 다른 생성 기준을 선택하세요.";

/** 동행복권 공식 결과. 개발 서버와 nginx의 /pt720-api 연결(동행복권 전체 프록시)을 함께 쓴다. */
export const OFFICIAL_DRAWS_URL = (from: number, to: number) =>
  `/pt720-api/lt645/selectPstLt645Info.do?srchStrLtEpsd=${from}&srchEndLtEpsd=${to}`;
/** 공식 결과를 못 받을 때만 쓰는 예비 데이터. 갱신이 늦거나 빠질 수 있다. */
export const DATA_LATEST_URL = "https://smok95.github.io/lotto/results/latest.json";
export const DATA_ROUND_URL = (n: number) => `https://smok95.github.io/lotto/results/${n}.json`;

export const PENSION_GROUPS = 5;
export const PENSION_DIGIT_LEN = 6;
export const PENSION_RECENT_WINDOW = 20;
export const PENSION_TYPICAL_SUM: [number, number] = [15, 39];
export const PENSION_RANK_LABEL: Record<number, string> = {
  0: "낙첨",
  1: "1등",
  2: "2등",
  3: "3등",
  4: "4등",
  5: "5등",
  6: "6등",
  7: "7등",
  8: "보너스",
};
export const PENSION_POS_LABEL = ["십만", "만", "천", "백", "십", "일"] as const;
export const PENSION_DIGIT_COLORS = ["#f6cf55", "#8cc8f0", "#f5a3a3", "#cfd3da", "#93d9ad", "#d3b4e6"];
export const OFFICIAL_PENSION_URL = "https://www.dhlottery.co.kr/pt720/result";
export const officialPensionUrl = (drawNo?: number) =>
  drawNo ? `${OFFICIAL_PENSION_URL}?srchPsltEpsd=${drawNo}` : OFFICIAL_PENSION_URL;
export const PENSION_LIST_URL = "/pt720-api/pt720/selectPstPt720WnList.do";

export function ballColor(n: number): string {
  if (n <= 10) return "#f6cf55";
  if (n <= 20) return "#8cc8f0";
  if (n <= 30) return "#f5a3a3";
  if (n <= 40) return "#cfd3da";
  return "#93d9ad";
}

export function ballInk(n: number): string {
  if (n <= 10) return "#3a2d08";
  return "#0c1017";
}
