import type { ReactNode } from "react";
import { OFFICIAL_PENSION_URL, OFFICIAL_RESULT_URL } from "../lib/constants";
import { useApp } from "../lib/context";
import { VIEWS } from "../types";
import { Icon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

export function Layout({ children }: { children: ReactNode }) {
  const { view, setView, gameKind, setGameKind, status, saved, savedPension, reminderBanner, dismissReminder } =
    useApp();
  const pension = gameKind === "pension";
  const savedCount = pension ? savedPension.length : saved.length;
  const dot = (
    <span
      className={`status-dot ${status.refreshState === "error" || status.refreshState === "loading" ? status.refreshState : ""}`}
    />
  );
  const gameSwitch = (className: string) => (
    <div className={`game-switch ${className}`} role="group" aria-label="복권 종류">
      <button
        type="button"
        aria-pressed={!pension}
        className={pension ? "" : "active"}
        onClick={() => setGameKind("lotto")}
      >
        로또 6/45
      </button>
      <button
        type="button"
        aria-pressed={pension}
        className={pension ? "active" : ""}
        onClick={() => setGameKind("pension")}
      >
        연금복권
      </button>
    </div>
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setView("home");
          }}
        >
          <div className="brand-mark">
            <img src="/brand-mark.png" alt="" width={30} height={30} />
          </div>
          <h1>ALLZYY Lotto</h1>
        </a>
        <div className="header-tools">
          <span>
            {dot}
            {status.latestDrawNo}회
          </span>
          <ThemeToggle />
        </div>
        {gameSwitch("")}
        <nav className="nav nav-side" aria-label="주요 메뉴">
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={view === item.id ? "page" : undefined}
              className={view === item.id ? "active" : ""}
              onClick={() => setView(item.id)}
            >
              <Icon name={item.id} />
              {item.label}
              {item.id === "saved" && savedCount > 0 && <span className="count">{savedCount}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <ThemeToggle />
          <div>
            <b>
              {dot}
              {status.latestDrawNo}회까지 반영됨
            </b>
            {status.source}
          </div>
        </div>
      </aside>
      <main className="main">
        {gameSwitch("game-switch-main")}
        {reminderBanner && (
          <div className="banner alert">
            <p>
              <strong>검토 알림</strong> · {reminderBanner}
            </p>
            <button className="btn ghost" onClick={dismissReminder}>
              닫기
            </button>
          </div>
        )}
        {children}
        <p className="notice">
          {/* 로또 홈은 확률 카드에서 같은 말을 하므로 여기서는 되풀이하지 않는다. */}
          {(pension || view !== "home") && "과거 데이터와 최근 추세는 당첨을 예측하거나 확률을 높이지 않습니다. "}
          구매 전에{" "}
          <a href={pension ? OFFICIAL_PENSION_URL : OFFICIAL_RESULT_URL} target="_blank" rel="noreferrer">
            동행복권 공식 결과
          </a>
          를 확인하세요.
        </p>
      </main>
      <nav className="nav-bottom" aria-label="주요 메뉴">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={view === item.id ? "page" : undefined}
            className={view === item.id ? "active" : ""}
            onClick={() => setView(item.id)}
          >
            <Icon name={item.id} />
            {item.short}
          </button>
        ))}
      </nav>
    </div>
  );
}
