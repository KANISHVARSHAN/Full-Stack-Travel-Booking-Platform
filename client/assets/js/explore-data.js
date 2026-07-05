/* ────────────────────────────────────────────────────────
   explore-data.js  —  VoyageIQ Country & Places Database
   All images: verified working Unsplash URLs
   ──────────────────────────────────────────────────────── */

const COUNTRIES = [
  { id:'usa',         name:'United States',  flag:'🇺🇸', img:'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=600&q=80', tagline:'Land of the free, home of the brave' },
  { id:'russia',      name:'Russia',         flag:'🇷🇺', img:'https://images.unsplash.com/photo-1513326738677-b964603b136d?w=600&q=80', tagline:'Vast landscapes & imperial grandeur' },
  { id:'brazil',      name:'Brazil',         flag:'🇧🇷', img:'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=600&q=80', tagline:'Vibrant culture, Amazon & Carnival' },
  { id:'spain',       name:'Spain',          flag:'🇪🇸', img:'https://images.unsplash.com/photo-1543783207-ec64e4d95325?w=600&q=80', tagline:'Flamenco, tapas & golden coastlines' },
  { id:'argentina',   name:'Argentina',      flag:'🇦🇷', img:'https://images.unsplash.com/photo-1589909202802-8f4aadce1849?w=600&q=80', tagline:'Tango, steaks & Patagonian wonders' },
  { id:'italy',       name:'Italy',          flag:'🇮🇹', img:'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=600&q=80', tagline:'Art, pasta & timeless romance' },
  { id:'france',      name:'France',         flag:'🇫🇷', img:'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80', tagline:'Fashion, wine & the Eiffel Tower' },
  { id:'japan',       name:'Japan',          flag:'🇯🇵', img:'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&q=80', tagline:'Tradition meets futuristic innovation' },
  { id:'china',       name:'China',          flag:'🇨🇳', img:'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=600&q=80', tagline:'Ancient wonders & modern metropolises' },
  { id:'switzerland', name:'Switzerland',    flag:'🇨🇭', img:'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80', tagline:'Alpine peaks, chocolate & precision' },
  { id:'germany',     name:'Germany',        flag:'🇩🇪', img:'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=600&q=80', tagline:'Engineering, castles & Oktoberfest' },
  { id:'india',       name:'India',          flag:'🇮🇳', img:'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80', tagline:'Taj Mahal, spices & diverse culture' },
  { id:'australia',   name:'Australia',      flag:'🇦🇺', img:'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&q=80', tagline:'Great Barrier Reef & the outback' },
  { id:'uae',         name:'UAE / Dubai',    flag:'🇦🇪', img:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80', tagline:'Skyscrapers, desert & luxury' },
  { id:'thailand',    name:'Thailand',       flag:'🇹🇭', img:'https://images.unsplash.com/photo-1506665531195-3566af2b4dfa?w=600&q=80', tagline:'Temples, beaches & street food' },
  { id:'uk',          name:'United Kingdom', flag:'🇬🇧', img:'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80', tagline:'Royalty, history & rolling hills' },
];

const PLACES = {

  /* ══════════ USA ══════════ */
  usa: {
    landmarks: [
      { name:'Statue of Liberty',        loc:'New York',      img:'https://images.unsplash.com/photo-1485738422979-f5c462d49f74?w=600&q=80', desc:'Iconic symbol of freedom on Liberty Island' },
      { name:'Grand Canyon',             loc:'Arizona',       img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80', desc:'Breathtaking natural wonder carved by the Colorado River' },
      { name:'Times Square',             loc:'New York',      img:'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=600&q=80', desc:'The crossroads of the world — bright lights, big city' },
      { name:'Yellowstone National Park',loc:'Wyoming',       img:'https://images.unsplash.com/photo-1527824404775-dce343118ebc?w=600&q=80', desc:'Geysers, hot springs & diverse wildlife' },
      { name:'Golden Gate Bridge',       loc:'San Francisco', img:'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=600&q=80', desc:'Iconic red suspension bridge over the bay' },
    ],
    food: [
      { name:'New York Pizza',    loc:'New York',   img:'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80', desc:'Famous foldable NY-style slice with crispy thin crust' },
      { name:'Clam Chowder',      loc:'Boston',     img:'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=600&q=80', desc:'Creamy New England soup in a sourdough bread bowl' },
      { name:'Texas BBQ Brisket', loc:'Austin, TX', img:'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80', desc:'Slow-smoked beef brisket with signature dry rub' },
      { name:'Lobster Roll',      loc:'Maine',      img:'https://images.unsplash.com/photo-1559742811-822873691df8?w=600&q=80', desc:'Fresh lobster on a toasted bun — a coastal classic' },
    ],
    malls: [
      { name:'Mall of America',  loc:'Bloomington, MN',   img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:"World's largest mall with 500+ stores & amusement park" },
      { name:'Rodeo Drive',      loc:'Beverly Hills, CA', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'World-famous luxury shopping boulevard' },
      { name:'Fifth Avenue',     loc:'New York',          img:'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?w=600&q=80', desc:'Legendary shopping street with flagship luxury stores' },
    ],
  },

  /* ══════════ RUSSIA ══════════ */
  russia: {
    landmarks: [
      { name:"St. Basil's Cathedral", loc:'Moscow',         img:'https://images.unsplash.com/photo-1547448415-e9f5b28e570d?w=600&q=80', desc:'Iconic multicoloured onion domes on Red Square' },
      { name:'The Kremlin',           loc:'Moscow',         img:'https://images.unsplash.com/photo-1513326738677-b964603b136d?w=600&q=80', desc:'Historic fortress and seat of Russian government' },
      { name:'Hermitage Museum',      loc:'St. Petersburg', img:'https://images.unsplash.com/photo-1580351236253-ddcef08e4b6d?w=600&q=80', desc:"One of the world's largest art museums in a stunning palace" },
      { name:'Lake Baikal',           loc:'Siberia',        img:'https://images.unsplash.com/photo-1551634979-2b11f8c946fe?w=600&q=80', desc:"World's deepest and oldest freshwater lake" },
    ],
    food: [
      { name:'Borscht',         loc:'Nationwide', img:'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80', desc:'Rich beetroot soup served with sour cream' },
      { name:'Beef Stroganoff', loc:'Nationwide', img:'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80', desc:'Tender beef strips in creamy mushroom sauce' },
      { name:'Blini',           loc:'Nationwide', img:'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80', desc:'Thin Russian pancakes with caviar or sour cream' },
    ],
    malls: [
      { name:'GUM Department Store', loc:'Moscow', img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:'Iconic 19th-century arcade on Red Square with luxury brands' },
      { name:'Europeysky Mall',      loc:'Moscow', img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', desc:'Modern multi-storey mall near Kiyevsky Station' },
    ],
  },

  /* ══════════ BRAZIL ══════════ */
  brazil: {
    landmarks: [
      { name:'Christ the Redeemer', loc:'Rio de Janeiro', img:'https://images.unsplash.com/photo-1516306580123-e6e52b1b7b5f?w=600&q=80', desc:'Iconic 30m statue atop Corcovado Mountain' },
      { name:'Amazon Rainforest',   loc:'Amazonas State', img:'https://images.unsplash.com/photo-1440342359743-84fcb8c21f21?w=600&q=80', desc:"World's largest tropical rainforest" },
      { name:'Iguazu Falls',        loc:'Paraná',         img:'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=600&q=80', desc:'Spectacular waterfall system on the Argentina border' },
      { name:'Sugarloaf Mountain',  loc:'Rio de Janeiro', img:'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=600&q=80', desc:'Granite peak with panoramic cable-car views' },
    ],
    food: [
      { name:'Churrasco',     loc:'Nationwide',   img:'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', desc:'Brazilian BBQ — skewered meats carved tableside' },
      { name:'Feijoada',      loc:'Nationwide',   img:'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&q=80', desc:'Hearty black bean stew with sausage — national dish' },
      { name:'Açaí Bowl',     loc:'Nationwide',   img:'https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=600&q=80', desc:'Frozen açaí berry blend with granola & tropical fruits' },
      { name:'Pão de Queijo', loc:'Minas Gerais', img:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80', desc:'Cheesy tapioca bread rolls — addictively delicious' },
    ],
    malls: [
      { name:'Shopping Iguatemi',    loc:'São Paulo', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'Prestigious luxury mall in Jardins district' },
      { name:'Shopping Vila Olímpia',loc:'São Paulo', img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:'Trendy mall with fashion, gourmet & entertainment' },
    ],
  },

  /* ══════════ SPAIN ══════════ */
  spain: {
    landmarks: [
      { name:'Sagrada Família', loc:'Barcelona', img:'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&q=80', desc:"Gaudí's unfinished masterpiece basilica" },
      { name:'Alhambra Palace', loc:'Granada',   img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80', desc:'Stunning Moorish palace complex and gardens' },
      { name:'Park Güell',      loc:'Barcelona', img:'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=600&q=80', desc:'Colorful mosaic park designed by Gaudí' },
      { name:'Prado Museum',    loc:'Madrid',    img:'https://images.unsplash.com/photo-1543783207-ec64e4d95325?w=600&q=80', desc:"Europe's finest collection of classical art" },
    ],
    food: [
      { name:'Paella',                loc:'Valencia',   img:'https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=600&q=80', desc:"Saffron rice dish with seafood or meat — Spain's pride" },
      { name:'Tapas',                 loc:'Nationwide', img:'https://images.unsplash.com/photo-1515443961218-a51367888e4b?w=600&q=80', desc:'Small plates — patatas bravas, jamón, gambas al ajillo' },
      { name:'Churros con Chocolate', loc:'Madrid',     img:'https://images.unsplash.com/photo-1598214886806-c87b84b7078b?w=600&q=80', desc:'Fried dough sticks dipped in thick hot chocolate' },
    ],
    malls: [
      { name:'El Corte Inglés', loc:'Madrid/Barcelona', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:"Spain's iconic department store — everything in one place" },
      { name:'La Maquinista',   loc:'Barcelona',        img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', desc:'Large open-air shopping centre with 200+ stores' },
    ],
  },

  /* ══════════ ARGENTINA ══════════ */
  argentina: {
    landmarks: [
      { name:'Perito Moreno Glacier',  loc:'Patagonia',   img:'https://images.unsplash.com/photo-1531761535209-180857e963b9?w=600&q=80', desc:'Massive living glacier you can walk on' },
      { name:'Iguazu Falls (AR Side)', loc:'Misiones',    img:'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=600&q=80', desc:'Most dramatic view of the falls from Argentina' },
      { name:'La Boca Neighborhood',   loc:'Buenos Aires', img:'https://images.unsplash.com/photo-1589909202802-8f4aadce1849?w=600&q=80', desc:'Colorful tango district with street performances' },
      { name:'Aconcagua Mountain',     loc:'Mendoza',      img:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80', desc:"Highest peak outside Asia — a trekker's dream" },
    ],
    food: [
      { name:'Asado (BBQ)',    loc:'Nationwide', img:'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', desc:'Argentine grilled meat — a social ritual and art form' },
      { name:'Empanadas',      loc:'Nationwide', img:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80', desc:'Stuffed pastries — baked or fried with meat or cheese' },
      { name:'Dulce de Leche', loc:'Nationwide', img:'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80', desc:'Caramel spread used in pastries, cakes & ice cream' },
    ],
    malls: [
      { name:'Galerías Pacífico', loc:'Buenos Aires', img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:'Historic 19th-century building with murals & premium shops' },
      { name:'Abasto Shopping',   loc:'Buenos Aires', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'Tango-themed mall in the old Abasto market building' },
    ],
  },

  /* ══════════ ITALY ══════════ */
  italy: {
    landmarks: [
      { name:'Colosseum',             loc:'Rome',     img:'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80', desc:'Ancient amphitheatre — icon of the Roman Empire' },
      { name:'Venice Canals',         loc:'Venice',   img:'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=600&q=80', desc:'Romantic gondola rides through historic waterways' },
      { name:'Leaning Tower of Pisa', loc:'Pisa',     img:'https://images.unsplash.com/photo-1543429328-b9294dc4b4d0?w=600&q=80', desc:'The famously tilted medieval bell tower' },
      { name:'Amalfi Coast',          loc:'Campania', img:'https://images.unsplash.com/photo-1534313314376-a72289af6a28?w=600&q=80', desc:'Dramatic cliffside villages above turquoise sea' },
      { name:"Vatican & St. Peter's", loc:'Rome',     img:'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=600&q=80', desc:"Michelangelo's Sistine Chapel & the Pope's residence" },
    ],
    food: [
      { name:'Neapolitan Pizza', loc:'Naples',     img:'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80', desc:'Wood-fired pizza — San Marzano tomatoes, fresh mozzarella' },
      { name:'Carbonara',        loc:'Rome',       img:'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=600&q=80', desc:'Pasta with guanciale, egg, Pecorino — no cream!' },
      { name:'Gelato',           loc:'Nationwide', img:'https://images.unsplash.com/photo-1567206563114-c179706b003c?w=600&q=80', desc:'Creamy Italian ice cream — infinitely better than regular' },
      { name:'Risotto',          loc:'Milan',      img:'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600&q=80', desc:'Creamy Arborio rice — saffron risotto alla Milanese' },
    ],
    malls: [
      { name:'La Rinascente',              loc:'Milan', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'Luxury department store facing the Duomo cathedral' },
      { name:'Galleria Vittorio Emanuele', loc:'Milan', img:'https://images.unsplash.com/photo-1529260830199-42c24126f198?w=600&q=80', desc:"World's oldest shopping mall — now home to luxury brands" },
    ],
  },

  /* ══════════ FRANCE ══════════ */
  france: {
    landmarks: [
      { name:'Eiffel Tower',         loc:'Paris',      img:'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=600&q=80', desc:'Iron lattice tower — symbol of France since 1889' },
      { name:'Louvre Museum',        loc:'Paris',      img:'https://images.unsplash.com/photo-1499856871958-5b9357976b82?w=600&q=80', desc:"World's most visited museum, home of the Mona Lisa" },
      { name:'Palace of Versailles', loc:'Versailles', img:'https://images.unsplash.com/photo-1481024760560-eff3de3dc9c4?w=600&q=80', desc:'Opulent royal palace with the Hall of Mirrors' },
      { name:'Mont Saint-Michel',    loc:'Normandy',   img:'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=600&q=80', desc:'Tidal island commune with a stunning abbey on top' },
      { name:'French Riviera',       loc:'Nice/Cannes',img:'https://images.unsplash.com/photo-1491557345352-5929e343eb89?w=600&q=80', desc:'Glamorous Mediterranean coastline — beaches & yachts' },
    ],
    food: [
      { name:'Croissant & Café',  loc:'Paris',    img:'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80', desc:'Buttery flaky pastry with a perfect Parisian coffee' },
      { name:'Coq au Vin',        loc:'Burgundy', img:'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80', desc:'Chicken braised slowly in red wine with mushrooms' },
      { name:'French Onion Soup', loc:'Paris',    img:'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80', desc:'Rich caramelized onion soup topped with gruyère crust' },
      { name:'Macarons',          loc:'Paris',    img:'https://images.unsplash.com/photo-1558326567-98ae2405596b?w=600&q=80', desc:'Delicate almond meringue sandwiches from Ladurée' },
    ],
    malls: [
      { name:'Galeries Lafayette', loc:'Paris', img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:'Grand Haussmann-era department store under a stunning dome' },
      { name:'Le Bon Marché',      loc:'Paris', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:"Paris's first and most chic department store" },
      { name:'Forum des Halles',   loc:'Paris', img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', desc:'Underground shopping complex at the heart of Paris' },
    ],
  },

  /* ══════════ JAPAN ══════════ */
  japan: {
    landmarks: [
      { name:'Mount Fuji',               loc:'Shizuoka',  img:'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=600&q=80', desc:"Japan's iconic snow-capped sacred volcano" },
      { name:'Fushimi Inari Shrine',     loc:'Kyoto',     img:'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=600&q=80', desc:'Thousands of vermilion torii gates winding up the hillside' },
      { name:'Shibuya Crossing',         loc:'Tokyo',     img:'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=600&q=80', desc:"World's busiest pedestrian crossing" },
      { name:'Arashiyama Bamboo Grove',  loc:'Kyoto',     img:'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&q=80', desc:'Towering bamboo corridor — ethereally beautiful' },
      { name:'Hiroshima Peace Memorial', loc:'Hiroshima', img:'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=600&q=80', desc:'Moving symbol of peace and atomic bomb remembrance' },
    ],
    food: [
      { name:'Sushi & Sashimi', loc:'Tokyo',   img:'https://images.unsplash.com/photo-1553621042-f6e147245754?w=600&q=80', desc:'Fresh fish on vinegared rice — simple, precise perfection' },
      { name:'Ramen',           loc:'Nationwide', img:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80', desc:'Rich broth noodle soup — tonkotsu, miso, shoyu & more' },
      { name:'Takoyaki',        loc:'Osaka',   img:'https://images.unsplash.com/photo-1519984388953-d2406bc725e1?w=600&q=80', desc:'Crispy octopus balls — Osaka street food staple' },
      { name:'Wagyu Beef',      loc:'Kobe',    img:'https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=600&q=80', desc:'Incredibly marbled Japanese beef — melt-in-your-mouth' },
    ],
    malls: [
      { name:'Shibuya 109',    loc:'Tokyo',    img:'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=600&q=80', desc:'Iconic youth fashion tower in the heart of Shibuya' },
      { name:'Roppongi Hills', loc:'Tokyo',    img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', desc:'Upscale complex with shops, art museum & city views' },
      { name:'AEON Mall',      loc:'Nationwide', img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:"Japan's largest mall chain — one-stop for everything" },
    ],
  },

  /* ══════════ CHINA ══════════ */
  china: {
    landmarks: [
      { name:'Great Wall of China',    loc:'Beijing',  img:'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=600&q=80', desc:'Ancient wonder stretching over 13,000 miles' },
      { name:'Forbidden City',         loc:'Beijing',  img:'https://images.unsplash.com/photo-1537531381177-54e0c2dba1f3?w=600&q=80', desc:'Vast imperial palace complex — once off-limits to commoners' },
      { name:'Terracotta Army',        loc:"Xi'an",    img:'https://images.unsplash.com/photo-1509021436665-8f07dbf5bf1d?w=600&q=80', desc:'Thousands of life-size clay soldiers guarding an emperor' },
      { name:'Li River & Karst Peaks', loc:'Guilin',   img:'https://images.unsplash.com/photo-1566888596782-c7f41cc184c5?w=600&q=80', desc:'Surreal limestone formations rising from misty water' },
    ],
    food: [
      { name:'Dim Sum',     loc:'Guangdong', img:'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80', desc:'Small steamed dumplings — har gow, siu mai & more' },
      { name:'Peking Duck', loc:'Beijing',   img:'https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=600&q=80', desc:'Crispy-skinned roasted duck with thin pancakes & hoisin' },
      { name:'Hot Pot',     loc:'Sichuan',   img:'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=600&q=80', desc:'Spicy broth fondue with meats, veggies & tofu' },
    ],
    malls: [
      { name:'IFC Mall',         loc:'Shanghai', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'Premium luxury retail in the Shanghai financial district' },
      { name:'Sanlitun Village', loc:'Beijing',  img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', desc:'Trendy open-air shopping & dining complex' },
    ],
  },

  /* ══════════ SWITZERLAND ══════════ */
  switzerland: {
    landmarks: [
      { name:'Matterhorn',          loc:'Zermatt',           img:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80', desc:"Switzerland's iconic pyramid-shaped peak" },
      { name:'Lake Geneva',         loc:'Geneva / Lausanne', img:'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80', desc:'Crescent-shaped lake with Alps backdrop' },
      { name:'Jungfraujoch',        loc:'Bernese Oberland',  img:'https://images.unsplash.com/photo-1531973576160-7125cd663d86?w=600&q=80', desc:"Europe's highest railway station — 'Top of Europe'" },
      { name:'Château de Chillon',  loc:'Montreux',          img:'https://images.unsplash.com/photo-1559694097-4dc947616220?w=600&q=80', desc:'Medieval island castle on Lake Geneva' },
    ],
    food: [
      { name:'Swiss Fondue',    loc:'Nationwide', img:'https://images.unsplash.com/photo-1593759608142-e976b6d4a0f7?w=600&q=80', desc:'Melted Gruyère & Emmenthal cheese for dipping bread' },
      { name:'Rösti',           loc:'Nationwide', img:'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=600&q=80', desc:'Crispy grated potato cake — Swiss comfort food' },
      { name:'Swiss Chocolate', loc:'Nationwide', img:'https://images.unsplash.com/photo-1511381939415-e44015466834?w=600&q=80', desc:"Lindt, Toblerone, Sprüngli — world's finest chocolate" },
    ],
    malls: [
      { name:'Bahnhofstrasse',        loc:'Zurich',        img:'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?w=600&q=80', desc:"One of the world's most exclusive shopping streets" },
      { name:'Globus Department Store',loc:'Zurich/Geneva', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'Premium Swiss department store chain' },
    ],
  },

  /* ══════════ GERMANY ══════════ */
  germany: {
    landmarks: [
      { name:'Neuschwanstein Castle', loc:'Bavaria',         img:'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=600&q=80', desc:"Fairy-tale castle that inspired Disney's Sleeping Beauty" },
      { name:'Brandenburg Gate',      loc:'Berlin',          img:'https://images.unsplash.com/photo-1560969184-10fe8719e047?w=600&q=80', desc:'18th-century neoclassical monument — symbol of unity' },
      { name:'Cologne Cathedral',     loc:'Cologne',         img:'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=600&q=80', desc:'Towering Gothic cathedral — 632 years to complete' },
      { name:'Rhine Valley',          loc:'Western Germany', img:'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=600&q=80', desc:'Scenic river lined with medieval castles and vineyards' },
    ],
    food: [
      { name:'Bratwurst',         loc:'Nationwide',        img:'https://images.unsplash.com/photo-1533622597524-a1215e26c0a2?w=600&q=80', desc:'Grilled sausage served with mustard & sauerkraut' },
      { name:'Pretzels (Brezel)', loc:'Bavaria',           img:'https://images.unsplash.com/photo-1585478259715-1c195ae2b568?w=600&q=80', desc:'Twisted salted bread — perfect with a cold beer' },
      { name:'Black Forest Cake', loc:'Baden-Württemberg', img:'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80', desc:'Layers of chocolate, cherries & whipped cream' },
    ],
    malls: [
      { name:'Kaufhof / Galeria', loc:'Nationwide', img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:"Germany's iconic department store chain" },
      { name:'MyZeil',            loc:'Frankfurt',  img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', desc:'Stunning futuristic mall with a giant glass funnel' },
    ],
  },

  /* ══════════ INDIA ══════════ */
  india: {
    landmarks: [
      { name:'Taj Mahal',        loc:'Agra',          img:'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&q=80', desc:'Ivory-white marble mausoleum — a UNESCO World Heritage marvel' },
      { name:'Jaipur Pink City', loc:'Rajasthan',     img:'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600&q=80', desc:'Rose-pink walled city with Amber Fort & Hawa Mahal' },
      { name:'Kerala Backwaters',loc:'Kerala',        img:'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&q=80', desc:'Tranquil network of lagoons, lakes and rivers by houseboat' },
      { name:'Varanasi Ghats',   loc:'Uttar Pradesh', img:'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=600&q=80', desc:'Ancient city on the Ganges — spiritual & overwhelming' },
    ],
    food: [
      { name:'Butter Chicken', loc:'Delhi / Punjab', img:'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80', desc:"Creamy tomato-based curry — India's most beloved dish" },
      { name:'Masala Dosa',    loc:'South India',    img:'https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&q=80', desc:'Crispy rice-lentil crepe with spiced potato filling' },
      { name:'Biryani',        loc:'Hyderabad',      img:'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80', desc:'Fragrant basmati rice layered with spiced meat' },
      { name:'Street Chaat',   loc:'Nationwide',     img:'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80', desc:'Pani puri, bhel puri, aloo tikki — street snacking' },
    ],
    malls: [
      { name:'Select Citywalk',   loc:'New Delhi', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'Upscale open-air mall in Saket — fashion & fine dining' },
      { name:'Phoenix Palladium', loc:'Mumbai',    img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:'Luxury mall in Lower Parel with global brands' },
    ],
  },

  /* ══════════ AUSTRALIA ══════════ */
  australia: {
    landmarks: [
      { name:'Sydney Opera House',  loc:'Sydney',             img:'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&q=80', desc:'World-famous architectural masterpiece on the harbour' },
      { name:'Great Barrier Reef',  loc:'Queensland',         img:'https://images.unsplash.com/photo-1559494007-9f5847c49d94?w=600&q=80', desc:"Earth's largest coral reef system — snorkel paradise" },
      { name:'Uluru (Ayers Rock)',  loc:'Northern Territory', img:'https://images.unsplash.com/photo-1529108190281-9a4f620bc2d8?w=600&q=80', desc:'Sacred sandstone monolith at the heart of the Outback' },
      { name:'Bondi Beach',         loc:'Sydney',             img:'https://images.unsplash.com/photo-1523428096881-5bd79d043006?w=600&q=80', desc:'Iconic crescent beach with surf culture & coastal walks' },
    ],
    food: [
      { name:'Tim Tams',   loc:'Nationwide', img:'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80', desc:"Australia's beloved chocolate biscuit — try the Tim Tam Slam" },
      { name:'Barramundi', loc:'Nationwide', img:'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&q=80', desc:'Native Aussie fish — grilled with lemon myrtle' },
      { name:'Pavlova',    loc:'Nationwide', img:'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&q=80', desc:'Meringue dessert topped with cream and fresh fruits' },
    ],
    malls: [
      { name:'Westfield Sydney', loc:'Sydney CBD',  img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'Premier shopping destination in the heart of the city' },
      { name:'Crown Melbourne',  loc:'Melbourne',   img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', desc:'Luxury entertainment complex with 500+ shops' },
    ],
  },

  /* ══════════ UAE ══════════ */
  uae: {
    landmarks: [
      { name:'Burj Khalifa',              loc:'Dubai',     img:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80', desc:"World's tallest building — views from the top deck" },
      { name:'Palm Jumeirah',             loc:'Dubai',     img:'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=600&q=80', desc:'Palm-shaped artificial island with luxury villas & hotels' },
      { name:'Burj Al Arab',              loc:'Dubai',     img:'https://images.unsplash.com/photo-1582672060674-bc2bd808a8b5?w=600&q=80', desc:'Sail-shaped ultra-luxury hotel — symbol of Dubai' },
      { name:'Sheikh Zayed Grand Mosque', loc:'Abu Dhabi', img:'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&q=80', desc:'Magnificent white marble mosque — one of the largest' },
    ],
    food: [
      { name:'Al Harees', loc:'UAE',       img:'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80', desc:'Slow-cooked wheat and meat porridge — UAE traditional dish' },
      { name:'Shawarma',  loc:'Nationwide',img:'https://images.unsplash.com/photo-1561050501-a7d4be6cca4c?w=600&q=80', desc:'Middle Eastern wrap of spiced meat with garlic sauce' },
      { name:'Luqaimat',  loc:'UAE',       img:'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80', desc:'Crispy sweet dumplings drizzled with date syrup' },
    ],
    malls: [
      { name:'Dubai Mall',           loc:'Dubai', img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:"World's largest mall — 1,200+ stores, aquarium, ice rink" },
      { name:'Mall of the Emirates', loc:'Dubai', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'Luxury shopping with an indoor ski slope!' },
    ],
  },

  /* ══════════ THAILAND ══════════ */
  thailand: {
    landmarks: [
      { name:'Wat Phra Kaew',      loc:'Bangkok',    img:'https://images.unsplash.com/photo-1563492065599-3520f775eeed?w=600&q=80', desc:"Temple of the Emerald Buddha — Thailand's most sacred site" },
      { name:'Phi Phi Islands',    loc:'Krabi',      img:'https://images.unsplash.com/photo-1504214208698-ea1916a2195a?w=600&q=80', desc:'Stunning turquoise waters and white sand beaches' },
      { name:'Chiang Mai Old City',loc:'Chiang Mai', img:'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=600&q=80', desc:'Ancient walled city with hundreds of Buddhist temples' },
      { name:'Floating Markets',   loc:'Bangkok',    img:'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80', desc:'Vendors selling food from boats on canals' },
    ],
    food: [
      { name:'Pad Thai',          loc:'Nationwide', img:'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=600&q=80', desc:'Stir-fried rice noodles with shrimp, tofu & tamarind sauce' },
      { name:'Tom Yum Soup',      loc:'Nationwide', img:'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=600&q=80', desc:'Spicy lemongrass prawn soup — bold and aromatic' },
      { name:'Mango Sticky Rice', loc:'Nationwide', img:'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&q=80', desc:'Sweet glutinous rice with fresh mango & coconut milk' },
    ],
    malls: [
      { name:'Siam Paragon', loc:'Bangkok', img:'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80', desc:"Bangkok's most prestigious mall with luxury & entertainment" },
      { name:'ICONSIAM',     loc:'Bangkok', img:'https://images.unsplash.com/photo-1567449303078-57ad995bd17f?w=600&q=80', desc:'Riverside mega-mall with floating market section inside' },
    ],
  },

  /* ══════════ UK ══════════ */
  uk: {
    landmarks: [
      { name:'Big Ben & Parliament', loc:'London',    img:'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80', desc:'Gothic palace on the Thames — symbol of British democracy' },
      { name:'Buckingham Palace',    loc:'London',    img:'https://images.unsplash.com/photo-1520986606214-8b456906c813?w=600&q=80', desc:'Official residence of the British monarch' },
      { name:'Edinburgh Castle',     loc:'Edinburgh', img:'https://images.unsplash.com/photo-1567331711402-509c12c41959?w=600&q=80', desc:'Dramatic castle on a volcanic rock over the Scottish capital' },
      { name:'Stonehenge',           loc:'Wiltshire', img:'https://images.unsplash.com/photo-1599833975787-5c143f373c30?w=600&q=80', desc:'Mysterious prehistoric stone circle — 5,000 years old' },
    ],
    food: [
      { name:'Fish & Chips',           loc:'Nationwide', img:'https://images.unsplash.com/photo-1579208030886-b937da0925dc?w=600&q=80', desc:'Battered fried fish with chunky chips — seaside staple' },
      { name:'Full English Breakfast', loc:'Nationwide', img:'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600&q=80', desc:'Eggs, bacon, sausages, baked beans, toast & more' },
      { name:'Afternoon Tea',          loc:'London',     img:'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80', desc:'Sandwiches, scones with clotted cream, cakes & fine tea' },
    ],
    malls: [
      { name:'Harrods',       loc:'London', img:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80', desc:'World-famous luxury department store in Knightsbridge' },
      { name:'Oxford Street', loc:'London', img:'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?w=600&q=80', desc:"Europe's busiest shopping street — 300+ stores" },
    ],
  },
};

/* ── Trip Plans ── */
const TRIP_PLANS = {
  france: {
    days:5, budget:'$1,200 - $1,800', stay:'Le Marais Studio, Paris ($132/night)',
    itinerary:[
      {day:1,visit:'Eiffel Tower + Champ de Mars picnic',      eat:'Croissant from local boulangerie',   tip:'Go at sunset for golden light'},
      {day:2,visit:'Louvre Museum + Tuileries Garden',         eat:'French onion soup at Café Marly',    tip:'Book Louvre tickets online — skip the line'},
      {day:3,visit:'Palace of Versailles',                     eat:'Coq au Vin at a local brasserie',    tip:'Take the RER C train — €10 return'},
      {day:4,visit:'Montmartre + Sacré-Cœur',                  eat:'Macarons from Ladurée',              tip:'Free to enter the basilica — arrive early'},
      {day:5,visit:'Seine river cruise + Notre Dame',           eat:'Crêpes from a street vendor',        tip:'Book river cruise 1 day ahead'},
    ],
  },
  japan: {
    days:7, budget:'$1,500 - $2,500', stay:'Sakura Garden Inn, Tokyo ($145/night)',
    itinerary:[
      {day:1,visit:'Shibuya Crossing + Harajuku',              eat:'Ramen at Ichiran',                   tip:'Get a Suica card for easy transit'},
      {day:2,visit:'Senso-ji Temple + Asakusa',                eat:'Takoyaki street snack',              tip:'Visit early morning to avoid crowds'},
      {day:3,visit:'Day trip to Mount Fuji',                   eat:'Wagyu beef in Hakone',              tip:'Clear days: Tues/Wed best for Fuji views'},
      {day:4,visit:'Kyoto: Fushimi Inari + Arashiyama',        eat:'Kaiseki multi-course dinner',        tip:'Book Kyoto hotels 3 months ahead'},
      {day:5,visit:'Nara Deer Park + temples',                 eat:'Kaki no Ha Sushi',                  tip:'Deer are friendly but watch your snacks!'},
      {day:6,visit:'Osaka: Dotonbori + Osaka Castle',          eat:'Takoyaki & okonomiyaki',             tip:'Dotonbori at night is magical'},
      {day:7,visit:'TeamLab Borderless (digital art)',          eat:'Sushi at Tsukiji outer market',      tip:'Book TeamLab 2 weeks in advance'},
    ],
  },
  usa: {
    days:7, budget:'$1,800 - $3,000', stay:'Brickell Luxury Suites, Miami ($289/night)',
    itinerary:[
      {day:1,visit:'Statue of Liberty + Ellis Island',         eat:'NY Pizza slice in Brooklyn',         tip:'Book Liberty ferry early — sells out'},
      {day:2,visit:'Times Square + Central Park',              eat:'Bagel & lox from a deli',            tip:'Central Park is free — rent a bike'},
      {day:3,visit:'Flight to Miami — South Beach',            eat:'Cuban sandwich in Little Havana',    tip:'Spirit/Frontier for cheap domestic flights'},
      {day:4,visit:'Everglades National Park airboat',         eat:'Key Lime Pie',                      tip:'Book airboat tours in advance'},
      {day:5,visit:'Art Deco Historic District walk',          eat:'Clam Chowder',                      tip:'Free Art Deco walking tour on Saturdays'},
      {day:6,visit:'Kennedy Space Center',                     eat:'Florida stone crab claws',           tip:'Book 2 days ahead — very popular'},
      {day:7,visit:'Shopping on 5th Ave & depart',             eat:"New York cheesecake — Junior's",     tip:'Allow 3hrs for JFK airport'},
    ],
  },
};

function getGenericPlan(countryName) {
  return {
    days:5, budget:'$900 - $1,600', stay:'Recommended hotel in '+countryName+' ($100-$200/night)',
    itinerary:[
      {day:1,visit:'Arrive — explore city centre',              eat:'Try the local street food market',  tip:'Get a local SIM card at the airport'},
      {day:2,visit:'Visit the most famous landmark',            eat:'Dine at a traditional restaurant',  tip:'Ask your hotel for insider tips'},
      {day:3,visit:'Day trip to a nearby attraction',           eat:'Picnic with local produce',         tip:'Book transport the evening before'},
      {day:4,visit:'Museum & cultural district',                eat:'Try the national dish',             tip:'Many museums are free on first Sunday'},
      {day:5,visit:'Local market & shopping',                   eat:'Farewell dinner at rooftop restaurant',tip:'Buy local crafts — support artisans'},
    ],
  };
}
