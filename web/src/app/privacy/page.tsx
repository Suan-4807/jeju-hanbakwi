"use client";

// 개인정보 처리방침. 내용은 lib/privacy.ts(= docs/privacy.md)에 있고, 고른 언어 먼저 · 한국어를 함께 보여 줍니다.
import { Bi } from "@/components/Bi";
import { POLICY, POLICY_VERSION } from "@/lib/privacy";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">
        <Bi ko="개인정보 처리방침" en="Privacy Policy" stacked />
      </h1>
      <p className="text-sm text-night-muted">
        <Bi ko={`시행일 ${POLICY_VERSION}`} en={`Effective ${POLICY_VERSION}`} />
      </p>
      {POLICY.map((s) => (
        <section key={s.title.ko} className="space-y-2">
          <h2 className="font-bold">
            <Bi ko={s.title.ko} en={s.title.en} stacked />
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm">
            {s.ko.map((line, i) => (
              <li key={i}>
                <Bi ko={line} en={s.en[i]} stacked />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <a href="/visitors" className="inline-block text-sm text-secondary underline">
        <Bi ko="돌아가기" en="Back" />
      </a>
    </div>
  );
}
