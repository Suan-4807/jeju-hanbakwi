"use client";

// 길찾기: 도착지(촬영지)와 출발지를 고르면 거리 · 걷는 시간을 어림하고,
// 구글 지도(영어) · 네이버 지도 · 카카오맵(웹은 한국어, 앱은 설정에 따라 영어), 택시 안내와 기사님께 보여 줄 한글 카드로 이어 줍니다.
import { Footprints, BusFront, Car, Globe, LocateFixed, MapPin, Ship, Smartphone } from "lucide-react";
import { Bi, Tr } from "@/components/Bi";
import { useT } from "@/hooks/useLang";
import { driverText, ferryRideText, ferryText, walkText } from "@/lib/i18n";
import { chipDark } from "@/components/ui";
import type { useRoute } from "@/hooks/useRoute";
import { VISITOR_COPY } from "@/lib/brand";
import { googleTransitUrl, kakaoAppRouteUrl, kakaoWebRouteUrl, naverAppRouteUrl, naverWebSearchUrl } from "@/lib/map-links";
import { showOf } from "@/lib/screen-places";
import { START_POINTS } from "@/lib/visitor-sample";
import { ActionButton } from "./LinkButton";
import { ShowCard } from "./ShowCard";

export function RouteSection({ route }: { route: ReturnType<typeof useRoute> }) {
  const { goal, target, start, advice, here } = route;
  const { t, lang } = useT(); // 길찾기 안내의 둘째 언어(이름 · 숫자가 들어가는 문장)

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section aria-label="출발지와 도착지 From and to" className="space-y-5 rounded-card bg-night-raised p-5">
        <label className="block space-y-2">
          <span className="text-xs font-bold text-night-muted"><Bi ko="도착지" en="To" /></span>
          <select
            value={goal.id}
            onChange={(e) => route.setGoalId(e.target.value)}
            className="w-full rounded-md border border-night-line bg-night px-4 py-2 text-sm text-night-text"
          >
            {route.places.map((p) => (
              <option key={p.id} value={p.id}>
                {t(p.en)} ({p.ko}) · {t(showOf(p).en)} ({showOf(p).ko})
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-2">
          <p className="text-xs font-bold text-night-muted"><Bi ko="출발지" en="From" /></p>
          <div className="flex flex-wrap gap-2">
            {START_POINTS.map((p) => (
              <button
                key={p.ko}
                type="button"
                className={chipDark(route.startKey === p.ko)}
                onClick={() => route.setStartKey(p.ko)}
              >
                <Tr en={p.en} /> ({p.ko})
              </button>
            ))}
            <button type="button" className={chipDark(route.startKey === "here")} onClick={route.locateMe}>
              <LocateFixed size={14} className="mr-1" aria-hidden="true" />
              <Bi ko="현재 위치" en="My location" />
            </button>
          </div>
          {route.startKey === "here" && here.status === "loading" && (
            <p className="text-sm text-night-muted"><Bi ko="현재 위치를 받는 중이에요…" en="Getting your location…" /></p>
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
                <Tr en={start.en} /> ({start.ko}) → <Tr en={target.en} /> ({target.ko})
                <br />
                <Bi ko="직선" en="Straight-line distance" /> <b>{advice.km}km</b>
              </p>
              {advice.way === "walk" ? (
                <p className="flex items-start gap-1 font-semibold text-secondary">
                  <Footprints size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <Bi
                    stacked
                    ko={`걸어서 약 ${advice.walkMin}분 — 걸어갈 만해요`}
                    en={walkText(advice.walkMin, lang)}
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
                    en={ferryText(t(goal.en), t(goal.ferry.en), lang)}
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
              <Bi ko="구글 지도 대중교통 길찾기" en="Google Maps transit" />
            </ActionButton>
            <ActionButton href={naverWebSearchUrl(goal.ko)}>
              <MapPin size={16} aria-hidden="true" />
              <Bi ko="네이버 지도" en="Naver Map (Korean)" />
            </ActionButton>
            <ActionButton href={naverAppRouteUrl(target, start)} newTab={false}>
              <Smartphone size={16} aria-hidden="true" />
              <Bi ko="네이버 지도 앱 길찾기" en="Naver Map app" />
            </ActionButton>
            <ActionButton href={kakaoWebRouteUrl(target, start)}>
              <MapPin size={16} aria-hidden="true" />
              <Bi ko="카카오맵 길찾기" en="KakaoMap (Korean)" />
            </ActionButton>
            <ActionButton href={kakaoAppRouteUrl(target, start)} newTab={false}>
              <Smartphone size={16} aria-hidden="true" />
              <Bi ko="카카오맵 앱 길찾기" en="KakaoMap app" />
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

        <div className="space-y-4 self-start">
          <ShowCard
            label={VISITOR_COPY.showToDriver}
            koBig={target.ko}
            koLines={[`${target.ko}까지 가 주세요.`, goal.ferry ? `(${goal.ko} 가는 배를 타려고 해요)` : `(${goal.area})`]}
            lines={[
              driverText(t(target.en), lang),
              goal.ferry ? ferryRideText(t(goal.en), lang) : `(${goal.areaEn})`,
              ...(!goal.ferry && goal.zh ? [goal.zh] : []),
            ]}
          />
        <div className="space-y-2 rounded-md bg-night p-4 text-sm">
          <p className="flex items-center gap-1 font-bold">
            <Car size={16} aria-hidden="true" />
            <Bi ko="택시 타는 법" en="How to take a taxi" />
          </p>
          <ul className="list-disc space-y-1 pl-5 text-night-muted">
            <li><Bi stacked ko="위 카드의 한글 문장을 운전기사에게 보여 주세요." en="Show the Korean card above to the driver." /></li>
            <li><Bi stacked ko="공항 · 항구 · 터미널에는 택시 승강장이 있어요. 줄 서 있는 택시를 타면 됩니다." en="Airports, ports and terminals have taxi stands. Just take the next taxi in line." /></li>
            <li><Bi stacked ko="도시 밖에서는 택시가 드물어요. 카카오 T 앱으로 부르거나 숙소에 호출을 부탁하세요." en="Taxis are scarce outside towns. Call one with the Kakao T app, or ask your hotel to call." /></li>
            <li><Bi stacked ko="미터기로 요금이 나와요. 내릴 때 운전기사에게 직접 내면 됩니다(카드 · 현금)." en="The fare runs on the meter. Pay the driver when you get off (card or cash)." /></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
