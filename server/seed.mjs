// Starting content, copied from the original website. Image values are keys into `images`.
export const images = {
  logo: ["logo1.png", "The Countryside Guest House logo"],
  footerLogo: ["logo.png", "The Countryside logo"],
  hero: ["hero.jpeg", "The Countryside Marigat guest house"],
  canopy: ["canopy.png", "Acacia VIP stone cottage under the acacia trees"],
  family: ["family.png", "Family Garden Cottage with a garden path"],
  corridor: ["WhatsApp Image 2026-08-11 at 18.14.00 (1).jpeg", "Corridor between guest rooms"],
  driveway: ["WhatsApp Image 2026-08-11 at 18.14.00.jpeg", "Driveway and gardens at The Countryside"],
  front: ["WhatsApp Image 2026-08-11 at 18.13.57 (1).jpeg", "Front of the Countryside guest house"],
  building: ["WhatsApp Image 2026-08-11 at 18.13.57.jpeg", "Guest house buildings and gardens"],
  gateway: ["gateway.jpg", "Rift Valley view towards Lake Baringo"],
  rift: ["rift.jpg", "Rift Valley landscape near Lake Bogoria"],
  geological: ["geological.webp", "Rocky gorge landscape near Marigat"],
  dine: ["dine.jpg", "Nyama Choma roasting over a fire at night"]
};
export default {
  settings: {
    name: "The Countryside Marigat",
    heroEyebrow: "Gateway to Baringo Tourism", heroTitle: "The Countryside Marigat",
    heroText: "A quiet base for lakes, thermal geysers, local culture, and pioneering research across the South Rift.",
    heroImage: "hero", logo: "logo", footerLogo: "footerLogo",
    newsEyebrow: "Just added · August 2026", newsTitle: "A fresh way to see Baringo",
    newsText: "Our new field-hosted day routes pair local knowledge with slower, more memorable travel.",
    featuredEyebrow: "Featured route", featuredTitle: "Geysers at golden hour",
    featuredText: "Leave after lunch, meet a community guide at Lake Bogoria, and return beneath a wide South Rift sunset.",
    featuredImage: "rift",
    addonName: "Nyama Choma", addonPrice: "1800",
    phone: "+254 (0) 710 126 015", whatsapp: "254710126015", whatsappChat: "254704426365",
    email: "info@thecountrysidemarigat.com",
    address: "Chemorongie Junction, Marigat Town, Baringo County, Kenya",
    hours: "Daily, 07:00–20:00 EAT",
    instagram: "https://www.instagram.com/thecountrysidemarigat/",
    facebook: "https://www.facebook.com/thecountrysidemarigat/"
  },
  rooms: [
    { id: "cottage-vip", name: "Acacia VIP Stone Cottage", category: "Premium cottage", price: 4500, capacity: 2, image: "canopy", description: "A private volcanic-stone cottage beneath the acacia canopy.", published: true },
    { id: "family-cottage", name: "Family Garden Cottage", category: "Family stay", price: 5000, capacity: 5, image: "family", description: "A generous garden-facing cottage for families and small groups.", published: true },
    { id: "star-dome", name: "Starlit Geodesic Dome", category: "Signature stay", price: 1500, capacity: 2, image: "corridor", description: "A clear-sky retreat designed for quiet nights and stargazing.", published: true }
  ],
  destinations: [
    { id: "d1", name: "Lake Baringo Islands & Birding Hives", type: "Lake Safari", distance: "22 km north", time: "25 mins drive", image: "gateway", text: "Freshwater islands, hippos, fish eagles, and traditional boat cruises.", published: true },
    { id: "d2", name: "Lake Bogoria Geysers & Flamingos", type: "Thermal Springs", distance: "38 km south-east", time: "45 mins drive", image: "rift", text: "Thermal geysers and flamingos along the alkaline lake edge.", published: true },
    { id: "d3", name: "Kamariny Gorge & Honey Hives", type: "Scenic Gorge", distance: "12 km west", time: "15 mins drive", image: "geological", text: "Sandstone canyons, seasonal pools, and community honey guides.", published: true },
    { id: "d4", name: "The Hominid Paths of Tugen Hills", type: "Historical Hills", distance: "28 km west", time: "40 mins drive", image: "driveway", text: "Highland ridges, fossil layers, cloud forests, and Rift Valley views.", published: true }
  ],
  experiences: [
    { id: "x1", tab: "Tours & Safaris", sub: "Lake trips & ridge walks", title: "Marigat: gateway to Rift Valley wonders", copy: "Freshwater lakes, alkaline geysers, sandstone gorges, and ancient highland ridges are all within direct reach from our central campsite.", image: "gateway", published: true },
    { id: "x2", tab: "Education & Research", sub: "Geology & archaeology", title: "Pioneering field studies & scientific research", copy: "Access rich geological formations, archaeological excavations, and hydrological sites with certified regional tracking guides and administrative support.", image: "geological", published: true },
    { id: "x3", tab: "Culture & Dining", sub: "Traditional meals & stays", title: "Traditional Baringo hospitality & cuisine", copy: "Savor authentic Nyama Choma platters, participate in traditional storytelling, and immerse yourself in South Rift community heritage.", image: "dine", published: true }
  ],
  dishes: [
    { id: "dish-nyama", name: "Nyama Choma", cuisine: "Kenyan", text: "Charcoal-roasted meat, served fresh at the Countryside.", price: "KES 1,800", image: "dine", special: true, published: true }
  ],
  media: [], campaigns: [], enquiries: []
};
