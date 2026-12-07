/* Entrance-only additions. Existing typography, timing and interior motion stay in site.js. */
(() => {
  const gate = document.querySelector("#gate");
  const waves = document.querySelector("#concert-waves");
  const toggle = document.querySelector("#concert-sound");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const asset = "assets/concert/";
  let muted = false;
  try { muted = localStorage.getItem("concert-muted") === "1"; } catch {}

  // Only a deliberate entrance click unlocks audio. Loading failures never block entry.
  const cueNames = ["impact-5", "impact-6", "impact-7", "impact-8", "impact-finale"];
  const bytes = Promise.all(cueNames.map(name =>
    fetch(asset + name + ".wav").then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)));
  let context, master, decoded, buffers = [], activated = false;
  const sources = new Set();
  const updateSound = () => {
    toggle.setAttribute("aria-pressed", String(!muted));
    toggle.setAttribute("aria-label", muted ? "효과음 켜기" : "효과음 끄기");
    if (master) master.gain.setTargetAtTime(muted || document.hidden ? 0 : 1, context.currentTime, 0.018);
  };
  async function unlock() {
    if (muted) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!context) {
        context = new Audio();
        master = context.createGain();
        master.gain.value = 1;
        // Guard overlapping tails while keeping each mastered impact at full level.
        const ceiling = context.createDynamicsCompressor();
        ceiling.threshold.value = -1;
        ceiling.knee.value = 0;
        ceiling.ratio.value = 20;
        ceiling.attack.value = 0.001;
        ceiling.release.value = 0.08;
        master.connect(ceiling).connect(context.destination);
        decoded = bytes.then(raw => Promise.all(raw.map(b => b ? context.decodeAudioData(b).catch(() => null) : null)))
          .then(result => { buffers = result; });
      }
      const resumed = context.resume();
      await Promise.race([Promise.all([resumed, decoded]), new Promise(resolve => setTimeout(resolve, 250))]);
      activated = true;
      toggle.dataset.audio = context.state;
      updateSound();
    } catch { /* Silent entrance remains fully functional. */ }
  }
  function play(index) {
    if (!activated || muted || document.hidden || context?.state !== "running" || !buffers[index]) return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffers[index];
    gain.gain.value = 1;
    source.connect(gain).connect(master);
    sources.add(source);
    source.onended = () => { sources.delete(source); source.disconnect(); gain.disconnect(); };
    source.start();
    toggle.dataset.lastCue = cueNames[index];
  }
  toggle.addEventListener("click", async () => {
    muted = !muted;
    try { localStorage.setItem("concert-muted", muted ? "1" : "0"); } catch {}
    updateSound();
    // Enabling the switch does not itself play a cue.
    if (!muted) await unlock();
  });
  document.addEventListener("visibilitychange", updateSound);
  updateSound();

  // A real transparent light-stick sprite, tinted once rather than filtered each frame.
  const lightstick = new Image(), sprites = [], halos = [];
  lightstick.decoding = "async";
  lightstick.onload = () => {
    for (const hue of [0, 45, 112, -55]) {
      const sprite = document.createElement("canvas");
      sprite.width = 128; sprite.height = 384;
      const s = sprite.getContext("2d");
      s.filter = `hue-rotate(${hue}deg)`;
      s.drawImage(lightstick, 0, 0, 128, 384);
      sprites.push(sprite);
      const halo = document.createElement("canvas"); halo.width = halo.height = 64;
      const h = halo.getContext("2d"), glow = h.createRadialGradient(32, 32, 0, 32, 32, 32);
      glow.addColorStop(0, `hsla(${194 + hue},100%,80%,.6)`);
      glow.addColorStop(.25, `hsla(${194 + hue},100%,68%,.2)`);
      glow.addColorStop(1, `hsla(${194 + hue},100%,65%,0)`);
      h.fillStyle = glow; h.fillRect(0, 0, 64, 64); halos.push(halo);
    }
    gate.dataset.crowd = "lightstick-asset";
  };
  lightstick.src = asset + "lightstick.webp";
  let crowd = [], dimensions = "", beatAt = -1e9, beatIndex = 0;
  const random = n => { const f = Math.sin(n * 127.1 + 311.7) * 43758.5453; return f - Math.floor(f); };
  function layout(w, h) {
    const key = `${w}:${h}`;
    if (key === dimensions) return;
    dimensions = key; crowd = [];
    for (let row = 0; row < 9; row++) {
      const depth = row / 8, perspective = depth * depth;
      const gap = 15 + perspective * (w < 600 ? 48 : 65);
      for (let x = -gap, column = 0; x < w + gap; x += gap, column++) {
        const seed = row * 177 + column, j = random(seed);
        crowd.push({
          x: x + (j - .5) * gap * .85 + (row % 2) * gap / 2,
          y: h * (.665 + perspective * .43) + (random(seed + 12) - .5) * (8 + perspective * 32),
          height: (11 + perspective * Math.min(135, h * .145)) * (.8 + j * .4),
          depth, phase: j * Math.PI * 2 + row * .65,
          speed: 1.35 + random(seed + 5) * .65,
          variant: j < .72 ? 0 : j < .88 ? 1 : j < .97 ? 2 : 3
        });
      }
    }
  }
  function drawCrowd(ctx, now, surge) {
    if (!sprites.length) return false;
    const w = ctx.canvas.width, h = ctx.canvas.height, time = calm ? 0 : now / 1000;
    layout(w, h);
    const hit = calm ? 0 : Math.max(0, 1 - (now - beatAt) / 500);
    ctx.clearRect(0, 0, w, h);
    for (const fan of crowd) {
      const sway = Math.sin(time * fan.speed + fan.phase);
      const bounce = Math.sin(time * 1.8 + fan.phase);
      const size = fan.height, width = size / 3;
      const variant = surge && hit > .15 && fan.depth < .65 ? beatIndex % 4 : fan.variant;
      ctx.save();
      ctx.translate(fan.x, fan.y - bounce * (2 + fan.depth * 8) - hit * fan.depth * 15);
      ctx.rotate(sway * (.12 + fan.depth * .32) * (1 + surge * .2));
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = .3 + fan.depth * .4 + hit * .15;
      const haloSize = width * 3.2;
      ctx.drawImage(halos[variant], -haloSize / 2, -size * .83 - haloSize / 2, haloSize, haloSize);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = .2 + fan.depth * .65;
      ctx.drawImage(sprites[variant], -width / 2, -size, width, size);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    return true;
  }

  function ripple(color, strong = false) {
    if (calm) return;
    const ring = document.createElement("i");
    ring.className = "concert-wave" + (strong ? " final" : "");
    ring.style.setProperty("--wave-color", color);
    waves.append(ring);
    ring.addEventListener("animationend", () => ring.remove(), { once: true });
  }
  window.MangdolConcert = {
    unlock, drawCrowd,
    beat(index, color) {
      beatAt = performance.now(); beatIndex = index;
      ripple(color);
      play(index);
    },
    reveal() {
      ripple("#b6e7ff", true);
      play(4);
    }
  };
})();
