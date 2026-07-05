const mongoose = require('mongoose');

const OfferSchema = new mongoose.Schema({
  code:         { type: String, required: true, unique: true, uppercase: true },
  description:  { type: String },
  discountType: { type: String, enum: ['percent', 'flat'], default: 'percent' },
  discountValue:{ type: Number, required: true },
  minAmount:    { type: Number, default: 0 },
  maxUses:      { type: Number, default: 100 },
  usedCount:    { type: Number, default: 0 },
  validUntil:   { type: Date },
  isActive:     { type: Boolean, default: true },
  appliesTo:    { type: String, enum: ['all', 'bus', 'train', 'flight'], default: 'all' },
}, { timestamps: true });

module.exports = mongoose.model('Offer', OfferSchema);
