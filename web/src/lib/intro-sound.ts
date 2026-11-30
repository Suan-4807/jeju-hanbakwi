// 시작 화면의 "두-둥" 소리. 소리 파일 없이 브라우저의 Web Audio 로 직접 만듭니다.
// (다른 서비스의 시작 소리는 상표라 쓰지 않고, 낮은 북소리 두 번을 새로 만들었습니다.)
// 브라우저는 사람이 화면을 누른 뒤에만 소리를 내게 하므로, 반드시 버튼을 눌렀을 때 부릅니다.

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

export function playDudum() {
  try {
    const Ctx = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;

    // 북 한 번: 높은 음에서 낮은 음으로 빠르게 떨어지며 사라지는 소리
    const hit = (at: number, low: number, length: number, volume: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(low * 2.5, now + at);
      osc.frequency.exponentialRampToValueAtTime(low, now + at + 0.15);
      gain.gain.setValueAtTime(0.0001, now + at);
      gain.gain.exponentialRampToValueAtTime(volume, now + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + at);
      osc.stop(now + at + length + 0.05);
    };

    hit(0, 70, 0.45, 0.7); // 두
    hit(0.4, 52, 1.5, 0.9); // 둥
    window.setTimeout(() => void ctx.close(), 2500);
  } catch {
    // 소리를 못 내는 환경이어도 화면은 그대로 열립니다.
  }
}
