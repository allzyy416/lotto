import bundled from "../data/pension-draws.json";
import type { PensionDraw } from "../types";
import { PENSION_DIGIT_LEN, PENSION_GROUPS, PENSION_LIST_URL } from "./constants";
import { addDays } from "./format";
import { loadExtraPensionDraws, saveExtraPensionDraws } from "./storage";

interface RemotePension {
  psltEpsd: number;
  psltRflYmd: string;
  wnBndNo: string | number;
  wnRnkVl: string;
  bnsRnkVl: string;
}

function ymd(value: string): string {
  const text = String(value);
  if (!/^\d{8}$/.test(text)) return text;
  return `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`;
}

function toDigits(value: string): number[] {
  return String(value)
    .padStart(PENSION_DIGIT_LEN, "0")
    .slice(-PENSION_DIGIT_LEN)
    .split("")
    .map((n) => Number(n));
}

export function toPensionDraw(row: RemotePension): PensionDraw {
  return {
    drawNo: Number(row.psltEpsd),
    date: ymd(String(row.psltRflYmd)),
    group: Number(row.wnBndNo),
    digits: toDigits(row.wnRnkVl),
    bonusDigits: toDigits(row.bnsRnkVl),
  };
}

function mergeDraws(base: PensionDraw[], extra: PensionDraw[]): PensionDraw[] {
  const map = new Map<number, PensionDraw>();
  for (const draw of [...base, ...extra]) map.set(draw.drawNo, draw);
  return [...map.values()].sort((a, b) => a.drawNo - b.drawNo);
}

export function validatePensionDraw(draw: PensionDraw): boolean {
  if (draw.group < 1 || draw.group > PENSION_GROUPS) return false;
  if (draw.digits.length !== PENSION_DIGIT_LEN || draw.bonusDigits.length !== PENSION_DIGIT_LEN) return false;
  return [...draw.digits, ...draw.bonusDigits].every((n) => Number.isInteger(n) && n >= 0 && n <= 9);
}

export function loadLocalPensionDraws(): PensionDraw[] {
  return mergeDraws(bundled as PensionDraw[], loadExtraPensionDraws()).filter(validatePensionDraw);
}

export async function refreshPensionDraws(
  current: PensionDraw[],
): Promise<{ draws: PensionDraw[]; added: number }> {
  const res = await fetch(PENSION_LIST_URL, { cache: "no-store", headers: { Accept: "application/json" } });
  const text = (await res.text()).trim();
  if (!text || text.startsWith("<")) {
    throw new Error("동행복권 응답을 받지 못했습니다. 다시 시도해도 같으면 서버 nginx의 /pt720-api 설정을 확인하세요.");
  }
  const payload = JSON.parse(text) as { data?: { result?: RemotePension[] } };
  const rows = payload.data?.result ?? [];
  const incoming = rows.map(toPensionDraw).filter(validatePensionDraw);
  if (incoming.length === 0) throw new Error("연금복권 회차 정보를 가져오지 못했습니다.");
  const have = new Set(current.map((d) => d.drawNo));
  const extra = incoming.filter((row) => !have.has(row.drawNo));
  const merged = mergeDraws(current, incoming);
  // 새로 받은 것만 저장하면 전에 받아 둔 회차가 지워지므로, 내장 데이터에 없는 회차를 모두 저장한다.
  const bundledNos = new Set((bundled as PensionDraw[]).map((d) => d.drawNo));
  saveExtraPensionDraws(merged.filter((d) => !bundledNos.has(d.drawNo)));
  return { draws: merged, added: extra.length };
}

export function latestPension(draws: PensionDraw[]): PensionDraw {
  return draws[draws.length - 1];
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** 1회 판매 마감: 2020-05-07(목) 17:00 한국 시간. 이후 매주 한 회차씩 늘어난다. */
const FIRST_CLOSE_MS = Date.parse("2020-05-07T17:00:00+09:00");

/** 지금 살 수 있는 회차. 데이터 갱신이 늦어도 이미 마감된 회차를 돌려주지 않는다. */
export function nextPensionNo(draws: PensionDraw[], now = Date.now()): number {
  const bySchedule = Math.floor((now - FIRST_CLOSE_MS) / WEEK_MS) + 2;
  return Math.max(latestPension(draws).drawNo + 1, bySchedule);
}

export function pensionDrawDate(drawNo: number): string {
  return addDays("2020-05-07", (drawNo - 1) * 7);
}

/** 새로고침 결과 안내. 마감된 회차의 결과가 아직 없으면 최신이라고 말하지 않는다. */
export function pensionRefreshSummary(draws: PensionDraw[], added: number): string {
  const lastClosed = nextPensionNo(draws) - 1;
  if (latestPension(draws).drawNo < lastClosed) return `${lastClosed}회 결과가 아직 반영되지 않았습니다.`;
  return added > 0 ? `${added}개 회차를 추가로 반영했습니다.` : "이미 최신 회차까지 반영되어 있습니다.";
}

export function formatPensionTicket(group: number, digits: number[]): string {
  return `${group}조 ${digits.join("")}`;
}
