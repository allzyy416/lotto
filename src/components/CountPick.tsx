export function CountPick({ value, onChange }: { value: number; onChange: (count: number) => void }) {
  return (
    <div className="count-pick" role="group" aria-label="게임 수">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={value === n}
          className={`btn ${value === n ? "primary" : ""}`}
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
