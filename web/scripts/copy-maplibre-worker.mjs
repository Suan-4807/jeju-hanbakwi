// MapLibre 의 지도 계산 일꾼(worker) 파일을 public/ 에 복사합니다. 묶음 도구(Turbopack)가 이 파일을 못 찾아
// "Worker failed to load" 가 나므로, 주소로 직접 줍니다(JejuMap.tsx 의 setWorkerUrl). dev · build 앞에 자동으로 돕니다.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync(new URL("../public/", import.meta.url), { recursive: true });
copyFileSync(new URL("../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url), new URL("../public/maplibre-gl-worker.mjs", import.meta.url));
