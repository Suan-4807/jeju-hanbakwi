// 지도에 올릴 제주 관광지 자료를 위키백과 · 위키데이터 · 위키미디어 공용에서 받아 src/lib/map-places.generated.json 을 만듭니다.
//
// 왜 손으로 쓰지 않고 받아 오나요?
//   좌표 · 소개 · 사진을 기억으로 적으면 틀리거나 지어낼 수 있습니다. 여기서는 아래 세 가지를 모두 만족하는 곳만 남깁니다.
//   1) 위키데이터에 좌표(P625)가 있고 제주도 범위 안이다  2) 영어 위키백과 글이 있다(소개의 첫 문장을 그대로 씀)
//   3) 사진은 자유 이용 라이선스(CC0 · CC BY · CC BY-SA · 퍼블릭 도메인)일 때만 쓰고, 저작자와 라이선스를 함께 적는다
// 하나라도 안 되면 그 장소나 그 항목(사진 등)은 만들지 않고 빼 둡니다. 실행: node scripts/build-map-places.mjs
import { writeFileSync } from "node:fs";

const UA = "jeju-hanbakwi-class-project/1.0 (education)";
const BOUNDS = { north: 33.6, south: 33.1, west: 126.1, east: 127.0 };

// [카테고리, 영어 위키백과 글 제목] — 이 목록은 "후보"일 뿐, 위 조건을 통과한 것만 지도에 올라갑니다.
const CANDIDATES = [
  ["nature", "Hallasan"],
  ["nature", "Manjanggul"],
  ["nature", "Cheonjiyeon Falls"],
  ["nature", "Jeongbang Falls"],
  ["nature", "Hyeopjae Beach"],
  ["nature", "Hamdeok Beach"],
  ["nature", "Udo, Jeju"],
  ["nature", "Marado"],
  ["nature", "Gapado"],
  ["nature", "Sangumburi"],
  ["nature", "Yongduam"],
  ["nature", "Jusangjeolli"],
  ["nature", "Seopjikoji"],
  ["nature", "Oedolgae"],
  ["nature", "Yongnuni Oreum"],
  ["nature", "Geomun Oreum"],
  ["nature", "Saryeoni Forest Path"],
  ["nature", "Hwasun Gokjawal Beach"],
  ["attractions", "Dongmun Market"],
  ["attractions", "Jeju Olle Trail"],
  ["attractions", "Hallim Park"],
  ["attractions", "Jeju Stone Park"],
  ["attractions", "Jungmun Tourist Complex"],
  ["attractions", "Eco Land"],
  ["attractions", "Camellia Hill"],
  ["attractions", "Jeju Glass Castle"],
  ["attractions", "Sanbangsan"],
  ["attractions", "Jeju Mokgwana"],
  ["culture", "Jeju National Museum"],
  ["culture", "Jeju Folk Village Museum"],
  ["culture", "Seongeup Folk Village"],
  ["culture", "Samseonghyeol"],
  ["culture", "Gwandeokjeong"],
  ["culture", "Jeju Haenyeo Museum"],
  ["culture", "Jeju April 3 Peace Park"],
  ["culture", "Chusa Kim Jeong-hui Museum"],
  ["culture", "Jeju Glass Museum"],
  ["culture", "O'sulloc Tea Museum"],
  ["culture", "Jeju Teddy Bear Museum"],
  ["culture", "Hyeopjaegul"],
];

const FREE = /^(cc0|cc[ -]by|cc[ -]by[ -]sa|public domain|pd)/i;
const strip = (html) => html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 위키 서버가 너무 빠른 요청에 429 를 돌려주므로, 천천히 보내고 막히면 기다렸다 다시 합니다.
async function get(url) {
  for (let attempt = 0; attempt < 6; attempt++) {
    await sleep(700);
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res.json();
    if (res.status !== 429) throw new Error(`${res.status} ${url}`);
    await sleep(5000 * (attempt + 1));
  }
  throw new Error(`429 ${url}`);
}

async function wikidataOf(title) {
  const q = new URLSearchParams({ action: "query", format: "json", prop: "pageprops|extracts|pageimages", ppprop: "wikibase_item", exintro: "1", explaintext: "1", exsentences: "2", piprop: "name", redirects: "1", titles: title });
  const data = await get(`https://en.wikipedia.org/w/api.php?${q}`);
  const page = Object.values(data.query.pages)[0];
  if (!page || page.missing !== undefined) return null;
  return { title: page.title, qid: page.pageprops?.wikibase_item, extract: page.extract ?? "", image: page.pageimage };
}

// 제목을 못 찾으면 위키백과 검색의 첫 결과를 씁니다(좌표가 제주 안일 때만 통과하므로 엉뚱한 곳은 걸러집니다).
async function searchTitle(text) {
  const q = new URLSearchParams({ action: "query", format: "json", list: "search", srsearch: `${text} Jeju`, srlimit: "1" });
  const data = await get(`https://en.wikipedia.org/w/api.php?${q}`);
  return data.query.search[0]?.title ?? null;
}

async function entity(qid) {
  const data = await get(`https://www.wikidata.org/wiki/Special:EntityData/${qid}.json`);
  const e = data.entities[qid];
  const c = e.claims?.P625?.[0]?.mainsnak?.datavalue?.value;
  const admin = e.claims?.P131?.[0]?.mainsnak?.datavalue?.value?.id;
  return { lat: c?.latitude, lng: c?.longitude, admin, labelKo: e.labels?.ko?.value };
}

async function labelOf(qid) {
  const data = await get(`https://www.wikidata.org/wiki/Special:EntityData/${qid}.json`);
  return data.entities[qid].labels?.en?.value;
}

async function photoOf(fileName) {
  if (!fileName) return null;
  const q = new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "960", titles: `File:${fileName}` });
  const data = await get(`https://commons.wikimedia.org/w/api.php?${q}`);
  const info = Object.values(data.query.pages)[0]?.imageinfo?.[0];
  if (!info) return null;
  const meta = info.extmetadata ?? {};
  const license = meta.LicenseShortName?.value ?? "";
  const author = strip(meta.Artist?.value ?? "");
  if (!FREE.test(license) || !author) return null; // 라이선스나 저작자를 모르면 쓰지 않습니다
  return { src: info.thumburl, author, license, page: info.descriptionurl };
}

const firstSentence = (text) => {
  const m = text.replace(/\s*\([^)]*\)/g, "").match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : text).trim();
};

const out = [];
const skipped = [];
const seen = new Set();
for (const [category, title] of CANDIDATES) {
  try {
    let w = await wikidataOf(title);
    if (!w?.qid) {
      const alt = await searchTitle(title);
      w = alt ? await wikidataOf(alt) : null;
    }
    if (!w?.qid) { skipped.push([title, "no wikipedia/wikidata"]); continue; }
    const e = await entity(w.qid);
    if (e.lat === undefined) { skipped.push([title, "no coordinates"]); continue; }
    if (e.lat < BOUNDS.south || e.lat > BOUNDS.north || e.lng < BOUNDS.west || e.lng > BOUNDS.east) { skipped.push([title, "outside Jeju"]); continue; }
    const id = `${category}-${w.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const photo = await photoOf(w.image);
    const area = e.admin ? await labelOf(e.admin) : undefined;
    out.push({
      id,
      category,
      en: w.title.replace(/,.*$/, ""),
      ko: e.labelKo && e.labelKo.length <= 20 ? e.labelKo : undefined, // 라벨이 이름 두 개가 붙은 것처럼 길면 쓰지 않음
      lat: Math.round(e.lat * 1e5) / 1e5,
      lng: Math.round(e.lng * 1e5) / 1e5,
      area: area && !/^Jeju( Province)?$/.test(area) ? area : undefined,
      desc: firstSentence(w.extract) || undefined,
      photo: photo ?? undefined,
      source: { label: "Wikipedia", url: `https://en.wikipedia.org/wiki/${encodeURIComponent(w.title.replace(/ /g, "_"))}` },
    });
  } catch (err) {
    skipped.push([title, String(err.message).slice(0, 80)]);
  }
}

writeFileSync(new URL("../src/lib/map-places.generated.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log(`saved ${out.length} places (${out.filter((p) => p.photo).length} with photo)`);
for (const [t, why] of skipped) console.log(`skipped: ${t} — ${why}`);
