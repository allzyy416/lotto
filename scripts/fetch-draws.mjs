import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const out = resolve(dirname(fileURLToPath(import.meta.url)), "../src/data/draws.json");
const res = await fetch("https://www.dhlottery.co.kr/lt645/selectPstLt645Info.do?srchLtEpsd=all");
if (!res.ok) throw new Error(`fetch failed: ${res.status}`);
const all = (await res.json()).data?.list ?? [];
if (all.length === 0) throw new Error("empty result");
all.sort((a, b) => a.ltEpsd - b.ltEpsd);
const draws = all.map((d) => ({
  drawNo: d.ltEpsd,
  date: String(d.ltRflYmd).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3"),
  numbers: [d.tm1WnNo, d.tm2WnNo, d.tm3WnNo, d.tm4WnNo, d.tm5WnNo, d.tm6WnNo],
  bonus: d.bnsWnNo,
  firstPrize: d.rnk1WnAmt ?? 0,
  firstWinners: d.rnk1WnNope ?? 0,
  sales: d.wholEpsdSumNtslAmt ?? 0,
}));
writeFileSync(out, JSON.stringify(draws));
console.log(`wrote ${draws.length} draws → ${out}`);
