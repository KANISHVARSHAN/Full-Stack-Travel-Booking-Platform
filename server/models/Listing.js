/* models/Listing.js — unified schema matching both DB data and fallback */
const mongoose = require('mongoose');

const ListingSchema = new mongoose.Schema({
  /* ── Core identity ── */
  id:    { type: String, index: true },   // short slug e.g. "lst_abc123"
  name:  { type: String },                // primary display name
  title: { type: String },                // alias — seed.js uses "title"
  type:  { type: String, default: 'hotel',
           enum: ['hotel','boutique_hotel','hostel','apartment','villa','resort'] },

  /* ── Trust ── */
  verified:      { type: Boolean, default: false },
  eco_certified: { type: String, default: null },
  availability:  { type: Boolean, default: true },
  cancellation:  { type: String, default: 'moderate' },

  /* ── Ratings ── */
  rating: { score: { type: Number, default: 0 }, count: { type: Number, default: 0 } },

  /* ── Location ── supports both string ("Tokyo, Japan") and object ── */
  location: { type: mongoose.Schema.Types.Mixed },

  /* ── Price ── supports both number (145) and object ({per_night:145,...}) ── */
  price: { type: mongoose.Schema.Types.Mixed },

  /* ── Media ── */
  image:       { type: String },    // single image (legacy seed)
  images:      [String],            // array (rich seed)
  description: { type: String },

  /* ── Extras ── */
  amenities:   [String],
  blockedDates:[{ start: Date, end: Date }]

}, { timestamps: true });

/* Virtual: always return a display name regardless of which field was set */
ListingSchema.virtual('displayName').get(function() {
  return this.name || this.title || 'Unnamed property';
});

module.exports = mongoose.model('Listing', ListingSchema);
