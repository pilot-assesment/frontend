export const memorySpeed = { min: 0.6, normal: 1, max: 1.4, step: 0.05 };

export function normaliseSpeed(value = memorySpeed.normal) {
  return Number.isFinite(value) ? Math.max(memorySpeed.min, Math.min(memorySpeed.max, value)) : memorySpeed.normal;
}

/** One utterance per digit keeps leading zeros and repeated digits audible. */
export function speakDigits(digits: string[], speed: number, done: () => void, failed: () => void) {
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const voice =
    voices.find((v) => v.lang.startsWith('en') && v.localService) ??
    voices.find((v) => v.lang.startsWith('en')) ??
    null;
  let index = 0,
    stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  function stop() {
    stopped = true;
    clearTimeout(timer);
    synth.cancel();
  }
  function next() {
    if (stopped) return;
    if (index === digits.length) {
      stopped = true;
      done();
      return;
    }
    const u = new SpeechSynthesisUtterance(digits[index++]);
    u.lang = 'en-GB';
    u.voice = voice;
    u.rate = speed;
    function fail() {
      if (stopped) return;
      stop();
      failed();
    }
    u.onerror = fail;
    u.onend = () => {
      if (stopped) return;
      clearTimeout(timer);
      if (index === digits.length) next();
      else timer = setTimeout(next, Math.round(300 / speed));
    };
    timer = setTimeout(fail, 30000);
    synth.speak(u);
  }
  synth.cancel();
  next();
  return stop;
}
