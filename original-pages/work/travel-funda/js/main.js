/* =========================================================
   TRAVEL FUNDA — INTERACTIONS & ANIMATIONS
   ========================================================= */
(() => {
  const D = window.TF;
  const B = D.business;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = !!window.gsap;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const byKey = Object.fromEntries(D.destinations.map((d) => [d.key, d]));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  document.body.classList.add("is-loading");
  const flagOf = (iso) => (iso || "").toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const featByName = Object.fromEntries(D.destinations.map((d) => [d.name, d]));
  const W = (D.world || []).map(([name, iso, code, city, lat, lng, region]) => ({ name, iso, code, city, lat, lng, region, feat: featByName[name] || null }));
  const wByName = Object.fromEntries(W.map((w) => [w.name.toLowerCase(), w]));
  const DEP = (D.departures || [["Mumbai", "BOM", 19.09, 72.87]]).map(([city, code, lat, lng]) => ({ city, code, lat, lng }));
  const findW = (q) => {
    if (!q) return null;
    if (byKey[q]) return wByName[byKey[q].name.toLowerCase()] || null;
    const t = String(q).toLowerCase().trim();
    return wByName[t] || W.find((w) => w.city.toLowerCase() === t || w.code.toLowerCase() === t || w.name.toLowerCase().startsWith(t)) || null;
  };
  let origin = DEP.find((d) => d.code === store.get("tf_from")) || DEP[0];
  const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function flap(el, text) {
    if (!el) return;
    text = String(text).toUpperCase();
    if (reduce) { el.textContent = text; return; }
    el.innerHTML = [...text].map(() => "<span></span>").join("");
    [...el.children].forEach((sp, i) => {
      let k = 0;
      const total = 5 + i * 3;
      const tick = () => { if (k++ >= total) { sp.textContent = text[i]; return; } sp.textContent = /[A-Z]/.test(text[i]) ? CH[(Math.random() * 26) | 0] : text[i]; setTimeout(tick, 42); };
      tick();
    });
  }
  let toastT;
  function toast(html, action) {
    const t = $("#toast");
    if (!t) return;
    t.innerHTML = `<span>${html}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ""}`;
    t.hidden = false;
    if (action) t.querySelector("button").onclick = () => { t.hidden = true; action.fn(); };
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.hidden = true), 4500);
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis && hasGsap) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  ["#drawer .drawer__panel", "#chatLog", "#itinTabs", "#navLinks"].forEach((s) => $(s)?.setAttribute("data-lenis-prevent", ""));
  const scrollToEl = (target, offset = -70) => {
    const el = typeof target === "string" ? $(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset, behavior: reduce ? "auto" : "smooth" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2 && id !== "#") return;
    e.preventDefault();
    nav.classList.remove("is-open");
    $("#burger").setAttribute("aria-expanded", "false");
    scrollToEl(id === "#" || id === "#top" ? document.body : id, id === "#top" ? 0 : -70);
  });

  /* ---------- stars ---------- */
  const stars = $("#stars");
  for (let i = 0; i < 140; i++) {
    const s = document.createElement("i");
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;opacity:${0.2 + Math.random() * 0.8};animation-delay:${Math.random() * 3}s;transform:scale(${0.5 + Math.random()})`;
    stars.appendChild(s);
  }

  /* ---------- GLOBE ---------- */
  const TEX = "assets/globe/";
  const home = { key: "home", name: origin.city, code: origin.code, lat: origin.lat, lng: origin.lng };
  let globe = null, activeKey = null, resumeTimer = null, pins = {}, pinData = [];
  const hero = $("#hero");
  const globeEl = $("#globe");

  function webglOK() {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
  }

  function makePin(d) {
    const el = document.createElement("div");
    el.className = "pin" + (d.key === "home" ? " pin--home" : d.mini ? " pin--mini" : "");
    el.innerHTML = `<div class="pin__dot"></div><div class="pin__label">${d.key === "home" ? `${esc(home.name)} · you` : esc(d.name)}</div>`;
    if (d.mini) {
      el.addEventListener("click", (e) => { e.stopPropagation(); stopTour(); flyToW(d.w); openPlace(d.w); });
      el.dataset.cursor = "Plan";
    } else if (d.key !== "home") {
      el.addEventListener("click", (e) => { e.stopPropagation(); flyTo(d.key); openDest(d.key); });
      el.dataset.cursor = "Open";
    }
    pins[d.key] = el;
    return el;
  }

  function updatePinVisibility() {
    if (!globe) return;
    const pov = globe.pointOfView();
    const r = Math.PI / 180;
    const la = pov.lat * r, lo = pov.lng * r;
    pinData.forEach((d) => {
      const el = pins[d.key];
      if (!el) return;
      const c = Math.sin(la) * Math.sin(d.lat * r) + Math.cos(la) * Math.cos(d.lat * r) * Math.cos(d.lng * r - lo);
      el.classList.toggle("is-hidden", c < 0.18);
    });
  }

  function arcColors(d) {
    const on = !activeKey || d.key === activeKey;
    return on ? ["rgba(124,195,91,0.95)", "rgba(92,195,242,0.95)", "rgba(170,225,255,1)"] : ["rgba(255,255,255,0.05)", "rgba(255,255,255,0.12)"];
  }

  function initGlobe() {
    if (!window.Globe || !webglOK()) { hero.classList.add("no-webgl"); return; }
    try {
      globe = Globe({ animateIn: !reduce })(globeEl);
      pinData = [home, ...D.destinations, ...W.filter((w) => !w.feat && w.region !== "India").map((w) => ({ key: "w:" + w.name, name: w.name, lat: w.lat, lng: w.lng, mini: true, w }))];
      globe
        .width(globeEl.clientWidth).height(globeEl.clientHeight)
        .backgroundColor("rgba(0,0,0,0)")
        .globeImageUrl(TEX + "earth-night.jpg")
        .bumpImageUrl(TEX + "earth-topology.png")
        .showAtmosphere(true).atmosphereColor("#5cc3f2").atmosphereAltitude(0.2)
        .arcsData(makeArcs()).arcColor(arcColors).arcStroke(0.55)
        .arcDashLength(0.42).arcDashGap(1.1).arcDashInitialGap(() => Math.random() * 2).arcDashAnimateTime(2600)
        .arcAltitudeAutoScale(0.42)
        .ringsData([home]).ringColor(() => (t) => `rgba(124,195,91,${1 - t})`).ringMaxRadius(5).ringPropagationSpeed(2.4).ringRepeatPeriod(1100)
        .htmlElementsData(pinData).htmlElement(makePin).htmlAltitude(0.012)
        .pointOfView({ lat: 24, lng: 55, altitude: 2.3 });
      const ctr = globe.controls();
      ctr.autoRotate = !reduce;
      ctr.autoRotateSpeed = 0.45;
      ctr.enableZoom = false;
      ctr.enablePan = false;
      ctr.addEventListener("change", updatePinVisibility);
      ctr.addEventListener("start", () => { stopTour(); clearTimeout(resumeTimer); ctr.autoRotate = false; });
      ctr.addEventListener("end", () => { clearTimeout(resumeTimer); resumeTimer = setTimeout(() => (ctr.autoRotate = !reduce), 6000); });
      globe.renderer().setPixelRatio(Math.min(devicePixelRatio, 2));
      if (!fine) {
        ctr.enableRotate = false;
        const cv = globeEl.querySelector("canvas");
        if (cv) cv.style.touchAction = "pan-y";
      }
      updatePinVisibility();
      addEventListener("resize", () => globe.width(globeEl.clientWidth).height(globeEl.clientHeight));
      new IntersectionObserver(([e]) => (e.isIntersecting ? globe.resumeAnimation() : globe.pauseAnimation())).observe(hero);
    } catch (err) {
      console.warn("Globe failed", err);
      hero.classList.add("no-webgl");
      globe = null;
    }
  }

  function makeArcs() { return D.destinations.map((d) => ({ key: d.key, startLat: home.lat, startLng: home.lng, endLat: d.lat, endLng: d.lng })); }
  function setOrigin(code) {
    const o = DEP.find((d) => d.code === code);
    if (!o) return;
    origin = o;
    Object.assign(home, { name: o.city, code: o.code, lat: o.lat, lng: o.lng });
    store.set("tf_from", o.code);
    $("#originSel").value = o.code;
    flap($("#originCode"), o.code);
    if (pins.home) pins.home.querySelector(".pin__label").textContent = `${o.city} · you`;
    if (globe) { globe.arcsData(makeArcs()).ringsData([home]).htmlElementsData([...pinData]); updatePinVisibility(); flyTo("home", 1200); }
    const ff = $("#fFrom");
    if (ff && ff.value !== o.code) { ff.value = o.code; updatePass(); }
  }
  function flyToW(w, ms = 1600) {
    if (!w) return;
    if (w.feat) return flyTo(w.feat.key, ms);
    activeKey = "__none";
    Object.values(pins).forEach((el) => el.classList.remove("is-active"));
    if (!globe) return;
    const ctr = globe.controls();
    ctr.autoRotate = false;
    clearTimeout(resumeTimer);
    globe.arcColor(arcColors);
    globe.pointOfView({ lat: w.lat - 6, lng: w.lng, altitude: 1.6 }, reduce ? 0 : ms);
    resumeTimer = setTimeout(() => { if (!tourTimer) { ctr.autoRotate = !reduce; activeKey = null; globe.arcColor(arcColors); } }, 9000);
  }
  function flyTo(key, ms = 1700) {
    if (key !== "home" && !byKey[key]) { const w = findW(key); if (w) return flyToW(w, ms); }
    const d = key === "home" ? home : byKey[key];
    if (!d) return;
    activeKey = key === "home" ? null : key;
    $$(".chip").forEach((c) => c.classList.toggle("is-active", c.dataset.key === key));
    Object.entries(pins).forEach(([k, el]) => el.classList.toggle("is-active", k === key));
    if (!globe) return;
    const ctr = globe.controls();
    ctr.autoRotate = false;
    clearTimeout(resumeTimer);
    globe.arcColor(arcColors);
    globe.pointOfView({ lat: d.lat - 6, lng: d.lng, altitude: 1.55 }, reduce ? 0 : ms);
    resumeTimer = setTimeout(() => { if (!tourTimer) { ctr.autoRotate = !reduce; activeKey = null; globe.arcColor(arcColors); } }, 9000);
  }

  /* world tour */
  let tourTimer = null, tourIdx = 0;
  const tourBar = $("#tourBar");
  function startTour() {
    stopTour();
    tourBar.hidden = false;
    const order = D.destinations.map((d) => d.key);
    const step = () => {
      const k = order[tourIdx++ % order.length];
      flyTo(k, 2200);
      const now = $("#tourNow");
      if (hasGsap) gsap.fromTo(now, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 });
      flap(now, byKey[k].name);
    };
    step();
    tourTimer = setInterval(step, 3600);
  }
  function stopTour() {
    if (!tourTimer) return;
    clearInterval(tourTimer);
    tourTimer = null;
    tourBar.hidden = true;
  }
  $("#spinBtn").addEventListener("click", () => { scrollToEl(document.body, 0); startTour(); });
  $("#tourStop").addEventListener("click", () => { stopTour(); flyTo("home"); });

  /* hero chips */
  const chipKeys = ["thailand", "switzerland", "greece", "spain", "iceland", "norway", "peru", "japan"];
  $("#heroChips").innerHTML = chipKeys.map((k) => `<button class="chip" data-key="${k}">${esc(byKey[k].name)}</button>`).join("");
  $("#heroChips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    stopTour();
    flyTo(c.dataset.key);
    if (!globe) openDest(c.dataset.key);
  });

  /* departure city */
  $("#originSel").innerHTML = DEP.map((d) => `<option value="${d.code}">${esc(d.city)} (${d.code})</option>`).join("");
  $("#originSel").value = origin.code;
  $("#originCode").textContent = origin.code;
  $("#originSel").addEventListener("change", (e) => { setOrigin(e.target.value); toast(`Routes redrawn from <b>${esc(origin.city)}</b>.`); });

  /* ---------- marquee ---------- */
  const mq = [...D.destinations.map((d) => d.name), "Italy", "Bali", "New Zealand", "Vietnam", "Dubai", "Kenya", "Scotland", "Canada"].map((n) => `<span>${esc(n)}</span>`).join("");
  $("#marquee").innerHTML = mq + mq;

  /* ---------- how we plan ---------- */
  $("#howRail").innerHTML = D.steps
    .map((s) => `<article class="step ${s.hl ? "step--dark" : ""}"><span class="step__n">${s.n}</span><div><span class="step__label">${esc(s.label || "")}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></article>`)
    .join("");

  /* ---------- destinations ---------- */
  const regions = ["All", ...new Set(D.destinations.map((d) => d.region))];
  $("#filters").innerHTML = regions.map((r, i) => `<button class="filter ${i ? "" : "is-active"}" data-r="${r}" role="tab">${r}</button>`).join("");
  $("#destGrid").innerHTML = D.destinations
    .map((d) => {
      const badge = d.status === "live"
        ? `<span class="badge badge--live"><i class="dot-live" style="background:#070b14"></i>Trip running now</span>`
        : d.trips ? `<span class="badge badge--count">${d.trips} trips planned</span>` : `<span class="badge">${esc(d.region)}</span>`;
      return `<article class="card" data-key="${d.key}" data-r="${d.region}" data-cursor="Explore" tabindex="0" role="button" aria-label="Explore ${esc(d.name)}">
        <img class="card__img" src="${d.img.replace("w=1200", "w=800")}" alt="${esc(d.name)} — ${esc(d.place)}" loading="lazy" />
        <div class="card__top">${badge}<span class="badge">${esc(d.bestText.split("·")[0].trim())}</span></div>
        <div class="card__body"><p class="card__place">${esc(d.place)}</p><h3 class="card__name">${esc(d.name)}</h3><p class="card__tag">${esc(d.tagline)}</p></div>
        <span class="card__go">→</span></article>`;
    })
    .join("");

  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    $$(".filter").forEach((f) => f.classList.toggle("is-active", f === b));
    const r = b.dataset.r;
    const cards = $$(".card");
    const apply = () => {
      cards.forEach((c) => c.classList.toggle("is-out", r !== "All" && c.dataset.r !== r));
      const shown = cards.filter((c) => !c.classList.contains("is-out"));
      if (hasGsap) gsap.fromTo(shown, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.06, ease: "power3.out" });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    hasGsap ? gsap.to(cards, { opacity: 0, y: -20, duration: 0.25, stagger: 0.02, onComplete: apply }) : apply();
  });

  $("#destGrid").addEventListener("click", (e) => { const c = e.target.closest(".card"); if (c) openDest(c.dataset.key); });
  $("#destGrid").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { const c = e.target.closest(".card"); if (c) { e.preventDefault(); openDest(c.dataset.key); } } });

  // 3D tilt
  if (fine && hasGsap && !reduce) {
    $$(".card, .tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(card, { rotateY: x * 10, rotateX: -y * 10, transformPerspective: 900, duration: 0.5, ease: "power2.out" });
      });
      card.addEventListener("mouseleave", () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.8, ease: "elastic.out(1, 0.5)" }));
    });
  }

  /* ---------- finder (everywhere else) ---------- */
  const REG = ["All", "Europe", "Asia", "Middle East", "Africa", "Americas", "Oceania", "India"];
  let fReg = "All";
  $("#finderTabs").innerHTML = REG.map((r) => `<button type="button" role="tab" data-r="${r}" class="${r === "All" ? "is-on" : ""}">${r === "India" ? "Within India" : r}</button>`).join("");
  const rank = (w) => (w.feat ? (w.feat.status ? 40 : w.feat.trips || 1) : 0);
  function renderFinder(anim) {
    const q = $("#finderQ").value.toLowerCase().trim();
    const list = W.filter((w) => (fReg === "All" || w.region === fReg) && (!q || w.name.toLowerCase().includes(q) || w.city.toLowerCase().includes(q) || w.code.toLowerCase() === q)).sort((a, b) => rank(b) - rank(a) || a.name.localeCompare(b.name));
    $("#finderChips").innerHTML = list.map((w) => `<button type="button" class="wchip" data-n="${esc(w.name)}" data-cursor="Plan"><span class="flag">${w.region === "India" ? "🏔️" : flagOf(w.iso)}</span><span><b>${esc(w.name)}</b><small>${esc(w.city)} · ${w.code}</small></span>${w.feat && (w.feat.trips || w.feat.status) ? `<i>${w.feat.trips ? w.feat.trips + "×" : "live"}</i>` : ""}</button>`).join("");
    $("#finderNote").innerHTML = list.length
      ? `${list.length} places shown — and that's not the limit. <a href="#contact">Ask us about anywhere else</a>.`
      : `"${esc(q)}" isn't on our list yet — but we probably plan there too. <a href="#contact">Ask the desk</a>.`;
    if (hasGsap && anim && !reduce) gsap.fromTo("#finderChips .wchip", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.012, ease: "power2.out" });
  }
  $("#finderTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; fReg = b.dataset.r; $$("#finderTabs button").forEach((x) => x.classList.toggle("is-on", x === b)); renderFinder(true); });
  $("#finderQ").addEventListener("input", () => renderFinder(false));
  $("#finderChips").addEventListener("click", (e) => { const b = e.target.closest(".wchip"); if (!b) return; const w = findW(b.dataset.n); if (!w) return; w.feat ? openDest(w.feat.key) : openPlace(w); });
  renderFinder(false);

  /* ---------- drawer ---------- */
  const drawer = $("#drawer");
  let lastFocus = null;
  function openDest(key) {
    const d = byKey[key];
    if (!d) return;
    lastFocus = document.activeElement;
    $("#drawerMedia").innerHTML = '<img id="drawerImg" alt="" />';
    $("#drawerImg").src = d.img;
    $("#drawerImg").alt = `${d.name} — ${d.place}`;
    const months = MONTHS.map((m, i) => `<i class="${d.best.includes(i + 1) ? "on" : ""}">${m[0]}</i>`).join("");
    const proof = d.status === "live" ? `<span class="badge badge--live">● A Travel Funda trip is running here now</span>` : d.trips ? `<span class="badge badge--count">${d.trips} trips planned by us</span>` : "";
    $("#drawerBody").innerHTML = `
      <p class="eyebrow">${esc(d.region)}</p>
      <h3 id="drawerTitle">${esc(d.name)}</h3>
      <p class="place">${esc(d.place)}</p>
      ${proof}
      <p class="tagline" style="margin-top:18px">${esc(d.tagline)}</p>
      <p>${esc(d.blurb)}</p>
      <div class="facts">
        <div class="fact"><b>Best time</b><span>${esc(d.bestText)}</span></div>
        <div class="fact"><b>Ideal length</b><span>${esc(d.days)}</span></div>
        <div class="fact"><b>Great for</b><span>${d.for.slice(0, 3).map((f) => f[0].toUpperCase() + f.slice(1)).join(", ")}</span></div>
      </div>
      <p class="eyebrow" style="color:var(--muted);margin-bottom:8px">When to go</p>
      <div class="months">${months}</div>
      <div class="drawer__actions">
        <button class="btn btn--coral" data-act="plan">Plan this trip →</button>
        <button class="btn btn--line" data-act="globe">See it on the globe</button>
        <button class="btn btn--line" data-act="ask">Ask Funda</button>
      </div>`;
    $("#drawerBody").onclick = (e) => {
      const a = e.target.closest("[data-act]");
      if (!a) return;
      closeDest();
      if (a.dataset.act === "plan") prefillTrip(d.name);
      if (a.dataset.act === "globe") { scrollToEl(document.body, 0); setTimeout(() => flyTo(key), 500); }
      if (a.dataset.act === "ask") window.TFChat?.open(`Tell me about a trip to ${d.name}`);
    };
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    lenis?.stop();
    const img = $("#drawerImg");
    img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    if (hasGsap) gsap.fromTo($$("#drawerBody > *"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, delay: 0.25, ease: "power3.out" });
    setTimeout(() => $(".drawer__close").focus(), 50);
  }
  function openPlace(w) {
    if (!w) return;
    if (w.feat) return openDest(w.feat.key);
    lastFocus = document.activeElement;
    $("#drawerMedia").innerHTML = `<div class="dpass"><div class="pass"><div class="pass__main"><div class="pass__brand"><span><b>travelfunda</b> · boarding pass</span><span class="dpass__flag">${w.region === "India" ? "🏔️" : flagOf(w.iso)}</span></div><div class="pass__route"><div><div class="pass__code" id="dpFrom">${origin.code}</div><div class="pass__city">${esc(origin.city)}</div></div><div class="pass__fly"><i>✈</i></div><div style="text-align:right"><div class="pass__code" id="dpTo">${w.code}</div><div class="pass__city">${esc(w.city)}</div></div></div><div class="pass__grid"><div><b>Class</b><span>Custom</span></div><div><b>Gate</b><span>TF14</span></div><div><b>Plan</b><span>By hand</span></div></div></div><div class="pass__stub"><div><div class="pass__city">TO</div><div class="pass__code">${w.code}</div></div><div class="barcode"></div></div></div></div>`;
    $("#drawerBody").innerHTML = `
      <p class="eyebrow">${esc(w.region === "India" ? "Within India" : w.region)}</p>
      <h3 id="drawerTitle">${esc(w.name)}</h3>
      <p class="place">${esc(w.city)} · ${w.code}</p>
      <p class="tagline" style="margin-top:18px">Yes — we plan trips here too.</p>
      <p>Every Travelfunda itinerary is written from scratch, so there's no fixed package for ${esc(w.name)}. Tell us who's travelling, roughly when, and what you'd love to do — the desk will shape the route, the stays and the bookings around you, from ${esc(origin.city)} and back.</p>
      <div class="drawer__actions">
        <button class="btn btn--coral" data-act="plan">Plan ${esc(w.name)} →</button>
        <button class="btn btn--line" data-act="globe">See it on the globe</button>
        <button class="btn btn--line" data-act="ask">Ask Funda</button>
      </div>`;
    $("#drawerBody").onclick = (e) => {
      const a = e.target.closest("[data-act]");
      if (!a) return;
      closeDest();
      if (a.dataset.act === "plan") prefillTrip(w.name);
      if (a.dataset.act === "globe") { scrollToEl(document.body, 0); setTimeout(() => flyToW(w), 500); }
      if (a.dataset.act === "ask") window.TFChat?.open(`Can you plan a trip to ${w.name}?`);
    };
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    lenis?.stop();
    if (hasGsap) gsap.fromTo($$("#drawerBody > *"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, delay: 0.25, ease: "power3.out" });
    flap($("#dpTo"), w.code);
    setTimeout(() => $(".drawer__close").focus(), 50);
  }
  function closeDest() {
    if (!drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    lenis?.start();
    lastFocus?.focus?.({ preventScroll: true });
  }
  drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeDest(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeDest(); });

  /* ---------- trip matcher ---------- */
  const Q = {
    who: [["couple", "💑", "Couple", "Honeymoon, anniversary, us-time"], ["family", "👨‍👩‍👧", "Family", "Kids, parents, everyone"], ["friends", "🥂", "Friends", "The group chat finally agreed"], ["solo", "🎒", "Solo", "Just me, my pace"]],
    vibe: [["beach", "🏝️", "Beaches"], ["mountains", "🏔️", "Mountains"], ["snow", "❄️", "Snow & auroras"], ["culture", "🏛️", "Culture"], ["food", "🍜", "Food trails"], ["adventure", "🧗", "Adventure"], ["romance", "🌅", "Romance"], ["city", "🌆", "City lights"], ["nature", "🌿", "Nature"]],
    len: [["short", "⚡", "Quick escape", "4–5 days", [4, 5]], ["week", "🗓️", "About a week", "6–8 days", [6, 8]], ["long", "🧭", "The big one", "9+ days", [9, 14]]],
  };
  const st = { step: 0, who: null, vibes: [], month: null, len: null, pick: 0, results: [] };
  const stage = $("#mqStage");

  function renderStep(dir = 1) {
    const s = st.step;
    $("#mqBar").style.width = `${Math.min(100, (s + 1) * 25)}%`;
    $("#mqStep").textContent = s < 4 ? `Question ${s + 1} of 4` : "Your matches";
    let html = "";
    const back = s > 0 ? `<button class="mq__back" data-back>← Back</button>` : "<span></span>";
    if (s === 0) {
      html = `<div class="mq"><h3>Who's going?</h3><p class="hint">Pick one.</p><div class="opts">${Q.who.map(([k, e, t, sm]) => `<button class="opt ${st.who === k ? "is-on" : ""}" data-who="${k}"><span class="emo">${e}</span><b>${t}</b><small>${sm}</small></button>`).join("")}</div></div>`;
    } else if (s === 1) {
      html = `<div class="mq"><h3>What's the vibe?</h3><p class="hint">Pick as many as you like.</p><div class="opts opts--3">${Q.vibe.map(([k, e, t]) => `<button class="opt ${st.vibes.includes(k) ? "is-on" : ""}" data-vibe="${k}" aria-pressed="${st.vibes.includes(k)}"><span class="emo">${e}</span><b>${t}</b></button>`).join("")}</div><div class="mq__nav">${back}<button class="btn btn--coral" data-next ${st.vibes.length ? "" : "disabled style='opacity:.4;pointer-events:none'"}>Next →</button></div></div>`;
    } else if (s === 2) {
      html = `<div class="mq"><h3>When do you want to go?</h3><p class="hint">Pick a month — we'll check the weather for you.</p><div class="monthpick">${MONTHS.map((m, i) => `<button class="${st.month === i + 1 ? "is-on" : ""}" data-month="${i + 1}">${m}</button>`).join("")}</div><div class="mq__nav">${back}<button class="mq__back" data-month="0">I'm flexible →</button></div></div>`;
    } else if (s === 3) {
      html = `<div class="mq"><h3>How long can you get away?</h3><p class="hint">Be honest. We won't tell your boss.</p><div class="opts opts--3">${Q.len.map(([k, e, t, sm]) => `<button class="opt ${st.len === k ? "is-on" : ""}" data-len="${k}"><span class="emo">${e}</span><b>${t}</b><small>${sm}</small></button>`).join("")}</div><div class="mq__nav">${back}<span></span></div></div>`;
    } else {
      html = renderResults();
    }
    const swap = () => {
      stage.innerHTML = html;
      if (s === 4) animatePass();
      if (hasGsap) gsap.fromTo(stage.firstElementChild, { x: 50 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" });
      if (hasGsap && s < 4) gsap.from($$(".opt, .monthpick button", stage), { y: 20, opacity: 0, duration: 0.5, stagger: 0.03, delay: 0.1, ease: "power2.out" });
    };
    if (hasGsap && stage.firstElementChild) gsap.to(stage.firstElementChild, { x: -50 * dir, opacity: 0, duration: 0.3, ease: "power2.in", onComplete: swap });
    else swap();
  }

  function score() {
    const L = Q.len.find((l) => l[0] === st.len)?.[4] || [6, 8];
    const max = st.vibes.length * 3 + 2 + 3 + 2;
    return D.destinations
      .map((d) => {
        let sc = 0;
        st.vibes.forEach((v) => { if (d.tags.includes(v)) sc += 3; });
        if (d.for.includes(st.who)) sc += 2;
        sc += st.month ? (d.best.includes(st.month) ? 3 : -2) : 1.5;
        const [a, b] = d.days.match(/\d+/g).map(Number);
        if (a <= L[1] && b >= L[0]) sc += 2;
        return { d, pct: Math.max(40, Math.min(98, Math.round(48 + (48 * sc) / max) + (d.trips ? 2 : d.status ? 1 : 0))) };
      })
      .sort((x, y) => y.pct - x.pct)
      .slice(0, 3);
  }

  function passHTML(r) {
    const d = r.d;
    const who = Q.who.find((w) => w[0] === st.who)?.[2] || "You";
    const len = Q.len.find((l) => l[0] === st.len)?.[3] || d.days;
    const seat = `${10 + ((d.key.length * 7) % 20)}${"ABCDEF"[d.key.length % 6]}`;
    return `<div class="pass" id="matchPass">
      <div class="pass__main">
        <div class="pass__brand"><span><b>travelfunda</b> · boarding pass</span></div>
        <div class="pass__route">
          <div><div class="pass__code">${origin.code}</div><div class="pass__city">${esc(origin.city)}</div></div>
          <div class="pass__fly"><i>✈</i></div>
          <div style="text-align:right"><div class="pass__code">${d.code}</div><div class="pass__city">${esc(d.name)}</div></div>
        </div>
        <div class="pass__grid">
          <div><b>Passenger</b><span>${who}</span></div>
          <div><b>Month</b><span>${st.month ? MONTHS[st.month - 1] : "Flexible"}</span></div>
          <div><b>Duration</b><span>${len}</span></div>
          <div><b>Gate</b><span>TF${String(B.since).slice(2)}</span></div>
          <div><b>Seat</b><span>${seat}</span></div>
          <div><b>Match</b><span style="color:var(--coral)">${r.pct}%</span></div>
        </div>
      </div>
      <div class="pass__stub"><div><div class="pass__code">${d.code}</div><div class="pass__city">${esc(d.place)}</div></div><div class="barcode"></div></div>
      <span class="stamp">MATCHED</span>
    </div>`;
  }

  function renderResults() {
    st.results = score();
    st.pick = 0;
    return `<div class="results">
      <div class="match-list">${st.results.map((r, i) => `<button class="match ${i === 0 ? "is-on" : ""}" data-pick="${i}" data-cursor="Pick"><img src="${r.d.img.replace("w=1200", "w=500")}" alt="" /><span><b>${esc(r.d.name)}</b><i>${r.pct}% match</i></span></button>`).join("")}</div>
      <div class="pass-slot"><div class="pass-slot__clip" id="passClip">${passHTML(st.results[0])}</div></div>
      <div class="pass-actions">
        <button class="btn btn--coral" data-plan>Plan this trip →</button>
        <button class="btn btn--ghost" data-fly>Fly there on the globe</button>
        <button class="btn btn--ghost" data-restart>↺ Start over</button>
      </div></div>`;
  }

  function animatePass() {
    if (!hasGsap) return;
    gsap.fromTo("#matchPass", { yPercent: -105 }, { yPercent: 0, duration: 1.2, ease: "power2.out" });
    gsap.fromTo("#matchPass .stamp", { scale: 3, opacity: 0, rotate: -30 }, { scale: 1, opacity: 1, rotate: -12, duration: 0.5, delay: 1.1, ease: "back.out(2)" });
  }

  stage.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.who) { st.who = t.dataset.who; t.classList.add("is-on"); st.step = 1; setTimeout(() => renderStep(1), 180); }
    else if (t.dataset.vibe) {
      const v = t.dataset.vibe;
      st.vibes = st.vibes.includes(v) ? st.vibes.filter((x) => x !== v) : [...st.vibes, v];
      t.classList.toggle("is-on"); t.setAttribute("aria-pressed", st.vibes.includes(v));
      const nx = $("[data-next]", stage);
      nx.disabled = !st.vibes.length; nx.style.opacity = st.vibes.length ? 1 : 0.4; nx.style.pointerEvents = st.vibes.length ? "auto" : "none";
      if (hasGsap) gsap.fromTo(t.querySelector(".emo"), { scale: 1.6 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
    }
    else if (t.hasAttribute("data-next")) { st.step = 2; renderStep(1); }
    else if (t.dataset.month !== undefined) { st.month = +t.dataset.month || null; t.classList.add("is-on"); st.step = 3; setTimeout(() => renderStep(1), 180); }
    else if (t.dataset.len) { st.len = t.dataset.len; t.classList.add("is-on"); st.step = 4; setTimeout(() => renderStep(1), 180); }
    else if (t.hasAttribute("data-back")) { st.step--; renderStep(-1); }
    else if (t.dataset.pick !== undefined) {
      st.pick = +t.dataset.pick;
      $$(".match", stage).forEach((m, i) => m.classList.toggle("is-on", i === st.pick));
      $("#passClip").innerHTML = passHTML(st.results[st.pick]);
      animatePass();
    }
    else if (t.hasAttribute("data-plan")) prefillTrip(st.results[st.pick].d.key, `Trip Matcher: ${Q.who.find((w) => w[0] === st.who)?.[2]}, ${st.vibes.join(", ")}, ${st.month ? MONTHS[st.month - 1] : "flexible month"}, ${Q.len.find((l) => l[0] === st.len)?.[3]}`);
    else if (t.hasAttribute("data-fly")) { const k = st.results[st.pick].d.key; scrollToEl(document.body, 0); setTimeout(() => flyTo(k), 600); }
    else if (t.hasAttribute("data-restart")) { Object.assign(st, { step: 0, who: null, vibes: [], month: null, len: null }); renderStep(-1); }
  });
  renderStep();

  /* ---------- about + polaroid wall ---------- */
  $("#aboutTitle").innerHTML = esc(D.about.title).replace("one family.", "<em>one family.</em>");
  $("#aboutParas").innerHTML = D.about.paras.map((p) => `<p>${esc(p)}</p>`).join("");
  const spots = [[0, 0, -7], [30, 3, 5], [58, 8, -4], [6, 34, 6], [34, 30, -3], [60, 38, 8], [14, 62, -5], [44, 64, 4]];
  $("#polaroids").innerHTML = D.about.photos.slice(0, 8).map((ph, i) => `<figure class="polaroid" style="--x:${spots[i][0]}%;--y:${spots[i][1]}%;z-index:${i + 1}" data-rot="${spots[i][2]}"><img src="${ph.src}" alt="${esc(ph.cap)}" loading="lazy" draggable="false" /><span>${esc(ph.cap)}</span></figure>`).join("");
  let zTop = 20;
  $$(".polaroid").forEach((el) => {
    if (hasGsap) gsap.set(el, { rotate: +el.dataset.rot });
    if (!fine || !hasGsap) { el.addEventListener("click", () => { el.style.zIndex = ++zTop; if (hasGsap) gsap.fromTo(el, { rotate: 0, scale: 1.08 }, { rotate: +el.dataset.rot, scale: 1, duration: 0.6, ease: "back.out(2)" }); }); return; }
    let sx, sy, ox, oy, drag = false;
    el.dataset.cursor = "Drag";
    el.addEventListener("pointerdown", (e) => {
      drag = true; el.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY; ox = gsap.getProperty(el, "x"); oy = gsap.getProperty(el, "y");
      el.style.zIndex = ++zTop;
      gsap.to(el, { scale: 1.07, rotate: 0, duration: 0.3 });
    });
    el.addEventListener("pointermove", (e) => { if (drag) gsap.set(el, { x: ox + e.clientX - sx, y: oy + e.clientY - sy }); });
    const end = () => { if (!drag) return; drag = false; gsap.to(el, { scale: 1, rotate: +el.dataset.rot * 0.6, duration: 0.6, ease: "back.out(2)" }); };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  });

  /* ---------- what's inside ---------- */
  $("#insideGrid").innerHTML = D.features.map((f, i) => `<article class="note"><span class="note__no">Boarding note · ${String(i + 1).padStart(2, "0")}</span><span class="note__icon">${f.icon}</span><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></article>`).join("");
  $$(".note").forEach((n) => n.addEventListener("pointermove", (e) => { const r = n.getBoundingClientRect(); n.style.setProperty("--mx", e.clientX - r.left + "px"); n.style.setProperty("--my", e.clientY - r.top + "px"); }));

  /* ---------- sample itinerary (the real docket) ---------- */
  const IT = D.itinerary;
  const N = IT.stops.length;
  $("#itinPass").innerHTML = `
    <div class="pass__main">
      <div class="pass__photo"><img id="itinImg" src="${IT.photo}" alt="Mountain railway on a Travelfunda trip" loading="lazy" /></div>
      <div class="pass__brand"><span><b>travelfunda</b> · sample ${esc(IT.no)}</span><span>${esc(IT.length)}</span></div>
      <div class="pass__route">
        <div><div class="pass__code">${IT.from.code}</div><div class="pass__city">${IT.from.city}</div></div>
        <div class="pass__fly"><i>✈</i></div>
        <div style="text-align:right"><div class="pass__code">${IT.to.code}</div><div class="pass__city">${IT.to.city}</div></div>
      </div>
      <div class="pass__grid"><div><b>Trip</b><span>${esc(IT.title)}</span></div><div><b>Dates</b><span>${esc(IT.dates)}</span></div><div><b>Format</b><span>Live docket</span></div></div>
    </div>
    <div class="pass__stub"><div><div class="pass__city">STOP</div><div class="pass__code" id="itinDayNo">1/${N}</div></div><div class="barcode"></div></div>`;
  const proj = (s) => [40 + (440 * (s.lng - 1.5)) / 8, 40 + (220 * (53 - s.lat)) / 7];
  const pts = IT.stops.map(proj);
  const segs = pts.slice(1).map((p, i) => {
    const a = pts[i], dx = p[0] - a[0], dy = p[1] - a[1], L = Math.hypot(dx, dy) || 1, k = Math.min(38, L * 0.28);
    return `M${a[0].toFixed(1)},${a[1].toFixed(1)} Q${((a[0] + p[0]) / 2 - (dy / L) * k).toFixed(1)},${((a[1] + p[1]) / 2 + (dx / L) * k).toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  });
  const lab = [[14, 4, "start"], [14, 4, "start"], [14, 4, "start"], [-14, 20, "end"], [16, 22, "start"], [16, -10, "start"]];
  $("#route").innerHTML = `<span class="route__label">Route · ${esc(IT.title)}</span><svg viewBox="0 0 640 290" role="img" aria-label="Route map: ${IT.stops.map((s) => s.city).join(", ")}">
    ${segs.map((d) => `<path class="route__path" d="${d}"/>`).join("")}
    ${segs.map((d, i) => `<path class="route__done" data-seg="${i}" d="${d}"/>`).join("")}
    ${pts.map((p, i) => `<g class="route__stop" data-i="${i}"><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6"/><text x="${(p[0] + lab[i % lab.length][0]).toFixed(1)}" y="${(p[1] + lab[i % lab.length][1]).toFixed(1)}" text-anchor="${lab[i % lab.length][2]}">${i === N - 1 ? "HOME ✈" : esc(IT.stops[i].city.toUpperCase())}</text></g>`).join("")}
    <text class="route__plane" id="routePlane" text-anchor="middle" dominant-baseline="central" x="${pts[0][0]}" y="${pts[0][1]}">✈</text></svg>`;
  const doneEls = $$(".route__done");
  doneEls.forEach((el) => { const L = el.getTotalLength(); el.style.strokeDasharray = L; el.style.strokeDashoffset = L; el.dataset.len = L; });
  $("#itinTabs").innerHTML = IT.stops.map((s, i) => `<button class="tab ${i ? "" : "is-on"}" data-i="${i}" role="tab"><b>${esc(s.days)}</b><span>${esc(s.city)}</span></button>`).join("");
  let curStop = 0, autoTimer = null;
  function showStop(i, animate = true) {
    const s = IT.stops[i], prev = curStop;
    curStop = i;
    $$(".tab").forEach((t, j) => t.classList.toggle("is-on", j === i));
    $$(".route__stop").forEach((g, j) => { g.classList.toggle("is-on", j === i); g.classList.toggle("is-past", j < i); });
    $("#itinDayNo").textContent = `${i + 1}/${N}`;
    doneEls.forEach((el, j) => {
      const L = +el.dataset.len, show = j < i;
      if (hasGsap && animate && !reduce) gsap.to(el, { strokeDashoffset: show ? 0 : L, duration: j === i - 1 && i > prev ? 1 : 0.4, ease: "power2.inOut" });
      else el.style.strokeDashoffset = show ? 0 : L;
    });
    const plane = $("#routePlane");
    if (i > 0 && hasGsap && animate && !reduce) {
      const seg = doneEls[i - 1], L = +seg.dataset.len, o = { t: i > prev ? 0 : 1 };
      gsap.to(o, { t: 1, duration: 1, ease: "power2.inOut", onUpdate: () => {
        const p = seg.getPointAtLength(L * o.t), q = seg.getPointAtLength(Math.min(L, L * o.t + 1));
        plane.setAttribute("x", p.x); plane.setAttribute("y", p.y);
        plane.setAttribute("transform", `rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI} ${p.x} ${p.y})`);
      } });
    } else { plane.setAttribute("x", pts[i][0]); plane.setAttribute("y", pts[i][1]); plane.removeAttribute("transform"); }
    const items = i === N - 1 ? ["Airport pick-up & drop", "Maps & navigation routes", "Day-by-day plan with timings"] : IT.folder;
    $("#itinPanel").innerHTML = `<h3>${esc(s.days)} — ${esc(s.city)}</h3>
      <p class="itin__meta"><span>${esc(s.country)}</span><span>${esc(s.dates)}</span></p>
      <p class="eyebrow" style="margin-bottom:12px">Inside this day's folder</p>
      <ul class="folder">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <div class="itin__foot"><p>The real docket has a folder like this for every day of the trip.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn--line" href="${B.sampleLink}" target="_blank" rel="noopener">Open the live sample ↗</a><button class="btn btn--dark" data-itin-plan>Get a plan like this →</button></div></div>`;
    if (hasGsap && animate) gsap.fromTo("#itinPanel h3, .itin__meta, .folder li, .itin__foot", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: "power3.out" });
  }
  const stopAuto = () => { clearInterval(autoTimer); autoTimer = null; };
  $("#itinTabs").addEventListener("click", (e) => { const t = e.target.closest(".tab"); if (t) { stopAuto(); showStop(+t.dataset.i); } });
  $("#route").addEventListener("click", (e) => { const g = e.target.closest(".route__stop"); if (g) { stopAuto(); showStop(+g.dataset.i); } });
  $("#itinTabs").addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    stopAuto();
    const n = (curStop + (e.key === "ArrowRight" ? 1 : -1) + N) % N;
    showStop(n); $$(".tab")[n].focus();
  });
  $("#itinPanel").addEventListener("click", (e) => { if (e.target.closest("[data-itin-plan]")) prefillTrip("", "I'd like a live docket like the Europe sample."); });
  showStop(0, false);
  const startAuto = () => { if (autoTimer || reduce) return; autoTimer = setInterval(() => { if (curStop >= N - 1) return stopAuto(); showStop(curStop + 1); }, 2400); };

  /* ---------- FAQ ---------- */
  $("#faqList").innerHTML = D.faq.map((f, i) => `<div class="qa"><button aria-expanded="false"><i>№ ${String(i + 1).padStart(2, "0")}</i><span>${esc(f.q)}</span><b>+</b></button><div class="qa__a"><p>${esc(f.a)}</p></div></div>`).join("");
  function toggleQA(qa, open, animate = true) {
    qa.classList.toggle("is-open", open);
    qa.querySelector("button").setAttribute("aria-expanded", open);
    const a = qa.querySelector(".qa__a");
    if (hasGsap && animate) gsap.to(a, { height: open ? "auto" : 0, duration: 0.5, ease: "power3.inOut", onComplete: () => window.ScrollTrigger && ScrollTrigger.refresh() });
    else a.style.height = open ? "auto" : "0";
  }
  $("#faqList").addEventListener("click", (e) => {
    const b = e.target.closest(".qa button");
    if (!b) return;
    const qa = b.parentElement, open = !qa.classList.contains("is-open");
    $$(".qa.is-open").forEach((q) => q !== qa && toggleQA(q, false));
    toggleQA(qa, open);
  });
  toggleQA($(".qa"), true, false);
  $("#faqAsk").addEventListener("click", () => window.TFChat?.open());

  /* ---------- numbers ---------- */
  const SN = B.stats;
  $("#numbers").innerHTML = [[SN.trips, "+", "Trips planned, and counting"], [SN.countries, "", "Countries planned"], [SN.years, "", "Years at the Indore desk"], [100, "%", "Custom. Nothing pulled off a shelf."]]
    .map(([v, s, l]) => `<div class="num"><span class="num__val" data-count="${v}" data-suffix="${s}">${v}${s}</span><span class="num__label">${l}</span></div>`).join("");

  /* ---------- reviews ---------- */
  const RV = D.reviews, fi = D.featuredReview || 0, feat = RV[fi];
  if (feat) {
    $("#reviewFeature").innerHTML = `<blockquote class="quote" id="quote">${("“" + feat.quote + "”").split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(" ")}</blockquote>
      <div class="quote__by"><span class="quote__av">${esc(feat.name[0])}</span><div><b>${esc(feat.name)}</b><span>${esc(feat.city)} · ${esc(feat.date)}</span></div></div>`;
  }
  const RS = D.reviewStats;
  $("#reviewStats").innerHTML = `<b>${RS.entries}</b> entries on file · <b>${RS.years}</b> years in the book · <b>${RS.countries}</b> countries planned`;
  const others = RV.filter((_, i) => i !== fi), half = Math.ceil(others.length / 2);
  const rcard = (r, dup) => `<article class="rcard" ${dup ? 'aria-hidden="true"' : 'tabindex="0"'}>${r.trip ? `<span class="rcard__trip">${esc(r.trip)}</span>` : ""}<span class="rcard__stamp">APPROVED</span><p>“${esc(r.quote)}”</p><div class="rcard__by"><b>${esc(r.name)}</b><span>${esc(r.city)}<br>${esc(r.date)}</span></div></article>`;
  const rrow = (list, rev) => `<div class="rrow ${rev ? "rrow--rev" : ""}">${list.map((r) => rcard(r)).join("")}${list.map((r) => rcard(r, true)).join("")}</div>`;
  $("#reviewRows").innerHTML = rrow(others.slice(0, half)) + rrow(others.slice(half), true);
  $("#reviewRows").addEventListener("click", (e) => { const c = e.target.closest(".rcard"); if (c) c.classList.toggle("is-open"); });
  $("#reviewWrite").href = `mailto:${B.email}?subject=${encodeURIComponent("A note for the Travelfunda register")}`;

  /* ---------- contact ---------- */
  const wa = B.whatsapp ? `<li><a href="https://wa.me/${B.whatsapp}" target="_blank" rel="noopener"><i>💬</i> WhatsApp us</a></li>` : "";
  const tel = B.phone ? `<li><a href="tel:${B.phoneHref}"><i>☎</i> ${esc(B.phone)}</a></li>` : "";
  $("#contactList").innerHTML = `
    <li><a href="mailto:${B.email}"><i>✉</i> ${esc(B.email)}</a></li>${tel}${wa}
    <li><span><i>⌂</i> ${esc(B.address)}</span></li>
    <li><a href="${B.payment}" target="_blank" rel="noopener"><i>₹</i> Pay for your trip — UPI, card or bank</a></li>
    <li><a href="${B.instagram}" target="_blank" rel="noopener"><i>◎</i> @travelfunda on Instagram</a></li>`;
  $("#footerContact").innerHTML = `<a href="mailto:${B.email}">${esc(B.email)}</a>${B.phone ? `<a href="tel:${B.phoneHref}">${esc(B.phone)}</a>` : ""}<span>${esc(B.address)}</span><a href="${B.instagram}" target="_blank" rel="noopener">Instagram ↗</a><a href="${B.facebook}" target="_blank" rel="noopener">Facebook ↗</a>`;
  $("#footerLinks").innerHTML = `<a href="#destinations">Destinations</a><a href="#how">How we plan</a><a href="#itinerary">Sample itinerary</a><a href="#reviews">Testimonials</a><a href="#faq">Questions</a><a href="${B.payment}" target="_blank" rel="noopener">Pay online ↗</a><a href="${B.privacy}" target="_blank" rel="noopener">Privacy policy</a><a href="${B.terms}" target="_blank" rel="noopener">Terms & conditions</a><a href="${B.cookies}" target="_blank" rel="noopener">Cookie policy</a>`;
  $("#year").textContent = new Date().getFullYear();
  $("#fFrom").innerHTML = DEP.map((d) => `<option value="${d.code}">${esc(d.city)}</option>`).join("") + `<option value="IND">Elsewhere in India</option>`;
  $("#fFrom").value = origin.code;
  $("#fToList").innerHTML = W.map((w) => `<option value="${esc(w.name)}">`).join("") + `<option value="Surprise me">`;
  $("#ticketNo").textContent = `TF-${String(new Date().getFullYear()).slice(2)}${String(new Date().getMonth() + 1).padStart(2, "0")}-${(Math.random() * 900 + 100) | 0}`;
  $("#bpFrom").textContent = origin.code;
  let lastTo = "???";
  function updatePass() {
    const fc = $("#fFrom").value;
    const t = $("#fTo").value.trim();
    const w = findW(t);
    const tc = w ? w.code : t ? (/surprise/i.test(t) ? "ANY" : t.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase().padEnd(3, "X")) : "???";
    if ($("#bpFrom").textContent !== fc) flap($("#bpFrom"), fc);
    if (tc !== lastTo) { flap($("#bpTo"), tc); lastTo = tc; }
    $("#bpStub").textContent = `${fc} → ${tc}`;
    const n = [...tc].reduce((a, c) => a + c.charCodeAt(0), 0);
    $("#bpSeat").textContent = `${(n % 38) + 2}${"ABCDEF"[n % 6]}`;
  }
  $("#fFrom").addEventListener("change", () => { updatePass(); if (DEP.some((d) => d.code === $("#fFrom").value)) setOrigin($("#fFrom").value); });
  $("#fTo").addEventListener("change", updatePass);
  $("#fTo").addEventListener("input", () => { clearTimeout(window.__tfT); window.__tfT = setTimeout(updatePass, 350); });
  $("#fMonth").innerHTML = `<option value="">Flexible</option>` + MONTHS.map((m) => `<option>${m}</option>`).join("");
  $("#feelChips").innerHTML = ["🏖 Beaches", "⛰ Mountains", "🏙 Cities", "🌾 Countryside", "🏛 Historical sites", "✨ Other"].map((c) => `<button type="button" aria-pressed="false">${c}</button>`).join("");
  $("#feelChips").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    b.classList.toggle("is-on"); b.setAttribute("aria-pressed", b.classList.contains("is-on"));
    if (hasGsap) gsap.fromTo(b, { scale: 0.9 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  });

  function prefillTrip(key, note) {
    if (key) { const w = findW(key); $("#fTo").value = w ? w.name : byKey[key] ? byKey[key].name : key; updatePass(); }
    if (note) $("#fMsg").value = note;
    scrollToEl("#contact", -40);
    const f = $("#tripForm");
    setTimeout(() => {
      $("#fName").focus({ preventScroll: true });
      if (hasGsap) gsap.fromTo(f, { boxShadow: "0 0 0 0 rgba(92,195,242,.8)" }, { boxShadow: "0 0 0 14px rgba(92,195,242,0)", duration: 1.2 });
    }, 1300);
  }

  $("#tripForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#fName"), phone = $("#fPhone"), email = $("#fEmail");
    const okName = name.value.trim().length > 1;
    const okPhone = phone.value.replace(/\D/g, "").length >= 8;
    const okEmail = /^\S+@\S+\.\S+$/.test(email.value.trim());
    const okReach = okPhone || okEmail;
    [[name, okName], [phone, okReach], [email, okReach]].forEach(([el, v]) => {
      el.parentElement.classList.toggle("is-error", !v);
      if (!v && hasGsap) gsap.fromTo(el, { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1,0.3)" });
    });
    if (!okName || !okReach) { $("#formMsg").textContent = "Please add your name and an email or WhatsApp number we can reach."; return; }
    const dest = $("#fTo").value.trim() || "Surprise me!";
    const fromSel = $("#fFrom"), fromTxt = fromSel.options[fromSel.selectedIndex].text;
    const feel = $$("#feelChips .is-on").map((b) => b.textContent.replace(/^\S+\s/, "")).join(", ") || "-";
    const lines = [`Name: ${name.value.trim()}`, `Email: ${email.value.trim() || "-"}`, `WhatsApp: ${phone.value.trim() || "-"}`, `Flying from: ${fromTxt}`, `Where to: ${dest}`, `How long: ${$("#fDur").value}`, `Month: ${$("#fMonth").value || "Flexible"}`, `Travellers: ${$("#fPax").value}`, `Trip feel: ${feel}`, `Note: ${$("#fMsg").value.trim() || "-"}`];
    const btn = $("#formBtn");
    btn.classList.add("is-flying");
    $("#tripForm").classList.remove("is-flying"); void $("#tripForm").offsetWidth; $("#tripForm").classList.add("is-flying");
    $("#formMsg").textContent = B.whatsapp ? "Opening WhatsApp with your boarding pass…" : "Opening your email app with your boarding pass…";
    setTimeout(() => {
      if (B.whatsapp) open(`https://wa.me/${B.whatsapp}?text=${encodeURIComponent("Hi Travelfunda! Here's my boarding pass for a custom trip.\n\n" + lines.join("\n"))}`, "_blank");
      else location.href = `mailto:${B.email}?subject=${encodeURIComponent(`Trip enquiry: ${fromTxt} → ${dest} — ${name.value.trim()}`)}&body=${encodeURIComponent("Hi Travelfunda,\n\nHere's the trip I have in mind.\n\n" + lines.join("\n"))}`;
      $("#formMsg").innerHTML = `Nothing opened? Write to <a href="mailto:${B.email}" style="text-decoration:underline">${esc(B.email)}</a> — we usually reply within two business days.`;
      btn.classList.remove("is-flying");
    }, 700);
  });

  /* ---------- nav ---------- */
  const nav = $("#nav");
  let lastY = 0;
  const onScroll = (y) => {
    nav.classList.toggle("is-solid", y > 40);
    if (!nav.classList.contains("is-open")) nav.classList.toggle("is-hidden", y > lastY && y > 700);
    lastY = y;
  };
  if (lenis) lenis.on("scroll", ({ scroll }) => onScroll(scroll));
  else addEventListener("scroll", () => onScroll(scrollY), { passive: true });
  $("#burger").addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    $("#burger").setAttribute("aria-expanded", open);
    open ? lenis?.stop() : lenis?.start();
  });
  $("#navLinks").addEventListener("click", (e) => { if (e.target.closest("a")) lenis?.start(); });

  /* ---------- cursor + magnetic ---------- */
  if (fine && hasGsap && !reduce) {
    const cur = $("#cursor"), lab = $("#cursorLabel");
    const xTo = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3" }), yTo = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3" });
    addEventListener("mousemove", (e) => { cur.classList.add("is-on"); xTo(e.clientX); yTo(e.clientY); });
    document.addEventListener("mouseleave", () => cur.classList.remove("is-on"));
    document.addEventListener("mouseover", (e) => {
      const big = e.target.closest("[data-cursor]");
      const link = e.target.closest("a, button, input, select, textarea, label");
      cur.classList.toggle("is-big", !!big && !e.target.closest(".chat"));
      cur.classList.toggle("is-link", !big && !!link);
      lab.textContent = big ? big.dataset.cursor : "";
    });
    document.addEventListener("mousemove", (e) => {
      const m = e.target.closest(".magnetic");
      if (!m) return;
      const r = m.getBoundingClientRect();
      gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: "power3.out" });
    });
    $$(".magnetic").forEach((m) => m.addEventListener("mouseleave", () => gsap.to(m, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" })));
  }

  /* ---------- scroll animations ---------- */
  function scrollAnims() {
    if (!hasGsap || !window.ScrollTrigger) return;
    gsap.to("#progressBar", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
    if (reduce) return;

    // hero parallax out
    gsap.to(".hero__content", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(globeEl, { scale: 0.82, yPercent: 14, opacity: 0.25, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });

    // headings & eyebrows
    ScrollTrigger.batch(".section-head, .how__head, .matcher__intro, .contact__intro, .reviews .eyebrow, .reviews__cta, .reviews__stats", {
      start: "top 85%", once: true,
      onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out" }),
    });

    // cards
    gsap.set(".card", { opacity: 0, y: 90 });
    ScrollTrigger.batch(".card", {
      start: "top 92%", once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, ease: "power3.out", overwrite: "auto" }),
    });

    // horizontal how-we-plan (desktop)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 861px)", () => {
      const rail = $("#howRail"), plane = $("#howPlane");
      const dist = () => Math.max(0, rail.scrollWidth - (innerWidth - rail.getBoundingClientRect().left) + 60);
      if (dist() < 40) return;
      gsap.to(rail, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: "#how", pin: "#howPin", start: "top top", end: () => "+=" + dist() * 1.1, scrub: 1, invalidateOnRefresh: true,
          onUpdate: (s) => { plane.style.left = `calc(${s.progress * 100}% - ${s.progress * 22}px)`; },
        },
      });
    });
    mm.add("(max-width: 860px)", () => {
      ScrollTrigger.batch(".step", { start: "top 88%", once: true, onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }) });
    });

    // matcher, itinerary, form entrance
    gsap.from(".matcher__stage", { x: 80, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: "#matcher", start: "top 70%", once: true } });
    gsap.from("#itinPass", { y: 80, rotate: -4, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: "#itinerary", start: "top 70%", once: true } });
    gsap.from(".itin__days", { y: 80, opacity: 0, duration: 1.2, delay: 0.15, ease: "power3.out", scrollTrigger: { trigger: "#itinerary", start: "top 70%", once: true } });
    gsap.from("#tripForm", { y: 80, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: "#contact", start: "top 70%", once: true } });
    gsap.to(".contact__bg", { yPercent: 10, ease: "none", scrollTrigger: { trigger: "#contact", start: "top bottom", end: "bottom top", scrub: true } });

    // counters
    $$(".num__val").forEach((el) => {
      const to = +el.dataset.count, from = +(el.dataset.from || 0), suf = el.dataset.suffix || "";
      const o = { v: from };
      el.textContent = from + suf;
      gsap.to(o, { v: to, duration: 2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true }, onUpdate: () => (el.textContent = Math.round(o.v) + suf) });
    });
    gsap.from(".num", { y: 50, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".numbers", start: "top 80%", once: true } });

    // new sections
    gsap.from(".about__text > *", { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "#about", start: "top 75%", once: true } });
    gsap.from(".polaroid", { y: -160, opacity: 0, rotate: () => gsap.utils.random(-40, 40), duration: 1.1, stagger: 0.09, ease: "back.out(1.4)", scrollTrigger: { trigger: "#polaroids", start: "top 80%", once: true } });
    ScrollTrigger.batch(".note", { start: "top 90%", once: true, onEnter: (els) => gsap.from(els, { y: 70, opacity: 0, rotateX: -25, transformPerspective: 800, duration: 1, stagger: 0.1, ease: "power3.out" }) });
    ScrollTrigger.batch(".qa", { start: "top 92%", once: true, onEnter: (els) => gsap.from(els, { x: 60, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }) });
    gsap.from(".faq__grid > div:first-child > *", { y: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "#faq", start: "top 75%", once: true } });
    ScrollTrigger.create({ trigger: "#route", start: "top 70%", once: true, onEnter: startAuto });

    // review word-by-word light-up
    const words = $$("#quote .w");
    if (words.length) gsap.to(words, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: "#quote", start: "top 80%", end: "bottom 50%", scrub: true } });
    else $$("#quote .w").forEach((w) => (w.style.opacity = 1));

    // marquee speed reacts to scroll velocity
    const track = $("#marquee");
    ScrollTrigger.create({
      onUpdate: (s) => {
        const v = Math.min(4, 1 + Math.abs(s.getVelocity()) / 800);
        track.getAnimations().forEach((a) => (a.playbackRate = s.direction < 0 ? -v : v));
      },
    });
  }

  /* ---------- loader + intro ---------- */
  function intro() {
    document.body.classList.remove("is-loading");
    lenis?.start();
    if (!hasGsap || reduce) { $("#loader").remove(); return; }
    const tl = gsap.timeline();
    tl.to("#loader", { yPercent: -100, duration: 1, ease: "power4.inOut", onComplete: () => $("#loader").remove() })
      .from(".hero__title .word", { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.08, ease: "power4.out" }, "-=0.45")
      .from(".reveal-hero", { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }, "-=0.7")
      .from("#globe > *", { opacity: 0, scale: 0.7, duration: 1.8, ease: "power3.out" }, "-=1.6")
      .from(".nav > *", { y: -30, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }, "-=1.4");
  }

  function runLoader() {
    const path = $("#flightPath"), plane = $("#loaderPlane"), pct = $("#loaderPct");
    const len = path.getTotalLength();
    const place = (p) => {
      const pt = path.getPointAtLength(len * p), pt2 = path.getPointAtLength(Math.min(len, len * p + 1));
      const ang = (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180) / Math.PI;
      plane.setAttribute("transform", `translate(${pt.x},${pt.y}) rotate(${ang})`);
      pct.textContent = Math.round(p * 100) + "%";
    };
    if (!hasGsap || reduce) { place(1); return setTimeout(intro, 200); }
    const o = { p: 0 };
    let loaded = document.readyState === "complete";
    addEventListener("load", () => (loaded = true));
    const start = performance.now();
    gsap.to(o, {
      p: 0.85, duration: 1.4, ease: "power2.inOut", onUpdate: () => place(o.p),
      onComplete: function wait() {
        if (loaded || performance.now() - start > 4500) gsap.to(o, { p: 1, duration: 0.5, ease: "power2.out", onUpdate: () => place(o.p), onComplete: intro });
        else setTimeout(wait, 120);
      },
    });
  }

  initGlobe();
  scrollAnims();
  runLoader();
  addEventListener("load", () => window.ScrollTrigger && ScrollTrigger.refresh());

  /* ---------- public API (used by the chatbot) ---------- */
  window.TFApp = {
    flyTo, openDest, openPlace, prefillTrip, scrollToEl, startTour, byKey, closeDest, findW,
    addToPass: (k) => { const w = findW(k); const name = w ? w.name : byKey[k] ? byKey[k].name : k; $("#fTo").value = name; updatePass(); if (w) flyToW(w); toast(`<b>${esc(name)}</b> is on your boarding pass.`, { label: "View pass", fn: () => scrollToEl("#contact", -40) }); },
  };
})();
