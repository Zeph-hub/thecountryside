import fs from "node:fs";
const template = fs.readFileSync("public/index.template.html", "utf8");
export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => `KES ${Number(n).toLocaleString("en-US")}`;
const digits = v => String(v).replace(/\D/g, "");

// Responsive image attributes. Mirrors pic() in public/script.js
export function pic(media, id, alt, sizes) {
  const m = media[id];
  if (!m) return `alt="${esc(alt)}"`;
  const src = m.widths.find(w => w >= 960) || m.widths.at(-1);
  return `src="/uploads/${m.id}-${src}.webp" srcset="${m.widths.map(w => `/uploads/${m.id}-${w}.webp ${w}w`).join(", ")}" sizes="${sizes}" width="${m.width}" height="${m.height}" alt="${esc(m.alt && !alt ? m.alt : alt)}"`;
}
export const SIZES = { room: "(min-width:992px) 17vw,(min-width:576px) 28vw,100vw", dest: "(min-width:768px) 50vw,100vw", hero: "(min-width:1200px) 1140px,100vw", canvas: "(min-width:992px) 55vw,100vw", news: "(min-width:768px) 40vw,100vw", logo: "56px", offer: "(min-width:992px) 50vw,100vw" };

export const roomCard = (r, media, selected) => `<article class="card room-option mb-3 ${selected ? "selected" : ""}" data-room="${esc(r.id)}" tabindex="0" role="button" aria-pressed="${selected}"><div class="row g-0"><div class="col-sm-4"><img ${pic(media, r.image, r.name, SIZES.room)} loading="lazy"></div><div class="col-sm-8"><div class="card-body"><div class="d-flex justify-content-between gap-2"><span class="eyebrow mb-1">${esc(r.category)}</span><strong class="text-primary">${money(r.price)}<small>/night</small></strong></div><h3>${esc(r.name)}</h3><p>${esc(r.description)}</p><small>Capacity: ${esc(r.capacity)} guests</small></div></div></div></article>`;
export const destItem = (d, i) => `<button class="list-group-item list-group-item-action destination-item ${i === 0 ? "active" : ""}" data-destination="${i}" type="button"><strong>${esc(d.name)}</strong><small>${esc(d.type)} · ${esc(d.time)}</small></button>`;
export const destDetail = (d, media) => d ? `<div class="card card-body destination-detail"><img ${pic(media, d.image, d.name, SIZES.dest)} loading="lazy"><span class="eyebrow mt-3">${esc(d.type)}</span><h2>${esc(d.name)}</h2><p>${esc(d.text)}</p><small>${esc(d.distance)} · Best reached with a local guide</small></div>` : "";

function dishes(list, media) {
  if (!list.length) return "";
  return `<div class="dishes-block mt-5" id="dishes"><div class="section-heading"><span class="eyebrow">From our kitchen</span><h2 class="h3">Dishes and specials</h2></div><div class="row g-4">${list.map(d => `<div class="col-sm-6 col-lg-4"><article class="card path-card dish-card h-100">${media[d.image] ? `<img ${pic(media, d.image, d.name, "(min-width:992px) 30vw,(min-width:576px) 45vw,100vw")} loading="lazy">` : ""}<div class="card-body">${d.special ? '<span class="badge text-bg-warning mb-2">Special</span>' : ""}${d.cuisine ? `<span class="eyebrow">${esc(d.cuisine)}</span>` : ""}<h3>${esc(d.name)}</h3><p>${esc(d.text)}</p>${d.price ? `<strong class="text-primary">${esc(d.price)}</strong>` : ""}</div></article></div>`).join("")}</div></div>`;
}
function socials(s, footer) {
  const handle = u => "@" + u.replace(/\/$/, "").split("/").pop();
  const out = [];
  if (s.instagram) out.push(footer ? `<a href="${esc(s.instagram)}" target="_blank" rel="noopener">Instagram</a>` : `<a href="${esc(s.instagram)}" target="_blank" rel="noopener">Instagram <span>${esc(handle(s.instagram))}</span></a>`);
  if (s.facebook) out.push(footer ? `<a href="${esc(s.facebook)}" target="_blank" rel="noopener">Facebook</a>` : `<a href="${esc(s.facebook)}" target="_blank" rel="noopener">Facebook <span>${esc(s.name)}</span></a>`);
  return out.join("");
}
function news(s, camp, media) {
  const detail = camp
    ? `<div class="new-detail mt-4">${media[camp.image] ? `<img ${pic(media, camp.image, camp.title, SIZES.news)} loading="lazy">` : ""}<div><span class="eyebrow">Special offer</span><h3>${esc(camp.title)}</h3><p>${esc(camp.message)}</p><a class="btn btn-sm btn-success" href="/offers/${esc(camp.slug)}">View this offer</a></div></div>`
    : `<div class="new-detail mt-4"><img ${pic(media, s.featuredImage, s.featuredTitle, SIZES.news)} loading="lazy"><div><span class="eyebrow">${esc(s.featuredEyebrow)}</span><h3>${esc(s.featuredTitle)}</h3><p>${esc(s.featuredText)}</p><button class="btn btn-sm btn-success" data-screen="plan">Build this into my visit</button></div></div>`;
  return `<section class="whats-new-band mt-5" aria-labelledby="whats-new-title"><div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3"><div><span class="eyebrow">${esc(s.newsEyebrow)}</span><h2 id="whats-new-title">${esc(s.newsTitle)}</h2><p class="mb-0">${esc(s.newsText)}</p></div><button class="btn btn-outline-dark" data-screen="experiences">See what’s new <span aria-hidden="true">→</span></button></div>${detail}</section>`;
}
function offer(camp, media) {
  if (!camp) return `<div class="section-heading"><span class="eyebrow">Special offer</span><h1>This offer has ended</h1><p>See our current rooms and experiences, or talk to the service desk.</p></div><button class="btn btn-primary" data-screen="stay">See accommodation</button>`;
  return `<div class="section-heading"><span class="eyebrow">Special offer</span><h1>${esc(camp.title)}</h1><p>${esc(camp.message)}</p></div><div class="row g-4 align-items-center">${media[camp.image] ? `<div class="col-lg-6"><div class="destination-detail card card-body"><img ${pic(media, camp.image, camp.title, SIZES.offer)} loading="eager"></div></div>` : ""}<div class="col-lg-6"><div class="d-flex flex-wrap gap-2"><button class="btn btn-primary" data-screen="plan">Claim this offer</button><button class="btn btn-outline-dark" data-screen="contact">Talk to the service desk</button></div></div></div>`;
}

export const SCREENS = ["home", "stay", "experiences", "explore", "plan", "contact", "offer"];
const META = {
  home: ["The Countryside Marigat | Guest House near Lake Baringo & Lake Bogoria", null],
  stay: ["Cottages & Domes in Marigat, Baringo | The Countryside", "Book handcrafted stone cottages and geodesic domes at Chemorongie Junction, Marigat, a base for Lake Baringo and Lake Bogoria."],
  experiences: ["Baringo Tours, Research Trips & Dining | The Countryside", "Lake trips, ridge walks, geology and archaeology field logistics, Nyama Choma and traditional Baringo hospitality from Marigat."],
  explore: ["Places to Visit near Marigat: Lake Baringo & Bogoria", "Plan visits to Lake Baringo, Lake Bogoria's geysers, Kamariny Gorge and the Tugen Hills from Marigat."],
  plan: ["Plan Your Baringo Visit | The Countryside Marigat", "Share your dates, group size and route. Our travel desk replies with a practical plan and estimate for groups and research visits."],
  contact: ["Contact The Countryside Marigat | Call or WhatsApp", "Call, WhatsApp or email The Countryside at Chemorongie Junction, Marigat Town, Baringo County, Kenya."]
};
export const screenFor = path => path.startsWith("/offers/") ? "offer" : path === "/" ? "home" : SCREENS.includes(path.slice(1)) && path.slice(1) !== "offer" ? path.slice(1) : null;

export function metaFor(screen, s, camp) {
  if (screen === "offer") return camp ? [`${camp.title} | ${s.name}`, camp.message.slice(0, 155)] : [`Offer ended | ${s.name}`, ""];
  const [t, d] = META[screen]; return [t, d || s.heroText];
}
export function buildPage({ path, db, site, version, campaignLive }) {
  const s = db.settings, media = Object.fromEntries(db.media.map(m => [m.id, m]));
  const on = l => l.filter(x => x.published);
  const rooms = on(db.rooms), dests = on(db.destinations), exps = on(db.experiences), dsh = on(db.dishes);
  const live = db.campaigns.filter(campaignLive);
  const screen = screenFor(path);
  const camp = screen === "offer" ? live.find(c => "/offers/" + c.slug === path) : null;
  const status = screen && (screen !== "offer" || camp) ? 200 : 404;
  const active = status === 200 ? screen : "home";
  const [title, desc] = status === 404 ? [`Page not found | ${s.name}`, ""] : metaFor(screen, s, camp);
  const url = site + (path === "/" ? "/" : path);
  const imgId = camp?.image || s.heroImage, img = media[imgId];
  const ogImage = img ? `${site}/uploads/${imgId}.jpg` : "";
  const logoM = media[s.logo];
  const icon = logoM ? `/uploads/${logoM.id}-${logoM.widths[0]}.webp` : "";
  const prices = rooms.map(r => r.price).filter(Boolean);
  const ld = { "@context": "https://schema.org", "@type": "LodgingBusiness", name: s.name, url: site + "/", telephone: "+" + digits(s.phone).replace(/^2540/, "254"), email: s.email, description: "Handcrafted cottages, geodesic domes, local guides and research coordination near Lake Baringo and Lake Bogoria.", address: { "@type": "PostalAddress", streetAddress: "Chemorongie Junction", addressLocality: "Marigat", addressRegion: "Baringo County", addressCountry: "KE" }, sameAs: [s.instagram, s.facebook].filter(Boolean), ...(ogImage && { image: ogImage }), ...(logoM && { logo: `${site}/uploads/${logoM.id}-${logoM.widths.at(-1)}.webp` }), ...(prices.length && { priceRange: prices.length > 1 ? `KES ${Math.min(...prices)}–${Math.max(...prices)}` : `KES ${prices[0]}` }) };
  const head = [`<title>${esc(title)}</title>`,
    status === 200 ? `<meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}">` : `<meta name="robots" content="noindex">`,
    '<meta name="theme-color" content="#211c15">', icon ? `<link rel="icon" type="image/webp" href="${esc(icon)}">` : "",
    ...Object.entries({ "og:site_name": s.name, "og:title": title, "og:description": desc, "og:type": "website", "og:url": url, "og:locale": "en_KE", ...(ogImage && { "og:image": ogImage }) }).map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`),
    `<meta name="twitter:card" content="${ogImage ? "summary_large_image" : "summary"}"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}">${ogImage ? `<meta name="twitter:image" content="${esc(ogImage)}">` : ""}`,
    active === "home" && media[s.heroImage] ? `<link rel="preload" as="image" fetchpriority="high" ${(() => { const m = media[s.heroImage]; return `href="/uploads/${m.id}-${m.widths.find(w => w >= 960) || m.widths.at(-1)}.webp" imagesrcset="${m.widths.map(w => `/uploads/${m.id}-${w}.webp ${w}w`).join(", ")}" imagesizes="${SIZES.hero}"`; })()}>` : "",
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`].join("\n  ");

  // Only ship the photos the page actually uses
  const used = new Set([s.heroImage, s.logo, s.footerLogo, s.featuredImage, ...[...rooms, ...dests, ...exps, ...dsh, ...live].map(x => x.image)].filter(Boolean));
  const data = { settings: { addonName: s.addonName, addonPrice: Number(s.addonPrice) || 0 }, rooms, destinations: dests, experiences: exps, media: Object.fromEntries([...used].filter(i => media[i]).map(i => [i, media[i]])), campaign: live[0]?.slug || "" };
  const e0 = exps[0];
  const vars = {
    HEAD: head, v: version, year: new Date().getFullYear(),
    logoPic: pic(media, s.logo, s.name + " logo", SIZES.logo), footerLogoPic: pic(media, s.footerLogo || s.logo, s.name + " logo", SIZES.logo),
    heroPic: pic(media, s.heroImage, s.name + " guest house", SIZES.hero),
    heroEyebrow: s.heroEyebrow, heroTitle: s.heroTitle, heroText: s.heroText,
    NEWS: news(s, live[0], media), ROOMS: rooms.map((r, i) => roomCard(r, media, i === 0)).join(""),
    addonName: s.addonName, addonPriceFmt: money(s.addonPrice || 0),
    EXP_TABS: exps.map((x, i) => `<button class="experience-control-tab ${i === 0 ? "active" : ""}" ${i === 0 ? 'aria-current="true"' : ""}><strong class="tab-heading">${esc(x.tab)}</strong><span class="tab-subtext">${esc(x.sub)}</span></button>`).join(""),
    EXP_CANVAS: e0 ? `<div class="canvas-image-container"><img ${pic(media, e0.image, e0.title, SIZES.canvas)} loading="lazy"></div><div class="canvas-text-panel"><h3 class="canvas-display-title">${esc(e0.title)}</h3><p class="canvas-display-copy">${esc(e0.copy)}</p><button class="btn btn-primary mt-3" data-screen="plan">Build my itinerary <span aria-hidden="true">→</span></button></div>` : "",
    DISHES: dishes(dsh, media), DEST_LIST: dests.map(destItem).join(""), DEST_DETAIL: destDetail(dests[0], media),
    OFFER: offer(camp, media), SOCIALS_CONTACT: socials(s, false), SOCIALS_FOOTER: socials(s, true),
    phone: s.phone, phoneTel: "+" + digits(s.phone).replace(/^2540/, "254"), whatsapp: digits(s.whatsapp), whatsappChat: digits(s.whatsappChat || s.whatsapp),
    email: s.email, address: s.address, addressHtml: s.address.split(",").map(x => esc(x.trim())).join("<br>"), addressQuery: encodeURIComponent(s.address), hours: s.hours,
    DATA: JSON.stringify(data).replace(/</g, "\\u003c")
  };
  for (const sc of SCREENS) vars["act_" + sc] = sc === active ? "active" : "";
  const html = template.replace(/\{\{(!?)(\w+)\}\}/g, (_, raw, k) => k in vars ? (raw ? String(vars[k]) : esc(vars[k])) : "");
  return { status, html };
}
