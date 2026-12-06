// Values as BigInt
const n = 193248792836145270343051337461622171030972313887633826653803808347449651628531n;
const p = 351065209620164503532727548519959626137n;
const q = 550464094819395727324232016633328678763n;

// Extended Euclidean algorithm
function egcd(a, b) {
  if (b === 0n) {
    return [1n, 0n, a];
  }
  const [x, y, g] = egcd(b, a % b);
  return [y, x - (a / b) * y, g];
}

// Modular inverse
function modinv(a, m) {
  let [x, y, g] = egcd(a, m);
  if (g !== 1n) {
    throw new Error("No modular inverse");
  }
  return ((x % m) + m) % m; // ensure positive
}

// Modular exponentiation
function modPow(base, exp, mod) {
  let result = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) {
      result = (result * base) % mod;
    }
    exp = exp / 2n;
    base = (base * base) % mod;
  }
  return result;
}

// Compute inverses
const p_inv_mod_qm1 = modinv(p, q - 1n);
const q_inv_mod_pm1 = modinv(q, p - 1n);
const inv_p_mod_q   = modinv(p, q);

// Ciphertext blocks
const cipher_blocks = [
  189136975334092794879197939330516283009089592136976917786075480843953568846994n,
  176942977862917760182262456347045426268912718074019443841922039255171016062885n,
  104028101884713303690328471647445602409680788933312365721150109315482151665452n,
  94156532912326044260824698597231233820099635893556581001711296042920979559298n,
  14114141586304581653953447058085383451480106951129421918759039551430087478220n
];

let plaintext_blocks = [];

for (const D of cipher_blocks) {
  // residues
  const r_q = modPow(D, p_inv_mod_qm1, q);
  const r_p = modPow(D, q_inv_mod_pm1, p);

  // CRT combine
  const x = (r_p + p * (((r_q - r_p) * inv_p_mod_q) % q)) % n;
  plaintext_blocks.push(x);
}

// Convert BigInt to Uint8Array (big-endian)
function intToBytes(num) {
  let hex = num.toString(16);
  if (hex.length % 2) hex = "0" + hex;
  const bytes = [];
  for (let i = 0; i < hex.length; i += 2) {
    bytes.push(parseInt(hex.slice(i, i + 2), 16));
  }
  return new Uint8Array(bytes);
}

// Join into full byte array
let allBytes = new Uint8Array([]);
for (const block of plaintext_blocks) {
  const b = intToBytes(block);
  const merged = new Uint8Array(allBytes.length + b.length);
  merged.set(allBytes);
  merged.set(b, allBytes.length);
  allBytes = merged;
}

// Decode as UTF-8 string
const decoder = new TextDecoder("utf-8", { fatal: false });
const message = decoder.decode(allBytes);

console.log("Decrypted message:");
console.log(message);
