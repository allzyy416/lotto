import bundled from "../data/draws.json";
import type { Draw } from "../types";
import { DATA_LATEST_URL, DATA_ROUND_URL, OFFICIAL_DRAWS_URL } from "./constants";
import { latestDraw, nextDrawNo } from "./stats";
import { loadExtraDraws, saveExtraDraws } from "./storage";

interface RemoteDraw {
  draw_no: number;
  numbers: number[];
  bonus_no: number;
  date: string;
  divisions?: { prize?: number; winners?: number }[];
  total_sales_amount?: number;
}

function toDraw(row: RemoteDraw): Draw {
  return {
    drawNo: row.draw_no,
    date: String(row.date).slice(0, 10),
    numbers: row.numbers,
    bonus: row.bonus_no,
    firstPrize: row.divisions?.[0]?.prize ?? 0,
    firstWinners: row.divisions?.[0]?.winners ?? 0,
    sales: row.total_sales_amount ?? 0,
  };
}

interface OfficialDraw {
  ltEpsd: number;
  ltRflYmd: string;
  tm1WnNo: number;
  tm2WnNo: number;
  tm3WnNo: number;
  tm4WnNo: number;
  tm5WnNo: number;
  tm6WnNo: number;
  bnsWnNo: number;
  rnk1WnAmt: number;
  rnk1WnNope: number;
  wholEpsdSumNtslAmt: number;
}

function officialToDraw(row: OfficialDraw): Draw {
  return {
    drawNo: row.ltEpsd,
    date: String(row.ltRflYmd).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3"),
    numbers: [row.tm1WnNo, row.tm2WnNo, row.tm3WnNo, row.tm4WnNo, row.tm5WnNo, row.tm6WnNo],
    bonus: row.bnsWnNo,
    firstPrize: row.rnk1WnAmt ?? 0,
    firstWinners: row.rnk1WnNope ?? 0,
    sales: row.wholEpsdSumNtslAmt ?? 0,
  };
}

function mergeDraws(base: Draw[], extra: Draw[]): Draw[] {
  const map = new Map<number, Draw>();
  for (const draw of [...base, ...extra]) map.set(draw.drawNo, draw);
  return [...map.values()].sort((a, b) => a.drawNo - b.drawNo);
}

export function loadLocalDraws(): Draw[] {
  return mergeDraws(bundled as Draw[], loadExtraDraws());
}

async function fetchOfficial(from: number, to: number): Promise<Draw[]> {
  const res = await fetch(OFFICIAL_DRAWS_URL(from, to), {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error("동행복권 회차 정보를 가져오지 못했습니다.");
  const payload = (await res.json()) as { data?: { list?: OfficialDraw[] } };
  const rows = (payload.data?.list ?? []).map(officialToDraw).filter(validateDraw);
  if (rows.length === 0) throw new Error("동행복권 회차 정보가 비어 있습니다.");
  return rows;
}

async function fetchBackup(missing: number[]): Promise<Draw[]> {
  const latestRes = await fetch(DATA_LATEST_URL, { cache: "no-store" });
  if (!latestRes.ok) throw new Error("최신 회차 정보를 가져오지 못했습니다.");
  const latest = toDraw((await latestRes.json()) as RemoteDraw);
  const rows = [latest];
  for (const n of missing) {
    if (n >= latest.drawNo) break;
    const res = await fetch(DATA_ROUND_URL(n), { cache: "no-store" });
    if (!res.ok) continue;
    rows.push(toDraw((await res.json()) as RemoteDraw));
  }
  return rows.filter(validateDraw);
}

export async function refreshDraws(current: Draw[]): Promise<{ draws: Draw[]; added: number }> {
  const have = new Set(current.map((d) => d.drawNo));
  const lastClosed = nextDrawNo(current) - 1;
  const missing: number[] = [];
  for (let n = 1; n <= lastClosed; n += 1) if (!have.has(n)) missing.push(n);

  const incoming = await fetchOfficial(Math.min(missing[0] ?? lastClosed, latestDraw(current).drawNo), lastClosed).catch(
    () => fetchBackup(missing),
  );

  const merged = mergeDraws(current, incoming);
  const bundledNos = new Set((bundled as Draw[]).map((d) => d.drawNo));
  // 새로 받은 것만 저장하면 전에 받아 둔 회차가 지워지므로, 내장 데이터에 없는 회차를 모두 저장한다.
  saveExtraDraws(merged.filter((d) => !bundledNos.has(d.drawNo)));
  return { draws: merged, added: incoming.filter((d) => !have.has(d.drawNo)).length };
}

/** 새로고침 결과 안내. 마감된 회차의 결과가 아직 없으면 최신이라고 말하지 않는다. */
export function refreshSummary(draws: Draw[], added: number): string {
  const lastClosed = nextDrawNo(draws) - 1;
  if (latestDraw(draws).drawNo < lastClosed) return `${lastClosed}회 결과가 아직 반영되지 않았습니다.`;
  return added > 0 ? `${added}개 회차를 추가로 반영했습니다.` : "이미 최신 회차까지 반영되어 있습니다.";
}

export function validateDraw(draw: Draw): boolean {
  if (draw.numbers.length !== 6) return false;
  const unique = new Set(draw.numbers);
  if (unique.size !== 6) return false;
  if (draw.numbers.some((n) => n < 1 || n > 45)) return false;
  if (draw.bonus < 1 || draw.bonus > 45 || unique.has(draw.bonus)) return false;
  return true;
}
