// 시작(인트로) 화면만 16:10 으로 선명하게 다시 캡처. 배포 주소를 열고, 가운데 글자 주변을 2배 해상도로 잘라 저장.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9334", "--hide-scrollbars", "--user-data-dir=" + process.env.TEMP + "/edge-splash", "about:blank"], { stdio: "ignore" });
await sleep(3000);
const targets = await (await fetch("http://localhost:9334/json")).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Page.enable"); await send("Emulation.setLocaleOverride", { locale: "ko-KR" }); await send("Network.enable"); await send("Network.setExtraHTTPHeaders", { headers: { "Accept-Language": "ko-KR,ko;q=0.9" } });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
await send("Page.navigate", { url: "https://jeju-hanbakwi-mu.vercel.app/visitors" });
await sleep(7000);
// 가운데 글자 주변을 16:10 으로 자름 (제목이 화면 가운데에 있음)
const r = await send("Page.captureScreenshot", { format: "png", clip: { x: 320, y: 200, width: 800, height: 500, scale: 2 } });
writeFileSync("shots/splash_d.png", Buffer.from(r.data, "base64"));
console.log("saved");
edge.kill();
process.exit(0);
