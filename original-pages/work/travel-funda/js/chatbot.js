/* =========================================================
   FUNDA — AI TRAVEL PLANNER CHATBOT
   1) Tries the real AI at /api/chat (Claude, see api/chat.js)
   2) If that isn't available, uses the built-in travel brain below,
      so the chat always works — even when the site is opened as a file.
   ========================================================= */
(() => {
  const D = window.TF, B = D.business;
  const $ = (s) => document.querySelector(s);
  const byKey = Object.fromEntries(D.destinations.map((d) => [d.key, d]));
  const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const chat = $("#chat"), log = $("#chatLog"), input = $("#chatInput"), chips = $("#chatChips");
  let history = [], busy = false, started = false, lastDest = null, lastWorld = null;
  let apiUp = location.protocol.startsWith("http") && B.ai === true;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fmt = (s) =>
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>')
      .replace(/(\+91[\d\s]{9,14}\d)/g, (m) => `<a href="tel:${m.replace(/\s/g, "")}">${m}</a>`);

  /* ---------- UI ---------- */
  const scrollDown = () => log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
  function addMsg(text, who = "bot") {
    const m = document.createElement("div");
    m.className = `msg msg--${who}`;
    m.innerHTML = who === "bot" ? fmt(text) : esc(text);
    log.appendChild(m);
    scrollDown();
  }
  function addCard(key) {
    const d = byKey[key];
    if (!d) return;
    const c = document.createElement("div");
    c.className = "mini";
    c.innerHTML = `<img src="${d.img.replace("w=1200", "w=600")}" alt="${esc(d.name)}" />
      <div><b>${esc(d.name)}</b><small>${esc(d.place)} · Best ${esc(d.bestText)} · ${esc(d.days)}</small>
      <div class="mini__btns"><button data-a="plan">Plan this</button><button data-a="globe">Add to my pass</button><button data-a="info">Details</button></div></div>`;
    c.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (!a) return;
      if (matchMedia("(max-width: 640px)").matches) toggle(false);
      if (a === "plan") window.TFApp?.prefillTrip(key, `Asked Funda about ${d.name}.`);
      if (a === "info") window.TFApp?.openDest(key);
      if (a === "globe") window.TFApp?.addToPass(key);
    });
    log.appendChild(c);
    scrollDown();
  }
  function typing(on) {
    let t = $("#typing");
    if (on && !t) {
      t = document.createElement("div");
      t.id = "typing";
      t.className = "msg msg--bot typing";
      t.innerHTML = "<i></i><i></i><i></i>";
      log.appendChild(t);
      scrollDown();
    } else if (!on && t) t.remove();
  }
  function setChips(list) {
    chips.innerHTML = list.map((c) => `<button type="button">${esc(c)}</button>`).join("");
  }
  chips.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) send(b.textContent.replace(/^[^\w]+/u, "").trim() || b.textContent); });

  function toggle(force) {
    const open = force ?? !chat.classList.contains("is-open");
    chat.classList.toggle("is-open", open);
    $("#chatFab").setAttribute("aria-expanded", open);
    $("#chatPanel").setAttribute("aria-hidden", !open);
    $("#chatNudge").classList.remove("is-on");
    if (open && !started) welcome();
    if (open && matchMedia("(hover: hover)").matches) setTimeout(() => input.focus(), 300);
  }
  $("#chatFab").addEventListener("click", () => toggle());
  $("#chatNudge").addEventListener("click", () => toggle(true));
  $("#chatReset").addEventListener("click", () => { history = []; log.innerHTML = ""; started = false; welcome(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && chat.classList.contains("is-open")) toggle(false); });

  function welcome() {
    started = true;
    addMsg("Hi! I'm **Funda**, Travelfunda's trip assistant ✈️\n\nTell me who's travelling and what you love — I'll suggest places and the best months to go. Then our desk writes your itinerary by hand — wherever in India you're flying from, and wherever in the world you're going.");
    setChips(["🌅 Honeymoon ideas", "👨‍👩‍👧 Family trip in December", "🇹🇭 Tell me about Thailand", "📁 What's inside the itinerary?", "💰 How much will it cost?", "📞 Talk to a human"]);
  }

  // nudge bubble
  setTimeout(() => { if (!chat.classList.contains("is-open")) { $("#chatNudge").classList.add("is-on"); setTimeout(() => $("#chatNudge").classList.remove("is-on"), 9000); } }, 7000);

  /* ---------- send ---------- */
  $("#chatForm").addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });

  async function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    busy = true;
    input.value = "";
    addMsg(text, "me");
    history.push({ role: "user", content: text });
    typing(true);
    let reply = null;
    if (apiUp) reply = await askAI();
    const minDelay = new Promise((r) => setTimeout(r, reply ? 0 : 650 + Math.random() * 500));
    if (!reply) reply = localBrain(text);
    await minDelay;
    typing(false);
    const keys = [...new Set([...reply.text.matchAll(/\[\[dest:(\w+)\]\]/g)].map((m) => m[1]).concat(reply.cards || []))].filter((k) => byKey[k]).slice(0, 3);
    if (reply.pass) lastWorld = reply.pass;
    const clean = reply.text.replace(/\s*\[\[dest:\w+\]\]/g, "").trim();
    addMsg(clean);
    keys.forEach(addCard);
    history.push({ role: "assistant", content: clean });
    setChips(reply.chips || ["Plan this with a human", "Best time to go?", "Something different"]);
    busy = false;
  }

  async function askAI() {
    try {
      const ctrl = new AbortController();
      const to = setTimeout(() => ctrl.abort(), 25000);
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-12) }), signal: ctrl.signal });
      clearTimeout(to);
      if (r.status === 404 || r.status === 405) { apiUp = false; return null; }
      if (!r.ok) return null;
      const j = await r.json();
      return j.reply ? { text: j.reply } : null;
    } catch {
      return null;
    }
  }

  /* ---------- built-in travel brain (offline fallback) ---------- */
  const alias = {
    thailand: ["thailand", "thai", "bangkok", "phuket", "krabi", "phi phi"],
    switzerland: ["switzerland", "swiss", "interlaken", "zurich", "lucerne", "jungfrau", "alps"],
    greece: ["greece", "greek", "santorini", "athens", "mykonos", "naxos"],
    spain: ["spain", "madrid", "barcelona", "seville", "spanish"],
    iceland: ["iceland", "reykjavik", "ring road"],
    georgia: ["georgia", "tbilisi", "kazbegi", "caucasus"],
    southafrica: ["south africa", "cape town", "safari", "garden route"],
    peru: ["peru", "machu picchu", "cusco", "inca", "rainbow mountain", "south america"],
    norway: ["norway", "fjord", "bergen", "tromso", "oslo", "alesund", "scandinavia"],
    maldives: ["maldives", "male", "overwater", "water villa"],
    japan: ["japan", "tokyo", "kyoto", "osaka", "cherry blossom", "sakura"],
    croatia: ["croatia", "dubrovnik", "split", "montenegro", "dalmatia"],
  };
  const tagWords = {
    beach: ["beach", "island", "sea", "ocean", "snorkel", "lagoon"],
    snow: ["snow", "aurora", "northern light", "winter wonder", "ski"],
    mountains: ["mountain", "hills", "alps", "trek", "hike"],
    culture: ["culture", "history", "museum", "heritage", "art", "temple"],
    food: ["food", "eat", "cuisine", "foodie", "restaurant"],
    adventure: ["adventure", "thrill", "safari", "road trip", "drive"],
    romance: ["honeymoon", "romantic", "romance", "anniversary", "couple"],
    city: ["city", "shopping", "nightlife", "skyline"],
    nature: ["nature", "waterfall", "wildlife", "scenery", "landscape"],
  };
  const has = (t, arr) => arr.some((w) => t.includes(w));
  const faqA = (i) => D.faq[i]?.a || "";
  function pickBy(fn, n = 3) { return D.destinations.filter(fn).slice(0, n).map((d) => d.key); }

  function localBrain(raw) {
    if (/add .+ to my pass/i.test(raw)) { const n = raw.replace(/^add\s+/i, "").replace(/\s+to my pass.*$/i, ""); window.TFApp?.addToPass(n); return { text: `Added **${n}** to your boarding pass in the enquiry form ✈️ Add your name and WhatsApp, then tap "Send to the desk".`, chips: ["How much will it cost?", "Talk to a human"] }; }
    const t = " " + raw.toLowerCase().replace(/[^\w\s+@.]/g, " ") + " ";
    const dests = Object.entries(alias).filter(([, a]) => has(t, a)).map(([k]) => k);
    const tags = Object.entries(tagWords).filter(([, a]) => has(t, a)).map(([k]) => k);
    const mIdx = MONTHS.findIndex((m) => t.includes(m) || t.includes(" " + m.slice(0, 3) + " "));
    const who = has(t, ["family", "kids", "children", "parents"]) ? "family" : has(t, ["friends", "group", "gang"]) ? "friends" : has(t, ["solo", "alone", "myself"]) ? "solo" : has(t, ["honeymoon", "couple", "wife", "husband", "partner"]) ? "couple" : null;
    const contactLine = `Write to **${B.email}**${B.phone ? ` or call ${B.phone}` : ""}, or fill the form on this page — one of us reads every note personally and usually replies within two business days.`;
    const cap = (m) => m[0].toUpperCase() + m.slice(1);

    if (has(t, [" human", "talk to", "call", "phone", "contact", "email", "agent", "person", "whatsapp", "number", "niraj", "neeraj"]))
      return { text: `Happy to connect you with the desk in ${B.city} 🙌\n\n${contactLine}\n\nOnce you travel with us, you'll have one person looking after your trip — and we're on WhatsApp if anything shifts mid-journey.`, chips: ["Fill the trip form", "Suggest a destination", "How do you plan a trip?"] };

    if (has(t, ["fill the trip form", "plan this with a human"])) {
      window.TFApp?.prefillTrip("", "");
      return { text: "Taking you to the form — add your name and an email or WhatsApp number, and the desk takes it from there ✍️", chips: ["Suggest a destination", "How much will it cost?"] };
    }

    if (has(t, ["last minute", "last-minute", "urgent", "next week", "this week", "asap", "soon"]))
      return { text: `${faqA(0)}\n\n${contactLine}`, chips: ["Fill the trip form", "Talk to a human"] };

    if (has(t, ["pay", "payment", "upi", "card", "paypal", "bank transfer"]))
      return { text: `${faqA(1)}\n\nWhen your plan is signed off, you can pay online here: ${B.payment}`, chips: ["Do you also do bookings?", "Talk to a human"] };

    if (has(t, ["booking", "book flights", "flights", "hotels", "only design", "do bookings", "also do"]))
      return { text: faqA(4), chips: ["What's inside the itinerary?", "How much will it cost?"] };

    if (has(t, ["quality", "safe", "trust", "good hotels", "reliable"]))
      return { text: `${faqA(2)}\n\nOur travellers' register has 25 unedited entries — many from people on their 4th, 6th or 9th trip with us.`, chips: ["Read the reviews", "Talk to a human"] };

    if (has(t, ["review", "testimonial", "feedback", "register"])) {
      window.TFApp?.scrollToEl("#reviews");
      return { text: "Scrolling you to the travellers' register — 25 real, unedited entries from 6 years of trips ✍️", chips: ["Suggest a destination", "Talk to a human"] };
    }

    if (has(t, ["veg", "jain", "indian food", "food options", "kids", "toddler", "elderly", "senior", "wheelchair", "tailor", "customi", "self drive", "self-drive"]))
      return { text: `${faqA(3)}\n\nTravellers often ask us for vegetarian or Indian food nearby, kid-friendly pacing, parents travelling along, or a self-drive route — tell us yours and we'll plan around it.`, chips: ["Fill the trip form", "Family trip ideas"] };

    if (has(t, ["cost", "price", "budget", "how much", "expensive", "cheap", "rate", "package"]))
      return { text: `Every Travelfunda trip is written from scratch, so the cost depends on your dates, hotels and how many people are going — nothing is pulled off a shelf. We keep an eye on the overall spend while making the trip feel like yours.\n\nShare those details and the desk will send you a costed plan. ${contactLine}`, chips: ["Fill the trip form", "Honeymoon ideas", "Family trip ideas"] };

    if (has(t, ["visa", "passport"]))
      return { text: `Visa rules change often, so the desk checks the latest requirements for your exact dates and destination when they build your plan.${dests[0] ? ` Want me to start a ${byKey[dests[0]].name} plan?` : ""}`, cards: dests.slice(0, 1), chips: ["Talk to a human", "Suggest a destination"] };

    if (has(t, ["inside the itinerary", "what do i get", "docket", "notion", "what's included", "whats included", "included"]))
      return { text: "You get a private **live travel docket** — a little website with a folder for every day: timings, hotel bookings & vouchers, train and bus schedules, airport transfers, maps and routes, restaurant picks and sightseeing points. Want to see a real one?", chips: ["Show me a sample plan", "How do you plan a trip?"] };

    if (has(t, ["how does", "how do you", "process", "how it works", "plan a trip", "what do you do", "who are you", "about you", "about travelfunda", "about travel funda", "steps"]))
      return { text: `We've planned 1000+ trips since ${B.since} for travellers from all over India — from one small office in ${B.city}, one family at a time. Five steps:\n\n1. **Share your dream vacation**\n2. **Pick your paradise** — we narrow the map with you\n3. **Plan the magic** — a day-by-day itinerary\n4. **Sit back & relax** — we line up the bookings\n5. **Make memories** — we stay close in case anything shifts`, chips: ["Show me a sample plan", "Suggest a destination", "Talk to a human"] };

    if (has(t, ["sample", "example itinerary", "sample plan", "show me a"])) {
      window.TFApp?.scrollToEl("#itinerary");
      return { text: `Scrolling you to a real sample — an 11-day Europe trip through Frankfurt, Amsterdam, Paris, Interlaken and Lucerne. You can open the live docket too: ${B.sampleLink}`, cards: ["switzerland"] };
    }

    if (has(t, ["thank", "thanks", "great", "awesome", "perfect"]))
      return { text: "Anytime! ✈️ When you're ready, send your declaration of intent to travel through the form and the desk will start writing your plan.", chips: ["Fill the trip form", "Suggest another place"] };

    if (/^\s*(hi|hello|hey|namaste|hola|good (morning|evening|afternoon))\b/.test(t.trim()))
      return { text: "Hello! 👋 Where are you dreaming of going — or shall I suggest a few places? Tell me who's travelling and when.", chips: ["Honeymoon ideas", "Family trip in December", "Somewhere with snow"] };

    if (!dests.length && lastDest && has(t, ["best time", "when", "weather", "season", "how long", "plan it", "plan this"])) dests.push(lastDest);
    if (dests.length && has(t, ["plan ", "book", "plan it", "plan this"])) {
      lastDest = dests[0];
      window.TFApp?.prefillTrip(dests[0], `Asked Funda to plan ${byKey[dests[0]].name}.`);
      return { text: `Lovely choice! I've opened the form with **${byKey[dests[0]].name}** filled in — add your name and an email or WhatsApp number, and the desk will start writing your days ✍️`, chips: ["How much will it cost?", "Best time to go?", "Talk to a human"] };
    }
    if (dests.length) {
      const d = byKey[dests[0]];
      lastDest = d.key;
      const proof = d.status === "live" ? " We have a trip running there right now!" : d.trips ? ` We've planned ${d.trips} trips there so far.` : "";
      const when = mIdx >= 0 ? (d.best.includes(mIdx + 1) ? `\n\n${cap(MONTHS[mIdx])} is a lovely time to go ✅` : `\n\nHeads-up: ${cap(MONTHS[mIdx])} isn't the ideal month — the sweet spot is ${d.bestText}.`) : "";
      return { text: `**${d.name}** — ${d.tagline}\n\n${d.blurb}\n\nBest time: ${d.bestText} · Ideal length: ${d.days}.${proof}${when}`, cards: dests.slice(0, 2), chips: [`Plan ${d.name} for me`, "Best time to go?", "Something different"] };
    }

    if (tags.length || mIdx >= 0 || who) {
      const ranked = D.destinations
        .map((d) => ({ k: d.key, s: tags.filter((g) => d.tags.includes(g)).length * 3 + (mIdx >= 0 ? (d.best.includes(mIdx + 1) ? 4 : -3) : 0) + (who && d.for.includes(who) ? 1 : 0) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 3)
        .map((x) => x.k);
      const label = tags.includes("romance") || who === "couple" ? "romantic escapes" : who === "family" ? "family-friendly trips" : tags[0] ? `${tags[0]} trips` : "ideas";
      const mTxt = mIdx >= 0 ? ` for ${cap(MONTHS[mIdx])}` : "";
      if (ranked.length)
        return { text: `Here are my top ${label}${mTxt} 👇\n\nEach one gets a hand-written, day-by-day plan from the desk. Tap **Plan this** on any of them, or tell me more about what you love.`, cards: ranked, chips: ["Show more ideas", "How much will it cost?", "Talk to a human"] };
    }

    const wHit = (D.world || []).find(([n, , , c]) => t.includes(" " + n.toLowerCase()) || t.includes(" " + c.toLowerCase() + " "));
    if (wHit) {
      const [n, , code, c] = wHit;
      return { text: `Yes — we plan trips to **${n}** (${c}, ${code}) too. Every itinerary is written from scratch, so tell me who's travelling, roughly when, and what you'd love to do there.\n\nOr tap “Add to my pass” and send it to the desk.`, chips: [`Add ${n} to my pass`, "How much will it cost?", "Talk to a human"], pass: n };
    }
    if (has(t, ["add ", "to my pass"])) return { text: "Done — it’s on the boarding pass in the enquiry form ✈️", chips: ["Talk to a human", "What's inside the itinerary?"] };
    if (has(t, ["suggest", "recommend", "where should", "ideas", "something different", "surprise", "favourite", "favorite"]))
      return { text: "A few places our travellers keep coming back for 👇", cards: pickBy((d) => d.trips >= 11 || d.status), chips: ["Honeymoon ideas", "Somewhere with snow", "Beach holiday"] };

    return { text: `I'd love to help! Tell me a little more — **who's travelling**, **which month**, and **what you enjoy** (beaches, mountains, food, culture…). Or ask me about any country — we plan trips all over the world.\n\nPrefer a person? ${contactLine}`, chips: ["Honeymoon ideas", "Family trip in December", "Talk to a human"] };
  }

  window.TFChat = { open: (q) => { toggle(true); if (q) setTimeout(() => send(q), 350); } };
})();
