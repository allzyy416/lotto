import { BallRow } from "../components/Ball";
import { Icon } from "../components/Icon";
import { QuickGenerate } from "../components/QuickGenerate";
import { officialResultUrl } from "../lib/constants";
import { useApp } from "../lib/context";
import { formatCount, formatDate, formatWon } from "../lib/format";
import { drawDate, latestDraw, nextDrawNo, numberProfiles } from "../lib/stats";

export function HomePage() {
  const { draws, status, refresh, setView } = useApp();
  const latest = latestDraw(draws);
  const nextNo = nextDrawNo(draws);
  const profiles = numberProfiles(draws);
  const hot = [...profiles]
    .sort((a, b) => b.recentCount - a.recentCount || a.lastSeenAgo - b.lastSeenAgo)
    .slice(0, 6);
  const frequent = [...profiles].sort((a, b) => b.frequencyCount - a.frequencyCount).slice(0, 6);
  const loading = status.refreshState === "loading";

  return (
    <>
      <div className="page-head">
        <div>
          <h2>이번 번호, 어떻게 만들까요?</h2>
          <p>
            다음 {nextNo}회 · {formatDate(drawDate(nextNo))} 추첨 · 당일 오후 8시 판매 마감
          </p>
        </div>
        <button className="btn" onClick={() => void refresh()} disabled={loading}>
          <Icon name="refresh" size={16} />
          {loading ? "확인 중…" : "최신 회차 확인"}
        </button>
      </div>

      <QuickGenerate />

      <div className="dash home-cards section-gap">
        <section className="card dash-latest">
          <div className="card-head">
            <h3>{latest.drawNo}회 당첨 번호</h3>
            <span className="stat">{formatDate(latest.date)}</span>
          </div>
          <BallRow numbers={latest.numbers} bonus={latest.bonus} />
          <p className="hint">
            1등 {formatCount(latest.firstWinners)}게임 · {formatWon(latest.firstPrize)} ·{" "}
            <a href={officialResultUrl(latest.drawNo)} target="_blank" rel="noreferrer">
              공식 결과 보기
            </a>
          </p>
        </section>
        <section className="card">
          <h3>최근 20회에 자주 나온 번호</h3>
          <BallRow numbers={hot.map((p) => p.n)} />
          <p className="hint">다음 회차에 나온다는 뜻은 아닙니다.</p>
        </section>
        <section className="card">
          <h3>전체 회차에 자주 나온 번호</h3>
          <BallRow numbers={frequent.map((p) => p.n)} />
          <p className="hint">1회부터 {latest.drawNo}회까지 모두 센 결과입니다.</p>
        </section>
      </div>

      <div className="section-head">
        <h3>지난 당첨 번호</h3>
        <button type="button" className="link-btn" onClick={() => setView("analysis")}>
          통계 보기
        </button>
      </div>
      <div className="card table-wrap">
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
                <td className="mono">{draw.drawNo}</td>
                <td className="hide-sm">{formatDate(draw.date)}</td>
                <td>
                  <BallRow numbers={draw.numbers} bonus={draw.bonus} size="sm" />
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
