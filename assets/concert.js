/* Concert entrance and background music. Existing typography and interior motion stay in site.js. */
(() => {
  const gate = document.querySelector("#gate");
  const waves = document.querySelector("#concert-waves");
  const toggle = document.querySelector("#concert-sound");
  const music = document.querySelector("#concert-track");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const asset = "assets/concert/";
  const effectVolume = 0.7;
  let muted = false;
  try { muted = localStorage.getItem("concert-muted") === "1"; } catch {}

  // Only a deliberate entrance click unlocks audio. Loading failures never block entry.
  const cueNames = ["impact-5", "impact-6", "impact-7", "impact-8", "impact-finale"];
  const bytes = Promise.all(cueNames.map(name =>
    fetch(asset + name + ".wav").then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)));
  let context, master, musicGain, decoded, buffers = [], activated = false, entered = false, resumeMusic = false;
  const sources = new Set();
  const musicUI = () => {
    const playing = entered && !music.paused && !muted;
    toggle.dataset.music = playing ? "playing" : "paused";
    toggle.setAttribute("aria-pressed", String(entered ? playing : !muted));
    toggle.setAttribute("aria-label", entered ? (playing ? "Half Beat 일시정지" : "Half Beat 재생") : (muted ? "소리 켜기" : "소리 끄기"));
  };
  function musicLevel(value, duration = .15) {
    if (!musicGain) return;
    const now = context.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(musicGain.gain.value, now);
    musicGain.gain.linearRampToValueAtTime(value, now + duration);
  }
  function startMusic(fromBeginning = false) {
    if (!entered || muted || document.hidden || !musicGain) return;
    context.resume().catch(() => {});
    if (fromBeginning) {
      try { music.currentTime = 0; } catch {}
      musicLevel(0, .001);
    }
    music.play().then(() => {
      if (muted || document.hidden) return music.pause();
      musicLevel(1, fromBeginning ? .9 : .22);
      musicUI();
    }).catch(musicUI);
  }
  const updateSound = () => {
    if (master) master.gain.setTargetAtTime(muted || document.hidden ? 0 : effectVolume, context.currentTime, 0.018);
    musicUI();
  };
  async function unlock() {
    if (muted) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!context) {
        context = new Audio();
        master = context.createGain();
        master.gain.value = effectVolume;
        // Guard overlapping tails while keeping each mastered impact at full level.
        const ceiling = context.createDynamicsCompressor();
        ceiling.threshold.value = -1;
        ceiling.knee.value = 0;
        ceiling.ratio.value = 20;
        ceiling.attack.value = 0.001;
        ceiling.release.value = 0.08;
        master.connect(ceiling).connect(context.destination);
        musicGain = context.createGain();
        musicGain.gain.value = 0;
        context.createMediaElementSource(music).connect(musicGain).connect(ceiling);
        decoded = bytes.then(raw => Promise.all(raw.map(b => b ? context.decodeAudioData(b).catch(() => null) : null)))
          .then(result => { buffers = result; });
      }
      const resumed = context.resume();
      // Prime playback within the entrance gesture for mobile browsers; countdown stays audible alone.
      music.play().then(() => { if (muted || document.hidden) music.pause(); }).catch(() => {});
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
    muted = entered && music.paused && !muted ? false : !muted;
    try { localStorage.setItem("concert-muted", muted ? "1" : "0"); } catch {}
    resumeMusic = false;
    if (muted) { music.pause(); musicLevel(0); }
    updateSound();
    if (!muted) { await unlock(); startMusic(); }
  });
  for (const event of ["playing", "pause", "ended", "error"]) music.addEventListener(event, musicUI);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      resumeMusic = entered && !muted && !music.paused;
      music.pause(); musicLevel(0);
    } else if (resumeMusic) { resumeMusic = false; startMusic(); }
    updateSound();
  });
  updateSound();

  // A real transparent light-stick sprite, tinted once rather than filtered each frame.
  const lightstick = new Image(), sprites = [], halos = [];
  lightstick.decoding = "async";
  lightstick.onload = () => {
    for (const hue of [0, 45, 90, -12]) {
      const sprite = document.createElement("canvas");
      sprite.width = 128; sprite.height = 384;
      const s = sprite.getContext("2d");
      s.filter = `hue-rotate(${hue}deg)`;
      s.drawImage(lightstick, 0, 0, 128, 384);
      s.filter = "none";
      // Only the globe emits light. The handle falls into the same shadow as the audience.
      s.globalCompositeOperation = "multiply";
      const shade = s.createLinearGradient(0, 0, 0, 384);
      shade.addColorStop(0, "#fff"); shade.addColorStop(.28, "#eff7ff");
      shade.addColorStop(.4, "#48536a"); shade.addColorStop(.65, "#151e30");
      shade.addColorStop(1, "#080e1c"); s.fillStyle = shade; s.fillRect(0, 0, 128, 384);
      s.globalCompositeOperation = "destination-in";
      s.drawImage(lightstick, 0, 0, 128, 384);
      const mask = s.createLinearGradient(0, 0, 0, 384);
      mask.addColorStop(0, "#fff"); mask.addColorStop(.32, "#fff");
      mask.addColorStop(.6, "#ffffff88"); mask.addColorStop(1, "#ffffff0d");
      s.fillStyle = mask; s.fillRect(0, 0, 128, 384);
      sprites.push(sprite);
      const halo = document.createElement("canvas"); halo.width = halo.height = 64;
      const h = halo.getContext("2d"), glow = h.createRadialGradient(32, 32, 0, 32, 32, 32);
      glow.addColorStop(0, `hsla(${194 + hue},100%,80%,.6)`);
      glow.addColorStop(.25, `hsla(${194 + hue},100%,68%,.2)`);
      glow.addColorStop(1, `hsla(${194 + hue},100%,65%,0)`);
      h.fillStyle = glow; h.fillRect(0, 0, 64, 64); halos.push(halo);
    }
    gate.dataset.crowd = "integrated-audience";
  };
  lightstick.src = asset + "lightstick.webp";
  let crowd = [], dimensions = "", beatAt = -1e9, beatIndex = 0;
  const balcony = document.createElement("canvas");
  const random = n => { const f = Math.sin(n * 127.1 + 311.7) * 43758.5453; return f - Math.floor(f); };
  function layout(w, h) {
    const key = `${w}:${h}`;
    if (key === dimensions) return;
    dimensions = key; crowd = [];
    balcony.width = w; balcony.height = h;
    const b = balcony.getContext("2d");
    const audienceShade = b.createLinearGradient(0, h * .51, 0, h);
    audienceShade.addColorStop(0, "#03071600");
    audienceShade.addColorStop(.38, "#03071638");
    audienceShade.addColorStop(.8, "#030716b8");
    audienceShade.addColorStop(1, "#030716ed");
    b.fillStyle = audienceShade; b.fillRect(0, 0, w, h);
    for (let tier = 0; tier < 3; tier++) {
      b.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const u = (x / w - .5) * 2;
        const y = h * (.51 + tier * .043 + .115 * (1 - u * u));
        if (!x) b.moveTo(x, y); else b.lineTo(x, y);
      }
      b.strokeStyle = `rgba(100,165,216,${.065 - tier * .012})`;
      b.lineWidth = 1; b.stroke();
      for (let x = 4; x < w; x += 7) {
        const u = (x / w - .5) * 2, r = random(x + tier * 933);
        const y = h * (.51 + tier * .043 + .115 * (1 - u * u));
        b.fillStyle = `rgba(128,193,238,${.08 + r * .15})`;
        b.fillRect(x, y + r * 3, 1, 1);
      }
    }
    for (let row = 0; row < 10; row++) {
      const depth = (row + .5) / 10, perspective = Math.pow(depth, 2.1);
      const gap = 12 + perspective * (w < 600 ? 40 : 63);
      for (let x = -gap, column = 0; x < w + gap; column++) {
        const seed = row * 227 + column * 7, j = random(seed);
        x += gap * (.65 + random(seed + 3) * .7);
        const edge = Math.abs(x / w - .5) * 2;
        crowd.push({
          x, y: h * (.66 - Math.pow(edge, 1.8) * .105 + perspective * .47) + (random(seed + 12) - .5) * (12 + perspective * 45),
          height: (7 + perspective * Math.min(146, h * .2)) * (.68 + random(seed + 2) * .62),
          depth, phase: j * Math.PI * 2, phase2: random(seed + 8) * Math.PI * 2,
          speed: 1.15 + random(seed + 5) * 1.1,
          reach: .65 + random(seed + 16) * .6, lean: (random(seed + 15) - .5) * .16,
          side: random(seed + 19) > .5 ? 1 : -1, response: random(seed + 11) * 100,
          brightness: .65 + random(seed + 4) * .35,
          variant: j < .78 ? 0 : j < .9 ? 1 : j < .99 ? 3 : 2
        });
      }
    }
  }
  function drawCrowd(ctx, now, surge) {
    if (!sprites.length) return false;
    const w = ctx.canvas.width, h = ctx.canvas.height, time = calm ? 0 : now / 1000;
    layout(w, h);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(balcony, 0, 0);
    // Sparse haze catches the moving light; it is not an independent star field.
    for (let i = 0; i < 18; i++) {
      const x = random(i + 700) * w + Math.sin(time * .12 + i) * 12;
      const y = h * (.18 + random(i + 800) * .51) - Math.sin(time * .15 + i) * 8;
      ctx.fillStyle = `rgba(172,211,240,${.045 + random(i + 900) * .08})`;
      ctx.beginPath(); ctx.arc(x, y, .5 + random(i + 1000) * .65, 0, Math.PI * 2); ctx.fill();
    }
    for (const fan of crowd) {
      const age = now - beatAt - fan.response;
      const hit = calm || age < 0 ? 0 : (1 - Math.exp(-age / 30)) * Math.exp(-age / 210);
      const sway = Math.sin(time * fan.speed + fan.phase) * .74 + Math.sin(time * fan.speed * .53 + fan.phase2) * .26;
      const shoulder = Math.sin(time * .62 + fan.phase2);
      const lift = Math.pow((Math.sin(time * .78 + fan.phase2) + 1) / 2, 5);
      const size = fan.height, width = size / 3 * (.86 + .14 * Math.cos(time * .7 + fan.phase));
      const baseX = fan.x + shoulder * size * .035;
      const handX = baseX + sway * size * .065;
      const handY = fan.y - (calm ? 0 : (lift * size * .11 * fan.reach + hit * size * .13));
      const variant = fan.variant;
      if (fan.depth > .43) {
        // Dark heads, shoulders and bent arms anchor each light to a person.
        const r = size * .105, headX = baseX + fan.side * size * .23, headY = fan.y + size * .22;
        ctx.globalAlpha = .2 + fan.depth * .25;
        ctx.fillStyle = "#030716";
        ctx.beginPath(); ctx.ellipse(headX, headY, r * .83, r * 1.1, fan.lean, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(headX - r * 2.5, h + 1);
        ctx.lineTo(headX - r * 2.5, headY + r * 3);
        ctx.bezierCurveTo(headX - r * 2.6, headY + r * 1.4, headX - r, headY + r, headX, headY + r);
        ctx.bezierCurveTo(headX + r * 1.8, headY + r, headX + r * 2.6, headY + r * 2, headX + r * 2.8, headY + r * 3);
        ctx.lineTo(headX + r * 2.8, h + 1); ctx.fill();
        ctx.strokeStyle = "#040918"; ctx.lineWidth = Math.max(1, size * .045); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(headX - fan.side * r, headY + r * 1.7);
        ctx.quadraticCurveTo(handX + fan.side * size * .1, handY + size * .28, handX, handY); ctx.stroke();
      }
      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(fan.lean + sway * (.1 + fan.depth * .27) * fan.reach * (1 + surge * .12));
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = (.18 + fan.depth * .25 + hit * .18) * fan.brightness;
      const haloSize = width * 3.5;
      ctx.drawImage(halos[variant], -haloSize / 2, -size * .83 - haloSize / 2, haloSize, haloSize);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = (.32 + fan.depth * .44 + hit * .14) * fan.brightness;
      ctx.drawImage(sprites[variant], -width / 2, -size, width, size);
      if (fan.depth > .65) {
        ctx.globalAlpha = .8; ctx.fillStyle = "#060b1b";
        ctx.beginPath(); ctx.ellipse(0, -size * .025, size * .023, size * .036, -.25, 0, Math.PI * 2); ctx.fill();
      }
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
      entered = true;
      startMusic(true);
      musicUI();
    }
  };
})();
