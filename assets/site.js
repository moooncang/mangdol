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
    간판(v); burst(innerWidth / 2, innerHeight * .7, 26); $("#ent").value = ""; $("#ent").blur();
  });

  /* 글자 쪼개기 */
  const chars = (e, text) => {
    let i = 0;
    e.innerHTML = text.split(" ").map(w => `<span class="w">${[...w].map(c => `<span style="--i:${i++}">${c}</span>`).join("")}</span>`).join(" ");
  };
  const t = $("#title"); let ti = 0;
  t.innerHTML = [...D.제목].map(c => c === " " ? `<span class="sp"></span>` : `<span style="--i:${ti++}"${"망돌".includes(c) ? ' class="hl"' : ""}>${c}</span>`).join("");
  $$(".split").forEach(e => chars(e, e.textContent));

  /* ── 히어로 ── */
  $(".strips").innerHTML = D.멤버.map((m, i) =>
    `<div class="strip" style="--c:${m.색};--from:${i % 2 ? "-110%" : "110%"};--d:${.15 + i * .12}s"><div class="in">${img(m.코드 + "_43")}</div><b>${m.영문}</b></div>`).join("");
  $(".rail.top div").textContent = "NOT ON THE CHART ✦ ".repeat(8);
  $(".rail.bottom div").textContent = D.멤버.map(m => `${m.영문} — ${m.꼬리표}`).concat(["DEBUT 2ND YEAR", "STAFF : 1"]).join("  ✦  ").concat("  ✦  ").repeat(4);
  $("#hero").addEventListener("pointermove", e => {
    const x = (e.clientX / innerWidth - .5) * -18, y = (e.clientY / innerHeight - .5) * -12;
    $$(".strip img").forEach(i => { i.style.setProperty("--sx", x + "px"); i.style.setProperty("--sy", y + "px"); });
  });

  /* 꽃가루 */
  const cf = $("#confetti"), cx = cf.getContext("2d"); let bits = [], cw, ch;
  const colors = ["#6fd3ff", "#ff8fc4", "#ffe07a", "#b79bff", "#ffffff"];
  const fit = () => { const r = Math.min(devicePixelRatio, 2); cw = cf.width = cf.clientWidth * r; ch = cf.height = cf.clientHeight * r; };
  const bit = (top) => ({ x: Math.random() * cw, y: top ? -20 : Math.random() * ch, s: 5 + Math.random() * 9, vy: 1 + Math.random() * 2.2, vx: Math.random() - .5, a: Math.random() * 6, va: (Math.random() - .5) * .2, c: colors[Math.random() * 5 | 0], star: Math.random() < .25 });
  const rain = () => {
    cx.clearRect(0, 0, cw, ch);
    for (const b of bits) {
      b.y += b.vy; b.x += b.vx + Math.sin(b.a) * .8; b.a += b.va;
      if (b.y > ch + 20) Object.assign(b, bit(true));
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.globalAlpha = .85;
      if (b.star) { cx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? b.s * .35 : b.s; cx.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); } cx.fill(); }
      else cx.fillRect(-b.s / 2, -b.s * Math.abs(Math.cos(b.a * 2)) / 2, b.s, b.s * Math.abs(Math.cos(b.a * 2)) + 1);
      cx.restore();
    }
    if (heroOn) requestAnimationFrame(rain);
  };
  let heroOn = false;
  if (!calm) new IntersectionObserver(([e]) => { const was = heroOn; heroOn = e.isIntersecting; if (heroOn && !was) { fit(); if (!bits.length) bits = Array.from({ length: innerWidth < 700 ? 50 : 110 }, () => bit()); rain(); } }).observe($("#hero"));
  addEventListener("resize", fit);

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
    $("dl", dt).innerHTML = [["STRENGTH", m.강점], ["WEAKNESS", m.결함], ["AT HOME", m.숙소]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("");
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

  /* ── 보블 ── */
  const B = D.보블, chat = $(".chat"), phone = $(".phone"); let run = 0, bobSeen = false;
  $(".phone .brand").textContent = B.상표; $(".phone .top em").textContent = B.구독;
  $(".floaters").innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--s:${1.5 + Math.random() * 6}rem;--t:${9 + Math.random() * 12}s;--dl:${-Math.random() * 20}s;--w:${(Math.random() - .5) * 200}px"></i>`).join("");
  $(".pick").innerHTML = D.멤버.map(m => `<button type="button" data-code="${m.코드}" style="--c:${m.색}">${img(m.코드 + "_2")}${m.이름.slice(-2)}</button>`).join("");
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  async function talk(code) {
    const m = 멤버[code], id = ++run, av = img(code + "_2");
    $$(".pick button").forEach(b => b.setAttribute("aria-pressed", b.dataset.code === code));
    phone.style.setProperty("--c", m.색); $(".phone .who").textContent = m.이름.slice(-2); chat.innerHTML = "";
    const now = new Date(); let min = now.getHours() * 60 + now.getMinutes() - B.대화[code].length;
    for (const line of B.대화[code]) {
      const row = el("div", `${av}<p><span class="dots"><i></i><i></i><i></i></span></p>`, "msg"); chat.append(row);
      await wait(600 + line.length * 28); if (id !== run) return;
      min++; $("p", row).textContent = line;
      row.append(el("time", `${String((min / 60 | 0) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`));
      await wait(420); if (id !== run) return;
    }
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
  $(".meta .brand").textContent = F.상표;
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
  $(".ladder").innerHTML = D.자리.map((s, i) => `<li style="--n:${i + 1}">${s}</li>`).join("");
  const work = D.일거리.map(w => `<span>${w}</span>`).join("");
  $$(".work div").forEach((d, i) => d.innerHTML = (i ? D.일거리.slice().reverse().map(w => `<span>${w}</span>`).join("") : work).repeat(4));
  $(".starts").innerHTML = D.시작.map((s, i) => `<li class="rv" style="--d:${i * .1}s"><small>START 0${i + 1}</small><b>${s.이름}</b><p>${s.글}</p></li>`).join("");

  간판(ent);

  /* ── 스크롤 등장 ── */
  $$(".head .kick,.head .note,.switch,.pick,.phone,.ig,.tube,.cta").forEach(e => e.classList.add("rv"));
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
  const gate = $("#gate"), sea = $("#sea"), sx = sea.getContext("2d"); let seaOn = true, surge = 0;
  const seaFit = () => { sea.width = innerWidth; sea.height = innerHeight; };
  seaFit(); addEventListener("resize", seaFit);
  (function wave(now) {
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
  const open = () => {
    gate.classList.add("open"); $("#flash").classList.add("on"); document.body.classList.remove("locked"); document.body.classList.add("in");
    setTimeout(() => { seaOn = false; gate.remove(); }, 1500);
  };
  let started = false;
  const start = () => {
    if (started) return; started = true;
    if (calm) return open();
    gate.classList.add("counting"); surge = 1; const cnt = $("#count");
    D.입장.박자.forEach((n, i) => setTimeout(() => { cnt.style.setProperty("--c", D.멤버[i % 4].색); cnt.innerHTML = `<span>${n}</span>`; }, i * 430));
    setTimeout(() => { cnt.innerHTML = ""; open(); }, D.입장.박자.length * 430 + 80);
  };
  $("#enter").addEventListener("click", start);
  $("#skip").addEventListener("click", () => { started = true; open(); });
  if (location.hash === "#skip") { started = true; open(); }
})();
