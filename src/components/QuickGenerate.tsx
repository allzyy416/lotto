import { useState } from "react";
import { useApp } from "../lib/context";
import { generateCombos } from "../lib/generator";
import { nextDrawNo } from "../lib/stats";
import { saveQuick, type QuickState } from "../lib/storage";
import type { GeneratedCombo, Strategy } from "../types";
import { BallRow } from "./Ball";
import { CountPick } from "./CountPick";
import { Disclaimer } from "./Disclaimer";

const CHOICES: { id: Strategy; label: string; hint: string }[] = [
  { id: "balanced", label: "균형 조합", hint: "홀짝과 구간을 고르게" },
  { id: "hot", label: "최근 추세", hint: "최근 20회에 자주 나온 번호" },
  { id: "frequency", label: "출현 빈도", hint: "전체 회차에 자주 나온 번호" },
  { id: "mixed", label: "혼합", hint: "자주·드물게 나온 번호 섞기" },
];

/** 첫 화면에서 기준과 게임 수만 고르고 바로 번호를 만듭니다. */
export function QuickGenerate({
  count,
  onCount,
  quick,
  onQuick,
}: {
  count: number;
  onCount: (count: number) => void;
  quick: QuickState;
  onQuick: (next: QuickState) => void;
}) {
  const { draws, saved, saveCombo, disclaimerAccepted, setView } = useApp();
  const [strategy, setStrategy] = useState<Strategy>("balanced");
  const [asking, setAsking] = useState(false);
  const [announce, setAnnounce] = useState("");
  const targetDrawNo = nextDrawNo(draws);
  const { current, previous } = quick;

  const update = (next: QuickState, message: string) => {
    onQuick(next);
    saveQuick(next);
    setAnnounce(message);
  };

  const make = () => {
    const combos = generateCombos(draws, strategy, count);
    update(
      { current: { combos, strategy, targetDrawNo }, previous: current },
      `${combos.length}게임을 만들었습니다.`,
    );
  };

  const isSaved = (combo: GeneratedCombo) => saved.some((item) => item.id === combo.id);
  const unsaved = current?.combos.filter((combo) => !isSaved(combo)) ?? [];
  const closed = current != null && current.targetDrawNo < targetDrawNo;

  // 저장함은 나중에 저장한 번호가 위에 오므로, A게임이 맨 위에 오도록 뒤에서부터 담는다.
  const saveAll = () => {
    for (const combo of [...unsaved].reverse()) saveCombo({ ...combo, targetDrawNo: current!.targetDrawNo });
    setAnnounce(`${unsaved.length}게임을 저장했습니다.`);
  };

  return (
    <section className="card quick" aria-label="번호 만들기">
      {asking && (
        <Disclaimer
          onClose={() => setAsking(false)}
          onAccept={() => {
            setAsking(false);
            make();
          }}
        />
      )}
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
            <strong>{item.label}</strong>
            <p>{item.hint}</p>
          </label>
        ))}
      </div>
      <div className="quick-actions">
        게임 수
        <CountPick value={count} onChange={onCount} />
        <button
          type="button"
          className="btn primary"
          onClick={() => (disclaimerAccepted ? make() : setAsking(true))}
        >
          번호 {count}게임 만들기
        </button>
      </div>
      <p className="sr-only" role="status">
        {announce}
      </p>
      {current && (
        <div className="quick-list">
          <div className="quick-head">
            <p>
              <b>{CHOICES.find((item) => item.id === current.strategy)?.label}</b> · {current.targetDrawNo}회{" "}
              {current.combos.length}게임
              {closed && " · 판매가 끝난 회차입니다"}
            </p>
            <button type="button" className="btn" disabled={unsaved.length === 0} onClick={saveAll}>
              {unsaved.length === 0 ? "모두 저장됨" : "모두 저장"}
            </button>
          </div>
          {current.combos.map((combo, index) => {
            const already = isSaved(combo);
            const { oddEven } = combo.analysis;
            const game = "ABCDE"[index];
            return (
              <div key={combo.id} className="quick-row">
                <strong>{game}</strong>
                <BallRow numbers={combo.numbers} />
                <span>
                  홀수 {oddEven[0]} · 짝수 {oddEven[1]}
                </span>
                <button
                  type="button"
                  className={`btn ${already ? "saved" : ""}`}
                  disabled={already}
                  aria-label={`${game}게임 ${already ? "저장됨" : "저장"}`}
                  onClick={() => {
                    saveCombo({ ...combo, targetDrawNo: current.targetDrawNo });
                    setAnnounce(`${game}게임을 저장했습니다.`);
                  }}
                >
                  {already ? "저장됨" : "저장"}
                </button>
              </div>
            );
          })}
        </div>
      )}
      <div className="quick-links">
        {current && unsaved.length < current.combos.length && (
          <button type="button" className="link-btn" onClick={() => setView("saved")}>
            저장한 번호 보기
          </button>
        )}
        {previous && (
          <button
            type="button"
            className="link-btn"
            onClick={() => update({ current: previous, previous: current }, "이전에 만든 번호로 되돌렸습니다.")}
          >
            이전 번호로 되돌리기
          </button>
        )}
        <button type="button" className="link-btn" onClick={() => setView("generate")}>
          번호별 근거를 보며 만들기
        </button>
      </div>
    </section>
  );
}
