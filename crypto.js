(function (root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.AffineCipher = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MODULUS = 26;

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const remainder = x % y;
      x = y;
      y = remainder;
    }
    return x;
  }

  function mod(value, modulus) {
    return ((value % modulus) + modulus) % modulus;
  }

  function modularInverse(value, modulus) {
    const normalized = mod(value, modulus);
    if (gcd(normalized, modulus) !== 1) {
      return null;
    }

    for (let candidate = 1; candidate < modulus; candidate += 1) {
      if (mod(normalized * candidate, modulus) === 1) {
        return candidate;
      }
    }
    return null;
  }

  function validateKey(a, b) {
    const keyA = Number(a);
    const keyB = Number(b);

    if (!Number.isInteger(keyA) || !Number.isInteger(keyB)) {
      return {
        valid: false,
        reason: "Kunci A dan B harus berupa bilangan bulat.",
        a: keyA,
        b: keyB,
        gcd: null,
        inverse: null
      };
    }

    const normalizedA = mod(keyA, MODULUS);
    const normalizedB = mod(keyB, MODULUS);
    const keyGcd = gcd(normalizedA, MODULUS);
    const inverse = modularInverse(normalizedA, MODULUS);

    return {
      valid: inverse !== null,
      reason: inverse !== null
        ? `Kunci valid. FPB(${normalizedA}, 26) = 1 dan invers A adalah ${inverse}.`
        : `Kunci tidak valid. FPB(${normalizedA}, 26) = ${keyGcd} ≠ 1, sehingga  ${normalizedA} tidak memiliki invers modulo 26.`,
      a: keyA,
      b: keyB,
      normalizedA,
      normalizedB,
      gcd: keyGcd,
      inverse
    };
  }

  function letterToIndex(letter) {
    return letter.toUpperCase().charCodeAt(0) - 65;
  }

  function indexToLetter(index) {
    return String.fromCharCode(65 + mod(index, MODULUS));
  }

  function getSteps(text, a, b, operation) {
    const key = validateKey(a, b);
    const inverse = key.inverse;
    const steps = [];

    for (const character of text) {
      if (!/[a-z]/i.test(character)) {
        steps.push({
          character,
          sourceIndex: null,
          formula: "Karakter bukan huruf",
          result: character,
          output: character,
          isLetter: false
        });
        continue;
      }

      const sourceIndex = letterToIndex(character);
      let formula;
      let result;

      if (operation === "decrypt") {
        if (inverse === null) {
          formula = "Dekripsi diblokir karena kunci A tidak memiliki invers";
          result = null;
        } else {
          result = mod(inverse * (sourceIndex - key.normalizedB), MODULUS);
          formula = `${inverse} × (${sourceIndex} - ${key.normalizedB}) mod 26 = ${result}`;
        }
      } else {
        result = mod(key.normalizedA * sourceIndex + key.normalizedB, MODULUS);
        formula = `(${key.normalizedA} × ${sourceIndex} + ${key.normalizedB}) mod 26 = ${result}`;
      }

      steps.push({
        character: character.toUpperCase(),
        sourceIndex,
        formula,
        result,
        output: result === null ? "—" : indexToLetter(result),
        isLetter: true
      });
    }

    return steps;
  }

  function transform(text, a, b, operation) {
    const key = validateKey(a, b);
    if (operation === "decrypt" && !key.valid) {
      return {
        output: "",
        key,
        steps: getSteps(text, a, b, operation),
        error: "Dekripsi tidak dapat dilakukan karena kunci A tidak memiliki invers modulo 26."
      };
    }

    const steps = getSteps(text, a, b, operation);
    const output = steps.map((step) => step.output).join("");
    return { output, key, steps, error: null };
  }

  function encrypt(text, a, b) {
    return transform(text, a, b, "encrypt");
  }

  function decrypt(text, a, b) {
    return transform(text, a, b, "decrypt");
  }

  return {
    MODULUS,
    gcd,
    mod,
    modularInverse,
    validateKey,
    encrypt,
    decrypt,
    getSteps
  };
});
