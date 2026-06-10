'use strict';

const mongoose = require('mongoose');

/** Trace de lecture par utilisateur (accusé de lecture). */
const readBySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    readAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Ciphertext (base64) chiffré côté client. Illisible par le serveur.
    body: { type: String, required: true },
    contentType: { type: String, default: 'e2ee' },
    // --- Enveloppe Signal (le serveur ne l'interprète jamais) ---
    messageType: { type: String, enum: ['prekey', 'normal'], default: 'normal' },
    header: { type: mongoose.Schema.Types.Mixed, default: null }, // { dh, pn, n }
    prekey: { type: mongoose.Schema.Types.Mixed, default: null }, // infos X3DH (1er msg)
    // Accusé de réception : sent -> delivered -> read
    status: {
      type: String,
      enum: ['sent', 'delivered', 'read'],
      default: 'sent',
    },
    readBy: { type: [readBySchema], default: [] },
    // Identifiant temporaire généré côté client (idempotence + réconciliation).
    clientTempId: { type: String, default: null },
  },
  { timestamps: true }
);

// Pagination de l'historique par curseur.
messageSchema.index({ conversation: 1, createdAt: -1 });

messageSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Message', messageSchema);
