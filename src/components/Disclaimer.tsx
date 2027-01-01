import { useLayoutEffect, useRef } from "react";
import { GPT_ENABLED } from "../lib/constants";
import { useApp } from "../lib/context";

/** 번호를 처음 만들기 전에 한 번 확인하는 안내. */
export function Disclaimer({ onClose, onAccept }: { onClose: () => void; onAccept?: () => void }) {
  const { acceptDisclaimer, gameKind } = useApp();
  const ref = useRef<HTMLDialogElement>(null);

  // showModal이 초점을 창 안에 두고, close가 창을 열었던 버튼으로 초점을 돌려준다.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="disclaimer-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (!ref.current?.open) onClose();
      }}
    >
      <h3 id="disclaimer-title">통계는 당첨을 보장하지 않습니다</h3>
      {gameKind === "pension" ? (
        <p>
          연금복권720+ 각 회차는 독립 시행입니다. 조 1–5와 6자리 숫자의 모든 조합의 1등 확률은 같습니다. 자리별
          빈도{GPT_ENABLED ? "나 AI 추첨은" : "는"} 검토용이며 예측이 아닙니다.
        </p>
      ) : (
        <p>
          로또 각 회차의 추첨은 독립 시행입니다. 1부터 45까지 6개를 고른 모든 조합의 당첨 확률은 같습니다. 출현
          빈도, 최근 추세, 홀짝·저고·구간 분포{GPT_ENABLED ? ", AI 추첨은" : "는"} 번호를 검토하는 참고 정보일 뿐
          예측이 아닙니다.
        </p>
      )}
      <p>
        생성 결과를 확정적 예언으로 오해하거나, 손실을 만회하려고 반복 구매하지 마세요. 구매 여부는 본인 판단이며
        과도한 구매는 권장하지 않습니다.
      </p>
      <div className="btn-row">
        <button
          type="button"
          className="btn primary"
          autoFocus
          onClick={() => {
            acceptDisclaimer();
            onAccept?.();
          }}
        >
          안내를 확인했습니다
        </button>
        <button type="button" className="btn ghost" onClick={onClose}>
          돌아가기
        </button>
      </div>
    </dialog>
  );
}
