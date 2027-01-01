import { formatOdds, LOTTO_ODDS, lottoAnyChance, PENSION_ODDS, pensionAnyChance } from "../lib/odds";
import type { GameKind } from "../types";

interface Props {
  kind: GameKind;
  games: number;
  /** 등수별 표를 접어 두고 한 줄 요약만 먼저 보여 준다. */
  folded?: boolean;
}

/** 한 게임 기준 등수별 확률과, 함께 만든 게임 중 하나라도 당첨될 확률을 보여 줍니다. */
export function Odds({ kind, games, folded = false }: Props) {
  const lotto = kind === "lotto";
  const any = lotto ? lottoAnyChance(games) : pensionAnyChance(games);
  const percent = `${(any * 100).toFixed(lotto ? 1 : 0)}%`;
  const lowest = lotto ? "5등" : "7등";

  const table = (
    <dl className="odds-list">
      {(lotto ? LOTTO_ODDS : PENSION_ODDS).map((row) => (
        <div key={row.label}>
          <dt>
            {row.label} <span>{row.condition}</span>
          </dt>
          <dd>{formatOdds(row.chance)}</dd>
        </div>
      ))}
    </dl>
  );

  if (folded) {
    return (
      <section className="card odds folded">
        <h3>당첨 확률</h3>
        <p className="odds-any">
          {games > 1 ? `${games}게임 중 하나라도` : "한 게임이"} {lowest} 이상일 확률 <b>약 {percent}</b>
        </p>
        <p className="hint">
          어떤 기준으로 만들어도 한 게임의 확률은 같습니다. 통계는 번호를 고르는 참고일 뿐 예측이 아닙니다.
        </p>
        <details>
          <summary>등수별 확률 보기 (한 게임)</summary>
          {table}
        </details>
      </section>
    );
  }

  return (
    <section className="card odds">
      <h3>등수별 당첨 확률 (한 게임)</h3>
      {table}
      <p className="hint">
        {games > 1 ? `함께 만든 ${games}게임 중 하나라도` : "한 게임이"} {lowest} 이상일 확률은 약 <b>{percent}</b>
        입니다. 어떤 기준으로 만들어도 한 게임의 확률은 같습니다.
      </p>
    </section>
  );
}
