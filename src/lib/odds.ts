import { BALL_MAX, PICK_COUNT } from "./constants";

export interface OddsRow {
  label: string;
  condition: string;
  /** 한 게임이 이 등수에 당첨될 확률 */
  chance: number;
}

function choose(n: number, k: number): number {
  let result = 1;
  for (let i = 1; i <= k; i += 1) result = (result * (n - k + i)) / i;
  return result;
}

const LOTTO_TOTAL = choose(BALL_MAX, PICK_COUNT);
/** 당첨번호와 보너스를 뺀 나머지 번호 수 */
const REST = BALL_MAX - PICK_COUNT - 1;

export const LOTTO_ODDS: OddsRow[] = [
  { label: "1등", condition: "6개 일치", chance: 1 / LOTTO_TOTAL },
  { label: "2등", condition: "5개 + 보너스", chance: PICK_COUNT / LOTTO_TOTAL },
  { label: "3등", condition: "5개 일치", chance: (PICK_COUNT * REST) / LOTTO_TOTAL },
  { label: "4등", condition: "4개 일치", chance: (choose(PICK_COUNT, 4) * choose(REST + 1, 2)) / LOTTO_TOTAL },
  { label: "5등", condition: "3개 일치", chance: (choose(PICK_COUNT, 3) * choose(REST + 1, 3)) / LOTTO_TOTAL },
];

/** 조 1–5와 6자리 숫자 500만 장 기준. 더 높은 등수에 당첨된 경우는 뺀다. */
export const PENSION_ODDS: OddsRow[] = [
  { label: "1등", condition: "조 + 6자리", chance: 1 / 5_000_000 },
  { label: "2등", condition: "6자리, 조 다름", chance: 4 / 5_000_000 },
  { label: "3등", condition: "끝 5자리", chance: 9 / 1_000_000 },
  { label: "4등", condition: "끝 4자리", chance: 9 / 100_000 },
  { label: "5등", condition: "끝 3자리", chance: 9 / 10_000 },
  { label: "6등", condition: "끝 2자리", chance: 9 / 1_000 },
  { label: "7등", condition: "끝 1자리", chance: 9 / 100 },
  { label: "보너스", condition: "보너스 6자리", chance: 1 / 1_000_000 },
];

/** 번호가 겹치지 않는 로또 여러 게임 중 하나라도 5등 이상일 확률 */
export function lottoAnyChance(games: number): number {
  const one = LOTTO_ODDS.reduce((sum, row) => sum + row.chance, 0);
  // 겹치지 않는 두 게임이 함께 당첨되는 경우는 양쪽이 3개씩 맞을 때뿐이다.
  const both = choose(PICK_COUNT, 3) ** 2 / LOTTO_TOTAL;
  return games * one - choose(games, 2) * both;
}

/** 끝자리가 서로 다른 연금복권 여러 장 중 하나라도 7등 이상일 확률 */
export function pensionAnyChance(games: number): number {
  return games / 10;
}

export function formatOdds(chance: number): string {
  return `1/${Math.round(1 / chance).toLocaleString("ko-KR")}`;
}
