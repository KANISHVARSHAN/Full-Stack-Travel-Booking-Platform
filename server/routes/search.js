/* routes/search.js — VoyageIQ search with full filtering */
const express = require('express');
const router  = express.Router();
const Listing = require('../models/Listing');

/* ── Fallback data (used when DB is empty or offline) ── */
const FALLBACK = [
  {
    id:'lst_abc123', name:'Sakura Garden Inn', type:'boutique_hotel',
    verified:true, eco_certified:'Green Key',
    rating:{ score:9.2, count:847 },
    location:{ lat:35.6895, lng:139.6917, neighborhood:'Shinjuku', city:'Tokyo', country:'Japan' },
    price:{ per_night:145, total_inc_taxes:1218, currency:'USD', breakdown:{ base:1015, taxes:122, fees:81 } },
    images:['https://picsum.photos/seed/sakura1/800/500','https://picsum.photos/seed/sakura2/450/300','https://picsum.photos/seed/sakura3/450/300'],
    cancellation:'free_until_48h', availability:true,
    description:'A serene boutique inn tucked into a quiet Shinjuku alleyway. Tatami-floored rooms blend traditional aesthetics with modern comforts.'
  },
  {
    id:'lst_ocean01', name:'Oceanview Hostel', type:'hostel',
    verified:false, eco_certified:null,
    rating:{ score:8.1, count:412 },
    location:{ lat:25.7825, lng:-80.1300, neighborhood:'South Beach', city:'Miami', country:'USA' },
    price:{ per_night:45, total_inc_taxes:378, currency:'USD', breakdown:{ base:315, taxes:38, fees:25 } },
    images:['https://picsum.photos/seed/ocean1/800/500','https://picsum.photos/seed/ocean2/450/300','https://picsum.photos/seed/ocean3/450/300'],
    cancellation:'flexible', availability:true,
    description:'Budget-friendly beachfront hostel one block from South Beach. Lively common areas and a rooftop bar with ocean views.'
  },
  {
    id:'lst_mtn01', name:'Mountain Retreat Bungalows', type:'villa',
    verified:true, eco_certified:'LEED',
    rating:{ score:9.6, count:128 },
    location:{ lat:46.8523, lng:-121.7603, neighborhood:'Forest Ridge', city:'Mount Rainier', country:'USA' },
    price:{ per_night:220, total_inc_taxes:1848, currency:'USD', breakdown:{ base:1540, taxes:185, fees:123 } },
    images:['https://picsum.photos/seed/mountain1/800/500','https://picsum.photos/seed/mountain2/450/300','https://picsum.photos/seed/mountain3/450/300'],
    cancellation:'moderate', availability:true,
    description:'Private off-grid bungalows powered entirely by solar. LEED Platinum certified. Wood-fired hot tub and stargazing deck.'
  },
  {
    id:'lst_bali01', name:'Ubud Jungle Villa', type:'villa',
    verified:true, eco_certified:'Green Key',
    rating:{ score:9.7, count:289 },
    location:{ lat:-8.5069, lng:115.2625, neighborhood:'Ubud', city:'Bali', country:'Indonesia' },
    price:{ per_night:165, total_inc_taxes:1386, currency:'USD', breakdown:{ base:1155, taxes:139, fees:92 } },
    images:['https://picsum.photos/seed/bali1/800/500','https://picsum.photos/seed/bali2/450/300','https://picsum.photos/seed/bali3/450/300'],
    cancellation:'moderate', availability:true,
    description:'Open-air villa perched above the Ayung River gorge. Infinity pool, rice terrace views, Green Key certified.'
  },
  {
    id:'lst_bcn01', name:'Gothic Quarter Casa', type:'apartment',
    verified:true, eco_certified:null,
    rating:{ score:9.0, count:334 },
    location:{ lat:41.3830, lng:2.1740, neighborhood:'Barri Gòtic', city:'Barcelona', country:'Spain' },
    price:{ per_night:118, total_inc_taxes:991, currency:'USD', breakdown:{ base:826, taxes:99, fees:66 } },
    images:['https://picsum.photos/seed/bcn1/800/500','https://picsum.photos/seed/bcn2/450/300','https://picsum.photos/seed/bcn3/450/300'],
    cancellation:'free_until_48h', availability:true,
    description:'Authentic 19th-century apartment in the Gothic Quarter. Exposed stone walls and original Catalan tile floors.'
  },
  {
    id:'lst_paris01', name:'Marais Studio Apartment', type:'apartment',
    verified:true, eco_certified:null,
    rating:{ score:8.9, count:478 },
    location:{ lat:48.8566, lng:2.3522, neighborhood:'Le Marais', city:'Paris', country:'France' },
    price:{ per_night:132, total_inc_taxes:1109, currency:'USD', breakdown:{ base:924, taxes:111, fees:74 } },
    images:['https://picsum.photos/seed/paris1/800/500','https://picsum.photos/seed/paris2/450/300','https://picsum.photos/seed/paris3/450/300'],
    cancellation:'free_until_48h', availability:true,
    description:'Charming Haussmann-era studio in Le Marais. Original parquet floors and a Juliet balcony. Walking distance to Centre Pompidou.'
  },
  {
    id:'lst_miami02', name:'Brickell Luxury Suites', type:'hotel',
    verified:true, eco_certified:null,
    rating:{ score:9.4, count:561 },
    location:{ lat:25.7616, lng:-80.1919, neighborhood:'Brickell', city:'Miami', country:'USA' },
    price:{ per_night:289, total_inc_taxes:2428, currency:'USD', breakdown:{ base:2023, taxes:243, fees:162 } },
    images:['https://picsum.photos/seed/brickell1/800/500','https://picsum.photos/seed/brickell2/450/300','https://picsum.photos/seed/brickell3/450/300'],
    cancellation:'free_until_48h', availability:true,
    description:'Sleek all-suite hotel in Brickell. Floor-to-ceiling glass, full kitchen, wraparound balcony. Infinity pool on the 28th floor.'
  },
  {
    id:'lst_paris02', name:'Montmartre Artist Hotel', type:'boutique_hotel',
    verified:true, eco_certified:'EarthCheck',
    rating:{ score:9.2, count:623 },
    location:{ lat:48.8867, lng:2.3431, neighborhood:'Montmartre', city:'Paris', country:'France' },
    price:{ per_night:198, total_inc_taxes:1663, currency:'USD', breakdown:{ base:1386, taxes:166, fees:111 } },
    images:['https://picsum.photos/seed/montmartre1/800/500','https://picsum.photos/seed/montmartre2/450/300','https://picsum.photos/seed/montmartre3/450/300'],
    cancellation:'free_until_48h', availability:true,
    description:'Each room decorated by a different Montmartre artist. EarthCheck certified. Rooftop terrace with Sacré-Cœur views.'
  }
];

/* ── Filter helper ── */
function applyFilters(list, query) {
  var { dest, maxPrice, type, verified, eco } = query;
  return list.filter(function (l) {
    // Destination: match city, neighborhood, country, or name
    if (dest && dest.trim()) {
      var d = dest.toLowerCase();
      var loc = l.location || {};
      var nameMatch = (l.name || '').toLowerCase().includes(d);
      var cityMatch = (loc.city || '').toLowerCase().includes(d);
      var neighMatch = (loc.neighborhood || '').toLowerCase().includes(d);
      var countryMatch = (loc.country || '').toLowerCase().includes(d);
      if (!nameMatch && !cityMatch && !neighMatch && !countryMatch) return false;
    }
    // Max price
    if (maxPrice && l.price) {
      if (l.price.per_night > Number(maxPrice)) return false;
    }
    // Type
    if (type && type !== 'all') {
      if (l.type !== type) return false;
    }
    // Verified only
    if (verified === 'true' || verified === true) {
      if (!l.verified) return false;
    }
    // Eco only
    if (eco === 'true' || eco === true) {
      if (!l.eco_certified) return false;
    }
    return true;
  });
}

/* ── GET /api/search ── */
router.get('/', async function (req, res) {
  try {
    var { dest, maxPrice, type, verified, eco } = req.query;

    // Build MongoDB query
    var dbQuery = {};
    if (dest && dest.trim()) {
      var re = new RegExp(dest.trim(), 'i');
      dbQuery.$or = [
        { 'location.city': re },
        { 'location.neighborhood': re },
        { 'location.country': re },
        { name: re }
      ];
    }
    if (maxPrice)           dbQuery['price.per_night'] = { $lte: Number(maxPrice) };
    if (type && type !== 'all') dbQuery.type = type;
    if (verified === 'true') dbQuery.verified = true;
    if (eco === 'true')      dbQuery.eco_certified = { $ne: null };

    var results = [];
    try {
      results = await Listing.find(dbQuery).limit(60).lean();
    } catch (e) {
      results = [];
    }

    // Fallback to hardcoded data if DB is empty or offline
    if (!results || results.length === 0) {
      results = applyFilters(FALLBACK, req.query);
    }

    res.json({
      results: results,
      meta: {
        total: results.length,
        page: 1,
        dest: dest || null,
        filters_applied: Object.keys(req.query).filter(function (k) { return req.query[k]; })
      }
    });
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
