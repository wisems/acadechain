// Hilfsfunktion zur Erzeugung von SHA-256 Hashes mit dem nativen "crypto" Modul von Node.js
const crypto = require('crypto');

/**
 * Erzeugt einen SHA-256 Hash fuer beliebige Eingabedaten.
 * Objekte werden vor dem Hashing deterministisch in einen JSON-String umgewandelt,
 * damit derselbe Datensatz immer denselben Hash ergibt.
 * @param {Object|string} data - Die zu hashenden Daten
 * @returns {string} Der SHA-256 Hash als Hex-String
 */
function sha256(data) {
  const input = typeof data === 'string' ? data : JSON.stringify(data);
  return crypto.createHash('sha256').update(input).digest('hex');
}

module.exports = { sha256 };
