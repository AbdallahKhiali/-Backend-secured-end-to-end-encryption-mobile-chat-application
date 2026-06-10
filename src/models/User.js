'use strict';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Refresh token stocké côté serveur (par jti) pour permettre
 * la rotation et la révocation. On ne stocke PAS le token en clair.
 */
const refreshTokenSchema = new mongoose.Schema(
  {
    jti: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { _id: false, timestamps: { createdAt: true, updatedAt: false } }
);

const userSchema = new mongoose.Schema(
  {
    // Identifiant principal V1 : numéro de téléphone (format E.164).
    phoneNumber: { type: String, required: true, unique: true, trim: true },
    // SHA-256 (hex) du numéro normalisé : sert au matching des contacts
    // sans exposer le carnet en clair côté serveur.
    phoneHash: { type: String, required: true, unique: true, index: true },
    // username/email deviennent optionnels (compat. recherche manuelle).
    username: { type: String, unique: true, sparse: true, trim: true, maxlength: 30 },
    email: { type: String, unique: true, sparse: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, trim: true, maxlength: 50 },
    avatarUrl: { type: String, default: null },
    lastSeenAt: { type: Date, default: null },
    // --- Signal Protocol : key bundle (clés PUBLIQUES uniquement) ---
    // Le serveur ne détient JAMAIS de clé privée.
    identityKey: { type: String, default: null }, // Ed25519 pub (b64)
    registrationId: { type: Number, default: null },
    signedPreKey: {
      keyId: { type: Number },
      publicKey: { type: String }, // X25519 pub (b64)
      signature: { type: String }, // signature Ed25519 (b64)
    },
    oneTimePreKeys: {
      type: [{ keyId: Number, publicKey: String, _id: false }],
      default: [],
    },
    refreshTokens: { type: [refreshTokenSchema], default: [] },
  },
  { timestamps: true }
);

/** Compare un mot de passe en clair au hash stocké. */
userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

/** Ne jamais exposer passwordHash ni refreshTokens dans les réponses. */
userSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.passwordHash;
    delete ret.refreshTokens;
    delete ret.phoneHash;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
