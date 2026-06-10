'use strict';

const { httpError } = require('../utils/httpError');

/**
 * Valide une partie de la requête (body par défaut, ou query/params)
 * avec un schéma zod. En cas d'échec, renvoie 422.
 * Remplace la source par les données nettoyées/typées.
 *
 * @param {import('zod').ZodSchema} schema
 * @param {'body'|'query'|'params'} source
 */
function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const message = result.error.issues.map((i) => i.message).join('; ');
      return next(httpError(422, 'VALIDATION_ERROR', message));
    }
    req[source] = result.data;
    next();
  };
}

module.exports = { validate };
