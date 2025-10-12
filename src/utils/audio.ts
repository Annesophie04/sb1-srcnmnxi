// === Testable helpers =======================================================
export const fadeInAudio = (
  el: HTMLAudioElement | null,
  duration = 2500,
  targetVolume = 1
) => {
  if (!el) return;
  const max = Math.max(0, Math.min(1, targetVolume));
  el.volume = 0;
  const steps = 20;
  const step = max / steps;
  const tick = duration / steps;
  const ramp = setInterval(() => {
    el.volume = Math.min(max, el.volume + step);
    if (el.volume >= max) clearInterval(ramp);
  }, tick);
};

export const fadeOutAudio = (el: HTMLAudioElement | null, duration = 800) => {
  if (!el) return Promise.resolve(null);
  return new Promise<void>((resolve) => {
    const start = Math.max(0, Math.min(1, el.volume));
    const steps = 16;
    const step = start / steps;
    const tick = duration / steps;
    const ramp = setInterval(() => {
      el.volume = Math.max(0, el.volume - step);
      if (el.volume <= 0.001) { clearInterval(ramp); el.volume = 0; resolve(); }
    }, tick);
  });
};