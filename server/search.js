'use strict';
// Owner: Part C (search and filter).
// Search engine from P2 section 6.3. Search runs on the server (ADR-01).

/**
 * Returns the places that match a name/keyword query (FR-02, FR-03) and an optional
 * category (FR-06). Must finish well under 2 seconds for 500 records (QR-01).
 * Empty or invalid queries must not throw (QR-05).
 * TODO (Part C)
 *
 * @param {Array<object>} places
 * @param {{q?: string, category?: string}} options
 * @returns {Array<object>}
 */
function search(places, { q = '', category = '' } = {}) { // eslint-disable-line no-unused-vars
  return [];
}

module.exports = { search };
