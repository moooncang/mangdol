/* 「망돌의 프로듀서」 소개 사이트 — 동작. 글과 그림은 data.js에서 고친다 */
(() => {
  const D = 망돌, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const src = k => D.그림경로 + k + ".webp";
  const pos = k => `object-position:${D.초점[k] ?? 50}% 30%`;
  const img = (k, cls = "") => `<img class="${cls}" src="${src(k)}" style="${pos(k)}" alt="" loading="lazy" draggable="false">`;
  const el = (tag, html, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const 멤버 = Object.fromEntries(D.멤버.map(m => [m.코드, m]));

  /* 글 채우기 */
  $$("[data-t]").forEach(e => e.textContent = e.dataset.t.split(".").reduce((o, k) => o[k], D));
  $$("[data-crack]").forEach(a => a.href = D.크랙주소);

  /* 엔터 이름: 방문자가 지으면 사이트 전체가 바뀐다 */
  const 간판 = name => {
    $$("[data-ent]").forEach(e => e.textContent = name);
    $$("[data-handle]").forEach(e => e.textContent = "@" + name.replace(/\s+/g, "_") + "_official");
  };
  let ent = D.기본엔터명;
  try { ent = localStorage.getItem("ent") || ent; } catch {}
  $("#naming").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#ent").value.trim(); if (!v) return;
    ent = v; try { localStorage.setItem("ent", v); } catch {}
    간판(v); burst(innerWidth / 2, innerHeight * .45, 26); $("#ent").value = ""; $("#ent").blur();
  });

  /* 글자 쪼개기 */
  const chars = (e, text) => {
    let i = 0;
    e.innerHTML = text.split(" ").map(w => `<span class="w">${[...w].map(c => `<span style="--i:${i++}">${c}</span>`).join("")}</span>`).join(" ");
  };
  const t = $("#title"); let ti = 0;
  t.innerHTML = [...D.제목].map(c => c === " " ? `<span class="sp"></span>` : `<span style="--i:${ti++}"${"망돌".includes(c) ? ' class="hl"' : ""}>${c}</span>`).join("");
  $$(".split").forEach(e => chars(e, e.textContent));

  /* ── 메인: 무대. 멤버 한 명이 화면을 채우고 차례로 바뀐다 ── */
  const hero = $("#hero"), kv = $(".kv"), plate = $(".plate"), big = $(".bigname"), picker = $(".picker"), HM = D.메인;
  let mi = -1, auto = false, mc = D.멤버[0].색;
  kv.innerHTML = D.멤버.map(m => `<figure><img src="${src(HM.그림[m.코드])}" alt="" draggable="false"></figure>`).join("") + `<i class="sweep"></i>`;
  picker.innerHTML = D.멤버.map((m, i) => `<button type="button" data-i="${i}" style="--c:${m.색}" aria-pressed="false" aria-label="${m.이름}"><span class="th"><img src="${src(HM.그림[m.코드])}" alt="" draggable="false"></span><b>${m.이름}</b><i></i></button>`).join("");
  $(".beams").innerHTML = [6, 23, 41, 58, 76, 94].map((x, i) => `<i style="--x:${x}%;--a:${-15 + i * 3}deg;--b:${9 + (i % 3) * 5}deg;--t:${5 + i * .9}s;--dl:${-i * 1.3}s;--o:${.34 + (i % 2) * .2}"></i>`).join("");
  $(".twinkle").innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="--x:${i % 3 ? Math.random() * 42 : 88 + Math.random() * 11}%;--y:${Math.random() * 100}%;--s:${.6 + Math.random() * 1.2}rem;--t:${1.8 + Math.random() * 3}s;--dl:${-Math.random() * 5}s">✦</i>`).join("");
  const figs = $$("figure", kv), tabs = $$("button", picker);
  /* 그림이 잘릴 때 얼굴이 가운데 오도록 맞춘다 (얼굴 위치는 data.js 메인.얼굴) */
  const aim = (im, f, zoom) => {
    const r = im.parentNode.getBoundingClientRect(); if (!r.height) return;
    const b = Math.min(1, r.width / r.height / HM.비율), p = b < 1 ? Math.max(0, Math.min(1, (f[0] / 100 - b / 2) / (1 - b))) : .5;
    im.style.objectPosition = `${p * 100}% 30%`; if (zoom) im.style.transformOrigin = `50% ${f[1]}%`;
  };
  const place = () => D.멤버.forEach((m, i) => { const f = HM.얼굴[m.코드]; aim($("img", figs[i]), f); aim($("img", tabs[i]), f, true); });
  place(); addEventListener("resize", place);
  const stage = (i, burst) => {
    i = (i + D.멤버.length) % D.멤버.length; if (i === mi) return;
    const m = D.멤버[i], old = figs[mi]; mi = i; mc = m.색; hero.style.setProperty("--mc", m.색);
    figs.forEach(f => f.classList.remove("off")); if (old) { old.classList.remove("on"); old.classList.add("off"); }
    figs[i].classList.add("on");
    tabs.forEach((b, j) => { b.setAttribute("aria-pressed", j === i); b.classList.remove("run"); });
    void tabs[i].offsetWidth; if (auto) tabs[i].classList.add("run");
    plate.innerHTML = `<small><b>0${i + 1}</b> / 0${D.멤버.length}</small><strong>${m.이름}</strong><span>${m.자리} · ${m.출신}</span><em>#${m.꼬리표}</em><button type="button">${HM.보기}</button>`;
    plate.classList.remove("swap"); void plate.offsetWidth; plate.classList.add("swap");
    big.innerHTML = [...m.영문].map((c, k) => `<span style="--i:${k}">${c}</span>`).join("");
    const sw = $(".sweep", kv); sw.classList.remove("run"); void sw.offsetWidth; sw.classList.add("run");
    seaTurn(m.색);
    if (burst && !calm) { const r = plate.getBoundingClientRect(), h = hero.getBoundingClientRect(); popAt(r.left + r.width / 2 - h.left, r.top + r.height / 3 - h.top, 34); }
  };
  picker.addEventListener("animationend", e => { if (e.animationName === "prog") stage(mi + 1, true); });
  tabs.forEach((b, i) => b.addEventListener("click", () => stage(i, true)));
  plate.addEventListener("click", e => { if (e.target.closest("button")) openDetail(D.멤버[mi], e); });
  [picker, plate].forEach(n => { n.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hero.classList.add("hold"); }); n.addEventListener("pointerleave", () => hero.classList.remove("hold")); });
  let swx = 0, swy = 0;
  hero.addEventListener("touchstart", e => { swx = e.touches[0].clientX; swy = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - swx, dy = e.changedTouches[0].clientY - swy; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest("form")) stage(mi + (dx < 0 ? 1 : -1), true); }, { passive: true });

  /* 응원봉 바다: 멤버가 바뀌면 가운데서부터 그 멤버 색으로 번지고, 마우스가 지나가는 자리가 솟는다 */
  const st = $("#sticks"), sc = st.getContext("2d"); let stw = 1, sth = 1, sd = 1, seaFrom = [140, 174, 255], seaTo = seaFrom, turnAt = -1e9, mxs = -9999;
  const tint = hex => [1, 3, 5].map(k => { const v = parseInt(hex.slice(k, k + 2), 16); return v + (255 - v) * .22; });
  function seaTurn(hex) { seaFrom = seaTo; seaTo = tint(hex); turnAt = performance.now(); }
  const stFit = () => { sd = Math.min(devicePixelRatio || 1, 2); stw = st.width = st.clientWidth * sd; sth = st.height = st.clientHeight * sd; };
  const seaDraw = now => {
    const w = stw, h = sth, t = now / 1000, age = (now - turnAt) / 1000, kick = Math.max(0, 1 - age / 1.1), rows = w < 700 * sd ? 7 : 9;
    sc.clearRect(0, 0, w, h); sc.globalCompositeOperation = "lighter"; sc.lineCap = "round";
    for (let r = 0, n = 0; r < rows; r++) {
      const z = r / (rows - 1), y0 = h * (.24 + z * .84), gap = (12 + z * 30) * sd, size = (.9 + z * 2.5) * sd;
      for (let x = (r % 2) * gap / 2 - gap; x < w + gap; x += gap, n++) {
        const q = Math.sin(n * 12.9898) * 43758.5453, j = q - Math.floor(q), x1 = x + (j - .5) * gap * .8;
        const ph = x1 * .011 / sd + r * .8 + j, s = Math.sin(t * 2.6 + ph), k = Math.max(0, Math.min(1, age * 1.5 - Math.abs(x1 - w * .5) / w * 1.5)), near = Math.exp(-(((x1 - mxs) / (150 * sd)) ** 2));
        const y = y0 - Math.abs(s) * (7 + z * 20) * sd * (1 + kick * 1.4 + near * 1.7), xx = x1 + s * (3 + z * 9) * sd, len = size * (2.4 + j * 2), lean = s * size * 1.8, wh = n % 6 === 0 ? .65 : 0;
        const c = [0, 1, 2].map(i => { const v = seaFrom[i] + (seaTo[i] - seaFrom[i]) * k; return (v + (255 - v) * wh) | 0; });
        sc.strokeStyle = `rgba(${c},${.35 + z * .6})`;
        sc.globalAlpha = .17; sc.lineWidth = size * 4.4; sc.beginPath(); sc.moveTo(xx, y); sc.lineTo(xx + lean, y - len); sc.stroke();
        sc.globalAlpha = 1; sc.lineWidth = size * 1.2; sc.beginPath(); sc.moveTo(xx, y); sc.lineTo(xx + lean, y - len); sc.stroke();
      }
    }
  };

  /* 파티클: 하트·별·꽃가루·방울. 마우스를 피하고, 누르면 터진다 */
  const cf = $("#confetti"), cx = cf.getContext("2d"); let bits = [], pops = [], cw = 1, ch = 1, dpr = 1, heroOn = false, hx = -999, hy = -999;
  const colors = ["#6fd3ff", "#ff8fc4", "#ffd34d", "#b79bff", "#5b8cff", "#35d98a", "#ff4f9a"];
  const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); cw = cf.width = cf.clientWidth * dpr; ch = cf.height = cf.clientHeight * dpr; };
  const kinds = ["heart", "star", "rib", "rib", "dot", "dot"];
  const bit = top => { const k = kinds[Math.random() * kinds.length | 0], up = k === "heart";
    return { k, up, x: Math.random() * cw, y: top ? (up ? ch + 30 : -30) : Math.random() * ch, s: (4 + Math.random() * 8) * dpr,
      vy: (up ? -(.3 + Math.random() * .9) : .5 + Math.random() * 1.6) * dpr, vx: (Math.random() - .5) * .6 * dpr, a: Math.random() * 6.3, va: (Math.random() - .5) * .08, c: colors[Math.random() * colors.length | 0], m: Math.random() < .4, o: .55 + Math.random() * .4 }; };
  const shape = b => {
    const s = b.s;
    if (b.k === "heart") { cx.beginPath(); cx.moveTo(0, s * .35); cx.bezierCurveTo(-s * 1.1, -s * .35, -s * .55, -s * 1.15, 0, -s * .45); cx.bezierCurveTo(s * .55, -s * 1.15, s * 1.1, -s * .35, 0, s * .35); cx.fill(); }
    else if (b.k === "star") { cx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .38 : s; cx.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } cx.fill(); }
    else if (b.k === "dot") { cx.beginPath(); cx.arc(0, 0, s * .45, 0, 6.3); cx.fill(); }
    else { const h = s * Math.abs(Math.cos(b.a * 2)) + 1; cx.fillRect(-s * .6, -h / 2, s * 1.2, h); }
  };
  const rain = () => {
    seaDraw(performance.now()); cx.clearRect(0, 0, cw, ch);
    for (const b of bits) {
      const dx = b.x - hx, dy = b.y - hy, d2 = dx * dx + dy * dy, R = 130 * dpr;
      if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 5 * dpr; b.x += dx / d * f; b.y += dy / d * f; }
      b.y += b.vy; b.x += b.vx + Math.sin(b.a) * .7 * dpr; b.a += b.va;
      if (b.y > ch + 40 || b.y < -40) Object.assign(b, bit(true));
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.k === "heart" ? Math.sin(b.a) * .4 : b.a); cx.fillStyle = b.m ? mc : b.c; cx.globalAlpha = b.o; shape(b); cx.restore();
    }
    for (const b of pops) {
      b.x += b.vx; b.y += b.vy; b.vy += .18 * dpr; b.a += b.va; b.life -= .016;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.globalAlpha = Math.max(0, b.life); shape(b); cx.restore();
    }
    pops = pops.filter(b => b.life > 0);
    if (heroOn) requestAnimationFrame(rain);
  };
  const popAt = (x, y, n = 26) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (2 + Math.random() * 7) * dpr; pops.push({ k: ["heart", "star", "rib"][i % 3], x: x * dpr, y: y * dpr, s: (4 + Math.random() * 7) * dpr, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3 * dpr, a, va: (Math.random() - .5) * .3, c: i % 2 ? mc : colors[i % colors.length], life: 1 }); } };
  if (!calm) {
    new IntersectionObserver(([e]) => { const was = heroOn; heroOn = e.isIntersecting; hero.classList.toggle("away", !heroOn); if (heroOn && !was) { fit(); stFit(); if (!bits.length) bits = Array.from({ length: innerWidth < 700 ? 80 : 170 }, () => bit()); rain(); } }).observe($("#hero"));
    $("#hero").addEventListener("pointermove", e => { const r = cf.getBoundingClientRect(); hx = (e.clientX - r.left) * dpr; hy = (e.clientY - r.top) * dpr; mxs = (e.clientX - r.left) * sd; });
    $("#hero").addEventListener("pointerleave", () => { hx = hy = -999; mxs = -9999; });
    $("#hero").addEventListener("pointerdown", e => { const r = cf.getBoundingClientRect(); popAt(e.clientX - r.left, e.clientY - r.top); });
  }
  addEventListener("resize", () => { fit(); stFit(); });

  /* ── 성적표 ── */
  $(".nums").innerHTML = D.성적표.map(n => `<li class="rv"><small>${n.이름}</small><b data-n="${n.값}">0</b><em>${n.단위}</em></li>`).join("");
  $(".stamp").textContent = D.도장;
  const countUp = (e, to, ms = 1400) => { const t0 = performance.now(); const f = now => { const p = Math.min(1, (now - t0) / ms); e.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))).toLocaleString(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  /* ── 아티스트 ── */
  const cards = $(".cards"); cards.dataset.wear = "off";
  cards.innerHTML = D.멤버.map((m, i) => `<button type="button" class="card rv" data-code="${m.코드}" style="--c:${m.색};--d:${i * .1}s">
    ${img(m.코드 + "_1", "off")}${img(m.코드 + "_43", "on")}
    <span class="tag">#${m.꼬리표}</span><span class="no">0${i + 1}</span>
    <span class="name"><small>${m.영문}</small><b>${m.이름}</b><span>${m.자리} · ${m.출신}</span><q>“${m.대사}”</q></span></button>`).join("");
  $$(".switch button").forEach(b => b.addEventListener("click", () => {
    $$(".switch button").forEach(x => x.setAttribute("aria-pressed", x === b)); cards.dataset.wear = b.dataset.wear;
  }));
  $$(".card").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--ry", (x - .5) * 16 + "deg"); c.style.setProperty("--rx", (.5 - y) * 12 + "deg");
      c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
    });
    c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    c.addEventListener("click", e => openDetail(멤버[c.dataset.code], e));
  });

  /* 상세 */
  const dt = $("#detail"); let typing;
  const show = (m, n, label) => {
    const k = m.코드 + "_" + n, old = $(".pic img", dt), nu = old.cloneNode();
    nu.src = src(k); nu.style.cssText = pos(k); old.replaceWith(nu);
    $(".cap", dt).textContent = label;
    $$(".thumbs button", dt).forEach(b => b.setAttribute("aria-pressed", b.dataset.n == n));
  };
  function openDetail(m, e) {
    dt.style.setProperty("--c", m.색); dt.style.setProperty("--x", e.clientX + "px"); dt.style.setProperty("--y", e.clientY + "px");
    $(".en", dt).textContent = m.영문; $("h3", dt).textContent = m.이름;
    $(".pos", dt).textContent = `${m.자리} · ${m.나이}세 · ${m.출신}`;
    $(".bio", dt).textContent = m.소개;
    $("dl", dt).innerHTML = [[D.프로필항목[0], m.강점], [D.프로필항목[1], m.결함], [D.프로필항목[2], m.숙소]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
    $(".thumbs", dt).innerHTML = m.갤러리.map(([n, l]) => `<button type="button" data-n="${n}" title="${l}">${img(m.코드 + "_" + n)}</button>`).join("");
    $$(".thumbs button", dt).forEach((b, i) => b.addEventListener("click", () => show(m, m.갤러리[i][0], m.갤러리[i][1])));
    dt.classList.remove("out"); dt.hidden = false; dt.scrollTop = 0; document.body.style.overflow = "hidden";
    show(m, m.갤러리[0][0], m.갤러리[0][1]);
    const q = $("blockquote", dt); q.textContent = ""; clearInterval(typing); let i = 0;
    typing = setInterval(() => { q.textContent = m.대사.slice(0, ++i); if (i >= m.대사.length) clearInterval(typing); }, calm ? 0 : 70);
    $(".x", dt).focus();
  }
  const closeDetail = () => { if (dt.hidden) return; dt.classList.add("out"); setTimeout(() => { dt.hidden = true; document.body.style.overflow = ""; }, 330); };
  $(".x", dt).addEventListener("click", closeDetail);
  addEventListener("keydown", e => e.key === "Escape" && closeDetail());

  /* ── 멤버 관리 ── */
  const M = D.관리, chat = $(".chat"), phone = $(".phone"); let run = 0, bobSeen = false;
  const condColor = { 최상: "#22c55e", 양호: "#3b9dff", 피곤: "#f59e0b", 한계: "#ef4444" };
  $(".floaters").innerHTML = Array.from({ length: 16 }, () => `<i style="--x:${Math.random() * 100}%;--s:${1.5 + Math.random() * 6}rem;--t:${9 + Math.random() * 12}s;--dl:${-Math.random() * 20}s;--w:${(Math.random() - .5) * 200}px"></i>`).join("");
  $(".pick").innerHTML = D.멤버.map(m => `<button type="button" data-code="${m.코드}" style="--c:${m.색}">${img(m.코드 + "_2")}${m.이름.slice(-2)}</button>`).join("");
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const clock = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const lock = on => $$(".acts button").forEach(b => b.disabled = on);
  const trim = () => { while (chat.children.length > 8) chat.firstChild.remove(); };
  const setCond = (v, pop) => { const c = $(".cond"); c.textContent = "컨디션 " + v; c.style.setProperty("--k", condColor[v] || "#3b9dff"); if (pop) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); } };
  const setMind = t => { const m = $(".mind"); $("p", m).textContent = t; m.classList.remove("swap"); void m.offsetWidth; m.classList.add("swap"); };
  const say = async (id, code, lines) => {
    for (const line of lines) {
      const row = el("div", `${img(code + "_2")}<p><span class="dots"><i></i><i></i><i></i></span></p>`, "msg"); chat.append(row); trim();
      await wait(550 + line.length * 26); if (id !== run) return false;
      $("p", row).textContent = line; row.append(el("time", clock()));
      await wait(380); if (id !== run) return false;
    }
    return true;
  };
  async function talk(code) {
    const m = 멤버[code], s = M.멤버[code], id = ++run;
    $$(".pick button").forEach(b => b.setAttribute("aria-pressed", b.dataset.code === code));
    phone.style.setProperty("--c", m.색); $(".phone .av").innerHTML = img(code + "_2"); $(".phone .who").textContent = m.이름;
    $(".hearts").innerHTML = "♥".repeat(s.하트) + "♡".repeat(5 - s.하트) + `<small>${M.관계[s.하트]}</small>`;
    setCond(s.컨디션); setMind(s.속마음); chat.innerHTML = "";
    $(".acts").innerHTML = s.할일.map((a, i) => `<button type="button" data-i="${i}">${a.이름}</button>`).join("");
    $$(".acts button").forEach(b => b.addEventListener("click", () => act(code, +b.dataset.i)));
    lock(true); if (await say(id, code, s.첫마디)) lock(false);
  }
  async function act(code, i) {
    const a = M.멤버[code].할일[i], id = run; lock(true);
    chat.append(el("div", `<p>${a.보냄}</p>`, "msg me")); trim();
    await wait(650); if (id !== run) return;
    if (!await say(id, code, a.답)) return;
    setCond(a.컨디션, true); await wait(300); if (id !== run) return;
    setMind(a.속마음); lock(false);
  }
  $$(".pick button").forEach(b => b.addEventListener("click", () => talk(b.dataset.code)));

  /* ── 인스타 ── */
  const I = D.인스타;
  $(".igbar .brand").textContent = I.상표;
  $(".ring img").src = src("D_43"); $(".ring img").style.cssText = pos("D_43");
  $(".handle").dataset.handle = "";
  $(".cnt").innerHTML = [["게시물", I.게시물], ["팔로워", I.팔로워], ["팔로우", I.팔로우]].map(([a, n]) => `<li><b data-n="${n}">0</b>${a}</li>`).join("");
  $(".ig .bio").innerHTML = I.소개.join("<br>");
  $(".stories").innerHTML = D.멤버.map(m => `<button type="button" data-code="${m.코드}" style="--c:${m.색}"><span>${img(m.코드 + "_22")}</span>${m.이름.slice(-2)}</button>`).join("");
  $$(".stories button").forEach(b => b.addEventListener("click", e => openDetail(멤버[b.dataset.code], e)));
  $(".grid").innerHTML = I.글.map((p, i) => `<div class="post rv" style="--d:${i % 3 * .08}s" data-like="${p.좋아요}">${img(p.그림)}<div class="ov"><b>♥ <i>${p.좋아요}</i> · 💬 ${p.댓글}</b><span>${p.문구}</span></div></div>`).join("");
  $$(".post").forEach(p => {
    let last = 0;
    const like = () => { p.dataset.like++; $("i", p).textContent = p.dataset.like; const h = el("span", "♥", "heart"); p.append(h); setTimeout(() => h.remove(), 900); };
    p.addEventListener("dblclick", like);
    p.addEventListener("touchend", () => { const n = Date.now(); if (n - last < 320) like(); last = n; });
  });

  /* ── 직캠 ── */
  const F = D.직캠, views = $(".views"); let cur = 0, vcount = F.영상.map(v => v.조회);
  $(".meta .brand").textContent = F.상표; $(".meta .ch").textContent = F.채널;
  $(".list").innerHTML = F.영상.map((v, i) => `<li data-i="${i}"><div class="th">${img(v.그림)}<span>${v.길이}</span></div><div><b>${v.제목}</b><small>조회수 <i>${v.조회}</i>회</small></div></li>`).join("");
  const play = i => {
    cur = i; const v = F.영상[i], im = $(".screen img");
    im.src = src(v.그림); im.style.cssText = pos(v.그림); im.classList.remove("cut"); void im.offsetWidth; im.classList.add("cut");
    $(".player h3").textContent = v.제목.replace("[직캠] ", `[직캠] ${ent} `); $(".len").textContent = v.길이; views.textContent = `조회수 ${vcount[i]}회`;
    $$(".list li").forEach((l, j) => l.setAttribute("aria-current", j === i));
    const b = $(".prog b"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
  };
  $$(".list li").forEach(l => l.addEventListener("click", () => play(+l.dataset.i)));
  play(0);
  let ci = 0; const cl = $(".cmts ul");
  const cmt = () => { const [a, b] = F.댓글[ci++ % F.댓글.length]; cl.prepend(el("li", `<b>${a}</b>${b}`)); while (cl.children.length > 5) cl.lastChild.remove(); };
  cmt(); cmt(); cmt();
  let tubeOn = false;
  setInterval(() => { if (!tubeOn || document.hidden) return; cmt();
    if (Math.random() < .6) { vcount[cur]++; views.textContent = `조회수 ${vcount[cur]}회`; views.classList.remove("tick"); void views.offsetWidth; views.classList.add("tick"); $(`.list li[data-i="${cur}"] i`).textContent = vcount[cur]; }
  }, 2600);
  new IntersectionObserver(([e]) => tubeOn = e.isIntersecting).observe($("#fancam"));

  /* ── 사람들 ── */
  const row = $(".row");
  row.innerHTML = D.사람들.map((p, i) => `<article class="per rv" style="--c:${p.색};--d:${i * .08}s">${img(p.코드 + "_1")}${p.평소만 ? "" : img(p.코드 + "_43", "on")}
    <span class="grp">${p.소속}</span><div class="inf"><small>${p.영문}</small><b>${p.이름}</b><span>${p.자리}</span><p>${p.한줄}</p></div></article>`).join("");
  let dragX = null, dragS = 0;
  row.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; dragX = e.clientX; dragS = row.scrollLeft; row.classList.add("drag"); });
  addEventListener("pointermove", e => { if (dragX !== null) row.scrollLeft = dragS - (e.clientX - dragX); });
  addEventListener("pointerup", () => { dragX = null; row.classList.remove("drag"); });

  /* ── 책상 ── */
  $(".ladder").innerHTML = D.자리.map((s, i) => `<li style="--n:${i + 1}"${i ? "" : ` data-now="${D.지금자리}"`}>${s}</li>`).join("");
  const work = D.일거리.map(w => `<span>${w}</span>`).join("");
  $$(".work div").forEach((d, i) => d.innerHTML = (i ? D.일거리.slice().reverse().map(w => `<span>${w}</span>`).join("") : work).repeat(4));
  $(".starts").innerHTML = D.시작.map((s, i) => `<li class="rv" style="--d:${i * .1}s"><small>START 0${i + 1}</small><b>${s.이름}</b><p>${s.글}</p></li>`).join("");

  간판(ent);

  /* ── 스크롤 등장 ── */
  $$(".head .kick,.head .note,.switch,.pick,.phone,.ig,.tube,.cta,.sub").forEach(e => e.classList.add("rv"));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const t = e.target; t.classList.add("in"); io.unobserve(t);
    $$("[data-n]", t).concat(t.matches("[data-n]") ? [t] : []).forEach(n => countUp(n, +n.dataset.n));
    if (t.id === "report") { $(".stamp").classList.add("in"); t.classList.add("shake"); }
    if (t.classList.contains("phone") && !bobSeen) { bobSeen = true; talk("A"); }
  }), { threshold: .18, rootMargin: "0px 0px -6% 0px" });
  $$(".rv,.split,.ladder,#report").forEach(e => io.observe(e));

  const ghosts = $$("[data-par]"), bar = $("#bar"), nav = $("#nav"); let tick = false;
  addEventListener("scroll", () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      tick = false; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty("--p", max ? y / max : 0); nav.classList.toggle("solid", y > innerHeight * .7);
      if (!calm) ghosts.forEach(g => { const r = g.parentElement.getBoundingClientRect(); g.style.setProperty("--px", (r.top - innerHeight / 2) * .35 * g.dataset.par - 60); });
    });
  }, { passive: true });

  /* ── 커서와 별 ── */
  const cur_ = $("#cursor"); let mx = 0, my = 0, px = 0, py = 0;
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; cur_.classList.add("on");
    cur_.classList.toggle("big", !!e.target.closest("a,button,.post,.list li,.per,input")); });
  (function follow() { px += (mx - px) * .22; py += (my - py) * .22; cur_.style.transform = `translate(${px}px,${py}px)`; requestAnimationFrame(follow); })();
  function burst(x, y, n = 8) {
    if (calm) return;
    for (let i = 0; i < n; i++) { const s = el("i", "✦", "spark"), a = Math.random() * 6.28, d = 30 + Math.random() * (n > 10 ? 160 : 60);
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--c:${colors[i % 5]}`; document.body.append(s); setTimeout(() => s.remove(), 700); }
  }
  addEventListener("pointerdown", e => burst(e.clientX, e.clientY));

  /* ── 입장 ── */
  const concert = window.MangdolConcert, entryTimers = [];
  const gate = $("#gate"), sea = $("#sea"), sx = sea.getContext("2d"); let seaOn = true, surge = 0;
  const seaFit = () => { sea.width = innerWidth; sea.height = innerHeight; };
  seaFit(); addEventListener("resize", seaFit);
  (function wave(now) {
    if (seaOn && concert?.drawCrowd(sx, now, surge)) { requestAnimationFrame(wave); return; }
    if (!seaOn) return; const w = sea.width, h = sea.height; sx.clearRect(0, 0, w, h); sx.globalCompositeOperation = "lighter";
    const rows = 13, t = now / 1000;
    for (let r = 0; r < rows; r++) {
      const z = r / (rows - 1), y0 = h * (.56 + z * z * .5), gap = 16 + z * 36, size = 1.4 + z * 4.2;
      for (let x = (r % 2) * gap / 2 - gap; x < w + gap; x += gap) {
        const ph = x * .012 + r * .7, sw = Math.sin(t * 2.4 + ph), y = y0 - Math.abs(sw) * (8 + z * 26) * (1 + surge * 1.6), xx = x + sw * (4 + z * 12);
        const hue = surge ? (x / w * 300 + t * 200) % 360 : 195 + Math.sin(ph) * 14;
        sx.fillStyle = `hsla(${hue},100%,${68 + z * 10}%,${.25 + z * .6})`;
        sx.beginPath(); sx.arc(xx, y, size * 2.6, 0, 6.3); sx.globalAlpha = .18; sx.fill();
        sx.beginPath(); sx.arc(xx, y, size, 0, 6.3); sx.globalAlpha = 1; sx.fill();
      }
    }
    requestAnimationFrame(wave);
  })(0);
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    entryTimers.forEach(clearTimeout);
    concert?.reveal();
    gate.classList.add("open"); $("#flash").classList.add("on"); document.body.classList.remove("locked"); document.body.classList.add("in");
    setTimeout(() => { seaOn = false; gate.remove(); }, 1500);
    stage(0);
    if (!calm) setTimeout(() => { auto = true; tabs[mi].classList.add("run"); }, 2400);
  };
  let started = false;
  const start = async () => {
    if (started) return; started = true;
    await concert?.unlock();
    if (opened) return;
    if (calm) return open();
    gate.classList.add("counting"); surge = 1; const cnt = $("#count");
    D.입장.박자.forEach((n, i) => entryTimers.push(setTimeout(() => {
      const color = D.멤버[i % 4].색;
      cnt.style.setProperty("--c", color); cnt.innerHTML = `<span>${n}</span>`;
      concert?.beat(i, color);
    }, i * 430)));
    entryTimers.push(setTimeout(() => { cnt.innerHTML = ""; open(); }, D.입장.박자.length * 430 + 80));
  };
  $("#enter").addEventListener("click", start);
  $("#skip").addEventListener("click", async () => { started = true; await concert?.unlock(); open(); });
  if (location.hash === "#skip") { started = true; open(); }
})();
