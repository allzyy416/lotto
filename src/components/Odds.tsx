import { formatOdds, LOTTO_ODDS, lottoAnyChance, PENSION_ODDS, pensionAnyChance } from "../lib/odds";
import type { GameKind } from "../types";

/** 한 게임 기준 등수별 확률과, 함께 만든 게임 중 하나라도 당첨될 확률을 보여 줍니다. */
export function Odds({ kind, games }: { kind: GameKind; games: number }) {
  const lotto = kind === "lotto";
  const any = lotto ? lottoAnyChance(games) : pensionAnyChance(games);
  const percent = `${(any * 100).toFixed(lotto ? 1 : 0)}%`;

  return (
    <section className="card odds">
      <h3>등수별 당첨 확률 (한 게임)</h3>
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
      <p className="hint">
        {games > 1 ? `함께 만든 ${games}게임 중 하나라도` : "한 게임이"} {lotto ? "5등" : "7등"} 이상일 확률은 약{" "}
        <b>{percent}</b>입니다. 어떤 기준으로 만들어도 한 게임의 확률은 같습니다.
      </p>
    </section>
  );
}
