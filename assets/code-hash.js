function codeHash(no, code) {
  var s = String(no) + ":" + String(code), h = 0x811c9dc5;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ("0000" + h.toString(16)).slice(-4);
}

function phoneHash(phone) {
  var s = String(phone).replace(/\D/g, ""), h = 0x811c9dc5;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ("0000000" + h.toString(16)).slice(-8);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = codeHash;
  module.exports.phoneHash = phoneHash;
}
