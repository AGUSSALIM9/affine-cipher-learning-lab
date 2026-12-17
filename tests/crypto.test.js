const test = require("node:test");
const assert = require("node:assert/strict");
const AffineCipher = require("../crypto.js");

test("contoh dokumen mengenkripsi UNNES menjadi USSIM", () => {
  const result = AffineCipher.encrypt("UNNES", 30, 70);
  assert.equal(result.output, "USSIM");
  assert.equal(result.key.normalizedA, 4);
  assert.equal(result.key.normalizedB, 18);
});

test("kunci PDF tidak dapat dipakai untuk dekripsi", () => {
  const result = AffineCipher.decrypt("USSIM", 30, 70);
  assert.equal(result.error, "Dekripsi tidak dapat dilakukan karena kunci A tidak memiliki invers modulo 26.");
  assert.equal(result.key.gcd, 2);
  assert.equal(result.key.inverse, null);
});

test("kunci valid dapat mengenkripsi dan mendekripsi", () => {
  const encrypted = AffineCipher.encrypt("AFFINE", 5, 8);
  const decrypted = AffineCipher.decrypt(encrypted.output, 5, 8);
  assert.equal(encrypted.output, "IHHWVC");
  assert.equal(decrypted.output, "AFFINE");
});

test("karakter selain huruf dipertahankan", () => {
  const result = AffineCipher.encrypt("SELAMAT DATANG!", 17, 20);
  assert.equal(result.output, "OKZUQUF TUFUHS!");
});
