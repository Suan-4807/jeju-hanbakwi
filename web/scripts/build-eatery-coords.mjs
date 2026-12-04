// 식당 · 시장 좌표를 오픈스트리트맵(OSM)에서 받아 src/lib/eatery-coords.generated.json 을 만듭니다. 실행: node scripts/build-eatery-coords.mjs
const UA = "jeju-hanbakwi-class-project/1.0 (education)";
const BOUNDS = { north: 33.6, south: 33.1, west: 126.1, east: 127.0 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
import { writeFileSync } from "node:fs";
// ── 식당 · 시장 좌표: 오픈스트리트맵에서 "같은 한글 이름"이 제주 안에 있고, 식당 · 시장으로 등록된 곳만 ─────────
// 이름이 같은 곳이 여럿이거나(서로 150m 넘게 떨어짐) 식수대 같은 다른 종류로 등록된 곳은 위치를 알 수 없다고 보고 뺍니다.
import { readFileSync } from "node:fs";
const eaterySrc = readFileSync(new URL("../src/lib/jeju-restaurants.ts", import.meta.url), "utf8");
const eateries = [...eaterySrc.matchAll(/id: "([^"]+)",\s*ko: "([^"]+)",\s*en: "([^"]+)",\s*kind: "([^"]+)"/g)].map((m) => ({ id: m[1], ko: m[2] }));
const FOOD_TAGS = new Set(["restaurant", "cafe", "fast_food", "marketplace", "food_court"]);
const names = eateries.map((e) => e.ko.replace(/[()"]/g, ""));
const query = `[out:json][timeout:60];(${names.map((n) => `nwr["name"="${n}"](${BOUNDS.south},${BOUNDS.west},${BOUNDS.north},${BOUNDS.east});`).join("")});out center tags;`;
// 오버패스 서버가 가끔 502 를 돌려주므로 몇 번 다시 해 봅니다.
let ovpData;
for (let attempt = 1; attempt <= 5 && !ovpData; attempt++) {
  const ovp = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(query) });
  if (ovp.ok) ovpData = await ovp.json();
  else await sleep(10000 * attempt);
}
if (!ovpData) throw new Error("overpass unavailable");
const meters = (a, b) => Math.hypot((a.lat - b.lat) * 111000, (a.lng - b.lng) * 92000);
const eateryCoords = [];
for (const e of eateries) {
  const hits = ovpData.elements
    .filter((x) => x.tags.name === e.ko.replace(/[()"]/g, ""))
    .map((x) => ({ lat: x.lat ?? x.center?.lat, lng: x.lon ?? x.center?.lon, tag: x.tags.amenity ?? x.tags.shop ?? x.tags.marketplace ?? (x.tags.amenity === undefined ? "" : x.tags.amenity), osm: `https://www.openstreetmap.org/${x.type}/${x.id}` }));
  const okKind = hits.length > 0 && hits.every((h) => FOOD_TAGS.has(h.tag));
  const close = hits.every((h) => meters(h, hits[0]) <= 150);
  if (!okKind || !close) continue;
  eateryCoords.push({ id: e.id, lat: Math.round(hits[0].lat * 1e5) / 1e5, lng: Math.round(hits[0].lng * 1e5) / 1e5, osm: hits[0].osm });
}
writeFileSync(new URL("../src/lib/eatery-coords.generated.json", import.meta.url), JSON.stringify(eateryCoords, null, 1) + "\n");
console.log(`eatery coords: ${eateryCoords.length} of ${eateries.length}`);

