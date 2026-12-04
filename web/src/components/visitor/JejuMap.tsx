"use client";

// 제주 탐험 지도(MapLibre GL JS): 자유 확대 · 이동 · 회전 · 기울이기, 3D 지형과 3D 건물, 카테고리 필터, 마커 묶기(클러스터), 장소 팝업.
//
// - 바탕 지도: OpenFreeMap "liberty" 스타일(오픈스트리트맵 자료, API 키 · 가입 없음, 3D 건물 층 포함)
// - 지형: AWS Terrain Tiles(terrarium) — 3D 지형과 음영(hillshade)에 씁니다(키 없음)
// - 장소: lib/map-places.ts (촬영지 · 자연 · 명소 · 문화 · 음식)
// 화면 문구는 외국인 여행자용으로 영어입니다.
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { googleDirectionsUrl, MAP_CATEGORIES, toFeatureCollection, type MapCategory, type MapPlace } from "@/lib/map-places";

type MapLibreMap = maplibregl.Map;
type GeoJSONSource = maplibregl.GeoJSONSource;

maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs"); // scripts/copy-maplibre-worker.mjs 가 public/ 에 복사

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const DEM_TILES = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

/** 처음 보이는 시점: 제주 전체가 들어오고, 위치를 알아볼 만큼만 기울임 */
const HOME = { center: [126.55, 33.37] as [number, number], zoom: 9.3, pitch: 45, bearing: -8 };
const FLAT = { pitch: 0, bearing: 0 };
const EXAGGERATION = 1.6;

const colorMatch = ["match", ["get", "category"], ...MAP_CATEGORIES.flatMap((c) => [c.id, c.color]), "#888888"] as unknown as maplibregl.ExpressionSpecification;

type Props = {
  places: MapPlace[];
  /** 촬영지 팝업의 "Open details" 를 눌렀을 때(웹 상세 창). 없으면 단추를 그리지 않습니다. */
  onOpenFilm?: (id: string) => void;
  /** true 면 화면 가득(앱 웹뷰 · 새 창) */
  fill?: boolean;
};

export function JejuMap({ places, onOpenFilm, fill = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const openFilm = useRef(onOpenFilm);
  const popup = useRef<maplibregl.Popup | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [is3d, setIs3d] = useState(true);
  const [active, setActive] = useState<Set<MapCategory>>(() => new Set(MAP_CATEGORIES.map((c) => c.id)));
  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);
  const counts = useMemo(() => {
    const m = new Map<MapCategory, number>();
    for (const p of places) m.set(p.category, (m.get(p.category) ?? 0) + 1);
    return m;
  }, [places]);

  const byIdRef = useRef(byId);
  useEffect(() => {
    openFilm.current = onOpenFilm;
    byIdRef.current = byId;
  }, [onOpenFilm, byId]);

  // 지도 만들기 (한 번)
  useEffect(() => {
    if (!box.current) return;
    let map: MapLibreMap;
    try {
      map = new maplibregl.Map({
        container: box.current,
        style: STYLE_URL,
        ...HOME,
        minZoom: 7,
        maxZoom: 19,
        maxPitch: 80,
        // 휴대폰: 한 손가락은 페이지 스크롤, 두 손가락으로 지도 이동 · 확대(페이지가 지도에 갇히지 않게)
        cooperativeGestures: !fill && window.matchMedia("(pointer: coarse)").matches,
        attributionControl: false,
      });
    } catch {
      setTimeout(() => setFailed(true), 0); // WebGL 을 못 쓰는 브라우저
      return;
    }
    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showCompass: true }), "top-right");
    map.addControl(new maplibregl.FullscreenControl({ container: box.current.parentElement ?? undefined }), "top-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: 'Terrain: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener noreferrer">AWS Terrain Tiles</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a>',
      }),
      "bottom-right",
    );
    map.on("error", (e) => {
      // 타일 한두 장을 못 받는 것은 지도를 멈추지 않으므로 콘솔에만 남깁니다.
      console.warn("map:", e.error?.message);
    });

    map.on("load", () => {
      map.addSource("dem", { type: "raster-dem", tiles: [DEM_TILES], encoding: "terrarium", tileSize: 256, maxzoom: 15 });
      // 음영은 글자 · 길 아래에 깔아야 한라산 · 오름 모양이 보이면서 글자는 읽힙니다.
      const firstSymbol = map.getStyle().layers.find((l) => l.type === "symbol")?.id;
      map.addLayer(
        {
          id: "hillshade",
          type: "hillshade",
          source: "dem",
          paint: { "hillshade-exaggeration": 0.55, "hillshade-shadow-color": "#3b4a3f", "hillshade-highlight-color": "#ffffff" },
        },
        firstSymbol,
      );
      map.setTerrain({ source: "dem", exaggeration: EXAGGERATION });

      map.addSource("places", { type: "geojson", data: toFeatureCollection([], new Set()), cluster: true, clusterRadius: 44, clusterMaxZoom: 12 });
      map.addLayer({
        id: "clusters",
        type: "circle",
        source: "places",
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#111111",
          "circle-opacity": 0.85,
          "circle-radius": ["step", ["get", "point_count"], 16, 5, 20, 10, 25],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: "places",
        filter: ["has", "point_count"],
        layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 13, "text-allow-overlap": true },
        paint: { "text-color": "#ffffff" },
      });
      map.addLayer({
        id: "points",
        type: "circle",
        source: "places",
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": colorMatch,
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 8, 6, 14, 10],
          "circle-stroke-width": 2.5,
          "circle-stroke-color": "#ffffff",
          // 3D 로 기울였을 때도 마커가 땅(언덕)에 가려지지 않고 화면 쪽을 향하게
          "circle-pitch-alignment": "viewport",
        },
      });
      map.addLayer({
        id: "point-labels",
        type: "symbol",
        source: "places",
        minzoom: 10.5,
        filter: ["!", ["has", "point_count"]],
        layout: { "text-field": ["get", "en"], "text-font": ["Noto Sans Regular"], "text-size": 12, "text-offset": [0, 1.3], "text-anchor": "top", "text-optional": true },
        paint: { "text-color": "#1a1a1a", "text-halo-color": "#ffffff", "text-halo-width": 1.5 },
      });

      map.on("click", "clusters", (e) => {
        const f = map.queryRenderedFeatures(e.point, { layers: ["clusters"] })[0];
        if (!f) return;
        const src = map.getSource("places") as GeoJSONSource;
        src.getClusterExpansionZoom(f.properties.cluster_id).then((zoom) => {
          map.easeTo({ center: (f.geometry as GeoJSON.Point).coordinates as [number, number], zoom: zoom + 0.5 });
        });
      });
      map.on("click", "points", (e) => {
        const id = e.features?.[0]?.properties?.id as string | undefined;
        const place = id ? byIdRef.current.get(id) : undefined;
        if (!place) return;
        map.easeTo({ center: [place.lng, place.lat], zoom: Math.max(map.getZoom(), 12.5), duration: 600 });
        popup.current?.remove(); // 팝업은 하나만
        popup.current = new maplibregl.Popup({ offset: 14, maxWidth: "300px", closeButton: true })
          .setLngLat([place.lng, place.lat])
          .setDOMContent(popupContent(place, openFilm.current))
          .addTo(map);
      });
      for (const layer of ["clusters", "points"]) {
        map.on("mouseenter", layer, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", layer, () => (map.getCanvas().style.cursor = ""));
      }
      setReady(true);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // fill 은 처음 한 번만 읽습니다(지도는 한 번 만들고 계속 씀)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 장소 · 고른 카테고리가 바뀌면 점을 다시 그립니다.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource("places") as GeoJSONSource).setData(toFeatureCollection(places, active));
  }, [places, active, ready]);

  function toggle(id: MapCategory) {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function set3d(on: boolean) {
    const map = mapRef.current;
    if (!map || !ready) return;
    setIs3d(on);
    map.setTerrain(on ? { source: "dem", exaggeration: EXAGGERATION } : null);
    map.easeTo(on ? { pitch: HOME.pitch + 10, bearing: map.getBearing() } : { ...FLAT }, { duration: 700 });
  }

  function reset() {
    const map = mapRef.current;
    if (!map) return;
    map.stop();
    map.easeTo({ center: HOME.center, zoom: HOME.zoom, ...(is3d ? { pitch: HOME.pitch, bearing: HOME.bearing } : FLAT), duration: 900 });
    popup.current?.remove();
  }

  const btn = "rounded-full border px-3 py-1.5 text-sm font-semibold shadow transition";

  return (
    <div className={fill ? "flex h-dvh flex-col bg-night" : "space-y-3"}>
      <div role="group" aria-label="Map categories" className="flex flex-wrap items-center gap-2 px-3 py-2 md:px-0">
        {MAP_CATEGORIES.map((c) => {
          const on = active.has(c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(c.id)}
              className={`${btn} flex items-center gap-1.5 ${on ? "border-transparent text-white" : "border-night-line bg-night-raised text-night-muted"}`}
              style={on ? { backgroundColor: c.color } : undefined}
            >
              <span aria-hidden="true">{c.icon}</span>
              {c.en}
              <span className="text-xs opacity-80">{counts.get(c.id) ?? 0}</span>
            </button>
          );
        })}
      </div>

      <div className={`relative w-full overflow-hidden bg-night-raised ring-1 ring-night-line ${fill ? "min-h-0 flex-1" : "h-[72vh] min-h-[440px] rounded-xl"}`}>
        {/* maplibre 가 지도 칸에 position: relative 를 걸어서, 바깥 칸(absolute)으로 크기를 잡습니다. */}
        <div className="absolute inset-0">
          <div ref={box} className="h-full w-full" aria-label="Jeju map" />
        </div>

        {!failed && (
          <div className="absolute left-3 top-3 z-10 flex gap-2">
            <div role="group" aria-label="Map view" className="flex overflow-hidden rounded-full shadow">
              <button type="button" aria-pressed={!is3d} onClick={() => set3d(false)} className={`px-3 py-1.5 text-sm font-bold ${!is3d ? "bg-primary text-white" : "bg-white text-ink"}`}>
                2D
              </button>
              <button type="button" aria-pressed={is3d} onClick={() => set3d(true)} className={`px-3 py-1.5 text-sm font-bold ${is3d ? "bg-primary text-white" : "bg-white text-ink"}`}>
                3D
              </button>
            </div>
            <button type="button" onClick={reset} className={`${btn} border-transparent bg-white text-ink`}>
              Reset
            </button>
          </div>
        )}

        {!ready && !failed && <p className="absolute inset-0 z-0 grid place-items-center text-sm text-night-muted">Loading map…</p>}
        {failed && (
          <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-night-muted">
            Your browser can&apos;t show the 3D map (WebGL is off). Please try another browser, or use the place list below.
          </p>
        )}
      </div>
    </div>
  );
}

/** 팝업 안쪽. 글자는 textContent 로만 넣어 장소 이름에 어떤 글이 있어도 화면 코드로 해석되지 않게 합니다. */
function popupContent(place: MapPlace, onOpenFilm?: (id: string) => void): HTMLElement {
  const cat = MAP_CATEGORIES.find((c) => c.id === place.category)!;
  const root = document.createElement("div");
  root.className = "jeju-popup";
  const add = <K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, text?: string, cls?: string) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    parent.appendChild(el);
    return el;
  };

  if (place.photo) {
    const img = add("img", root, undefined, "jeju-popup__photo");
    img.src = place.photo.src;
    img.alt = place.en;
    img.loading = "lazy";
  }
  const body = add("div", root, undefined, "jeju-popup__body");
  const badge = add("span", body, `${cat.icon} ${cat.en}`, "jeju-popup__badge");
  badge.style.backgroundColor = cat.color;
  add("h3", body, place.en, "jeju-popup__title");
  if (place.ko) add("p", body, place.ko, "jeju-popup__ko");
  if (place.work) add("p", body, `Featured in: ${place.work.en}`, "jeju-popup__work");
  if (place.area) add("p", body, `📍 ${place.area}`, "jeju-popup__area");
  if (place.desc) add("p", body, place.desc, "jeju-popup__desc");

  const actions = add("div", body, undefined, "jeju-popup__actions");
  const dir = add("a", actions, "Get directions", "jeju-popup__btn");
  dir.href = googleDirectionsUrl(place);
  dir.target = "_blank";
  dir.rel = "noopener noreferrer";
  if (place.category === "film" && onOpenFilm) {
    const open = add("button", actions, "Open details", "jeju-popup__btn jeju-popup__btn--ghost");
    open.type = "button";
    open.addEventListener("click", () => onOpenFilm(place.id));
  }

  const credit = add("p", body, undefined, "jeju-popup__credit");
  const src = add("a", credit, `Source: ${place.source.label}`);
  src.href = place.source.url;
  src.target = "_blank";
  src.rel = "noopener noreferrer";
  if (place.photo) {
    credit.append(" · Photo: ");
    const ph = add("a", credit, `${place.photo.author.slice(0, 40)} (${place.photo.license})`);
    ph.href = place.photo.page;
    ph.target = "_blank";
    ph.rel = "noopener noreferrer";
  }
  if (place.coordSource) {
    credit.append(" · Location: ");
    const loc = add("a", credit, place.coordSource.label);
    loc.href = place.coordSource.url;
    loc.target = "_blank";
    loc.rel = "noopener noreferrer";
  }
  return root;
}
