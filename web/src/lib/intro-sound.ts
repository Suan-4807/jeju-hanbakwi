// 시작 화면의 "두-둥" 소리. 소리 파일 없이 코드로 직접 만듭니다.
// (다른 서비스의 시작 소리는 상표라 쓰지 않고, 낮은 북소리 두 번을 새로 만들었습니다.)
//
// 왜 WAV 를 만들어 <audio> 로 재생하나요?
//   아이폰 사파리는 Web Audio(AudioContext)의 소리를 "무음 스위치"가 켜져 있으면 막고, 컨텍스트도 따로 깨워야 합니다.
//   <audio> 요소로 재생하는 소리는 무음 스위치와 상관없이 나고, 버튼을 누른 순간에 play() 하면 허용됩니다.
//   그래서 북소리를 숫자로 계산해 WAV 로 만든 뒤 <audio> 로 틀고, 그게 막히면 예전 방식(Web Audio)으로 한 번 더 시도합니다.
// 브라우저는 사람이 화면을 누른 뒤에만 소리를 내게 하므로, 반드시 버튼을 눌렀을 때 부릅니다.

const RATE = 22050;
const SECONDS = 2;

/** 북 한 번: 높은 음에서 낮은 음으로 빠르게 떨어지며 사라지는 소리를 samples 에 더합니다. */
function addHit(samples: Float32Array, at: number, low: number, length: number, volume: number) {
  const start = Math.floor(at * RATE);
  const n = Math.floor(length * RATE);
  let phase = 0;
  for (let i = 0; i < n && start + i < samples.length; i++) {
    const t = i / RATE;
    // 처음 0.15초 동안 low*2.5 → low 로 지수적으로 내려옴
    const freq = t < 0.15 ? low * 2.5 * Math.pow(1 / 2.5, t / 0.15) : low;
    phase += (2 * Math.PI * freq) / RATE;
    const attack = Math.min(1, t / 0.02);
    const decay = Math.exp((-6.9 * t) / length); // length 초 뒤 약 0.001
    samples[start + i] += Math.sin(phase) * volume * attack * decay;
  }
}

/** "두-둥" 을 16비트 모노 WAV 파일 내용으로 만듭니다(테스트에서 모양을 확인할 수 있게 따로 둠). */
export function dudumWav(): Uint8Array {
  const samples = new Float32Array(RATE * SECONDS);
  addHit(samples, 0, 70, 0.45, 0.7); // 두
  addHit(samples, 0.4, 52, 1.5, 0.9); // 둥
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // 모노
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((v, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return bytes;
}

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

/** 예전 방식: Web Audio 로 직접 소리를 냅니다(<audio> 가 막혔을 때만). */
function playWithWebAudio() {
  try {
    const Ctx = window.AudioContext ?? (window as WindowWithWebkit).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    void ctx.resume(); // 아이폰 사파리는 만든 뒤에 깨워야 소리가 납니다
    const now = ctx.currentTime;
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
    hit(0, 70, 0.45, 0.7);
    hit(0.4, 52, 1.5, 0.9);
    window.setTimeout(() => void ctx.close(), 2500);
  } catch {
    // 소리를 못 내는 환경이어도 화면은 그대로 열립니다.
  }
}

export function playDudum() {
  try {
    // iOS 17.4+ : 무음 스위치와 상관없이 "재생" 소리로 취급
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = "playback";

    const url = URL.createObjectURL(new Blob([dudumWav() as BlobPart], { type: "audio/wav" }));
    const audio = new Audio(url);
    audio.volume = 1;
    audio.addEventListener("ended", () => URL.revokeObjectURL(url));
    const p = audio.play();
    if (p) p.catch(() => playWithWebAudio());
  } catch {
    playWithWebAudio();
  }
}
