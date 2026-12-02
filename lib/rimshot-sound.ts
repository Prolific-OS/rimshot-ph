/** A synthesized rimshot: a cracked noise burst, the rim's ping and a short shell thump. */
let ctx: AudioContext | null = null;

export function playRimshot(intensity = 1) {
  if (typeof window === "undefined") return;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = 0.55 * intensity;
  out.connect(ctx.destination);

  // crack
  const len = Math.floor(ctx.sampleRate * 0.16);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 2300;
  band.Q.value = 0.9;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(1, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
  noise.connect(band).connect(ng).connect(out);
  noise.start(t);

  // rim ping
  const ping = ctx.createOscillator();
  ping.type = "triangle";
  ping.frequency.setValueAtTime(1780, t);
  ping.frequency.exponentialRampToValueAtTime(1500, t + 0.09);
  const pg = ctx.createGain();
  pg.gain.setValueAtTime(0.38, t);
  pg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  ping.connect(pg).connect(out);
  ping.start(t);
  ping.stop(t + 0.1);

  // shell
  const body = ctx.createOscillator();
  body.type = "sine";
  body.frequency.setValueAtTime(260, t);
  body.frequency.exponentialRampToValueAtTime(170, t + 0.14);
  const bg = ctx.createGain();
  bg.gain.setValueAtTime(0.6, t);
  bg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  body.connect(bg).connect(out);
  body.start(t);
  body.stop(t + 0.17);
}
