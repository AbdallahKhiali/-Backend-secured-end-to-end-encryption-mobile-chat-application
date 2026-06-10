'use strict';

const mongoose = require('mongoose');
const { env } = require('./env');

/** Établit la connexion MongoDB via Mongoose. */
async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri);
  console.log('[db] MongoDB connecté');
  return mongoose.connection;
}

/** Ferme proprement la connexion (arrêt du process). */
async function disconnectDB() {
  await mongoose.disconnect();
  console.log('[db] MongoDB déconnecté');
}

module.exports = { connectDB, disconnectDB };
