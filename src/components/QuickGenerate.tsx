import { useState } from "react";
import { useApp } from "../lib/context";
import { generateCombos } from "../lib/generator";
import { nextDrawNo } from "../lib/stats";
import type { GeneratedCombo, Strategy } from "../types";
import { BallRow } from "./Ball";
import { CountPick } from "./CountPick";
import { Disclaimer } from "./Disclaimer";
import { Odds } from "./Odds";

const CHOICES: { id: Strategy; label: string; hint: string }[] = [
  { id: "balanced", label: "균형 조합", hint: "홀짝과 구간을 고르게" },
  { id: "hot", label: "최근 추세", hint: "최근 20회에 자주 나온 번호" },
  { id: "frequency", label: "출현 빈도", hint: "전체 회차에 자주 나온 번호" },
  { id: "mixed", label: "혼합", hint: "자주·드물게 나온 번호 섞기" },
];

/** 첫 화면에서 기준과 게임 수만 고르고 바로 번호를 만듭니다. */
export function QuickGenerate() {
  const { draws, saved, saveCombo, disclaimerAccepted, setView } = useApp();
  const [strategy, setStrategy] = useState<Strategy>("balanced");
  const [count, setCount] = useState(5);
  const [combos, setCombos] = useState<GeneratedCombo[]>([]);
  const [asking, setAsking] = useState(false);
  const targetDrawNo = nextDrawNo(draws);

  const make = () => {
    if (!disclaimerAccepted) {
      setAsking(true);
      return;
    }
    setCombos(generateCombos(draws, strategy, count));
  };

  return (
    <>
      <section className="card quick" aria-label="번호 만들기">
        {asking && !disclaimerAccepted && <Disclaimer onClose={() => setAsking(false)} />}
        <div className="strategy row" role="radiogroup" aria-label="만드는 기준">
          {CHOICES.map((item) => (
            <label key={item.id} className={strategy === item.id ? "selected" : ""}>
              <input
                className="sr-only"
                type="radio"
                name="quick-strategy"
                checked={strategy === item.id}
                onChange={() => setStrategy(item.id)}
              />
              <h4>{item.label}</h4>
              <p>{item.hint}</p>
            </label>
          ))}
        </div>
        <div className="quick-actions">
          게임 수
          <CountPick value={count} onChange={setCount} />
          <button type="button" className="btn primary" onClick={make}>
            번호 {count}게임 만들기
          </button>
        </div>
        {combos.length > 0 && (
          <div className="quick-list" aria-live="polite">
            {combos.map((combo, index) => {
              const already = saved.some((item) => item.id === combo.id);
              const { oddEven, sum } = combo.analysis;
              return (
                <div key={combo.id} className="quick-row">
                  <strong>{"ABCDE"[index]}</strong>
                  <BallRow numbers={combo.numbers} />
                  <span>
                    홀짝 {oddEven[0]}:{oddEven[1]} · 합계 {sum}
                  </span>
                  <button
                    type="button"
                    className={`btn ${already ? "saved" : ""}`}
                    disabled={already}
                    onClick={() => saveCombo({ ...combo, targetDrawNo })}
                  >
                    {already ? "저장됨" : "저장"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
        <p className="hint">
          모든 조합의 당첨 확률은 같습니다. 통계는 번호를 고르는 참고일 뿐 예측이 아닙니다.{" "}
          <button type="button" className="link-btn" onClick={() => setView("generate")}>
            번호별 근거까지 보기
          </button>
        </p>
      </section>
      <Odds kind="lotto" games={count} />
    </>
  );
}
