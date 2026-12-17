/* Shared mathematical functions used by the interactive lessons. */
(() => {
  'use strict';
  const finite = (x, name) => {
    const value = Number(x);
    if (!Number.isFinite(value)) throw new TypeError(`${name} must be a finite number`);
    return value;
  };
  function logBase(x, base) {
    x = finite(x, 'x'); base = finite(base, 'base');
    if (x <= 0 || base <= 0 || base === 1) throw new RangeError('Require x > 0, base > 0, and base !== 1');
    return Math.log(x) / Math.log(base);
  }
  function binaryEntropy(p) {
    p = finite(p, 'p');
    if (p < 0 || p > 1) throw new RangeError('p must be between 0 and 1');
    if (p === 0 || p === 1) return 0;
    return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
  }
  function huffman(text) {
    if (typeof text !== 'string') throw new TypeError('text must be a string');
    if (!text.length) return null;
    const frequencies = new Map();
    for (const char of text) frequencies.set(char, (frequencies.get(char) || 0) + 1);
    let nodes = [...frequencies].map(([char, count]) => ({ count, char, left: null, right: null }));
    if (nodes.length === 1) return { frequencies, codes: new Map([[nodes[0].char, '0']]) };
    while (nodes.length > 1) {
      nodes.sort((a, b) => a.count - b.count);
      const left = nodes.shift(), right = nodes.shift();
      nodes.push({ count: left.count + right.count, char: null, left, right });
    }
    const codes = new Map();
    const visit = (node, prefix) => {
      if (node.char !== null) codes.set(node.char, prefix);
      else { visit(node.left, prefix + '0'); visit(node.right, prefix + '1'); }
    };
    visit(nodes[0], '');
    return { frequencies, codes };
  }
  function decibels(ratio, mode = 'power') {
    ratio = finite(ratio, 'ratio');
    if (ratio <= 0) throw new RangeError('ratio must be positive');
    const factor = mode === 'power' ? 10 : mode === 'amplitude' ? 20 : NaN;
    if (!Number.isFinite(factor)) throw new RangeError('mode must be power or amplitude');
    return factor * Math.log10(ratio);
  }
  function midiFromFrequency(frequency) {
    frequency = finite(frequency, 'frequency');
    if (frequency <= 0) throw new RangeError('frequency must be positive');
    return 69 + 12 * Math.log2(frequency / 440);
  }
  function modPow(base, exponent, modulus) {
    base = finite(base, 'base'); exponent = finite(exponent, 'exponent'); modulus = finite(modulus, 'modulus');
    if (![base, exponent, modulus].every(Number.isInteger) || exponent < 0 || modulus < 1) {
      throw new RangeError('base, exponent, and modulus must be integers; exponent >= 0 and modulus >= 1');
    }
    let result = 1 % modulus;
    base = ((base % modulus) + modulus) % modulus;
    while (exponent > 0) {
      if (exponent % 2 === 1) result = (result * base) % modulus;
      base = (base * base) % modulus;
      exponent = Math.floor(exponent / 2);
    }
    return result;
  }
  window.LogMath = Object.freeze({ logBase, binaryEntropy, huffman, decibels, midiFromFrequency, modPow });
})();
