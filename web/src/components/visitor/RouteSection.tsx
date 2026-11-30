"use client";

// 길찾기: 도착지(촬영지)와 출발지를 고르면 거리 · 걷는 시간을 어림하고,
// 구글 지도(영어) · 네이버 지도(웹은 한국어, 앱은 설정에 따라 영어)와 기사님께 보여 줄 한글 카드로 이어 줍니다.
import { Footprints, BusFront, Globe, LocateFixed, MapPin, Ship, Smartphone } from "lucide-react";
import { Bi } from "@/components/Bi";
import { chipDark } from "@/components/ui";
import type { useRoute } from "@/hooks/useRoute";
import { VISITOR_COPY } from "@/lib/brand";
import { googleTransitUrl, naverAppRouteUrl, naverWebSearchUrl } from "@/lib/map-links";
import { SCENE_PLACES, showOf } from "@/lib/screen-places";
import { START_POINTS } from "@/lib/visitor-sample";
import { ActionButton } from "./LinkButton";
import { ShowCard } from "./ShowCard";

export function RouteSection({ route }: { route: ReturnType<typeof useRoute> }) {
  const { goal, target, start, advice, here } = route;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section aria-label="출발지와 도착지 From and to" className="space-y-5 rounded-card bg-night-raised p-5">
        <label className="block space-y-2">
          <span className="text-xs font-bold text-night-muted">도착지 · To</span>
          <select
            value={goal.id}
            onChange={(e) => route.setGoalId(e.target.value)}
            className="w-full rounded-md border border-night-line bg-night px-4 py-2 text-sm text-night-text"
          >
            {SCENE_PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.ko} ({p.en}) · {showOf(p).ko} ({showOf(p).en})
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-2">
          <p className="text-xs font-bold text-night-muted">출발지 · From</p>
          <div className="flex flex-wrap gap-2">
            {START_POINTS.map((p) => (
              <button
                key={p.ko}
                type="button"
                className={chipDark(route.startKey === p.ko)}
                onClick={() => route.setStartKey(p.ko)}
              >
                {p.ko} ({p.en})
              </button>
            ))}
            <button type="button" className={chipDark(route.startKey === "here")} onClick={route.locateMe}>
              <LocateFixed size={14} className="mr-1" aria-hidden="true" />
              현재 위치 (My location)
            </button>
          </div>
          {route.startKey === "here" && here.status === "loading" && (
            <p className="text-sm text-night-muted">현재 위치를 받는 중이에요… · Getting your location…</p>
          )}
          {route.startKey === "here" && here.status === "error" && here.message && (
            <p className="text-sm text-primary">
              <Bi {...here.message} stacked />
            </p>
          )}
        </div>

        {advice && start && (
          <div className="space-y-2 rounded-md bg-night p-4 text-sm">
            <p>
              {start.ko} ({start.en}) → {target.ko} ({target.en})
              <br />
              직선 Straight-line distance <b>{advice.km}km</b>
            </p>
            {advice.way === "walk" ? (
              <p className="flex items-start gap-1 font-semibold text-secondary">
                <Footprints size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <Bi
                  stacked
                  ko={`걸어서 약 ${advice.walkMin}분 — 걸어갈 만해요`}
                  en={`About ${advice.walkMin} min on foot — walkable`}
                />
              </p>
            ) : (
              <p className="flex items-start gap-1 font-semibold text-primary">
                <BusFront size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <Bi stacked ko="걸어가기엔 멀어요 — 버스나 택시를 타세요" en="Too far to walk — take a bus or taxi" />
              </p>
            )}
            {goal.ferry && (
              <p className="flex items-start gap-1 font-semibold">
                <Ship size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <Bi
                  stacked
                  ko={`${goal.ko}는 섬이라 ${goal.ferry.ko}에서 배를 타요. 배 시간은 미리 확인하세요.`}
                  en={`${goal.en} is an island — take the ferry from ${goal.ferry.en}. Check ferry times in advance.`}
                />
              </p>
            )}
            <p className="text-xs text-night-muted">
              <Bi
                stacked
                ko="직선거리로 어림한 값이에요. 실제 길과 버스 번호는 지도에서 확인하세요."
                en="Estimated from straight-line distance. Check the actual route and bus numbers on a map."
              />
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <ActionButton primary href={googleTransitUrl(target, start)}>
            <Globe size={16} aria-hidden="true" />
            구글 지도 대중교통 길찾기 Google Maps transit (English)
          </ActionButton>
          <ActionButton href={naverWebSearchUrl(goal.ko)}>
            <MapPin size={16} aria-hidden="true" />
            네이버 지도 Naver Map (한국어 Korean)
          </ActionButton>
          <ActionButton href={naverAppRouteUrl(target, start)} newTab={false}>
            <Smartphone size={16} aria-hidden="true" />
            네이버 지도 앱 길찾기 Naver Map app
          </ActionButton>
        </div>
        <p className="text-xs text-night-muted">
          <Bi
            stacked
            ko="네이버 지도 웹은 한국어 화면만 있어요. 영어 안내는 구글 지도나, 언어를 English 로 바꾼 네이버 지도 앱(휴대폰에 앱이 있을 때만 열림)으로 보세요."
            en="Naver Map web is in Korean only. For English, use Google Maps or the Naver Map app set to English (opens only if the app is installed)."
          />
        </p>
      </section>

      <ShowCard
        label={VISITOR_COPY.showToDriver}
        koBig={target.ko}
        koLines={[`${target.ko}까지 가 주세요.`, goal.ferry ? `(${goal.ko} 가는 배를 타려고 해요)` : `(${goal.area})`]}
        lines={[
          `Please take me to ${target.en}.`,
          goal.ferry ? `(I'm taking the ferry to ${goal.en}.)` : `(${goal.areaEn})`,
          ...(!goal.ferry && goal.zh ? [goal.zh] : []),
        ]}
      />
    </div>
  );
}
