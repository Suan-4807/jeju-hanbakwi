// 시작 화면 직후의 홈 화면 전체(큰 배너 포함)를 캡처. 배너가 '폭싹 속았수다'일 때까지 다시 불러옴.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9339", "--hide-scrollbars", "--user-data-dir=" + process.env.TEMP + "/edge-home2", "about:blank"], { stdio: "ignore" });
await sleep(3000);
const targets = await (await fetch("http://localhost:9339/json")).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
const B = "https://jeju-hanbakwi-mu.vercel.app";
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
await send("Page.navigate", { url: B + "/privacy" }); await sleep(3000);
await js(`localStorage.setItem("jeju-hanbakwi.showKo","1");localStorage.setItem("jeju-hanbakwi.lang","en");sessionStorage.setItem("jeju-intro-seen","1")`);
const bannerText = () => js(`(()=>{const h=document.querySelector("section")||document.body;return document.body.innerText.slice(0,500)})()`);
for (let i = 1; i <= 15; i++) {
  await send("Page.navigate", { url: B + "/visitors" }); await sleep(5500);
  const t = await bannerText();
  const hit = /Tangerines|폭싹/.test(t.split("Pick a Jeju")[0] ?? t);
  console.log(i, hit, t.replace(/\n/g, " | ").slice(0, 160));
  if (hit) {
    const r = await send("Page.captureScreenshot", { format: "png" });
    const t2 = await bannerText();
    if (/Tangerines|폭싹/.test(t2.split("Pick a Jeju")[0] ?? t2)) { writeFileSync("shots/home_banner_ko.png", Buffer.from(r.data, "base64")); console.log("saved"); break; }
  }
}
edge.kill(); process.exit(0);
