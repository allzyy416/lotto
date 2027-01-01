import { ballColor, ballInk } from "../lib/constants";

interface Props {
  n: number;
  size?: "md" | "sm";
  state?: "plain" | "hit" | "miss";
}

export function Ball({ n, size = "md", state = "plain" }: Props) {
  return (
    <span
      className={`ball ${size === "sm" ? "sm" : ""} ${state === "hit" ? "hit" : ""} ${state === "miss" ? "miss" : ""}`}
      style={{ background: ballColor(n), color: ballInk(n) }}
    >
      {n}
    </span>
  );
}

export function BallRow({
  numbers,
  bonus,
  hits,
  size,
}: {
  numbers: number[];
  bonus?: number;
  hits?: number[];
  size?: "md" | "sm";
}) {
  const hitSet = hits ? new Set(hits) : null;
  // 공마다 따로 읽히면 숫자가 이어져 들리므로 한 줄을 한 번에 읽어 준다.
  const label = numbers.map((n) => (hitSet?.has(n) ? `${n} 일치` : n)).join(", ");
  return (
    <div className="balls" role="img" aria-label={bonus != null ? `${label}, 보너스 ${bonus}` : label}>
      {numbers.map((n) => (
        <Ball key={n} n={n} size={size} state={hitSet ? (hitSet.has(n) ? "hit" : "miss") : "plain"} />
      ))}
      {bonus != null && (
        <>
          <span className="plus">+</span>
          <Ball n={bonus} size={size} />
        </>
      )}
    </div>
  );
}

/** 많이 나온 번호와 나온 횟수. 당첨 번호 한 줄과 헷갈리지 않도록 번호마다 횟수를 붙인다. */
export function BallCounts({ items }: { items: { n: number; count: number }[] }) {
  return (
    <ul className="ball-counts">
      {items.map(({ n, count }) => (
        <li key={n}>
          <Ball n={n} size="sm" />
          {count}회
        </li>
      ))}
    </ul>
  );
}
