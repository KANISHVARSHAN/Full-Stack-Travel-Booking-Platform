/* routes/listings.js */
const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const Listing  = require('../models/Listing');

/* ── Normalise a DB doc so the frontend always gets consistent fields ── */
function normalise(l) {
  const obj = l.toObject ? l.toObject() : Object.assign({}, l);

  // Always expose both name & title
  obj.name  = obj.name  || obj.title || 'Unnamed property';
  obj.title = obj.title || obj.name;

  // Normalise price → always expose per_night at top level
  if (typeof obj.price === 'number') {
    obj.pricePerNight = obj.price;
    obj.price = {
      per_night:       obj.price,
      total_inc_taxes: Math.round(obj.price * 7 * 1.20),
      currency:        'USD',
      breakdown:       { base: obj.price * 7, taxes: Math.round(obj.price * 7 * 0.12), fees: Math.round(obj.price * 7 * 0.08) }
    };
  } else if (obj.price && typeof obj.price === 'object') {
    obj.pricePerNight = obj.price.per_night;
  }

  // Normalise location → always expose a string for cards + object for detail
  if (typeof obj.location === 'string') {
    obj.locationStr = obj.location;
    const parts = obj.location.split(',').map(s => s.trim());
    obj.location = { city: parts[0] || '', country: parts[1] || '', neighborhood: '' };
  } else if (obj.location && typeof obj.location === 'object') {
    obj.locationStr = [obj.location.neighborhood, obj.location.city, obj.location.country].filter(Boolean).join(', ');
  }

  // Normalise images → always an array
  if (!obj.images || !obj.images.length) {
    obj.images = obj.image ? [obj.image] : ['https://picsum.photos/seed/' + (obj._id || obj.id || 'x') + '/800/500'];
  }

  return obj;
}

/* ── Fallback listings (shown when DB is empty) ── */
const FALLBACK = [
  { _id:'fallback1', id:'lst_abc123', name:'Sakura Garden Inn', title:'Sakura Garden Inn', type:'boutique_hotel', verified:true, eco_certified:'Green Key', rating:{score:9.2,count:847}, location:{neighborhood:'Shinjuku',city:'Tokyo',country:'Japan'}, price:{per_night:145,total_inc_taxes:1218,currency:'USD',breakdown:{base:1015,taxes:122,fees:81}}, images:['https://picsum.photos/seed/sakura1/800/500','https://picsum.photos/seed/sakura2/450/300','https://picsum.photos/seed/sakura3/450/300'], cancellation:'free_until_48h', description:'A serene boutique inn in Shinjuku. Tatami-floored rooms with modern comforts. Garden terrace, 24-hr desk, breakfast included.', amenities:['Free Wi-Fi','Breakfast included','Air conditioning','Garden terrace','24-hr front desk'] },
  { _id:'fallback2', id:'lst_ocean01', name:'Oceanview Hostel', title:'Oceanview Hostel', type:'hostel', verified:false, eco_certified:null, rating:{score:8.1,count:412}, location:{neighborhood:'South Beach',city:'Miami',country:'USA'}, price:{per_night:45,total_inc_taxes:378,currency:'USD',breakdown:{base:315,taxes:38,fees:25}}, images:['https://picsum.photos/seed/ocean1/800/500','https://picsum.photos/seed/ocean2/450/300','https://picsum.photos/seed/ocean3/450/300'], cancellation:'flexible', description:'Budget beachfront hostel in South Beach. Rooftop bar, bike rentals, daily social events.', amenities:['Free Wi-Fi','Rooftop bar','Beach towels','Bike rentals','Shared kitchen'] },
  { _id:'fallback3', id:'lst_mtn01', name:'Mountain Retreat Bungalows', title:'Mountain Retreat Bungalows', type:'villa', verified:true, eco_certified:'LEED', rating:{score:9.6,count:128}, location:{neighborhood:'Forest Ridge',city:'Mount Rainier',country:'USA'}, price:{per_night:220,total_inc_taxes:1848,currency:'USD',breakdown:{base:1540,taxes:185,fees:123}}, images:['https://picsum.photos/seed/mountain1/800/500','https://picsum.photos/seed/mountain2/450/300','https://picsum.photos/seed/mountain3/450/300'], cancellation:'moderate', description:'Solar-powered off-grid bungalows in old-growth forest. LEED Platinum. Wood-fired hot tub, stargazing deck.', amenities:['Solar powered','Hot tub','Hiking trails','Stargazing deck','Organic breakfast basket'] },
  { _id:'fallback4', id:'lst_bali01', name:'Ubud Jungle Villa', title:'Ubud Jungle Villa', type:'villa', verified:true, eco_certified:'Green Key', rating:{score:9.7,count:289}, location:{neighborhood:'Ubud',city:'Bali',country:'Indonesia'}, price:{per_night:165,total_inc_taxes:1386,currency:'USD',breakdown:{base:1155,taxes:139,fees:92}}, images:['https://picsum.photos/seed/bali1/800/500','https://picsum.photos/seed/bali2/450/300','https://picsum.photos/seed/bali3/450/300'], cancellation:'moderate', description:'Open-air villa above the Ayung River gorge. Infinity pool, rice terrace views. Green Key certified.', amenities:['Infinity pool','River views','Daily breakfast','Yoga deck','Solar power','Free Wi-Fi'] },
  { _id:'fallback5', id:'lst_bcn01', name:'Gothic Quarter Casa', title:'Gothic Quarter Casa', type:'apartment', verified:true, eco_certified:null, rating:{score:9.0,count:334}, location:{neighborhood:'Barri Gòtic',city:'Barcelona',country:'Spain'}, price:{per_night:118,total_inc_taxes:991,currency:'USD',breakdown:{base:826,taxes:99,fees:66}}, images:['https://picsum.photos/seed/bcn1/800/500','https://picsum.photos/seed/bcn2/450/300','https://picsum.photos/seed/bcn3/450/300'], cancellation:'free_until_48h', description:'19th-century apartment on a pedestrian lane in the Gothic Quarter. Exposed stone, Catalan tile floors.', amenities:['Free Wi-Fi','Air conditioning','Fully equipped kitchen','Washer','Self check-in'] },
  { _id:'fallback6', id:'lst_paris01', name:'Marais Studio Apartment', title:'Marais Studio Apartment', type:'apartment', verified:true, eco_certified:null, rating:{score:8.9,count:478}, location:{neighborhood:'Le Marais',city:'Paris',country:'France'}, price:{per_night:132,total_inc_taxes:1109,currency:'USD',breakdown:{base:924,taxes:111,fees:74}}, images:['https://picsum.photos/seed/paris1/800/500','https://picsum.photos/seed/paris2/450/300','https://picsum.photos/seed/paris3/450/300'], cancellation:'free_until_48h', description:'Haussmann-era studio in Le Marais. Parquet floors, Juliet balcony. Steps from Centre Pompidou.', amenities:['Free Wi-Fi','Air conditioning','Kitchenette','Washing machine','Smart TV'] },
  { _id:'fallback7', id:'lst_miami02', name:'Brickell Luxury Suites', title:'Brickell Luxury Suites', type:'hotel', verified:true, eco_certified:null, rating:{score:9.4,count:561}, location:{neighborhood:'Brickell',city:'Miami',country:'USA'}, price:{per_night:289,total_inc_taxes:2428,currency:'USD',breakdown:{base:2023,taxes:243,fees:162}}, images:['https://picsum.photos/seed/brickell1/800/500','https://picsum.photos/seed/brickell2/450/300','https://picsum.photos/seed/brickell3/450/300'], cancellation:'free_until_48h', description:'All-suite hotel in Brickell. Floor-to-ceiling glass, full kitchen, infinity pool on 28th floor.', amenities:['Infinity pool','Full kitchen','Bay views','Gym','Concierge','Valet parking'] },
  { _id:'fallback8', id:'lst_paris02', name:'Montmartre Artist Hotel', title:'Montmartre Artist Hotel', type:'boutique_hotel', verified:true, eco_certified:'EarthCheck', rating:{score:9.2,count:623}, location:{neighborhood:'Montmartre',city:'Paris',country:'France'}, price:{per_night:198,total_inc_taxes:1663,currency:'USD',breakdown:{base:1386,taxes:166,fees:111}}, images:['https://picsum.photos/seed/montmartre1/800/500','https://picsum.photos/seed/montmartre2/450/300','https://picsum.photos/seed/montmartre3/450/300'], cancellation:'free_until_48h', description:'Each room decorated by a different Montmartre artist. EarthCheck certified. Rooftop with Sacré-Cœur views.', amenities:['Artist rooms','Rooftop terrace','Organic breakfast','Free bikes','Concierge','Bar'] }
];

/* ── GET /api/listings ── */
router.get('/', async (req, res) => {
  try {
    const docs = await Listing.find({}).limit(100);
    if (!docs || docs.length === 0) return res.json(FALLBACK);
    res.json(docs.map(normalise));
  } catch (err) {
    res.json(FALLBACK);
  }
});

/* ── GET /api/listings/:id ── */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let doc = null;

    // Try ObjectId
    if (mongoose.Types.ObjectId.isValid(id)) {
      doc = await Listing.findById(id);
    }
    // Try custom id field
    if (!doc) doc = await Listing.findOne({ id });
    // Try title match (legacy seed used title as key)
    if (!doc) doc = await Listing.findOne({ title: new RegExp('^' + id + '$', 'i') });

    if (doc) return res.json(normalise(doc));

    // Try fallback by id or _id
    const fb = FALLBACK.find(l => l.id === id || l._id === id);
    if (fb) return res.json(fb);

    res.status(404).json({ error: 'Listing not found' });
  } catch (err) {
    const fb = FALLBACK.find(l => l.id === req.params.id || l._id === req.params.id);
    if (fb) return res.json(fb);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
