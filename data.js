// Guntur plot investment research — data gathered 20 Dec 2026.
// All prices are ASKING prices from listings, lender reserve prices, or government guidance values.
// No registered sale prices were obtained. Currency: Indian rupees. Rate unit: rupees per square yard.

const TIERS = {
  A: { label: "Evidence-backed, fits the budget", color: "#1f6f5c", why: "Several live listings or a portal trend series, and the asking price is within about 3 times the government guidance value." },
  B: { label: "Priced above the evidence", color: "#b3671b", why: "Asking prices run 2 to 5 times guidance while portal trends are flat or the buyer premium is already priced in." },
  C: { label: "Speculative or thin evidence", color: "#6b5ca5", why: "Prices rest on one or two listings, on a road or project that is not built, or on no listing evidence at all." },
  D: { label: "Out of budget or not a qualifying plot", color: "#5b6470", why: "Above the ₹40 lakh budget at any usable size, or sold without a verifiable approved layout." }
};

const LOCALITIES = [
  { id: "gorantla", name: "Gorantla", area: "Guntur city, north-east edge", lat: 16.3431, lon: 80.4411, tier: "A",
    ask: [19000, 25200], askSrc: "Magicbricks listings ₹2,111 to ₹2,658 per sq ft; 99acres average ₹2,800 per sq ft",
    guide: [7000, 20000], guideRep: 12000, listNote: "26 listings (Magicbricks 10, 99acres 16 or more)",
    trend: null, flood: false, risk: "", note: "Inner Ring Road phases 1 and 2 are complete; phase 3 is in its final stage. Not on the state flood-area list." },

  { id: "lam", name: "Lam", area: "Tadikonda mandal, on the Guntur–Amaravati road", lat: 16.3706, lon: 80.4360, tier: "A",
    ask: [12000, 22900], askSrc: "99acres average ₹2,400 per sq ft; Magicbricks listings ₹28.1 lakh for 201 sq yd, ₹38 lakh for 166 sq yd, ₹24 lakh for 2,125 sq ft; Suvarna Kuteer ₹20,000",
    guide: [7500, 7500], guideRep: 7500, listNote: "8 Magicbricks listings; 26 cited by one market site",
    trend: { rate: 21600, c1y: 14.3, src: "99acres, Aug 2026 page" }, flood: true, risk: "APCRDA demolished unauthorised layouts in Lam village in November 2025",
    note: "Water collected at Lam Bridge in October 2026 and the Guntur–Amaravati road was cut at Lam in November 2026. Choose raised plots and verify the layout approval." },

  { id: "nallapadu", name: "Nallapadu", area: "Guntur city, western edge", lat: 16.3077, lon: 80.3970, tier: "A",
    ask: [11000, 25300], askSrc: "Magicbricks and 99acres listings ₹1,222 to ₹2,811 per sq ft; Housing.com rural average ₹2,103 per sq ft; State Bank of India auction reserve ₹63 lakh for 291.6 sq yd",
    guide: [12000, 40000], guideRep: 27000, listNote: "21 or more listings across three portals",
    trend: null, flood: true, risk: "Partly inside municipal limits, where guidance values are high",
    note: "In municipal limits, stamp duty is charged on the guidance value if it exceeds the price. This can push a plot above ₹40 lakh all-in." },

  { id: "budampadu", name: "Budampadu", area: "Guntur East mandal, south-east of the city", lat: 16.2609, lon: 80.4755, tier: "A",
    ask: [9300, 20000], askSrc: "Magicbricks listings ₹14 lakh for 150 sq yd, ₹30 lakh for 200 sq yd, ₹40 lakh at ₹2,222 per sq ft",
    guide: [7500, 7500], guideRep: 7500, listNote: "3 Magicbricks listings; more agent ads",
    trend: null, flood: true, risk: "Named storm-water outfall drain",
    note: "The municipal corporation inspected Budampadu for waterlogging in September 2026. Reject low-lying plots." },

  { id: "jonnalagadda", name: "Jonnalagadda", area: "Guntur East mandal, Amaravati road", lat: 16.3766, lon: 80.4580, tier: "A",
    ask: [18700, 20000], askSrc: "Varahi Jewel City ₹20,000; OLX ₹28 lakh for 150 sq yd",
    guide: [4500, 4500], guideRep: 4500, listNote: "One RERA-registered layout plus agent listings",
    trend: null, flood: false, risk: "", note: "Jewel City is on the RERA register (confirmed through a third-party copy). Its layout permission number is stated by the developer only." },

  { id: "pedapalakaluru", name: "Peda Palakaluru", area: "Guntur West mandal", lat: 16.3324, lon: 80.3798, tier: "C",
    ask: [17000, 17000], askSrc: "Magicbricks listings ₹34 lakh at ₹1,889 per sq ft; Varahi Panchakshari Gardens ₹23,000 to ₹25,000",
    guide: [8000, 20000], guideRep: 14000, listNote: "8 Magicbricks listings", trend: null, flood: true, risk: "", note: "Panchakshari Gardens is RERA-registered (confirmed through a third-party copy)." },

  { id: "etukuru", name: "Etukuru", area: "Guntur East mandal, south of the city", lat: 16.2636, lon: 80.4266, tier: "C",
    ask: [10400, 10400], askSrc: "One 99acres listing: ₹14 lakh for 134 sq yd", guide: [7500, 7500], guideRep: 7500,
    listNote: "1 listing", trend: null, flood: true, risk: "", note: "Only one listing found. Too little evidence to rank." },

  { id: "chowdavaram", name: "Chowdavaram", area: "Guntur West mandal, south-west of the city", lat: 16.2420, lon: 80.3399, tier: "B",
    ask: [11000, 25800], askSrc: "Magicbricks and 99acres listings ₹1,222 to ₹2,870 per sq ft", guide: [5800, 5800], guideRep: 5800,
    listNote: "12 listings (Magicbricks 5, 99acres 7)", trend: null, flood: false, risk: "", note: "Listing rates vary by more than double, so the asking range is unreliable." },

  { id: "guntur-core", name: "Guntur city core", area: "Brodipet, Arundelpet, Old Guntur, Balaji Nagar", lat: 16.3036, lon: 80.4361, tier: "D",
    ask: [25000, 80000], askSrc: "OLX ₹37.5 lakh for 150 sq yd; Magicbricks ₹72 lakh for 90 sq yd", guide: [9000, 95000], guideRep: 38000,
    listNote: "4 or more listings in Brodipet", trend: null, flood: false, risk: "", note: "₹40 lakh buys roughly 100 to 130 sq yd here. Highest resale liquidity, lowest room for appreciation." },

  { id: "koritepadu", name: "Koritepadu", area: "Guntur city, north", lat: 16.3153, lon: 80.4357, tier: "D",
    ask: [43300, 44400], askSrc: "OLX ₹65 lakh for 150 sq yd; Magicbricks ₹60 lakh at ₹4,938 per sq ft", guide: [22000, 40000], guideRep: 40000,
    listNote: "2 listings plus a bank auction", trend: null, flood: false, risk: "", note: "A lender's auction reserve for 220 sq yd is ₹2.24 crore." },

  { id: "vidyanagar", name: "Vidya Nagar", area: "Guntur city, north-west", lat: 16.3194, lon: 80.4249, tier: "D",
    ask: [48400, 48400], askSrc: "Housing.com average ₹5,376 per sq ft", guide: null, guideRep: null, listNote: "3 listings", trend: null,
    flood: true, risk: "", note: "Main road flooded in October 2026. Out of budget." },

  { id: "ratnagiri", name: "Ratnagiri Nagar", area: "Guntur city, west", lat: 16.3187, lon: 80.4065, tier: "D",
    ask: [31000, 38300], askSrc: "Squareyards ₹92 lakh for 240 sq yd; OLX ₹31,000 per sq yd", guide: null, guideRep: null, listNote: "2 listings", trend: null,
    flood: false, risk: "", note: "Out of budget at 150 sq yd." },

  { id: "tadikonda", name: "Tadikonda", area: "Tadikonda mandal", lat: 16.4183, lon: 80.4546, tier: "B",
    ask: [16400, 22050], askSrc: "99acres average ₹2,450 per sq ft; four Squareyards plots at ₹20,000; Fortune Avenue ₹22,000",
    guide: [6000, 6000], guideRep: 6000, listNote: "22 or more listings",
    trend: { rate: 22050, c1y: 11.4, c3y: 81.5, src: "99acres, posted 10 Dec 2026" }, flood: false, risk: "The Tadikonda–Kantheru road was washed out in November 2026",
    note: "Asking prices rose 81 per cent in three years on portal figures. Most of the gain is already in the asking price." },

  { id: "nidumukkala", name: "Nidumukkala", area: "Tadikonda mandal", lat: 16.4427, lon: 80.4099, tier: "B",
    ask: [14000, 20000], askSrc: "Magicbricks and 99acres listings ₹23 lakh to ₹50 lakh at ₹1,558 to ₹2,222 per sq ft", guide: [4000, 4000], guideRep: 4000,
    listNote: "3 Magicbricks listings", trend: null, flood: false, risk: "", note: "Asking prices are 3.5 to 5 times guidance on three listings." },

  { id: "kantheru", name: "Kantheru", area: "Tadikonda mandal, NH-16", lat: 16.3931, lon: 80.5037, tier: "B",
    ask: [23850, 28000], askSrc: "99acres average ₹2,650 per sq ft; Housing.com ₹36.45 lakh for 135 sq yd; Cyber Citadel ₹42 lakh for 150 sq yd",
    guide: [5000, 5000], guideRep: 5000, listNote: "13 listings", trend: { rate: 23850, c1y: 12.8, src: "99acres, Aug 2026 page" },
    flood: true, risk: "One listing site labels Kantheru severe flood risk", note: "A 135 sq yd plot is the largest that fits the budget here." },

  { id: "namburu", name: "Namburu", area: "Pedakakani mandal", lat: 16.3584, lon: 80.4962, tier: "B",
    ask: [22050, 27000], askSrc: "99acres average ₹2,450 per sq ft; Sunsiri RISE-II ₹24,500; KBP Tricity Reserve ₹26,000 to ₹27,000",
    guide: [7000, 7000], guideRep: 7000, listNote: "10 listings (99acres); 50 or more (PropertyWala)",
    trend: { rate: 22050, c1y: 11.4, src: "99acres, Aug 2026 page" }, flood: true, risk: "Families were moved when a canal overflowed in August 2025",
    note: "Tricity Reserve is RERA-registered in four phases (confirmed through a third-party copy)." },

  { id: "pedakakani", name: "Pedakakani", area: "Pedakakani mandal", lat: 16.3435, lon: 80.4862, tier: "B",
    ask: [11700, 40300], askSrc: "Magicbricks 9 listings: ₹70 lakh for 600 sq yd, ₹41 lakh at ₹2,255 per sq ft, ₹1.37 crore at ₹4,444 per sq ft",
    guide: [8000, 14000], guideRep: 12000, listNote: "9 Magicbricks listings", trend: null, flood: true, risk: "",
    note: "Listing rates range from ₹1,296 to ₹4,444 per sq ft, so compare plots individually." },

  { id: "dokiparru", name: "Dokiparru", area: "Medikonduru mandal, Guntur–Narasaraopet road", lat: 16.3207, lon: 80.3121, tier: "C",
    ask: [18000, 18600], askSrc: "Elite Infra Sky City ₹18,000; Housing.com ₹37.26 lakh for 207 sq yd", guide: [2500, 2500], guideRep: 2500,
    listNote: "One RERA-registered layout", trend: null, flood: true, risk: "", note: "The asking price is more than 7 times the guidance value. Sky City is RERA-registered (confirmed through a third-party copy)." },

  { id: "medikonduru", name: "Medikonduru and Saripudi", area: "Medikonduru mandal, north-west", lat: 16.3465, lon: 80.3002, tier: "C",
    ask: [9500, 13000], askSrc: "V Infra ORR Nandana Vanam ₹13,000 (about ₹9,500 on one other site); Sunsiri Quantum City ₹19.5 lakh for 150 sq yd",
    guide: [1500, 5000], guideRep: 5000, listNote: "2 layouts", trend: null, flood: false,
    risk: "Marketed on the proposed Amaravati Outer Ring Road", note: "The Outer Ring Road has not been awarded to a contractor. Both layouts are RERA-registered (confirmed through a third-party copy)." },

  { id: "kaza", name: "Kaza", area: "Mangalagiri mandal, NH-16 and the toll plaza", lat: 16.3891, lon: 80.5406, tier: "B",
    ask: [25200, 27000], askSrc: "Magicbricks average ₹2,808 per sq ft; 99acres average ₹2,950 per sq ft; BBG Beverly Hills ₹26,999; KBP Tricity Reserve ₹26,000",
    guide: [8000, 8000], guideRep: 8000, listNote: "71 or more listings",
    trend: { rate: 25278, c1y: null, c3y: null, src: "Magicbricks quarterly series, Jul–Sep 2026: +2%, +1%, +1%, 0%" },
    flood: false, risk: "", note: "Asking prices rose only 1 to 2 per cent a quarter through 2026. Only 133 to 150 sq yd fits the budget." },

  { id: "chinakakani", name: "Chinakakani", area: "Mangalagiri mandal", lat: 16.4028, lon: 80.5582, tier: "B",
    ask: [25000, 27000], askSrc: "Magicbricks listings ₹41.3 lakh to ₹49.4 lakh at ₹2,778 to ₹3,000 per sq ft", guide: [8000, 8000], guideRep: 8000,
    listNote: "Listings only, count not captured", trend: null, flood: false, risk: "", note: "Out of budget at 150 sq yd." },

  { id: "mangalagiri", name: "Mangalagiri", area: "Mangalagiri mandal", lat: 16.4318, lon: 80.5688, tier: "B",
    ask: [26100, 30000], askSrc: "99acres average ₹2,900 per sq ft; layout quotes ₹30,000 to ₹55,000", guide: [10000, 20000], guideRep: 16000,
    listNote: "51 or more listings", trend: { rate: 26100, c1y: 3.6, src: "99acres, Dec 2026; an older 99acres page shows −16.4%" },
    flood: false, risk: "", note: "Two portal pages disagree on the one-year change, so treat the trend as uncertain." },

  { id: "tadepalli", name: "Tadepalli", area: "Tadepalli mandal", lat: 16.4802, lon: 80.6170, tier: "B",
    ask: [27000, 30100], askSrc: "99acres ₹3,000 per sq ft; Housing.com average ₹3,347 per sq ft", guide: [9000, 20000], guideRep: 20000,
    listNote: "16 or more listings", trend: null, flood: false, risk: "", note: "Out of budget at 150 sq yd." },

  { id: "nuthakki", name: "Nuthakki and Pedavadlapudi", area: "Mangalagiri mandal", lat: 16.4127, lon: 80.6300, tier: "C",
    ask: null, askSrc: "One listing: ₹10 lakh for 145 sq yd, described as not registered", guide: [5000, 6000], guideRep: null,
    listNote: "No usable plot listing", trend: null, flood: false, risk: "", note: "No asking-price evidence was found for approved plots." },

  { id: "ippatam", name: "Ippatam", area: "Tadepalli mandal", lat: 16.4376, lon: 80.6154, tier: "C",
    ask: null, askSrc: "No plot-only listing found", guide: [5000, 5000], guideRep: 5000, listNote: "No plot listing", trend: null, flood: false, risk: "", note: "No asking-price evidence was found." },

  { id: "amaravati", name: "Amaravati and Thullur belt", area: "Thullur mandal, the capital city area", lat: 16.5110, lon: 80.5154, tier: "C",
    ask: [18000, 29250], askSrc: "Magicbricks average ₹2,538 per sq ft; 99acres ₹2,000 to ₹3,250 per sq ft", guide: [4000, 6000], guideRep: 5750,
    listNote: "30 or more listings", trend: { rate: 18000, c1y: 11.1, c3y: 53.8, src: "99acres, Jul–Sep 2026" }, flood: false,
    risk: "A lender's auction reserve in Thullur is ₹9,000 per sq yd", note: "Listings ask about 2 to 3 times that reserve price. Unauthorised layouts were demolished here in February 2026." },

  { id: "narukullapadu", name: "Narukullapadu", area: "Amaravati mandal, Amaravati road", lat: 16.5314, lon: 80.3658, tier: "C",
    ask: [20000, 20000], askSrc: "Varahi Golden Prime City ₹20,000", guide: null, guideRep: null, listNote: "1 layout", trend: null, flood: false,
    risk: "APCRDA demolished an unauthorised layout on survey number 123 in February 2026", note: "The layout permission is stated by the developer only; no RERA number was found." },

  { id: "vadlamudi", name: "Vadlamudi", area: "Chebrole mandal, south-east", lat: 16.2246, lon: 80.5589, tier: "C",
    ask: [15900, 15900], askSrc: "One OLX listing: ₹29 lakh for 183 sq yd", guide: [5000, 7000], guideRep: 5000, listNote: "1 listing", trend: null, flood: false, risk: "",
    note: "Only one listing found. Too little evidence to rank." },

  { id: "narakoduru", name: "Narakoduru", area: "Chebrole mandal, south-east", lat: 16.2267, lon: 80.5147, tier: "D",
    ask: [6500, 6500], askSrc: "Magicbricks: ₹9.8 lakh for 150 sq yd, described as a land-conversion layout", guide: [6000, 6000], guideRep: 6000,
    listNote: "1 listing", trend: null, flood: false, risk: "Not an approved layout", note: "A land-conversion layout is not an approved layout and does not qualify." }
];

// Infrastructure that affects plot values. Status: DONE, UC (under construction), TENDER, ANN (announced only).
const INFRA = [
  { name: "Guntur Inner Ring Road, phases 1 and 2", status: "DONE", detail: "6.34 km, opened February 2014.", src: "https://newindianexpress.com/states/andhra-pradesh/2014/feb/17/Guntur-Inner-Ring-Road-Inaugurated-by-Kiran-576626.html", srcName: "New Indian Express" },
  { name: "Guntur Inner Ring Road, phase 3", status: "UC", detail: "About 4.2 km from Shilparamam to Peda Palakaluru. Foundation stone January 2026; final stage in December 2026.", src: "https://etvbharat.com/te/state/government-focused-on-4th-phase-of-guntur-inner-ring-road-aps26120800638", srcName: "ETV Bharat" },
  { name: "Guntur Inner Ring Road, phase 4", status: "ANN", detail: "About 4.5 km to Perecherla junction. Proposals only; no sanction or tender found.", src: "https://etvbharat.com/te/state/government-focused-on-4th-phase-of-guntur-inner-ring-road-aps26120800638", srcName: "ETV Bharat" },
  { name: "Vijayawada west bypass (NH-16)", status: "DONE", detail: "One carriageway opened January 2026; two-way traffic and tolling from April 2026.", src: "https://www.thehansindia.com/amp/andhra-pradesh/centre-advances-rs-3800-cr-nh-16-expansion-in-state-1060420", srcName: "The Hans India" },
  { name: "Amaravati capital works", status: "UC", detail: "About 152 projects in progress in October 2026. Secretariat, Assembly and High Court are not finished.", src: "https://thehindu.com/news/national/andhra-pradesh/step-up-pace-of-amaravati-construction-works-andhra-cm-naidu-asks-contracting-agencies/article71552592.ece", srcName: "The Hindu" },
  { name: "Amaravati Outer Ring Road", status: "TENDER", detail: "About 195 km. Tenders reissued in November 2026 as two packages worth ₹15,116 crore; bids due 15 January 2027. No contractor appointed.", src: "https://livemint.com/industry/infrastructure/amaravati-outer-ring-road-nhai-splits-15-116-crore-project-into-two-packages-check-route-details-11795961670047.html", srcName: "Mint" },
  { name: "Hyderabad–Amaravati expressway", status: "ANN", detail: "About 298 km. The project report was still being finalised in early 2026.", src: "https://en.wikipedia.org/wiki/Hyderabad%E2%80%93Amaravati_Greenfield_Expressway", srcName: "Wikipedia, citing press reports" },
  { name: "Bengaluru–Vijayawada expressway", status: "UC", detail: "About 342 km in 14 awarded packages. No opening date for the full route was found.", src: "https://news18.com/amp/cities/bengaluru-news/bengaluru-to-vijayawada-in-6-hours-new-expressway-gathers-pace-2027-completion-target-set-ws-l-10389680.html", srcName: "News18" }
];

// Plot leads. status: "RERA mirror" = RERA number confirmed on a third-party copy of the register; "Stated" = claimed by seller only.
// Phone numbers are those the developer, agent or seller published on their own site, listing or social media post.
const LEADS = [
  { fits: 1, project: "Sky City, Elite Infra", place: "Dokiparru", size: "200 sq yd and up", price: "₹18,000 per sq yd; ₹36 lakh for 200 sq yd", approval: "RERA P07250116045; layout permission stated only", status: "RERA mirror",
    who: "Developer", phone: ["99896 39989"], src: "https://eliteinfraprojects.co.in", srcName: "Developer site", caution: "Asking is over 7 times guidance. On the state flood-area list." },
  { fits: 1, project: "Jewel City, Varahi Infra", place: "Jonnalagadda", size: "150 sq yd entry", price: "₹20,000 per sq yd; about ₹32 to ₹33 lakh", approval: "RERA P07260045612; layout permission stated only", status: "RERA mirror",
    who: "Developer (P. Sreenivasa Rao, executive director)", phone: ["83411 52239"], phoneSrc: "https://www.facebook.com/groups/229076890777997/posts/2585391141813215", phoneSrcName: "Developer's Facebook post", src: "https://realrupee.com/property-details/plot-for-sale-in-varahiinfra-township-guntur-5245297-1060355", srcName: "Listing carrying the developer's contact", caution: "" },
  { fits: 0, project: "Panchakshari Gardens, Varahi Infra", place: "Gorlavari Palem (Peda Palakaluru side)", size: "200 sq yd entry", price: "₹23,000 to ₹25,000 per sq yd", approval: "RERA P07260025595", status: "RERA mirror",
    who: "Developer (P. Sreenivasa Rao)", phone: ["83411 52239"], phoneSrc: "https://www.facebook.com/groups/229076890777997/posts/2585391141813215", phoneSrcName: "Developer's Facebook post", src: "https://www.facebook.com/groups/229076890777997/posts/2585391141813215", srcName: "Developer's Facebook post", caution: "" },
  { fits: 1, project: "Golden Prime City, Varahi Infra", place: "Narukullapadu", size: "150 to 213 sq yd", price: "₹20,000 per sq yd", approval: "Layout LP 93/2024 stated only; no RERA number found", status: "Stated",
    who: "Developer (P. Sreenivasa Rao)", phone: ["83411 52239"], phoneSrc: "https://www.facebook.com/groups/229076890777997/posts/2585391141813215", phoneSrcName: "Developer's Facebook post", src: "https://www.ghar.tv/intelligence/top-12-plotted-development-projects-guntur-2026/artgi3012", srcName: "Project summary", caution: "An unauthorised layout in this village was demolished in February 2026." },
  { fits: 0, project: "Tricity Reserve, KBP Developers", place: "Kaza / Namburu", size: "142 to 365 sq yd", price: "₹26,000 per sq yd; ₹39 lakh for 150 sq yd", approval: "RERA P07270026399, P07270026332, P07270026801, P07270027122", status: "RERA mirror",
    who: "Developer", phone: ["85779 85779"], src: "https://tricityreserve.com", srcName: "Project site", caution: "Slightly over budget before duties." },
  { fits: 0, project: "Beverly Hills, BBG", place: "Kaza", size: "133 to 250 sq yd", price: "₹25,999 to ₹26,999 per sq yd; ₹35.91 lakh for 133 sq yd", approval: "RERA P07120076355 (phase 1); layout permission stated only", status: "RERA mirror",
    who: "Developer sales line (landline)", phone: ["040 6903 2244"], src: "https://amaravati.bbgindia.com", srcName: "Developer site", caution: "Premium charges may apply." },
  { fits: 0, project: "RISE-II, Sunsiri Projects", place: "Kaza / Namburu", size: "167 sq yd and up", price: "₹41.75 lakh and up", approval: "\"APCRDA approved\" stated; no RERA entry found", status: "Stated",
    who: "Developer", phone: ["99341 21212"], src: "https://sunsiri.in/contact.html", srcName: "Developer site", caution: "Over budget." },
  { fits: 1, project: "ORR Nandana Vanam, V Infra", place: "Velavarthipadu, beside Saripudi", size: "150 sq yd entry", price: "₹13,000 per sq yd; one listing at ₹19.5 lakh", approval: "RERA P07250067036; layout permission stated only", status: "RERA mirror",
    who: "Agents advertising the project (the developer publishes no number)", phone: ["94906 73698", "92818 61995", "95336 62239"], src: "https://www.99land.com/properties/premium-crda-approved-open-plots-in-amaravati-guntur-andhra-pradesh-mrnfj883", srcName: "Agent listings", caution: "Marketed on an Outer Ring Road that has not been awarded." },
  { fits: 1, project: "Suvarna Kuteer, Lam phases 6 to 8", place: "Lam", size: "121 to 548 sq yd; the developer lists 103 plots available", price: "₹20,000 per sq yd (dealer ads quote ₹14,000 to ₹25,000)", approval: "\"CRDA approved\" stated; no layout or RERA number published", status: "Stated",
    who: "Developer", phone: ["97804 49999", "97805 59999", "89997 7222"], src: "https://suvarnakuteerdevelopers.com/suvarna-kuteer-lam", srcName: "Developer site", caution: "Ask for the layout permission number before visiting." },
  { fits: 0, project: "Green City at 5th Mile, Suvarna Kuteer", place: "Prathipadu Road, Guntur", size: "183 sq yd and up", price: "₹20,000 per sq yd; about ₹36.6 lakh for 183 sq yd", approval: "\"CRDA approved\" stated; no layout or RERA number found", status: "Stated",
    who: "Developer", phone: ["97804 49999", "97805 59999", "89997 7222"], src: "https://suvarnakuteerdevelopers.com/green-city-5th-mile-gnt", srcName: "Developer site", caution: "" },
  { fits: 1, project: "Sri Vijayadurga Venkatadri Samsthanam", place: "Tadikonda", size: "160 sq yd entry", price: "₹18,000 per sq yd (price on request)", approval: "RERA P07130061176; layout LP 39/2019 stated", status: "RERA mirror",
    who: "Developer", phone: ["81849 59999", "98482 33854"], src: "https://srivijayadurgaestates.com/contact-us", srcName: "Developer site", caution: "About 4.3 years past its completion date and roughly 30 per cent complete. Reported largely sold out." },
  { project: "Icon City, Sri Bhramara Townships", place: "Tadikonda", size: "Not checked", price: "Not checked", approval: "Layout APCRDA/21/2016/GNT stated by the developer", status: "Stated",
    who: "Developer", phone: ["863 235 3299", "99480 99517"], src: "https://sribhramara.com/icon-city/", srcName: "Developer site", caution: "Price and availability were not verified." },
  { project: "Temple City, PSR Infra", place: "Tadikonda", size: "Not checked", price: "₹11,999 per sq yd advertised", approval: "\"CRDA approved\" stated by the selling agent", status: "Stated",
    who: "Agent: Srisaiteja Realtors", phone: [], noPhone: "Number shown after login on IndiaMART", src: "https://dir.indiamart.com/guntur/residential-plots.html", srcName: "IndiaMART listing", caution: "Lowest advertised rate found in Tadikonda. Verify the layout approval yourself." },
  { fits: 0, project: "Bank-auction plots in a CRDA-approved layout", place: "Nallapadu", size: "Not stated", price: "₹36,81,450 advertised", approval: "CRDA approved, as stated in the post", status: "Stated",
    who: "Agent: Dream House Associates", phone: ["95588 79716", "63019 50259"], src: "https://www.facebook.com/dreamhouseassociate/videos/open-land-for-sale-in-nallapadu-guntur-dream-house-associates-bankauctionpropery/1915813842449271/", srcName: "Agent's Facebook post", caution: "Auction property. Check the bank's own auction notice and the RERA record." },
  { fits: 1, project: "Gated villa plots, Inner Ring Road phase 2", place: "Guntur, Inner Ring Road", size: "12-acre project, 175 to 500 sq yd", price: "₹19,500 per sq yd (one agent listing)", approval: "\"CRDA and RERA approved\" stated", status: "Stated",
    who: "Channel broker (the same number advertises several unrelated projects)", phone: ["93928 95969"], phoneSrc: "https://www.facebook.com/61556092873729/posts/122312491136203095/", phoneSrcName: "Broker's Facebook post", src: "https://amaravati365.com/items/properties/tadikonda/crda-approved-project-near-tadikonda-amr-i00212", srcName: "Agent listing", caution: "One number is advertising plots from Amaravati to the Inner Ring Road. Confirm who legally represents each project." },
  { fits: 1, project: "Owner plot, APCRDA approved, 40 m road", place: "Budampadu, opposite Aditya hospital", size: "200 sq yd", price: "₹30 lakh (₹15,000 per sq yd)", approval: "APCRDA stated; seller says the number is available", status: "Stated",
    who: "Owner", phone: [], noPhone: "Number shown after login on the listing", src: "https://magicbricks.com", srcName: "Magicbricks and Squareyards", caution: "Storm-water outfall area; check the plot level." },
  { fits: 1, project: "Owner plot, APCRDA approved, gated colony", place: "Lam, near Chalapathi College", size: "201 sq yd", price: "₹28.1 lakh (₹14,000 per sq yd)", approval: "APCRDA stated", status: "Stated",
    who: "Owner", phone: [], noPhone: "Number shown after login on the listing", src: "https://magicbricks.com", srcName: "Magicbricks property 84029093, posted 11 Oct 2026", caution: "" },
  { fits: 1, project: "Owner plot, gated colony", place: "Perecherla", size: "200 sq yd", price: "₹34 lakh (₹17,000 per sq yd)", approval: "APCRDA stated", status: "Stated",
    who: "Owner", phone: [], noPhone: "Number shown after login on the listing", src: "https://magicbricks.com", srcName: "Magicbricks", caution: "" },
  { fits: 1, project: "Owner plot", place: "Pamulapadu, Tadikonda mandal", size: "248 sq yd", price: "₹29.74 lakh (₹11,993 per sq yd)", approval: "40 ft road; approval not stated", status: "Stated",
    who: "Owner", phone: [], noPhone: "Contact through the listing site", src: "https://1acre.in/plots-for-sale/tadikonda-guntur-andhra-pradesh/under-50-lakhs", srcName: "1acre.in listing", caution: "The listing site labels this area high flood risk. Updated about a year ago." },
  { fits: null, project: "Plots in Lam", place: "Lam", size: "Not checked", price: "Not checked", approval: "The seller also advertises farmland plots, which do not qualify", status: "Stated",
    who: "Agent: Amaravati Ventures", phone: ["82974 75678"], src: "https://amaravativentures.com/open-plots-in-lam", srcName: "Agent site", caution: "Only approved residential layouts qualify. Farmland plots are not eligible." }
];

// Bank e-auctions. The reserve price is the lender's published minimum, not a valuation.
const AUCTIONS = [
  { lender: "State Bank of India", place: "Plot 6, Ramireddy Nagar, Nallapadu (municipal limits)", size: "291.6 sq yd", reserve: "₹63,00,000", rate: 21600, date: "30 Dec 2026", src: "https://eauctioninfo.com/property-details/347004" },
  { lender: "LIC Housing Finance", place: "D.No. 38-39, Koritepadu", size: "220 sq yd", reserve: "₹2,23,65,000", rate: 101700, date: "30 Dec 2026", src: "https://biddingpulse.com/auctions/bank/residential-property-guntur-247342" },
  { lender: "Union Bank of India", place: "Tadepalli", size: "Not stated", reserve: "₹42.50 lakh", rate: null, date: "29 Dec 2026", src: "https://cityair.in/auction-plot-for-sale-in-tadepalli-guntur-by-union-bank-of-india-473532.html" },
  { lender: "Union Bank of India", place: "Guntur", size: "Not stated", reserve: "₹19.16 lakh", rate: null, date: "29 Dec 2026", src: "https://cityair.in/auction-plot-for-sale-in-guntur-guntur-by-union-bank-of-india-480296.html" },
  { lender: "Shriram Finance", place: "Thullur", size: "242 sq yd", reserve: "₹21.78 lakh", rate: 9000, date: "18 Jan 2027", src: "https://bankauctiondeals.com/properties/plot-auction-thulluru-guntur-andhra-pradesh-62b017" },
  { lender: "Karnataka Bank", place: "Tadikonda mandal (listed as Lam)", size: "3,194 sq yd", reserve: "₹2.20 crore", rate: 6900, date: "6 Jan 2027", src: "https://bankauctiondeals.com/properties/plot-auction-tadikonda-guntur-andhra-pradesh-75449d" }
];

// Risk signals reported in the news, 2025 to 2026.
const RISKS = [
  { date: "Nov 2025", what: "APCRDA demolished 23 unauthorised layouts over two days. Lam village was among the locations.", src: "https://www.thehindu.com/news/national/andhra-pradesh/apcrda-clears-illegal-layouts-across-amaravati-capital-region-warns-public-against-buying-unapproved-plots/article70270479.ece", srcName: "The Hindu" },
  { date: "Feb 2026", what: "APCRDA demolished 15 more unauthorised layouts, including one in Narukullapadu.", src: "https://www.thehindu.com/news/national/andhra-pradesh/apcrda-intensifies-crackdown-on-illegal-layouts-in-amaravati/article70587617.ece", srcName: "The Hindu" },
  { date: "Dec 2026", what: "On a third-party copy of the RERA register, 666 of 1,137 Guntur district projects are past their completion date.", src: "https://verifyrera.in/ap/", srcName: "verifyrera.in" },
  { date: "Aug 2025 to Nov 2026", what: "Flooding and waterlogging were reported in Namburu, Budampadu, Lam, Pattabhipuram and along the Inner Ring Road.", src: "https://www.deccanchronicle.com/southern-states/andhra-pradesh/cyclone-murasu-disrupts-traffic-in-guntur-bapatla-districts-2001518", srcName: "Deccan Chronicle" }
];

// Official lookup pages for checking a plot before paying.
const CHECKS = [
  ["Layout approval", "Search by district, mandal, village and survey number. Ask the seller for the signed approval proceedings.", "https://crda.ap.gov.in/apcrdav2/views/ApprovedLayouts.aspx", "APCRDA"],
  ["RERA registration", "Search the project name or number. Confirm the promoter's name matches the seller.", "https://rera.ap.gov.in/RERA/Views/Reports/ApprovedProjectSearch.aspx", "AP RERA"],
  ["Guidance value", "Stamp duty is charged on whichever is higher: the price or the guidance value.", "https://registration.ap.gov.in/igrs/newPropertyvalue", "AP Registration department"],
  ["Encumbrance certificate", "Check for mortgages and past sales on the plot.", "https://registration.ap.gov.in/igrs/EClandingPage", "AP Registration department"],
  ["Duty calculator", "Work out stamp duty and fees for the exact value.", "https://registration.ap.gov.in/igrs/DutyFeeCalculator/Property", "AP Registration department"],
  ["APCRDA grievance line", "Phone 0866-2527154, published in APCRDA's November 2025 press note.", "tel:08662527154", "APCRDA"]
];

// Sources, with what has and has not been checked. The separate fraud and duplicate-listing screen did not complete.
const SOURCES = [
  ["Property portals (Magicbricks, 99acres, Housing.com, Squareyards, OLX, 1acre.in)", "Asking prices, listing counts and portal trend series", "Asking prices only", "Numbers are what sellers and agents advertise. 99acres and Housing.com blocked direct access, so some figures come from search snippets. No duplicate-listing check was run."],
  ["Bank e-auction notices (via auction listing sites)", "Lender reserve prices used as a cross-check on listings", "Published minimum prices", "Set by lenders, not sellers, but still not sale prices. The lender's own notice should be read before bidding."],
  ["Assetly guidance value explorer", "Government guidance values, FY 2025-26", "Third-party copy", "Reproduces registration department values. Not checked against the official IGRS site, and urban values were revised on 1 February 2026. One other site gives a different figure for Guntur city."],
  ["verifyrera.in and 1acre.in", "RERA registration numbers for named projects", "Third-party copy", "The official AP RERA site did not load. Re-check every number on rera.ap.gov.in."],
  ["APCRDA approved layout search", "Layout permission numbers", "None confirmed", "No layout permission number quoted by a developer could be confirmed. The search returned no results when queried."],
  ["News reports (The Hindu, Deccan Chronicle, New Indian Express, Mint, ETV Bharat, others)", "Infrastructure status, demolitions of unauthorised layouts, flooding", "Reported facts", "Used for dated events only. Times of India articles were read from headlines only."],
  ["ghar.tv market articles", "Developer asking rates for named layouts", "Marketing-flavoured", "Used only where a project or listing corroborates it. Its price and infrastructure summaries are not used as facts."],
  ["Developer and agent sites and social posts", "Lead descriptions and phone numbers", "Seller's own claims", "A published number is not evidence that a seller or project is genuine."]
];
