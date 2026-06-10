'use strict';

const mongoose = require('mongoose');

/**
 * Statut de vérification du Safety Number entre `owner` et `peerUser`.
 * On mémorise l'identityKey du pair au moment de la vérification : si elle
 * change plus tard, la vérification doit être considérée comme caduque.
 */
const verificationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    peerUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    verified: { type: Boolean, default: false },
    identityKey: { type: String, default: null }, // IK du pair vérifiée (b64)
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

verificationSchema.index({ owner: 1, peerUser: 1 }, { unique: true });

verificationSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Verification', verificationSchema);
