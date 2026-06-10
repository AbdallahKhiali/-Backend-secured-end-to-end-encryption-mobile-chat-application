'use strict';

/**
 * Logger minimal (squelette). À remplacer par pino/winston si besoin.
 */
const logger = {
  info: (...args) => console.log('[info]', ...args),
  warn: (...args) => console.warn('[warn]', ...args),
  error: (...args) => console.error('[error]', ...args),
};

module.exports = { logger };
