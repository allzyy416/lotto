import { useState } from "react";
import { BallCounts, BallRow } from "../components/Ball";
import { Icon } from "../components/Icon";
import { Odds } from "../components/Odds";
import { QuickGenerate } from "../components/QuickGenerate";
import { compareCombo } from "../lib/compare";
import { officialResultUrl, RANK_LABEL } from "../lib/constants";
import { useApp } from "../lib/context";
import { formatCount, formatDate, formatWon } from "../lib/format";
import { drawDate, latestDraw, nextDrawNo, numberProfiles } from "../lib/stats";
import { loadQuick } from "../lib/storage";
import type { Draw, SavedCombo } from "../types";

/** 저장한 번호가 최신 회차에서 어떻게 됐는지 한 문장으로 알려 준다. */
function myResult(saved: SavedCombo[], latest: Draw, nextNo: number): string | null {
  const mine = saved.filter((item) => item.targetDrawNo === latest.drawNo);
  if (mine.length > 0) {
    const ranks = mine.map((item) => compareCombo(item.numbers, latest).rank);
    const wins = [1, 2, 3, 4, 5]
      .map((rank) => ({ rank, games: ranks.filter((r) => r === rank).length }))
      .filter((row) => row.games > 0)
      .map((row) => `${RANK_LABEL[row.rank]} ${row.games}게임`);
    return wins.length > 0
      ? `저장한 ${mine.length}게임 중 ${wins.join(", ")} 당첨`
      : `저장한 ${mine.length}게임은 당첨되지 않았습니다.`;
  }
  const waiting = saved.filter((item) => item.targetDrawNo === nextNo).length;
  return waiting > 0 ? `${nextNo}회에 저장한 ${waiting}게임은 추첨 뒤 여기에 결과가 나옵니다.` : null;
}

export function HomePage() {
  const { draws, saved, status, refresh, setView } = useApp();
  const [count, setCount] = useState(5);
  const [quick, setQuick] = useState(loadQuick);
  const [asked, setAsked] = useState(false);
  const latest = latestDraw(draws);
  const nextNo = nextDrawNo(draws);
  const profiles = numberProfiles(draws);
  const hot = [...profiles]
    .sort((a, b) => b.recentCount - a.recentCount || a.lastSeenAgo - b.lastSeenAgo)
    .slice(0, 6);
  const frequent = [...profiles].sort((a, b) => b.frequencyCount - a.frequencyCount).slice(0, 6);
  const loading = status.refreshState === "loading";
  const failed = status.refreshState === "error";
  const behind = latest.drawNo < nextNo - 1;
  const result = myResult(saved, latest, nextNo);

  // 문제없이 자동으로 확인된 때에는 조용히 있고, 직접 눌렀거나 최신이 아닐 때만 알린다.
  const note = failed
    ? `최신 회차를 받지 못했습니다. 인터넷 연결을 확인한 뒤 다시 눌러 주세요. 지금은 ${latest.drawNo}회까지 보입니다.`
    : asked || (behind && !loading)
      ? status.refreshMessage
      : "";

  return (
    <>
      <div className="page-head home-head">
        <div>
          <h2>이번 번호, 어떻게 만들까요?</h2>
          <p>
            다음 {nextNo}회 · {formatDate(drawDate(nextNo))} 추첨 · 당일 오후 8시 판매 마감
          </p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setAsked(true);
            void refresh();
          }}
          disabled={loading}
        >
          <Icon name="refresh" size={16} />
          <span>{loading ? "확인 중…" : "최신 회차 확인"}</span>
        </button>
        <p className={`refresh-note ${failed ? "error" : ""}`} role="status">
          {note}
        </p>
      </div>

      <QuickGenerate count={count} onCount={setCount} quick={quick} onQuick={setQuick} />

      <div className="grid grid-split section-gap">
        <section className="card">
          <div className="card-head">
            <h3>{latest.drawNo}회 당첨 번호</h3>
            <span className="stat">{formatDate(latest.date)}</span>
          </div>
          <BallRow numbers={latest.numbers} bonus={latest.bonus} />
          <p className="hint">
            1등 {formatCount(latest.firstWinners)}게임 · {formatWon(latest.firstPrize)}
          </p>
          {result && <p className="my-result">{result}</p>}
          <div className="quick-links">
            {result && (
              <button type="button" className="link-btn" onClick={() => setView("saved")}>
                내 번호 보기
              </button>
            )}
            <a className="link-btn" href={officialResultUrl(latest.drawNo)} target="_blank" rel="noreferrer">
              공식 결과 보기
            </a>
          </div>
        </section>
        <Odds kind="lotto" games={quick.current?.combos.length ?? count} folded />
        <section className="card">
          <h3>최근 20회에 자주 나온 번호</h3>
          <BallCounts items={hot.map((p) => ({ n: p.n, count: p.recentCount }))} />
        </section>
        <section className="card">
          <h3>1회부터 자주 나온 번호</h3>
          <BallCounts items={frequent.map((p) => ({ n: p.n, count: p.frequencyCount }))} />
        </section>
      </div>

      <div className="section-head">
        <h3>지난 당첨 번호</h3>
        <button type="button" className="link-btn" onClick={() => setView("analysis")}>
          통계 보기
        </button>
      </div>
      <div className="card table-wrap past-draws">
        <table>
          <thead>
            <tr>
              <th>회차</th>
              <th className="hide-sm">추첨일</th>
              <th>당첨 번호</th>
              <th className="hide-sm num">1등</th>
            </tr>
          </thead>
          <tbody>
            {[...draws].reverse().slice(1, 9).map((draw) => (
              <tr key={draw.drawNo}>
                <td className="mono">
                  {draw.drawNo}
                  <span className="show-sm">{draw.date.slice(5).replace("-", ".")}</span>
                </td>
                <td className="hide-sm">{formatDate(draw.date)}</td>
                <td>
                  <BallRow numbers={draw.numbers} bonus={draw.bonus} size="sm" />
                  <span className="show-sm">
                    1등 {formatCount(draw.firstWinners)}게임 · {formatWon(draw.firstPrize)}
                  </span>
                </td>
                <td className="hide-sm num">
                  {formatCount(draw.firstWinners)}게임 · {formatWon(draw.firstPrize)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
