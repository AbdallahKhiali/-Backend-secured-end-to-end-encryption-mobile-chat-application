'use strict';

const mongoose = require('mongoose');

/**
 * Lien de contact : `owner` ajoute `contactUser` à son carnet.
 * Le champ `status` est conservé pour une éventuelle évolution
 * (demande/acceptation) ; au MVP, un ajout est immédiat ('accepted').
 */
const contactSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    contactUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    alias: { type: String, trim: true, maxlength: 50, default: null },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'blocked'],
      default: 'accepted',
    },
  },
  { timestamps: true }
);

// Empêche les doublons (un même contact ajouté deux fois).
contactSchema.index({ owner: 1, contactUser: 1 }, { unique: true });

contactSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Contact', contactSchema);
