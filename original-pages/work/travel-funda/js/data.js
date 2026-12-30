/* =========================================================
   TRAVELFUNDA — SITE CONTENT
   Edit this file to change text, destinations, reviews and
   contact details. No other file needs to change.
   ========================================================= */

const IMG = (id) => `assets/unsplash/${id}.jpg`;
const OWN = (name) => `assets/photos/${name}.jpg`; // Travelfunda's own trip photos

window.TF = {
  business: {
    name: "Travelfunda",
    tagline: "The Itinerary Designers",
    city: "Indore",
    reach: "Travellers from across India",
    since: 2014,
    address: "205, The Mark, 2nd floor, 20-A Old Palasia, Indore 452018",
    email: "info@travelfunda.co.in",
    phone: "+91 731 420 5190", // from the Instagram profile — please confirm
    phoneHref: "+917314205190",
    ai: false, // set to true once ANTHROPIC_API_KEY is added on Vercel (see README)
    whatsapp: "", // e.g. "919876543210" — if filled, the form sends trip requests on WhatsApp
    instagram: "https://www.instagram.com/travelfunda/",
    facebook: "https://www.facebook.com/thetraveldock/",
    payment: "https://pmny.in/HISaVEJHF3rW",
    sampleLink: "https://bit.ly/travelfunda-sample",
    privacy: "https://www.travelfunda.co.in/privacy-policy",
    terms: "https://www.travelfunda.co.in/terms",
    cookies: "https://www.travelfunda.co.in/cookie-policy",
    home: { name: "Indore", lat: 22.7196, lng: 75.8577, code: "IDR" },
    stats: { trips: 1000, countries: 38, years: 14 },
  },

  about: {
    title: "Every trip we plan is built for one family.",
    paras: [
      "Most travel packages are put together for a crowd. Ours aren't. For the last fourteen years we've planned trips one family at a time — which means we actually read what you write, and we keep asking questions until we understand what the trip should feel like, not just where it should go.",
      "Once we understand, we write the itinerary by hand. Flights that land when you're still awake. Hotels chosen for what sits within walking distance. Day plans with room for a long lunch if the morning was heavy. Nothing pulled off a shelf — you'll see the logic on every page.",
      "You'll have one person looking after your trip, not a ticket queue. If something shifts mid-journey, we're on WhatsApp. If you want to change the plan on day three, we'll replan day four. That's really the whole idea.",
    ],
    photos: [
      { src: OWN("machu-picchu"), cap: "Machu Picchu, Peru" },
      { src: OWN("dubrovnik-walls"), cap: "Dubrovnik, Croatia" },
      { src: OWN("andalsnes"), cap: "Åndalsnes, Norway" },
      { src: OWN("rainbow-mountain"), cap: "Rainbow Mountain, Peru" },
      { src: OWN("montenegro"), cap: "Montenegro" },
      { src: OWN("kayaks"), cap: "Island lagoon" },
      { src: OWN("burj-khalifa"), cap: "Dubai" },
      { src: OWN("new-york"), cap: "New York" },
    ],
  },

  // trips: number of trips planned (from the current website). status "live" = trip running now.
  destinations: [
    {
      key: "thailand", name: "Thailand", place: "Bangkok, Krabi & the islands", region: "Asia",
      lat: 8.0863, lng: 98.9063, code: "KBV", trips: 22, status: null,
      img: IMG("1552465011-b4e21bf6e79a"), img2: IMG("1506665531195-3566af2b4dfa"),
      tagline: "Longtail boats, limestone cliffs, street-food nights.",
      blurb: "Temples and night markets in Bangkok, then island-hopping around Krabi and Phi Phi — paced so the beach days feel like beach days.",
      best: [11, 12, 1, 2, 3], bestText: "Nov–Mar", days: "7–9 days",
      tags: ["beach", "food", "culture", "adventure"], for: ["couple", "family", "friends", "solo"],
    },
    {
      key: "switzerland", name: "Switzerland", place: "Interlaken, Lucerne & the Alps", region: "Europe",
      lat: 46.6863, lng: 7.8632, code: "ZRH", trips: 17, status: null,
      img: IMG("1530122037265-a5f1f91d3b99"), img2: IMG("1530122037265-a5f1f91d3b99"),
      tagline: "Glacier trains and lakeside towns.",
      blurb: "Scenic trains through the Alps, snow at Jungfraujoch, and quiet evenings in Lauterbrunnen and Lucerne.",
      best: [6, 7, 8, 9, 12, 1, 2], bestText: "Jun–Sep, Dec–Feb", days: "7–9 days",
      tags: ["mountains", "snow", "nature", "romance"], for: ["family", "couple"],
    },
    {
      key: "greece", name: "Greece", place: "Santorini & the Aegean", region: "Europe",
      lat: 36.3932, lng: 25.4615, code: "JTR", trips: 12, status: null,
      img: IMG("1570077188670-e3a8d69ac5ff"), img2: IMG("1533105079780-92b9be482077"),
      tagline: "White lanes, blue domes, long lunches.",
      blurb: "Island-hop at an easy pace — caldera sunsets in Santorini, beach days in Naxos, and old-town evenings in Athens.",
      best: [5, 6, 9, 10], bestText: "May–Jun, Sep–Oct", days: "7–9 days",
      tags: ["beach", "culture", "romance", "food"], for: ["couple", "friends", "family"],
    },
    {
      key: "spain", name: "Spain", place: "Madrid, Seville & Barcelona", region: "Europe",
      lat: 40.4168, lng: -3.7038, code: "MAD", trips: 11, status: null,
      img: IMG("1539037116277-4db20889f2d4"), img2: IMG("1543783207-ec64e4d95325"),
      tagline: "Tapas at midnight, Gaudí by day.",
      blurb: "Grand boulevards in Madrid, flamenco in Seville and Gaudí's Barcelona, connected by fast trains and slow dinners.",
      best: [4, 5, 6, 9, 10], bestText: "Apr–Jun, Sep–Oct", days: "8–10 days",
      tags: ["culture", "food", "city"], for: ["couple", "friends", "family", "solo"],
    },
    {
      key: "iceland", name: "Iceland", place: "The Ring Road", region: "Europe",
      lat: 64.1466, lng: -21.9426, code: "KEF", trips: 9, status: null,
      img: IMG("1504893524553-b855bce32c67"), img2: IMG("1507272931001-fc06c17e4f43"),
      tagline: "Waterfalls, black sand and northern lights.",
      blurb: "Self-drive past glaciers and canyons, soak in hot springs and wait up for the aurora.",
      best: [6, 7, 8, 9, 10, 2, 3], bestText: "Jun–Oct, Feb–Mar", days: "7–9 days",
      tags: ["nature", "adventure", "snow"], for: ["couple", "friends", "solo", "family"],
    },
    {
      key: "georgia", name: "Georgia", place: "Tbilisi & the Caucasus", region: "Europe",
      lat: 41.7151, lng: 44.8271, code: "TBS", trips: 6, status: null,
      img: IMG("1563284223-333497472e88"), img2: IMG("1565008576549-57569a49371d"),
      tagline: "Mountain monasteries and supra feasts.",
      blurb: "Old-town Tbilisi, the drive up to Kazbegi under the Caucasus, and long Georgian dinners with wine country close by.",
      best: [5, 6, 9, 10], bestText: "May–Jun, Sep–Oct", days: "7–8 days",
      tags: ["mountains", "culture", "food", "nature"], for: ["couple", "family", "friends"],
    },
    {
      key: "southafrica", name: "South Africa", place: "Cape Town & the Garden Route", region: "Africa",
      lat: -33.9249, lng: 18.4241, code: "CPT", trips: 5, status: null,
      img: IMG("1580060839134-75a5edca2e99"), img2: IMG("1576485290814-1c72aa4bbb8e"),
      tagline: "Table Mountain mornings, safari evenings.",
      blurb: "Cable-car views over Cape Town, winelands lunches, the Garden Route drive and a game drive to finish.",
      best: [10, 11, 12, 1, 2, 3, 4], bestText: "Oct–Apr", days: "9–12 days",
      tags: ["adventure", "nature", "food"], for: ["family", "friends", "couple"],
    },
    {
      key: "peru", name: "Peru", place: "Cusco, Sacred Valley & Machu Picchu", region: "South America",
      lat: -13.532, lng: -71.9675, code: "CUZ", trips: 4, status: null,
      img: OWN("machu-picchu"), img2: OWN("rainbow-mountain"),
      tagline: "Inca trails and rainbow mountains.",
      blurb: "Acclimatise in Cusco, wander the Sacred Valley, then sunrise at Machu Picchu — and Rainbow Mountain if your legs are willing.",
      best: [4, 5, 6, 7, 8, 9, 10], bestText: "Apr–Oct", days: "10–12 days",
      tags: ["adventure", "culture", "mountains", "nature"], for: ["couple", "friends", "solo"],
    },
    {
      key: "norway", name: "Norway", place: "Ålesund & the fjords", region: "Europe",
      lat: 62.4722, lng: 6.1495, code: "AES", trips: null, status: "live",
      img: OWN("fjord"), img2: OWN("alesund"),
      tagline: "Fjords by summer, auroras by winter.",
      blurb: "Art-nouveau Ålesund, the Geirangerfjord and the Romsdal valley by road and rail — and the northern lights above the Arctic Circle in winter.",
      best: [6, 7, 8, 11, 12, 1, 2, 3], bestText: "Jun–Aug fjords · Nov–Mar auroras", days: "7–10 days",
      tags: ["nature", "snow", "adventure", "mountains"], for: ["couple", "family", "friends"],
    },
    {
      key: "maldives", name: "Maldives", place: "Overwater villas", region: "Islands",
      lat: 4.1755, lng: 73.5093, code: "MLE", trips: null, status: "live",
      img: IMG("1514282401047-d79a71a590e8"), img2: IMG("1573843981267-be1999ff37cd"),
      tagline: "Your villa, the lagoon, nothing else.",
      blurb: "Seaplane arrivals, house-reef snorkelling and sandbank dinners — the slowest, bluest trip there is.",
      best: [11, 12, 1, 2, 3, 4], bestText: "Nov–Apr", days: "4–6 days",
      tags: ["beach", "romance"], for: ["couple", "family"],
    },
    {
      key: "japan", name: "Japan", place: "Tokyo, Kyoto & the far north", region: "Asia",
      lat: 35.0116, lng: 135.7681, code: "KIX", trips: null, status: null,
      img: IMG("1493976040374-85c8e12f0c0e"), img2: IMG("1589308078059-be1415eab4c3"),
      tagline: "Temples, trains and tiny perfect meals.",
      blurb: "Neon Tokyo, lantern-lit Kyoto lanes and off-beat corners most itineraries skip — stitched together on the bullet train.",
      best: [3, 4, 5, 10, 11], bestText: "Mar–May, Oct–Nov", days: "9–12 days",
      tags: ["culture", "food", "city", "nature"], for: ["couple", "friends", "solo", "family"],
    },
    {
      key: "croatia", name: "Croatia", place: "Dubrovnik & the Dalmatian coast", region: "Europe",
      lat: 42.6507, lng: 18.0944, code: "DBV", trips: null, status: null,
      img: OWN("dubrovnik-walls"), img2: OWN("dubrovnik"),
      tagline: "Old walls, Adriatic blue, a hop to Montenegro.",
      blurb: "Walk Dubrovnik's walls at sunset, sail the Dalmatian islands and slip across to the Bay of Kotor in Montenegro.",
      best: [5, 6, 9, 10], bestText: "May–Jun, Sep–Oct", days: "7–9 days",
      tags: ["beach", "culture", "romance", "food"], for: ["couple", "family", "friends"],
    },
  ],


  // Indian departure cities (travellers come from across India)
  departures: [
    ["Mumbai", "BOM", 19.09, 72.87], ["Delhi", "DEL", 28.56, 77.1], ["Bengaluru", "BLR", 13.2, 77.71], ["Hyderabad", "HYD", 17.24, 78.43],
    ["Chennai", "MAA", 12.99, 80.17], ["Kolkata", "CCU", 22.65, 88.45], ["Pune", "PNQ", 18.58, 73.92], ["Ahmedabad", "AMD", 23.07, 72.63],
    ["Indore", "IDR", 22.72, 75.8], ["Kochi", "COK", 10.15, 76.4], ["Jaipur", "JAI", 26.82, 75.81], ["Chandigarh", "IXC", 30.67, 76.79],
    ["Goa", "GOI", 15.38, 73.83], ["Lucknow", "LKO", 26.76, 80.89], ["Bhopal", "BHO", 23.29, 77.34], ["Nagpur", "NAG", 21.09, 79.05],
  ],

  // Everywhere we plan: [name, ISO country code, airport, city, lat, lng, region]
  world: [
    ["France", "FR", "CDG", "Paris", 48.86, 2.35, "Europe"], ["Switzerland", "CH", "ZRH", "Zürich", 47.37, 8.54, "Europe"], ["Italy", "IT", "FCO", "Rome", 41.9, 12.5, "Europe"],
    ["Spain", "ES", "MAD", "Madrid", 40.42, -3.7, "Europe"], ["Greece", "GR", "ATH", "Athens", 37.98, 23.73, "Europe"], ["United Kingdom", "GB", "LHR", "London", 51.51, -0.13, "Europe"],
    ["Germany", "DE", "FRA", "Frankfurt", 50.11, 8.68, "Europe"], ["Netherlands", "NL", "AMS", "Amsterdam", 52.37, 4.9, "Europe"], ["Austria", "AT", "VIE", "Vienna", 48.21, 16.37, "Europe"],
    ["Czechia", "CZ", "PRG", "Prague", 50.08, 14.44, "Europe"], ["Hungary", "HU", "BUD", "Budapest", 47.5, 19.04, "Europe"], ["Portugal", "PT", "LIS", "Lisbon", 38.72, -9.14, "Europe"],
    ["Croatia", "HR", "DBV", "Dubrovnik", 42.65, 18.09, "Europe"], ["Montenegro", "ME", "TIV", "Kotor", 42.42, 18.77, "Europe"], ["Norway", "NO", "OSL", "Oslo", 59.91, 10.75, "Europe"],
    ["Sweden", "SE", "ARN", "Stockholm", 59.33, 18.07, "Europe"], ["Denmark", "DK", "CPH", "Copenhagen", 55.68, 12.57, "Europe"], ["Finland", "FI", "RVN", "Lapland", 66.5, 25.73, "Europe"],
    ["Iceland", "IS", "KEF", "Reykjavík", 64.15, -21.94, "Europe"], ["Ireland", "IE", "DUB", "Dublin", 53.35, -6.26, "Europe"], ["Belgium", "BE", "BRU", "Brussels", 50.85, 4.35, "Europe"],
    ["Poland", "PL", "KRK", "Kraków", 50.06, 19.94, "Europe"], ["Slovenia", "SI", "LJU", "Ljubljana", 46.06, 14.51, "Europe"], ["Malta", "MT", "MLA", "Valletta", 35.9, 14.51, "Europe"],
    ["Estonia", "EE", "TLL", "Tallinn", 59.44, 24.75, "Europe"], ["Turkey", "TR", "IST", "Istanbul", 41.01, 28.98, "Europe"], ["Georgia", "GE", "TBS", "Tbilisi", 41.72, 44.83, "Europe"],
    ["Azerbaijan", "AZ", "GYD", "Baku", 40.41, 49.87, "Europe"], ["Armenia", "AM", "EVN", "Yerevan", 40.18, 44.51, "Europe"],
    ["Japan", "JP", "NRT", "Tokyo", 35.68, 139.69, "Asia"], ["South Korea", "KR", "ICN", "Seoul", 37.57, 126.98, "Asia"], ["China", "CN", "PEK", "Beijing", 39.9, 116.4, "Asia"],
    ["Hong Kong", "HK", "HKG", "Hong Kong", 22.32, 114.17, "Asia"], ["Taiwan", "TW", "TPE", "Taipei", 25.03, 121.57, "Asia"], ["Singapore", "SG", "SIN", "Singapore", 1.35, 103.82, "Asia"],
    ["Malaysia", "MY", "KUL", "Kuala Lumpur", 3.14, 101.69, "Asia"], ["Thailand", "TH", "BKK", "Bangkok", 13.76, 100.5, "Asia"], ["Vietnam", "VN", "HAN", "Hanoi", 21.03, 105.85, "Asia"],
    ["Cambodia", "KH", "REP", "Siem Reap", 13.36, 103.86, "Asia"], ["Laos", "LA", "LPQ", "Luang Prabang", 19.89, 102.14, "Asia"], ["Indonesia", "ID", "DPS", "Bali", -8.65, 115.22, "Asia"],
    ["Philippines", "PH", "MNL", "Manila", 14.6, 120.98, "Asia"], ["Sri Lanka", "LK", "CMB", "Colombo", 6.93, 79.86, "Asia"], ["Maldives", "MV", "MLE", "Malé", 4.18, 73.51, "Asia"],
    ["Nepal", "NP", "KTM", "Kathmandu", 27.72, 85.32, "Asia"], ["Bhutan", "BT", "PBH", "Paro", 27.43, 89.42, "Asia"], ["Uzbekistan", "UZ", "TAS", "Tashkent", 41.3, 69.24, "Asia"],
    ["Kazakhstan", "KZ", "ALA", "Almaty", 43.24, 76.89, "Asia"],
    ["United Arab Emirates", "AE", "DXB", "Dubai", 25.2, 55.27, "Middle East"], ["Oman", "OM", "MCT", "Muscat", 23.59, 58.41, "Middle East"], ["Qatar", "QA", "DOH", "Doha", 25.29, 51.53, "Middle East"],
    ["Jordan", "JO", "AMM", "Amman", 31.95, 35.93, "Middle East"], ["Saudi Arabia", "SA", "ULH", "AlUla", 26.62, 37.92, "Middle East"], ["Egypt", "EG", "CAI", "Cairo", 30.04, 31.24, "Middle East"],
    ["South Africa", "ZA", "CPT", "Cape Town", -33.92, 18.42, "Africa"], ["Kenya", "KE", "NBO", "Nairobi", -1.29, 36.82, "Africa"], ["Tanzania", "TZ", "ZNZ", "Zanzibar", -6.17, 39.2, "Africa"],
    ["Mauritius", "MU", "MRU", "Mauritius", -20.16, 57.5, "Africa"], ["Seychelles", "SC", "SEZ", "Mahé", -4.62, 55.45, "Africa"], ["Morocco", "MA", "RAK", "Marrakech", 31.63, -8.0, "Africa"],
    ["Namibia", "NA", "WDH", "Windhoek", -22.56, 17.08, "Africa"],
    ["United States", "US", "JFK", "New York", 40.71, -74.0, "Americas"], ["Canada", "CA", "YYC", "Calgary & Banff", 51.05, -114.07, "Americas"], ["Mexico", "MX", "CUN", "Cancún", 21.16, -86.85, "Americas"],
    ["Peru", "PE", "CUZ", "Cusco", -13.53, -71.97, "Americas"], ["Brazil", "BR", "GIG", "Rio de Janeiro", -22.91, -43.17, "Americas"], ["Argentina", "AR", "EZE", "Buenos Aires", -34.6, -58.38, "Americas"],
    ["Chile", "CL", "SCL", "Santiago", -33.45, -70.67, "Americas"], ["Costa Rica", "CR", "SJO", "San José", 9.93, -84.08, "Americas"],
    ["Australia", "AU", "SYD", "Sydney", -33.87, 151.21, "Oceania"], ["New Zealand", "NZ", "ZQN", "Queenstown", -45.03, 168.66, "Oceania"], ["Fiji", "FJ", "NAN", "Nadi", -17.76, 177.44, "Oceania"],
    ["Ladakh", "IN", "IXL", "Leh", 34.15, 77.58, "India"], ["Kashmir", "IN", "SXR", "Srinagar", 34.08, 74.8, "India"],
  ],

  // Where our reviewers live (from the travellers' register)
  travellerCities: { Indore: [22.72, 75.86], Mumbai: [19.08, 72.88], Bangalore: [12.97, 77.59], Hyderabad: [17.39, 78.49], Chennai: [13.08, 80.27], "New Chandigarh": [30.79, 76.73], Panchkula: [30.69, 76.86], Chittorgarh: [24.88, 74.62] },

  // The real sample docket shared on the current website.
  itinerary: {
    title: "Mark's Europe trip",
    no: "TF · 014",
    length: "11 days · 10 nights",
    dates: "30 Jun – 10 Jul 2024",
    from: { code: "FRA", city: "Frankfurt" },
    to: { code: "ZRH", city: "Zürich" },
    photo: OWN("mountain-train"),
    stops: [
      { city: "Frankfurt", country: "Germany", days: "Day 1–2", dates: "30 Jun – 1 Jul", lat: 50.11, lng: 8.68 },
      { city: "Amsterdam", country: "Netherlands", days: "Day 3–4", dates: "2 – 3 Jul", lat: 52.37, lng: 4.9 },
      { city: "Paris", country: "France", days: "Day 5–6", dates: "4 – 5 Jul", lat: 48.86, lng: 2.35 },
      { city: "Interlaken", country: "Switzerland", days: "Day 7–8", dates: "6 – 7 Jul", lat: 46.69, lng: 7.86 },
      { city: "Lucerne", country: "Switzerland", days: "Day 9–10", dates: "8 – 9 Jul", lat: 47.05, lng: 8.31 },
      { city: "Departure", country: "Home", days: "Day 11", dates: "10 Jul", lat: 47.45, lng: 8.56 },
    ],
    folder: ["Day-by-day plan with timings", "Hotel bookings & vouchers", "Train & bus schedules", "Airport pick-up & drop", "Maps & navigation routes", "Restaurant picks nearby", "Sightseeing points & tickets"],
  },

  steps: [
    { n: "01", label: "Day 1 · The call", title: "Share your dream vacation", text: "Write to us with the trip you have in mind — where you want to go, how you like to travel, and who is coming along." },
    { n: "02", label: "Week 1 · Shortlisting", title: "Pick your paradise", text: "We talk it through with you and narrow the map until the route feels right on paper, not just good in a brochure." },
    { n: "03", label: "The magic step", title: "Plan the magic", text: "Then we turn that conversation into a day-by-day itinerary you can actually use when the trip begins.", hl: true },
    { n: "04", label: "Bags packed", title: "Sit back & relax", text: "Once the plan is signed off, we line up the bookings and the small details that usually take the most time." },
    { n: "05", label: "Returned · changed", title: "Make memories", text: "Then you go live it. We stay close in the background in case anything needs to shift while you're away." },
  ],

  features: [
    { icon: "✍️", title: "Built around your people", text: "We don't start from a template. We write around your pace, your people, and the kind of days you actually want to have." },
    { icon: "🧭", title: "Advice that saves you time", text: "Years of planning trips means we can tell you the small things early — what is worth the detour, what to skip, and where to leave breathing room." },
    { icon: "🚆", title: "The right way to move", text: "Some routes are better by rail, some by road, and some only make sense with a short flight. We choose what fits the place and the rhythm of the trip." },
    { icon: "💰", title: "Spend where it matters", text: "We keep an eye on the overall spend while still making the trip feel like yours, handling bookings that usually end up scattered across ten tabs." },
    { icon: "☕", title: "Room for the place itself", text: "We leave room for the part you remember later — the neighbourhood walk, the long lunch, the market you found because the day wasn't overplanned." },
    { icon: "🗺️", title: "The quieter places", text: "If there's a quieter corner, a better detour, or a place most itineraries skip, we'll usually try to sneak it onto the page." },
  ],

  faq: [
    { q: "Can you help with last-minute travel plans?", a: "Yes. If the trip is coming up fast, write to us anyway. If we can make it work, we'll move quickly and tell you the fastest way in." },
    { q: "What payment methods do you accept?", a: "Most travellers pay by major credit card, PayPal, UPI or bank transfer. Everything is processed securely, and we can guide you to the simplest option for your booking." },
    { q: "How do you ensure the quality of accommodations and activities?", a: "We keep a close eye on where we send people. We work with well-rated hotels and operators, and we keep learning from traveller feedback after every trip." },
    { q: "Can I tailor my itinerary to my specific needs?", a: "Yes — that's really the point of doing this properly. Tell us what matters to you, and we'll shape the itinerary around that." },
    { q: "Do you only design itineraries or also do bookings?", a: "Both. Some travellers come to us just for the plan; most ask us to handle the full trip as well, including flights, stays, and internal transfers." },
  ],

  // REAL reviews from travelfunda.co.in/testimonials. Add new ones at the top.
  reviewStats: { entries: 25, years: 6, countries: 38 },
  featuredReview: 4, // index into reviews below
  reviews: [
    { quote: "Japan has been such a revelation! A heartfelt thank you to Niraj Ji and the team at Travel Funda for curating such a wonderful trip. The places we visited were an eclectic blend of nature, culture, and vibrant city life. Every destination felt thoughtfully chosen, offering a unique perspective on Japan. The planning was seamless, with hotels that were both comfortable and perfectly located. The itinerary struck just the right balance, giving us a taste of everything without ever feeling rushed.", name: "Winnie", city: "New Chandigarh", date: "May 2026", trip: "Japan" },
    { quote: "It was a really good experience our itinerary was perfectly planned.", name: "Advik", city: "Indore",
    reach: "Travellers from across India", date: "May 2026", trip: "Asia" },
    { quote: "This was our first trip with Travelfunda and we are very satisfied with the experience. The whole meticulously planned itinerary and thoughtful advices throughout our journey made the trip very memorable. We are definitely looking forward to work with them again in our next trip. Special mention to Mr. Neeraj who had been the most helpful guide throughout the whole process.", name: "Rohan", city: "Indore",
    reach: "Travellers from across India", date: "May 2025" },
    { quote: "We booked Travel Funda for our Swiss and Paris trip. Extremely well planned trip. All bookings done were conveniently placed. Link shared for travel had every minute details which helped us navigate throughout the day without anyone's help.", name: "Sindhu", city: "Hyderabad", date: "May 2025", trip: "Switzerland & Paris" },
    { quote: "This was our sixth trip with Travelfunda in the last 9 years. Like before, they customised it to our liking. We wanted to drive around the country and our trip gave us loads of that. We also felt taken care of, as we messaged them during the trip at a few junctures for help/advice, and promptly got responses.", name: "Ankit", city: "Mumbai", date: "May 2025" },
    { quote: "Traveling with a kid always leads to attention and detailed itinerary plans. Travelfunda has been a saviour for our last two trips as well. Always the perfect locations for stay and perfectly planned itinerary just as we wanted. They are the most reliable, goto people for us! Thanks team Travelfunda!", name: "Deepak", city: "Indore",
    reach: "Travellers from across India", date: "Apr 2025" },
    { quote: "Travel Funda made our trip incredibly comfortable and smooth. A special thanks to Neeraj, who took care of each and every requirement with great attention and planned everything exactly as we wanted. From Paris to Switzerland, every stay was well-arranged, and the itinerary curated by him suited our preferences perfectly.", name: "Pooja", city: "Bangalore", date: "Apr 2025", trip: "Paris & Switzerland" },
    { quote: "Our second trip with Travel Funda was just as enjoyable and memorable as the first one. Niraj and his team do an excellent job when it comes to ensuring the comfort of Indian travellers abroad. All the hotels and accommodations are always chosen carefully so that you get plenty of Indian food options nearby. Any last minute changes / requests / suggestions are promptly taken into consideration.", name: "Saheli", city: "India", date: "Apr 2025" },
    { quote: "We, a family of four, recently visited Vietnam, Cambodia and Bangkok. Team Travelfunda ensured that our trip becomes a perfect and smooth one by taking care of every small detail. The choice of hotels were well thought of as all of them had restaurants serving Indian cuisine and centrally located. Team Travelfunda has a way of making you feel at home when you are abroad.", name: "Chandan", city: "Mumbai", date: "Apr 2025", trip: "Vietnam, Cambodia & Bangkok" },
    { quote: "This was our 2nd trip with Travelfunda and this trip was even more comfortable, fun, extremely well managed with luxurious experiences and memorable. We earlier travelled to Philippines and now Bali. Thanks for handling and planning trips especially with a group for 4 families with kids. Cheers to you and your team with special mention to Neeraj and Sulabh.", name: "Ayush", city: "India", date: "Apr 2025", trip: "Bali" },
    { quote: "I've been relying on Travelfunda for nearly 10 years now for both my own travel and that of my extended family, and they've consistently delivered exceptional service. They go the extra mile to ensure a smooth experience and always respect the budget we set. Over the years, they've become more than just a travel service. They feel like extended family.", name: "Ajay", city: "India", date: "Apr 2025" },
    { quote: "We had been traveling all across Europe with Travel Funda for so many years now. What is commendable is the flexibility to customize the itinerary to strike the desired balance between the must-see-places and leisure. And Niraj is adept in accommodating last minute changes and also available round the clock for any help especially during the travel.", name: "SB", city: "India", date: "Mar 2025", trip: "Europe" },
    { quote: "We have done 9 trips with Travel Funda in last 8 years. The experience has always been excellent and team always make sure that every smaller detail is taken care of. They understand and accommodate requirement for adventure activities, self drive, vegetarian food etc. It's always a pleasure to interact with Niraj and get his advice in itinerary planning.", name: "Nikhil", city: "Bangalore", date: "Dec 2024" },
    { quote: "This was our third Europe trip with Travelfunda and it was perfect just like the previous two. The team is very efficient in customising your holidays exactly as per the brief, rather better. We always approach Travelfunda for our international travel plans especially for the flexible and unique itineraries.", name: "Ankita", city: "Chittorgarh", date: "Dec 2024", trip: "Europe" },
    { quote: "Our US trip was so well planned that we didn't face any issues. It was the first time our parents accompanied us, so I was a bit worried about the local travel, but everything was well-organized, and my parents also appreciated all the arrangements. They created a detailed, day-wise itinerary in a folder, which became very handy.", name: "Neeraj", city: "Mumbai", date: "Nov 2024", trip: "USA" },
    { quote: "We just returned from our second trip to Europe in the last two years arranged by Niraj @ Travel Funda. His planning has been meticulous and impeccable. His use of Notion Site for providing all the necessary documentation in one place, including route maps, takes a lot of stress off our minds.", name: "Lakshmi", city: "Chennai", date: "Oct 2024", trip: "Europe" },
    { quote: "We recently completed our fourth trip with Travel Funda, and once again, they exceeded our expectations. Their tailored plans and accommodations always perfectly match our preferences, ensuring a smooth and enjoyable experience.", name: "Pooja", city: "Bangalore", date: "Oct 2024" },
    { quote: "This was my first trip to another continent and all thanks to Niraj the travel became so smooth and flawless. We were a group of 8 with multiple locations and family size and each and every aspect best for the respective family was considered.", name: "Monica", city: "Hyderabad", date: "Sep 2024" },
    { quote: "Continuing with the annual tradition of awesome trips planned by Neeraj, this year we went to Scandinavia and it was a lovely lovely trip. Thanks to him, we have covered so many of the good places over the years.", name: "Himanshu", city: "Mumbai", date: "Sep 2024", trip: "Scandinavia" },
    { quote: "We did our family trip to Japan in July and have been wanting to express our heartfelt gratitude for the exceptional travel itinerary Neeraj Bhaiya made for us. The accommodations, transportation, and day-wise activities he recommended exceeded our expectations. Your suggestions to visit off-beat places in Japan made it all the more memorable.", name: "Sandeep", city: "Indore",
    reach: "Travellers from across India", date: "Aug 2024", trip: "Japan" },
    { quote: "Our recent girls' trip to Italy was flawless and fantastic, thanks to your group's meticulous planning Niraj. Your real-time availability for any itinerary changes or guidance was so invaluable and greatly appreciated.", name: "Purva", city: "India", date: "Jul 2024", trip: "Italy" },
    { quote: "We had the most scenic and romantic honeymoon trip to Norway, Croatia, Montenegro, and Paris! The team at Travel Funda curated an itinerary that has created memories of a lifetime for us.", name: "Aditi", city: "Panchkula", date: "May 2021", trip: "Norway, Croatia & Montenegro" },
    { quote: "Italy — just back from my holidays and I owe a lot to Neeraj from Travel Funda. The location of all my hotels made my movements in and out of the cities very easy. Everything was handy and provided to me before my departure.", name: "Pardeep", city: "India", date: "Dec 2019", trip: "Italy" },
    { quote: "Had trip to Maldives and Singapore for a week. Mr. Sulabh from Travel Funda built the itinerary. Overall experience was really good, had things as per the plan and got assistance quickly on trip as well.", name: "Sachin", city: "India", date: "Jan 2019", trip: "Maldives & Singapore" },
    { quote: "Our Europe trip to Italy, Switzerland and France was truly memorable. Travel Funda provided the day-to-day itinerary, travel tickets and vouchers, hotel bookings, train and bus schedule, airport pickup-drop, maps, navigation routes, restaurant details, sightseeing points and more.", name: "Adrian", city: "India", date: "Nov 2018", trip: "Italy, Switzerland & France" },
  ],
};
