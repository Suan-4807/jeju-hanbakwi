// 발표 PPT 용 화면 캡처 — '한국어 함께 보기'(jeju-hanbakwi.showKo=1)를 켠 채 배포 주소에서 찍습니다.
// 실행: node shoot-ko.mjs  → shots/*_ko.png
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9338", "--hide-scrollbars", "--user-data-dir=" + process.env.TEMP + "/edge-ko", "about:blank"], { stdio: "ignore" });
await sleep(3000);
const targets = await (await fetch("http://localhost:9338/json")).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
const B = "https://jeju-hanbakwi-mu.vercel.app";
const view = (h) => send("Emulation.setDeviceMetricsOverride", { width: 1440, height: h, deviceScaleFactor: 2, mobile: false });
const go = async (path, wait = 8000) => { await send("Page.navigate", { url: B + path }); await sleep(wait); };
const snap = async (name, clip) => {
  const r = await send("Page.captureScreenshot", { format: "png", ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
  writeFileSync("shots/" + name + ".png", Buffer.from(r.data, "base64")); console.log("saved", name);
};
const clickText = (t, sel = "button,a,[role=tab]") => js(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.textContent.includes(${JSON.stringify(t)}));if(b){b.click();return true}return false})()`);

await send("Page.enable");
await view(900);
await go("/privacy", 3000);
await js(`localStorage.setItem("jeju-hanbakwi.showKo","1");localStorage.setItem("jeju-hanbakwi.lang","en");sessionStorage.removeItem("jeju-intro-seen")`);

// 1 시작 화면 (인트로)
await go("/visitors", 7000);
await snap("splash_ko", { x: 320, y: 200, width: 800, height: 500 });

// 2 홈 화면(작품 줄)
await js(`sessionStorage.setItem("jeju-intro-seen","1")`);
await go("/visitors", 9000);
await js(`window.scrollTo(0, 880)`); await sleep(1500);
await snap("home_ko");

// 3 촬영지 3D 지도
await go("/visitors", 8000);
console.log("film tab", await clickText("Filming Map")); await sleep(10000);
await snap("film_ko");

// 4 AI 여행 플래너 (2일, 간단 일정 결과까지)
await go("/visitors", 8000);
console.log("planner link", await clickText("AI Trip Planner")); await sleep(4000);
console.log("plan btn", await clickText("Plan my trip")); await sleep(7000);
await snap("planner_ko");

// 5 성산일출봉 리뷰
await view(1000);
await go("/visitors", 9000);
console.log("seongsan", await js(`(()=>{const e=[...document.querySelectorAll("*")].find(x=>x.children.length===0&&x.textContent.trim()==="Seongsan Ilchulbong");if(!e)return false;e.click();return true})()`));
await sleep(5000);
const rect = await js(`(()=>{const h=[...document.querySelectorAll("h3")].find(x=>x.textContent.includes("Traveler reviews"));if(!h)return null;h.scrollIntoView({block:"start"});window.scrollBy(0,-30);const c=h.parentElement;const r=c.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
console.log("review rect", JSON.stringify(rect)); await sleep(800);
const rr = await js(`(()=>{const h=[...document.querySelectorAll("h3")].find(x=>x.textContent.includes("Traveler reviews"));const r=h.parentElement.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
await snap("review_ko", { x: rr.x - 20, y: rr.y - 16, width: rr.w + 40, height: Math.min(rr.h + 32, 980 - rr.y) });

// 6 챗봇 하루
await view(1500);
await go("/visitors", 9000);
console.log("open", await js(`(()=>{const b=[...document.querySelectorAll("button")].find(x=>(x.getAttribute("aria-label")||"").includes("하루"));if(!b)return false;b.click();return true})()`)); await sleep(1500);
await js(`(()=>{const i=document.querySelector('section input');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;set.call(i,"폭싹 속았수다 촬영지 추천해 줘");i.dispatchEvent(new Event("input",{bubbles:true}))})()`);
await sleep(500); await js(`document.querySelector('section form').requestSubmit()`); await sleep(20000);
await js(`(()=>{const p=document.querySelector("section[aria-label*='하루']");p.style.maxHeight="none";p.style.height="700px";p.querySelector(".overflow-y-auto").scrollTop=0})()`); await sleep(800);
const cr = await js(`(()=>{const r=document.querySelector("section[aria-label*='하루']").getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
await snap("chat_ko", { x: cr.x, y: cr.y, width: cr.w, height: cr.h });
edge.kill(); process.exit(0);
