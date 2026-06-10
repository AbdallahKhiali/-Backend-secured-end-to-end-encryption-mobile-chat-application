'use strict';

const mongoose = require('mongoose');

/**
 * Aperçu du dernier message (dénormalisé pour la liste des conversations,
 * évite un lookup coûteux à chaque affichage).
 */
const lastMessageSchema = new mongoose.Schema(
  {
    body: { type: String },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sentAt: { type: Date },
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['direct', 'group'], default: 'direct' },
    participants: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ],
    // Clé déterministe pour les conversations directes : empêche les doublons
    // entre deux mêmes utilisateurs (ids triés joints par '_').
    pairKey: { type: String, unique: true, sparse: true },
    lastMessage: { type: lastMessageSchema, default: null },
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1 });

conversationSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Conversation', conversationSchema);
