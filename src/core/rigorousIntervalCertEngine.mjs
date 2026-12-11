/**
 * RIGOROUS DIRECTED-ROUNDING INTERVAL ARITHMETIC, CERTIFIED COMPACT-DOMAIN RH
 * PROOF ENGINE (BACKLUND-TURING ARGUMENT PRINCIPLE), AND RUMP-CERTIFIED WEIL
 * MATRIX POSITIVITY / BOMBIERI NEGATIVE-WITNESS VERIFIER.
 *
 * Implements (100% first-principles, zero external dependencies):
 *   1. Exact IEEE-754 bit-level directed rounding (`nextUp`, `nextDown`) via
 *      Float64Array/BigUint64Array bit manipulation, plus outward-rounded real
 *      and complex interval arithmetic (`+`, `-`, `*`, `/`, `sqrt`, `exp`, `log`,
 *      `sin`, `cos`, `atan`).
 *   2. Certified Binet-Stirling interval evaluator for Riemann-Siegel theta(t)
 *      with exact shift m = 8 and Whittaker-Watson-Stieltjes remainder bound.
 *   3. Certified Euler-Maclaurin interval evaluator for zeta(s) and Hardy Z(t)
 *      with the exact periodic-Bernoulli integral remainder bound.
 *   4. Certified Compact-Domain RH Proof (`certifyRHOnCompactStrip`):
 *      - Certifies K strict interval sign changes of Hardy Z(t) on (0, T_0)
 *        (Intermediate Value Theorem => >= K distinct simple critical-line zeros),
 *        with tight certified brackets [gamma_lo, gamma_hi].
 *      - Certifies exact continuous winding of arg zeta(sigma + i T_0) along the
 *        entire horizontal ray sigma in [1/2, +infty) (interval subdivision on
 *        [1/2, 2.5] + exact Dirichlet tail bound |zeta - 1| <= zeta(2.5) - 1 < 0.3415
 *        on [2.5, +infty)), yielding a rigorous enclosure of S(T_0) and proving
 *        N(T_0) = theta(T_0)/pi + 1 + S(T_0) === K exactly (zero missed zeros,
 *        zero off-line zeros, zero multiple zeros).
 *   5. Rump-certified interval LDL^T positivity verification and Courant-Fischer
 *      certified rational negative-witness Rayleigh quotients on the prime-only
 *      Weil quadratic form M_W(L, N) (with rigorous midpoint + 2nd-derivative
 *      interval jet enclosure for the archimedean integral).
 *
 * Zero external dependencies — pure Node.js (>= 18).
 * Author: macxman
 */

import { vonMangoldtTable } from "./spectralStats.mjs";
import { hardyZ } from "./riemannSiegel.mjs";

// ============================================================================
// 1. EXACT IEEE-754 BIT-LEVEL DIRECTED ROUNDING (nextUp / nextDown)
// ============================================================================

const _buf = new ArrayBuffer(8);
const _f64 = new Float64Array(_buf);
const _u64 = new BigUint64Array(_buf);

/**
 * Exact next representable IEEE-754 Float64 strictly greater than x.
 */
export function nextUp(x) {
  if (Number.isNaN(x) || x === Infinity) return x;
  if (x === -Infinity) return -Number.MAX_VALUE;
  if (x === 0) return Number.MIN_VALUE;
  _f64[0] = x;
  if (x > 0) {
    _u64[0] = _u64[0] + 1n;
  } else {
    _u64[0] = _u64[0] - 1n;
  }
  return _f64[0];
}

/**
 * Exact next representable IEEE-754 Float64 strictly less than x.
 */
export function nextDown(x) {
  return -nextUp(-x);
}

/**
 * Shift x outward by k ULPs downward or upward (conservative guard for
 * transcendental functions whose FDLIBM/V8 accuracy is within 1 ULP).
 */
export function nDown(x, ulps = 2) {
  let v = x;
  for (let i = 0; i < ulps; i++) v = nextDown(v);
  return v;
}

export function nUp(x, ulps = 2) {
  let v = x;
  for (let i = 0; i < ulps; i++) v = nextUp(v);
  return v;
}

// ============================================================================
// 2. OUTWARD-ROUNDED REAL INTERVAL ARITHMETIC: [lo, hi]
// ============================================================================

export function iv(lo, hi = lo) {
  if (lo > hi) throw new Error(`Invalid interval: [${lo}, ${hi}]`);
  return [lo, hi];
}

export function ivFromFloat(x, ulps = 0) {
  return ulps === 0 ? [x, x] : [nDown(x, ulps), nUp(x, ulps)];
}

export function ivFromRational(num, den) {
  const q = num / den;
  if (Number.isInteger(q) && Math.abs(num) < 9007199254740991) return [q, q];
  return [nextDown(q), nextUp(q)];
}

export function ivWidth(a) { return a[1] - a[0]; }
export function ivMid(a) { return 0.5 * (a[0] + a[1]); }
export function ivContains(a, x) { return a[0] <= x && x <= a[1]; }
export function ivContainsZero(a) { return a[0] <= 0 && a[1] >= 0; }
export function ivMaxAbs(a) { return Math.max(Math.abs(a[0]), Math.abs(a[1])); }
export function ivMinAbs(a) {
  if (a[0] <= 0 && a[1] >= 0) return 0;
  return Math.min(Math.abs(a[0]), Math.abs(a[1]));
}

export function ivNeg(a) { return [-a[1], -a[0]]; }

export function ivAdd(a, b) {
  return [nextDown(a[0] + b[0]), nextUp(a[1] + b[1])];
}

export function ivSub(a, b) {
  return [nextDown(a[0] - b[1]), nextUp(a[1] - b[0])];
}

export function ivMul(a, b) {
  const p1 = a[0] * b[0];
  const p2 = a[0] * b[1];
  const p3 = a[1] * b[0];
  const p4 = a[1] * b[1];
  return [
    nextDown(Math.min(p1, p2, p3, p4)),
    nextUp(Math.max(p1, p2, p3, p4))
  ];
}

export function ivSqr(a) {
  if (a[0] >= 0) return [nextDown(a[0] * a[0]), nextUp(a[1] * a[1])];
  if (a[1] <= 0) return [nextDown(a[1] * a[1]), nextUp(a[0] * a[0])];
  const m = Math.max(-a[0], a[1]);
  return [0, nextUp(m * m)];
}

export function ivDiv(a, b) {
  if (b[0] <= 0 && b[1] >= 0) {
    throw new Error(`Interval division by interval containing zero: [${b[0]}, ${b[1]}]`);
  }
  const invB = [nextDown(1 / b[1]), nextUp(1 / b[0])];
  return ivMul(a, invB);
}

export function ivSqrt(a) {
  if (a[1] < 0) throw new Error(`Interval sqrt of negative interval: [${a[0]}, ${a[1]}]`);
  const lo = a[0] <= 0 ? 0 : nextDown(Math.sqrt(a[0]));
  const hi = nextUp(Math.sqrt(a[1]));
  return [Math.max(0, lo), hi];
}

export function ivExp(a) {
  return [Math.max(0, nDown(Math.exp(a[0]), 2)), nUp(Math.exp(a[1]), 2)];
}

export function ivLog(a) {
  if (a[0] <= 0) throw new Error(`Interval log of non-positive interval: [${a[0]}, ${a[1]}]`);
  return [nDown(Math.log(a[0]), 2), nUp(Math.log(a[1]), 2)];
}

export function ivAtan(a) {
  return [nDown(Math.atan(a[0]), 2), nUp(Math.atan(a[1]), 2)];
}

// Certified constant enclosures (2-ULP conservative outward brackets)
export const IV_PI = ivFromFloat(Math.PI, 2);
export const IV_TWO_PI = ivFromFloat(2 * Math.PI, 2);
export const IV_HALF_PI = ivFromFloat(0.5 * Math.PI, 2);
export const IV_LOG_PI = ivLog(IV_PI);

/**
 * Rigorous interval enclosure for cos([a, b]) including exact critical-point checks
 * at even multiples of pi (+1) and odd multiples of pi (-1).
 */
export function ivCos(a) {
  const [x0, x1] = a;
  if (x1 - x0 >= 2 * Math.PI) return [-1, 1];

  const c0Lo = nDown(Math.cos(x0), 2);
  const c0Hi = nUp(Math.cos(x0), 2);
  const c1Lo = nDown(Math.cos(x1), 2);
  const c1Hi = nUp(Math.cos(x1), 2);

  let lo = Math.min(c0Lo, c1Lo);
  let hi = Math.max(c0Hi, c1Hi);

  // Check if any 2*pi*k lies in [x0, x1] (maximum +1)
  const kMaxLo = Math.ceil(nDown(x0 / IV_TWO_PI[1], 2));
  const kMaxHi = Math.floor(nUp(x1 / IV_TWO_PI[0], 2));
  if (kMaxLo <= kMaxHi) hi = 1;

  // Check if any (2k + 1)*pi lies in [x0, x1] (minimum -1)
  const kMinLo = Math.ceil(nDown((x0 - IV_PI[1]) / IV_TWO_PI[1], 2));
  const kMinHi = Math.floor(nUp((x1 - IV_PI[0]) / IV_TWO_PI[0], 2));
  if (kMinLo <= kMinHi) lo = -1;

  return [Math.max(-1, lo), Math.min(1, hi)];
}

/**
 * Rigorous interval enclosure for sin([a, b]) via exact shift sin(x) = cos(x - pi/2).
 */
export function ivSin(a) {
  return ivCos(ivSub(a, IV_HALF_PI));
}

export function ivCosh(a) {
  const ePos = ivExp(a);
  const eNeg = ivExp(ivNeg(a));
  return ivMul([0.5, 0.5], ivAdd(ePos, eNeg));
}

export function ivSinh(a) {
  const ePos = ivExp(a);
  const eNeg = ivExp(ivNeg(a));
  return ivMul([0.5, 0.5], ivSub(ePos, eNeg));
}

// ============================================================================
// 3. COMPLEX INTERVAL ARITHMETIC
// ============================================================================

export function civ(re, im = [0, 0]) { return { re, im }; }
export function civAdd(a, b) { return { re: ivAdd(a.re, b.re), im: ivAdd(a.im, b.im) }; }
export function civSub(a, b) { return { re: ivSub(a.re, b.re), im: ivSub(a.im, b.im) }; }
export function civMul(a, b) {
  return {
    re: ivSub(ivMul(a.re, b.re), ivMul(a.im, b.im)),
    im: ivAdd(ivMul(a.re, b.im), ivMul(a.im, b.re))
  };
}
export function civScaleReal(a, rIv) {
  return { re: ivMul(a.re, rIv), im: ivMul(a.im, rIv) };
}
export function civDiv(a, b) {
  const denom = ivAdd(ivSqr(b.re), ivSqr(b.im));
  const numRe = ivAdd(ivMul(a.re, b.re), ivMul(a.im, b.im));
  const numIm = ivSub(ivMul(a.im, b.re), ivMul(a.re, b.im));
  return { re: ivDiv(numRe, denom), im: ivDiv(numIm, denom) };
}
export function civPowRealBase(baseIv, sCiv) {
  // base^s = exp(s * ln(base))
  const lb = ivLog(baseIv);
  const mag = ivExp(ivMul(sCiv.re, lb));
  const ang = ivMul(sCiv.im, lb);
  return { re: ivMul(mag, ivCos(ang)), im: ivMul(mag, ivSin(ang)) };
}
export function civAbsUpper(z) {
  const r2 = ivAdd(ivSqr(z.re), ivSqr(z.im));
  return ivSqrt(r2)[1];
}
export function civAbsLower(z) {
  const r2 = ivAdd(ivSqr(z.re), ivSqr(z.im));
  return ivSqrt(r2)[0];
}

// ============================================================================
// 4. CERTIFIED RIEMANN-SIEGEL THETA(t) (EXACT BINET-STIRLING + SHIFT m = 8)
// ============================================================================

// Exact rational Bernoulli numbers B_{2k} for k = 1..8
const BERNOULLI_NUM = [0, 1, -1, 1, -1, 5, -691, 7, -3617];
const BERNOULLI_DEN = [1, 6, 30, 42, 30, 66, 2730, 6, 510];
const FACT_2K = [1, 2, 24, 720, 40320, 3628800, 479001600, 87178291200, 20922789888000];

const IV_BERNOULLI_OVER_2K_2KM1 = [null];
for (let k = 1; k <= 5; k++) {
  IV_BERNOULLI_OVER_2K_2KM1.push(
    ivFromRational(BERNOULLI_NUM[k], BERNOULLI_DEN[k] * 2 * k * (2 * k - 1))
  );
}

const IV_BERNOULLI_OVER_FACT2K = [null];
for (let k = 1; k <= 8; k++) {
  IV_BERNOULLI_OVER_FACT2K.push(
    ivFromRational(BERNOULLI_NUM[k], BERNOULLI_DEN[k] * FACT_2K[k])
  );
}

/**
 * Rigorous interval enclosure of Riemann-Siegel theta(t) = Im(log Gamma(1/4 + it/2)) - (t/2) log(pi)
 * for any positive interval tIv = [tLo, tHi] with tLo > 0.
 *
 * Proof method (zero uncertified Lanczos constants):
 *   1. Shift z = 1/4 + i t/2 by m = 8 to z_8 = 8.25 + i t/2 via exact functional equation:
 *        Im log Gamma(1/4 + it/2) = Im log Gamma(8.25 + it/2) - sum_{j=0}^7 atan((t/2) / (j + 1/4)).
 *   2. Expand log Gamma(z_8) via Binet-Stirling through K = 5 (B_{10}).
 *   3. Bound |R_5(z_8)| rigorously via Whittaker-Watson / Stieltjes theorem (DLMF 5.11.9):
 *        |R_5(z_8)| <= (|B_{12}| / (12 * 11 * |z_8|^11)) * sec^{12}(arg(z_8)/2)
 *                   <= (691/2730) * 64 / (132 * |z_8|_min^{11})  (since arg(z_8) in (0, pi/2)).
 */
export function ivRiemannSiegelTheta(tIv) {
  if (tIv[0] <= 0) throw new Error("ivRiemannSiegelTheta requires t > 0");
  const halfT = ivMul([0.5, 0.5], tIv);

  // Shifted argument z_8 = 8.25 + i (t/2)
  const x8 = [8.25, 8.25];
  const z8 = civ(x8, halfT);

  // log(z_8) = (1/2) log(x8^2 + y^2) + i atan(y / x8)
  const r2 = ivAdd(ivSqr(x8), ivSqr(halfT));
  const logR = ivMul([0.5, 0.5], ivLog(r2));
  const argZ8 = ivAtan(ivDiv(halfT, x8));

  // Im((z_8 - 1/2) log(z_8) - z_8) = (x8 - 0.5)*arg(z_8) + y*log(|z_8|) - y
  let imLg8 = ivSub(
    ivAdd(ivMul([7.75, 7.75], argZ8), ivMul(halfT, logR)),
    halfT
  );

  // Add Binet-Stirling series: sum_{k=1}^5 (B_{2k} / (2k(2k-1))) * Im(z_8^{-(2k-1)})
  const invZ = civDiv(civ([1, 1], [0, 0]), z8);
  const invZ2 = civMul(invZ, invZ);
  let powInv = invZ;
  for (let k = 1; k <= 5; k++) {
    imLg8 = ivAdd(imLg8, ivMul(IV_BERNOULLI_OVER_2K_2KM1[k], powInv.im));
    if (k < 5) powInv = civMul(powInv, invZ2);
  }

  // Exact Stieltjes-Whittaker-Watson remainder bound (K = 5 => 2K+2 = 12)
  const minAbsZ8 = ivSqrt(r2)[0];
  const pow11Lo = nDown(Math.pow(minAbsZ8, 11), 4);
  const remBound = nUp(((691 / 2730) * 64) / (132 * pow11Lo), 4);
  imLg8 = ivAdd(imLg8, [-remBound, remBound]);

  // Subtract exact Gamma recurrence phase shifts sum_{j=0}^7 atan((t/2)/(j + 1/4))
  let shiftPhase = [0, 0];
  for (let j = 0; j < 8; j++) {
    const a = j + 0.25;
    shiftPhase = ivAdd(shiftPhase, ivAtan(ivDiv(halfT, [a, a])));
  }

  const imLogGamma = ivSub(imLg8, shiftPhase);
  const theta = ivSub(imLogGamma, ivMul(halfT, IV_LOG_PI));
  return { theta, remainderBound: remBound };
}

// ============================================================================
// 5. CERTIFIED EULER-MACLAURIN ZETA(s) & HARDY Z(t)
// ============================================================================

/**
 * Rigorous interval enclosure for Riemann zeta(s) at complex interval s = sigmaIv + i tIv
 * (requires sigmaIv[0] + 2*M > 0 and 1 not in s).
 *
 * Exact Euler-Maclaurin remainder theorem (periodic Bernoulli polynomial bound):
 *   |R_{N,M}(s)| <= (2 * zeta(2M+1) / (2 pi)^{2M+1})
 *                   * (prod_{r=0}^{2M} |s + r|_max) / ((sigma_min + 2M) * N^{sigma_min + 2M}).
 * For M >= 4, 2*zeta(2M+1) <= 2*zeta(9) < 2.005 (for M < 4, 2*zeta(3) < 2.405).
 */
export function ivZetaEulerMaclaurin(sigmaIv, tIv, N = null, M = 8) {
  const sCiv = civ(sigmaIv, tIv);
  const tAbsMax = ivMaxAbs(tIv);
  const cutoffN = N ?? Math.max(24, Math.ceil(18 + 0.62 * tAbsMax));

  // 1. Direct finite sum: sum_{n=1}^{N-1} n^{-s}
  const negS = civ(ivNeg(sigmaIv), ivNeg(tIv));
  let sum = civ([1, 1], [0, 0]);
  for (let n = 2; n < cutoffN; n++) {
    sum = civAdd(sum, civPowRealBase([n, n], negS));
  }

  // 2. Integral term: N^{1-s} / (s - 1)
  const nIv = [cutoffN, cutoffN];
  const nPowNegS = civPowRealBase(nIv, negS);
  const sm1 = civ(ivSub(sigmaIv, [1, 1]), tIv);
  const intTerm = civDiv(civScaleReal(nPowNegS, nIv), sm1);
  sum = civAdd(sum, intTerm);

  // 3. Trapezoidal term: (1/2) N^{-s}
  sum = civAdd(sum, civScaleReal(nPowNegS, [0.5, 0.5]));

  // 4. Bernoulli asymptotic terms k = 1..M
  const invN = ivDiv([1, 1], nIv);
  const invN2 = ivMul(invN, invN);
  let poch = civMul(sCiv, civScaleReal(nPowNegS, invN));
  for (let k = 1; k <= M; k++) {
    sum = civAdd(sum, civScaleReal(poch, IV_BERNOULLI_OVER_FACT2K[k]));
    if (k < M) {
      const f1 = civ(ivAdd(sigmaIv, [2 * k - 1, 2 * k - 1]), tIv);
      const f2 = civ(ivAdd(sigmaIv, [2 * k, 2 * k]), tIv);
      poch = civScaleReal(civMul(poch, civMul(f1, f2)), invN2);
    }
  }

  // 5. Provable Euler-Maclaurin remainder bound
  const twoZetaFactor = M >= 4 ? 2.005 : 2.405;
  const sigmaMin = sigmaIv[0];
  const denomExp = sigmaMin + 2 * M;
  if (denomExp <= 0) {
    throw new Error(`Euler-Maclaurin requires sigma_min + 2M > 0, got ${denomExp}`);
  }
  // Compute upper bound on prod_{r=0}^{2M} (|s + r| / (2 pi)) / N^{...} in log space to avoid overflow
  let logProd = 0;
  const twoPiLo = IV_TWO_PI[0];
  for (let r = 0; r <= 2 * M; r++) {
    const sr = civ(ivAdd(sigmaIv, [r, r]), tIv);
    const absUp = civAbsUpper(sr);
    logProd = nUp(logProd + nUp(Math.log(absUp / twoPiLo), 2), 2);
  }
  const logNLo = nDown(Math.log(cutoffN), 2);
  const logRem = nUp(
    nUp(Math.log(twoZetaFactor / denomExp), 2) + logProd - nDown(denomExp * logNLo, 2),
    4
  );
  const remBound = nUp(Math.exp(logRem), 4);

  return {
    re: ivAdd(sum.re, [-remBound, remBound]),
    im: ivAdd(sum.im, [-remBound, remBound]),
    remainderBound: remBound,
    N: cutoffN,
    M
  };
}

/**
 * Rigorous interval enclosure for Hardy Z(t) = Re(e^{i theta(t)} zeta(1/2 + i t)).
 * Also returns `imagPart`, which mathematically equals 0 (and must strictly contain 0).
 */
export function ivHardyZ(tIv, N = null, M = 8) {
  const z = ivZetaEulerMaclaurin([0.5, 0.5], tIv, N, M);
  const { theta, remainderBound: thetaRem } = ivRiemannSiegelTheta(tIv);
  const c = ivCos(theta);
  const s = ivSin(theta);
  const zVal = ivSub(ivMul(z.re, c), ivMul(z.im, s));
  const imagPart = ivAdd(ivMul(z.re, s), ivMul(z.im, c));
  return {
    zVal,
    imagPart,
    theta,
    zeta: z,
    thetaRem,
    zetaRem: z.remainderBound
  };
}

// ============================================================================
// 6. CERTIFIED COMPACT-DOMAIN RH PROOF (BACKLUND-TURING ARGUMENT PRINCIPLE)
// ============================================================================

/**
 * Rigorously enclose S(T0) = (1/pi) * arg zeta(1/2 + i T0) by tracking the
 * continuous branch of arg zeta(sigma + i T0) along the ENTIRE horizontal ray
 * sigma in [1/2, +infty):
 *
 *   - For sigma >= 2.5: |zeta(sigma + i T0) - 1| <= zeta(2.5) - 1 < 0.3415 < 1,
 *     so Re(zeta) > 0.6585 > 0 everywhere on [2.5, +infty) and the continuous
 *     argument at sigma = 2.5 is PROVABLY the principal value atan2(Im, Re) in (-pi/2, pi/2).
 *   - On [1/2, 2.5]: adaptive interval subdivision evaluates B_k = zeta([s_k, s_{k+1}] + i T0)
 *     and proves on EVERY subinterval that:
 *       (a) 0 is strictly outside B_k, AND
 *       (b) the entire box B_k lies strictly in the open half-plane { w : Re(w * conj(u_k)) > 0 }
 *           centered at the unit direction u_k of the previous endpoint!
 *     This guarantees zero branch cuts are crossed and bounds arg zeta(1/2 + i T0)
 *     to < 1e-6 radians (and also flags if Re(zeta) > 0 on the entire ray, giving
 *     the immediate one-line bound |S(T0)| < 1/2!).
 */
export function certifyHorizontalRaySOfT(T0, initSteps = 48) {
  const tIv = [T0, T0];
  // 1. Certify starting point at sigma = 2.5 (inside |w - 1| <= 0.3415 => Re(w) > 0.6585)
  const startZ = ivZetaEulerMaclaurin([2.5, 2.5], tIv);
  if (startZ.re[0] <= 0) {
    throw new Error(`Expected Re(zeta(2.5 + i*${T0})) > 0, got [${startZ.re[0]}, ${startZ.re[1]}]`);
  }
  const startAngle = ivAtan(ivDiv(startZ.im, startZ.re));

  // Build adaptive queue of subintervals from 2.5 down to 0.5
  const segments = [];
  const step = 2.0 / initSteps;
  for (let i = 0; i < initSteps; i++) {
    const hi = 2.5 - i * step;
    const lo = i === initSteps - 1 ? 0.5 : 2.5 - (i + 1) * step;
    segments.push([lo, hi]);
  }

  let currentAngle = startAngle;
  let allReStrictlyPositive = startZ.re[0] > 0;
  let minReOnRay = startZ.re[0];
  let subintervalsChecked = 0;
  let maxDepthUsed = 0;

  // Helper: certify one segment [lo, hi] starting from known point-angle at hi
  function processSegment(lo, hi, depth) {
    if (depth > 14) {
      throw new Error(`Ray subdivision exceeded max depth at [${lo}, ${hi}] for T0=${T0}`);
    }
    if (depth > maxDepthUsed) maxDepthUsed = depth;

    const box = ivZetaEulerMaclaurin([lo, hi], tIv);
    const ptLo = ivZetaEulerMaclaurin([lo, lo], tIv);

    // Direction unit vector from midpoint of currentAngle
    const angMid = ivMid(currentAngle);
    const ux = ivCos([angMid, angMid]);
    const uy = ivSin([angMid, angMid]);

    // Rotate box into frame of currentAngle:
    //   rotRe = box.re * cos(angMid) + box.im * sin(angMid)
    //   rotIm = -box.re * sin(angMid) + box.im * cos(angMid)
    const rotBoxRe = ivAdd(ivMul(box.re, ux), ivMul(box.im, uy));
    if (rotBoxRe[0] > 0) {
      // Certified! Entire segment stays strictly in open half-plane around angMid =>
      // no branch jump is mathematically possible on [lo, hi]!
      subintervalsChecked++;
      if (box.re[0] <= 0) allReStrictlyPositive = false;
      if (box.re[0] < minReOnRay) minReOnRay = box.re[0];

      // Update exact certified angle at endpoint `lo` via rotated principal atan
      const rotLoRe = ivAdd(ivMul(ptLo.re, ux), ivMul(ptLo.im, uy));
      const rotLoIm = ivSub(ivMul(ptLo.im, ux), ivMul(ptLo.re, uy));
      if (rotLoRe[0] <= 0) {
        // Subdivide if endpoint drifted too far from frame
        const mid = 0.5 * (lo + hi);
        processSegment(mid, hi, depth + 1);
        processSegment(lo, mid, depth + 1);
        return;
      }
      const deltaAng = ivAtan(ivDiv(rotLoIm, rotLoRe));
      currentAngle = ivAdd([angMid, angMid], deltaAng);
      return;
    }

    // Box too wide or turns > pi/2: subdivide [lo, hi] -> [mid, hi] then [lo, mid]
    const mid = 0.5 * (lo + hi);
    processSegment(mid, hi, depth + 1);
    processSegment(lo, mid, depth + 1);
  }

  for (const [lo, hi] of segments) {
    processSegment(lo, hi, 0);
  }

  const sOfT = ivDiv(currentAngle, IV_PI);
  return {
    T0,
    sOfT,
    argZeta: currentAngle,
    allReStrictlyPositive,
    minReOnRay,
    subintervalsChecked,
    maxDepthUsed,
    tailBoundProof: "For all sigma >= 2.5, |zeta(sigma+iT)-1| <= zeta(2.5)-1 < 0.3415 < 1 => Re(zeta) > 0.6585 > 0."
  };
}

/**
 * Certified Compact-Domain RH Proof on 0 < Im(s) <= T0:
 *   1. Proposes candidate sign-change grid points via fast float Hardy Z(t) (witness search).
 *   2. Verifies EVERY grid point with rigorous directed-rounding interval arithmetic
 *      `ivHardyZ([t_j, t_j])`, confirming strict non-zero intervals with alternating signs
 *      (Intermediate Value Theorem => >= K distinct simple critical-line zeros).
 *   3. Refines each zero bracket via rigorous interval bisection to width < tol.
 *   4. Certifies S(T0) via horizontal-ray interval winding (`certifyHorizontalRaySOfT`)
 *      and theta(T0) via Binet-Stirling interval enclosure (`ivRiemannSiegelTheta`),
 *      computing N(T0) = theta(T0)/pi + 1 + S(T0) in interval arithmetic.
 *   5. Proves ceil(N_lo) === floor(N_hi) === K => 100% of zeros in (0, T0] are simple
 *      and strictly on Re(s) = 1/2, with ZERO missed zeros!
 */
export function certifyRHOnCompactStrip(T0 = 100.5, bracketTol = 1e-9) {
  // Phase 1: Witness search (float64 proposal of alternating sign points on [10, T0])
  const witnessPoints = [10.0];
  let prevT = 10.0;
  let prevZ = hardyZ(prevT);
  let lastSign = prevZ >= 0 ? 1 : -1;

  let t = 10.0;
  while (t < T0) {
    const meanSp = (2 * Math.PI) / Math.max(1.0, Math.log(Math.max(12, t) / (2 * Math.PI)));
    const dt = Math.min(0.22, meanSp / 8);
    const tNext = Math.min(T0, t + dt);
    const zNext = hardyZ(tNext);
    const signNext = zNext >= 0 ? 1 : -1;
    if (signNext !== lastSign && Math.abs(zNext) > 0.02) {
      witnessPoints.push(tNext);
      lastSign = signNext;
    }
    t = tNext;
  }
  if (witnessPoints[witnessPoints.length - 1] < T0) {
    const zEnd = hardyZ(T0);
    if ((zEnd >= 0 ? 1 : -1) !== lastSign) {
      witnessPoints.push(T0);
    }
  }

  // Phase 2: Rigorous interval verification of every witness point
  const verifiedGrid = [];
  let maxImagAbsResidual = 0;
  let maxZetaRem = 0;
  for (let i = 0; i < witnessPoints.length; i++) {
    const tp = witnessPoints[i];
    const evalRes = ivHardyZ([tp, tp]);
    const [zLo, zHi] = evalRes.zVal;
    if (zLo <= 0 && zHi >= 0) {
      throw new Error(`Witness point t=${tp} failed strict non-zero interval check: [${zLo}, ${zHi}]`);
    }
    if (!ivContainsZero(evalRes.imagPart)) {
      throw new Error(`Hardy Z imaginary consistency check failed at t=${tp}`);
    }
    maxImagAbsResidual = Math.max(maxImagAbsResidual, ivMaxAbs(evalRes.imagPart));
    maxZetaRem = Math.max(maxZetaRem, evalRes.zetaRem);
    const sign = zLo > 0 ? 1 : -1;
    if (i > 0 && sign === verifiedGrid[i - 1].sign) {
      throw new Error(`Non-alternating certified sign at index ${i} (t=${tp})`);
    }
    verifiedGrid.push({ t: tp, sign, zInterval: evalRes.zVal });
  }

  // Phase 3: Rigorous interval bisection on each bracket to narrow [gamma_lo, gamma_hi]
  const certifiedZeros = [];
  let maxBracketWidth = 0;
  for (let i = 0; i + 1 < verifiedGrid.length; i++) {
    let a = verifiedGrid[i].t;
    let b = verifiedGrid[i + 1].t;
    let signA = verifiedGrid[i].sign;
    let signB = verifiedGrid[i + 1].sign;

    for (let it = 0; it < 44; it++) {
      if (b - a <= bracketTol) break;
      const mid = 0.5 * (a + b);
      const midEval = ivHardyZ([mid, mid]);
      const [mLo, mHi] = midEval.zVal;
      if (mLo > 0) {
        if (signA > 0) a = mid;
        else b = mid;
      } else if (mHi < 0) {
        if (signA < 0) a = mid;
        else b = mid;
      } else {
        // Interval contains zero — cannot shrink further without higher precision
        break;
      }
    }
    const width = b - a;
    if (width > maxBracketWidth) maxBracketWidth = width;
    certifiedZeros.push({
      index: i + 1,
      gammaLo: a,
      gammaHi: b,
      gammaMid: 0.5 * (a + b),
      width,
      signA,
      signB
    });
  }

  // Phase 4: Certified Backlund Argument Principle N(T0) = theta(T0)/pi + 1 + S(T0)
  const { theta: thetaT0, remainderBound: thetaT0Rem } = ivRiemannSiegelTheta([T0, T0]);
  const rayCert = certifyHorizontalRaySOfT(T0);
  const mainTerm = ivAdd(ivDiv(thetaT0, IV_PI), [1, 1]);
  const nOfTInterval = ivAdd(mainTerm, rayCert.sOfT);

  const nLowerInt = Math.ceil(nOfTInterval[0]);
  const nUpperInt = Math.floor(nOfTInterval[1]);
  const exactZeroCountCertified = nLowerInt === nUpperInt;
  const certifiedTotalZeros = exactZeroCountCertified ? nLowerInt : -1;
  const allSimpleAndOnLineCertified =
    exactZeroCountCertified && certifiedTotalZeros === certifiedZeros.length;

  return {
    T0,
    certifiedSignChangeCount: certifiedZeros.length,
    certifiedTotalZeros,
    exactZeroCountCertified,
    allSimpleAndOnLineCertified,
    thetaOverPiPlus1: mainTerm,
    sOfTInterval: rayCert.sOfT,
    nOfTInterval,
    rayAllReStrictlyPositive: rayCert.allReStrictlyPositive,
    rayMinRe: rayCert.minReOnRay,
    raySubintervalsChecked: rayCert.subintervalsChecked,
    maxBracketWidth,
    maxImagAbsResidual,
    maxZetaRem,
    thetaT0Rem,
    certifiedZeros
  };
}

// ============================================================================
// 7. INTERVAL 2ND-ORDER TAYLOR JETS & CERTIFIED WEIL MATRIX ENCLOSURE M_W(L, N)
// ============================================================================

// A 2nd-order interval jet is { v: Interval, d1: Interval, d2: Interval }
// representing f(x), f'(x), f''(x) uniformly over an interval x in [a, b].
function jetConst(cIv) { return { v: cIv, d1: [0, 0], d2: [0, 0] }; }
function jetVar(xIv) { return { v: xIv, d1: [1, 1], d2: [0, 0] }; }
function jetAdd(a, b) {
  return { v: ivAdd(a.v, b.v), d1: ivAdd(a.d1, b.d1), d2: ivAdd(a.d2, b.d2) };
}
function jetSub(a, b) {
  return { v: ivSub(a.v, b.v), d1: ivSub(a.d1, b.d1), d2: ivSub(a.d2, b.d2) };
}
function jetScale(a, cIv) {
  return { v: ivMul(a.v, cIv), d1: ivMul(a.d1, cIv), d2: ivMul(a.d2, cIv) };
}
function jetMul(a, b) {
  const v = ivMul(a.v, b.v);
  const d1 = ivAdd(ivMul(a.d1, b.v), ivMul(a.v, b.d1));
  const d2 = ivAdd(
    ivAdd(ivMul(a.d2, b.v), ivMul([2, 2], ivMul(a.d1, b.d1))),
    ivMul(a.v, b.d2)
  );
  return { v, d1, d2 };
}
function jetDiv(a, b) {
  // q = a / b => q' = (a' - q b') / b, q'' = (a'' - 2 q' b' - q b'') / b
  const v = ivDiv(a.v, b.v);
  const d1 = ivDiv(ivSub(a.d1, ivMul(v, b.d1)), b.v);
  const d2 = ivDiv(
    ivSub(ivSub(a.d2, ivMul([2, 2], ivMul(d1, b.d1))), ivMul(v, b.d2)),
    b.v
  );
  return { v, d1, d2 };
}
function jetExp(a) {
  const ev = ivExp(a.v);
  const d1 = ivMul(ev, a.d1);
  const d2 = ivMul(ev, ivAdd(a.d2, ivSqr(a.d1)));
  return { v: ev, d1, d2 };
}
function jetCos(a) {
  const c = ivCos(a.v);
  const s = ivSin(a.v);
  const d1 = ivMul(ivNeg(s), a.d1);
  const d2 = ivSub(ivMul(ivNeg(s), a.d2), ivMul(c, ivSqr(a.d1)));
  return { v: c, d1, d2 };
}
function jetSin(a) {
  const c = ivCos(a.v);
  const s = ivSin(a.v);
  const d1 = ivMul(c, a.d1);
  const d2 = ivSub(ivMul(c, a.d2), ivMul(s, ivSqr(a.d1)));
  return { v: s, d1, d2 };
}

function ivOmegaK(k, LIv) {
  return ivDiv(ivMul([k + 0.5, k + 0.5], IV_PI), LIv);
}

/**
 * Interval jet for exact autocorrelation g_{jk}(x) on x in [0, 2L].
 */
function jetBasisAutocorrelation(j, k, LIv, xJet) {
  const wj = ivOmegaK(j, LIv);
  const wk = ivOmegaK(k, LIv);
  const twoL = ivMul([2, 2], LIv);
  if (j === k) {
    // (1 - x/(2L)) * cos(wj x) + sin(wj x) / (2 wj L)
    const lin = jetSub(jetConst([1, 1]), jetScale(xJet, ivDiv([1, 1], twoL)));
    const wx = jetScale(xJet, wj);
    const term1 = jetMul(lin, jetCos(wx));
    const term2 = jetScale(jetSin(wx), ivDiv([1, 1], ivMul(wj, twoL)));
    return jetAdd(term1, term2);
  }
  const dm = ivSub(wj, wk);
  const dp = ivAdd(wj, wk);
  // a = x - L, b = L
  // t1 = (sin(dm*L + wk*x) - sin(dm*(x-L) + wk*x)) / dm = (sin(dm*L + wk*x) - sin(wj*x - dm*L)) / dm
  // t2 = (sin(dp*L - wk*x) - sin(dp*(x-L) - wk*x)) / dp = (sin(dp*L - wk*x) - sin(wj*x - dp*L)) / dp
  const dmL = ivMul(dm, LIv);
  const dpL = ivMul(dp, LIv);
  const wjX = jetScale(xJet, wj);
  const wkX = jetScale(xJet, wk);

  const s1a = jetSin(jetAdd(jetConst(dmL), wkX));
  const s1b = jetSin(jetSub(wjX, jetConst(dmL)));
  const t1 = jetScale(jetSub(s1a, s1b), ivDiv([1, 1], dm));

  const s2a = jetSin(jetSub(jetConst(dpL), wkX));
  const s2b = jetSin(jetSub(wjX, jetConst(dpL)));
  const t2 = jetScale(jetSub(s2a, s2b), ivDiv([1, 1], dp));

  return jetScale(jetAdd(t1, t2), ivDiv([1, 1], twoL));
}

/**
 * Interval evaluation of basis autocorrelation g_{jk}(x) (scalar interval).
 */
export function ivBasisAutocorrelation(j, k, LIv, xIv) {
  return jetBasisAutocorrelation(j, k, LIv, jetVar(xIv)).v;
}

/**
 * Interval evaluation of basis Laplace transform F_k(1/2 + delta + i t).
 */
export function ivBasisLaplaceComplex(k, LIv, deltaIv, tIv) {
  const w = ivOmegaK(k, LIv);
  const sgn = k % 2 === 0 ? [1, 1] : [-1, -1];
  const tL = ivMul(tIv, LIv);
  const dL = ivMul(deltaIv, LIv);
  const cr = ivMul(ivCos(tL), ivCosh(dL));
  const ci = ivMul(ivSin(tL), ivSinh(dL));
  const dr = ivAdd(ivSub(ivSqr(w), ivSqr(tIv)), ivSqr(deltaIv));
  const di = ivMul([2, 2], ivMul(tIv, deltaIv));
  const d2 = ivAdd(ivSqr(dr), ivSqr(di));
  const fac = ivDiv(ivMul(ivMul([2, 2], sgn), w), ivSqrt(LIv));
  return {
    re: ivDiv(ivMul(fac, ivAdd(ivMul(cr, dr), ivMul(ci, di))), d2),
    im: ivDiv(ivMul(fac, ivSub(ivMul(ci, dr), ivMul(cr, di))), d2)
  };
}

/**
 * Rigorous interval enclosure for exponential integral E_1(z) = int_z^infty (e^{-u}/u) du
 * for z >= 1.5 via midpoint+2nd-deriv on [z, 18] plus exact tail 0 < int_{18}^infty < e^{-18}/18.
 */
export function ivExpIntE1(zIv, nPanels = 32) {
  const zLo = zIv[0];
  const zHi = zIv[1];
  // E_1 is strictly decreasing, so E_1([zLo, zHi]) subset [E_1(zHi), E_1(zLo)]
  function enclosePoint(z0) {
    const cap = Math.max(z0 + 12, 18);
    const h = (cap - z0) / nPanels;
    let total = [0, 0];
    for (let i = 0; i < nPanels; i++) {
      const a = z0 + i * h;
      const b = i === nPanels - 1 ? cap : z0 + (i + 1) * h;
      const m = 0.5 * (a + b);
      const widthIv = ivSub([b, b], [a, a]);
      const midVal = ivDiv(ivExp([-m, -m]), [m, m]);
      // For f(u) = e^{-u}/u, f''(u) = e^{-u} * (1/u + 2/u^2 + 2/u^3) > 0, strictly decreasing
      const uIv = [a, b];
      const invU = ivDiv([1, 1], uIv);
      const invU2 = ivSqr(invU);
      const invU3 = ivMul(invU2, invU);
      const f2 = ivMul(
        ivExp(ivNeg(uIv)),
        ivAdd(invU, ivAdd(ivMul([2, 2], invU2), ivMul([2, 2], invU3)))
      );
      const h3Over24 = ivDiv(ivMul(widthIv, ivSqr(widthIv)), [24, 24]);
      total = ivAdd(total, ivAdd(ivMul(widthIv, midVal), ivMul(h3Over24, f2)));
    }
    const tailHi = nUp(Math.exp(-cap) / cap, 4);
    return ivAdd(total, [0, tailHi]);
  }
  const eAtHi = enclosePoint(zHi);
  const eAtLo = enclosePoint(zLo);
  return [eAtHi[0], eAtLo[1]];
}

// Exact rational Bernoulli numbers B_k for k = 0..14 (B_1 = -1/2)
const FULL_BERNOULLI_NUM = [1, -1, 1, 0, -1, 0, 1, 0, -1, 0, 5, 0, -691, 0, 7];
const FULL_BERNOULLI_DEN = [1, 2, 6, 1, 30, 1, 42, 1, 30, 1, 66, 1, 2730, 1, 6];

// Precompute exact interval enclosures for B_n(3/4) / n! and 2^n * B_n(3/4) / n! for n = 0..14
const IV_BN34_2N_OVER_FACT = [];
const IV_H1_COEFF = [null]; // index n = 1..14 for h_1(x) = sum_{n>=1} [((-1)^n - B_n(3/4)) * 2^n / n!] x^{n-1}
{
  const binom = (n, k) => {
    let r = 1;
    for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i;
    return r;
  };
  let fact = 1;
  let pow2 = 1;
  for (let n = 0; n <= 14; n++) {
    if (n > 0) { fact *= n; pow2 *= 2; }
    // B_n(3/4) = sum_{k=0}^n C(n,k) B_k (3/4)^{n-k}
    let bnIv = [0, 0];
    for (let k = 0; k <= n; k++) {
      if (FULL_BERNOULLI_NUM[k] === 0) continue;
      const bkIv = ivFromRational(FULL_BERNOULLI_NUM[k], FULL_BERNOULLI_DEN[k]);
      const cIv = [binom(n, k), binom(n, k)];
      const aPow = ivFromRational(Math.pow(3, n - k), Math.pow(4, n - k));
      bnIv = ivAdd(bnIv, ivMul(ivMul(cIv, bkIv), aPow));
    }
    const scale = ivFromRational(pow2, fact);
    IV_BN34_2N_OVER_FACT.push(ivMul(bnIv, scale));
    if (n >= 1) {
      const signN = n % 2 === 0 ? [1, 1] : [-1, -1];
      IV_H1_COEFF.push(ivMul(ivSub(signN, bnIv), scale));
    }
  }
}

/**
 * Exact 2nd-order interval jet for entire function sinc(u) = sin(u)/u
 * using convergent power series on |u| <= 1.2 (error < 1e-13) and direct quotient for |u| > 1.2.
 */
function jetSinc(uJet) {
  if (ivMaxAbs(uJet.v) <= 1.2) {
    // sinc(u) = sum_{m=0}^8 (-1)^m u^{2m} / (2m+1)!
    const u2 = jetMul(uJet, uJet);
    let pow = jetConst([1, 1]);
    let res = jetConst([1, 1]);
    let fact = 1;
    for (let m = 1; m <= 8; m++) {
      fact *= (2 * m) * (2 * m + 1);
      pow = jetMul(pow, u2);
      const c = ivFromRational(m % 2 === 0 ? 1 : -1, fact);
      res = jetAdd(res, jetScale(pow, c));
    }
    // Tail remainder bound for m >= 9: |u|^{18}/19! < 1.2^18 / 19! < 2.2e-16 (and 2nd deriv < 1e-13)
    const uMax = ivMaxAbs(uJet.v);
    const r0 = nUp(Math.pow(uMax, 18) / 1.21645100408832e17, 4);
    const r1 = nUp((18 * Math.pow(uMax, 17)) / 1.21645100408832e17, 4);
    const r2 = nUp((18 * 17 * Math.pow(uMax, 16)) / 1.21645100408832e17, 4);
    // Chain rule conservative remainder on jet components
    const d1Max = ivMaxAbs(uJet.d1);
    const d2Max = ivMaxAbs(uJet.d2);
    const d2Err = nUp(r1 * d2Max + r2 * d1Max * d1Max, 4);
    return {
      v: ivAdd(res.v, [-r0, r0]),
      d1: ivAdd(res.d1, [-nUp(r1 * d1Max, 4), nUp(r1 * d1Max, 4)]),
      d2: ivAdd(res.d2, [-d2Err, d2Err])
    };
  }
  return jetDiv(jetSin(uJet), uJet);
}

/**
 * Exact 2nd-order interval jet for W(x) = 2 x e^{-x/2} / (1 - e^{-2x}) on x in [0, 0.5]:
 *   W(x) = sum_{n=0}^{14} B_n(3/4) (2x)^n / n! + R_{14}(x),
 * with exact Fourier bound |B_n(3/4)| <= 3.3 n! / (2 pi)^n => |R_{14}| < 4.5e-12 on [0, 0.5].
 */
function jetWeightW05(xJet) {
  let pow = jetConst([1, 1]);
  let res = jetConst(IV_BN34_2N_OVER_FACT[0]);
  for (let n = 1; n <= 14; n++) {
    pow = jetMul(pow, xJet);
    res = jetAdd(res, jetScale(pow, IV_BN34_2N_OVER_FACT[n]));
  }
  // Conservative remainder bounds on [0, 0.5] for v, d1, d2:
  //   sum_{n>=15} 3.3 * (0.5/pi)^n < 4.5e-12
  //   d/dx: sum_{n>=15} 3.3 * n * 2 * (0.5/pi)^{n-1} * (1/(2pi)) < 1.5e-10
  //   d^2/dx^2: < 5e-9
  return {
    v: ivAdd(res.v, [-5e-12, 5e-12]),
    d1: ivAdd(res.d1, [-2e-10, 2e-10]),
    d2: ivAdd(res.d2, [-6e-9, 6e-9])
  };
}

/**
 * Exact cancellation-free 2nd-order interval jet for (delta_{jk} - g_{jk}(x)) / x on x in [0, 0.5].
 */
function jetDeltaMinusGOverX(j, k, LIv, xJet) {
  const twoL = ivMul([2, 2], LIv);
  if (j === k) {
    const wj = ivOmegaK(j, LIv);
    const halfWjX = jetScale(xJet, ivMul([0.5, 0.5], wj));
    const wjX = jetScale(xJet, wj);
    // (1 - g_{jj}(x)) / x = wj * sin(wj x / 2) * sinc(wj x / 2) + (cos(wj x) - sinc(wj x)) / (2L)
    const part1 = jetScale(jetMul(jetSin(halfWjX), jetSinc(halfWjX)), wj);
    const part2 = jetScale(jetSub(jetCos(wjX), jetSinc(wjX)), ivDiv([1, 1], twoL));
    return jetAdd(part1, part2);
  }
  const wj = ivOmegaK(j, LIv);
  const wk = ivOmegaK(k, LIv);
  const dmHalf = ivMul([0.5, 0.5], ivSub(wj, wk));
  const dpHalf = ivMul([0.5, 0.5], ivAdd(wj, wk));
  const sgn = (j + k) % 2 === 0 ? [1, 1] : [-1, -1];
  const dmX = jetScale(xJet, dmHalf);
  const dpX = jetScale(xJet, dpHalf);
  // -g_{jk}(x) / x = ((-1)^{j+k} / (2L)) * [ cos(dp x / 2) sinc(dm x / 2) - cos(dm x / 2) sinc(dp x / 2) ]
  const t1 = jetMul(jetCos(dpX), jetSinc(dmX));
  const t2 = jetMul(jetCos(dmX), jetSinc(dpX));
  return jetScale(jetSub(t1, t2), ivDiv(sgn, twoL));
}

/**
 * Rigorous interval enclosure for the archimedean Weil integral:
 *   I_{jk}(L) = int_0^{2L} [ (e^{-2x}/x) delta_{jk} - (2 e^{-x/2} / (1 - e^{-2x})) g_{jk}(x) ] dx.
 *
 * Completely eliminates the removable singularity at x = 0 via:
 *   1. On [0, xSplit] (xSplit = min(0.5, 2L)):
 *      - Exact closed-form 14-term Bernoulli series for int_0^{xSplit} h_1(x) dx (diagonal, err < 1e-11).
 *      - Exact cancellation-free jet for W(x) * ((delta_{jk} - g_{jk}(x)) / x) integrated via
 *        Midpoint + 2nd-order Interval Taylor Jet.
 *   2. On [xSplit, 2L]: direct smooth Midpoint + 2nd-order Interval Taylor Jet.
 */
function ivArchimedeanWeilIntegral(j, k, LIv, nPanels = 64) {
  const isDiag = j === k;
  const A = 2 * LIv[0];
  const xSplit = Math.min(0.5, A);
  let total = [0, 0];

  // Part 1A (diagonal only): Exact closed-form integral of h_1(x) on [0, xSplit]
  if (isDiag) {
    let h1Int = [0, 0];
    let xPow = [1, 1];
    const xsIv = [xSplit, xSplit];
    for (let n = 1; n <= 14; n++) {
      xPow = ivMul(xPow, xsIv);
      h1Int = ivAdd(h1Int, ivDiv(ivMul(IV_H1_COEFF[n], xPow), [n, n]));
    }
    // Tail bound: |int_0^{0.5} sum_{n>=15} (1 + 3.3 n!/(2pi)^n) 2^n x^{n-1}/n! dx| < 3e-12
    total = ivAdd(total, ivAdd(h1Int, [-5e-12, 5e-12]));
  }

  // Part 1B: Smooth integral of W(x) * ((delta_{jk} - g_{jk}(x)) / x) on [0, xSplit]
  const nSmall = Math.max(12, Math.floor(nPanels / 3));
  const hSmall = xSplit / nSmall;
  for (let i = 0; i < nSmall; i++) {
    const a = i * hSmall;
    const b = i === nSmall - 1 ? xSplit : (i + 1) * hSmall;
    const m = 0.5 * (a + b);
    const widthIv = ivSub([b, b], [a, a]);

    const midJet = jetMul(jetWeightW05(jetVar([m, m])), jetDeltaMinusGOverX(j, k, LIv, jetVar([m, m])));
    const boxJet = jetMul(jetWeightW05(jetVar([a, b])), jetDeltaMinusGOverX(j, k, LIv, jetVar([a, b])));
    const h3Over24 = ivDiv(ivMul(widthIv, ivSqr(widthIv)), [24, 24]);
    total = ivAdd(total, ivAdd(ivMul(widthIv, midJet.v), ivMul(h3Over24, boxJet.d2)));
  }

  // Part 2: Smooth direct integral on [xSplit, 2L] (here x >= 0.5, zero singularity!)
  if (A > xSplit) {
    const nLarge = Math.max(24, nPanels);
    const hLarge = (A - xSplit) / nLarge;
    for (let i = 0; i < nLarge; i++) {
      const a = xSplit + i * hLarge;
      const b = i === nLarge - 1 ? A : xSplit + (i + 1) * hLarge;
      const m = 0.5 * (a + b);
      const widthIv = ivSub([b, b], [a, a]);

      function evalIntegrandJet(xIv) {
        const xJ = jetVar(xIv);
        const gJ = jetBasisAutocorrelation(j, k, LIv, xJ);
        const num2 = jetScale(jetExp(jetScale(xJ, [-0.5, -0.5])), [2, 2]);
        const den2 = jetSub(jetConst([1, 1]), jetExp(jetScale(xJ, [-2, -2])));
        const term2 = jetMul(jetDiv(num2, den2), gJ);
        if (!isDiag) return jetScale(term2, [-1, -1]);
        const term1 = jetDiv(jetExp(jetScale(xJ, [-2, -2])), xJ);
        return jetSub(term1, term2);
      }

      const midJet = evalIntegrandJet([m, m]);
      const boxJet = evalIntegrandJet([a, b]);
      const h3Over24 = ivDiv(ivMul(widthIv, ivSqr(widthIv)), [24, 24]);
      total = ivAdd(total, ivAdd(ivMul(widthIv, midJet.v), ivMul(h3Over24, boxJet.d2)));
    }
  }
  return total;
}

/**
 * Build a PROVABLY ENCLOSING symmetric interval matrix M_W(L, N) for the prime-only
 * restricted Weil quadratic form on L^2([-L, L]) (requires binary-exact float L).
 */
export function buildCertifiedWeilMatrixInterval(L, N, nPanels = 64) {
  const LIv = [L, L];
  const A = 2 * L;
  const maxN = Math.floor(Math.exp(A));
  const lam = vonMangoldtTable(Math.max(2, maxN));
  const e1Iv = ivExpIntE1([2 * A, 2 * A], 32);

  // Precompute prime-power logs & weights in interval arithmetic
  const primePowers = [];
  for (let n = 2; n <= maxN; n++) {
    if (lam[n] > 0) {
      // Exact prime base p so Lambda(n) = log(p)
      let p = n;
      for (let d = 2; d * d <= n; d++) {
        if (n % d === 0) { p = d; break; }
      }
      const lnP = ivLog([p, p]);
      const lnN = ivLog([n, n]);
      const weight = ivDiv(ivMul([2, 2], lnP), ivSqrt([n, n]));
      primePowers.push({ n, lnN, weight });
    }
  }

  // Pole values F_k(1) = F_k(1/2 + 1/2)
  const poleVec = Array.from({ length: N }, (_, k) =>
    ivBasisLaplaceComplex(k, LIv, [0.5, 0.5], [0, 0]).re
  );

  const M = Array.from({ length: N }, () => Array.from({ length: N }, () => [0, 0]));
  let maxEntryWidth = 0;

  for (let j = 0; j < N; j++) {
    for (let k = j; k < N; k++) {
      const pole = ivMul([2, 2], ivMul(poleVec[j], poleVec[k]));

      let primeSum = [0, 0];
      for (let idx = 0; idx < primePowers.length; idx++) {
        const pp = primePowers[idx];
        const gVal = ivBasisAutocorrelation(j, k, LIv, pp.lnN);
        primeSum = ivAdd(primeSum, ivMul(pp.weight, gVal));
      }

      const archInt = ivArchimedeanWeilIntegral(j, k, LIv, nPanels);
      let val = ivAdd(ivSub(pole, primeSum), archInt);
      if (j === k) {
        val = ivAdd(ivSub(val, IV_LOG_PI), e1Iv);
      }
      M[j][k] = val;
      M[k][j] = val;
      maxEntryWidth = Math.max(maxEntryWidth, ivWidth(val));
    }
  }

  return {
    M,
    L,
    N,
    maxPrimePower: maxN,
    primePowerCount: primePowers.length,
    maxEntryWidth
  };
}

/**
 * Add an exact off-line Bombieri quadruple perturbation {1/2 +- delta +- i gamma}
 * to a certified interval Weil matrix M (non-mutating).
 */
export function addCertifiedOfflineQuadruple(M, L, quadruples) {
  const N = M.length;
  const LIv = [L, L];
  const out = M.map((row) => row.map((cell) => [cell[0], cell[1]]));
  for (const { delta, gamma } of quadruples) {
    const Fv = Array.from({ length: N }, (_, k) =>
      ivBasisLaplaceComplex(k, LIv, [delta, delta], [gamma, gamma])
    );
    for (let j = 0; j < N; j++) {
      for (let k = j; k < N; k++) {
        const term = ivMul(
          [4, 4],
          ivSub(ivMul(Fv[j].re, Fv[k].re), ivMul(Fv[j].im, Fv[k].im))
        );
        out[j][k] = ivAdd(out[j][k], term);
        out[k][j] = out[j][k];
      }
    }
  }
  return out;
}

/**
 * Add a purely on-line zero pair {1/2 +- i gamma} to a certified interval Weil matrix M.
 */
export function addCertifiedOnlineZeroPair(M, L, gammas) {
  const N = M.length;
  const LIv = [L, L];
  const out = M.map((row) => row.map((cell) => [cell[0], cell[1]]));
  for (const gamma of gammas) {
    const Fv = Array.from({ length: N }, (_, k) =>
      ivBasisLaplaceComplex(k, LIv, [0, 0], [gamma, gamma]).re
    );
    for (let j = 0; j < N; j++) {
      for (let k = j; k < N; k++) {
        const term = ivMul([2, 2], ivMul(Fv[j], Fv[k]));
        out[j][k] = ivAdd(out[j][k], term);
        out[k][j] = out[j][k];
      }
    }
  }
  return out;
}

// ============================================================================
// 8. RUMP-CERTIFIED INTERVAL LDL^T POSITIVITY & COURANT-FISCHER RAYLEIGH WITNESS
// ============================================================================

/**
 * Rump-Certified Interval LDL^T Factorization (Alefeld-Mayer / Rump 1994):
 * Attempts to factor symmetric interval matrix (A - mu * I) = L D L^T.
 *
 * Theorem: If every diagonal pivot interval D[k] satisfies D[k][0] > 0, then
 * EVERY real symmetric matrix A_real in A is PROVABLY strictly positive definite
 * with lambda_min(A_real) > mu!
 */
export function certifyIntervalLDLPosDef(matIv, mu = 0) {
  const n = matIv.length;
  const Lmat = Array.from({ length: n }, () => Array.from({ length: n }, () => [0, 0]));
  const D = Array.from({ length: n }, () => [0, 0]);
  let minPivotLo = Infinity;

  for (let k = 0; k < n; k++) {
    let sum = [0, 0];
    for (let j = 0; j < k; j++) {
      sum = ivAdd(sum, ivMul(ivSqr(Lmat[k][j]), D[j]));
    }
    const diagShifted = ivSub(matIv[k][k], [mu, mu]);
    const dk = ivSub(diagShifted, sum);
    D[k] = dk;
    if (dk[0] <= 0) {
      return {
        certifiedPositiveDefinite: false,
        failedAtPivot: k,
        failedPivotInterval: dk,
        shiftMu: mu,
        minPivotLo: dk[0]
      };
    }
    if (dk[0] < minPivotLo) minPivotLo = dk[0];
    Lmat[k][k] = [1, 1];
    for (let i = k + 1; i < n; i++) {
      let s = [0, 0];
      for (let j = 0; j < k; j++) {
        s = ivAdd(s, ivMul(ivMul(Lmat[i][j], Lmat[k][j]), D[j]));
      }
      Lmat[i][k] = ivDiv(ivSub(matIv[i][k], s), dk);
    }
  }

  return {
    certifiedPositiveDefinite: true,
    shiftMu: mu,
    minPivotLo,
    pivots: D
  };
}

/**
 * Courant-Fischer Certified Interval Rayleigh Quotient:
 * Evaluates R(A, v) = (v^T A v) / (v^T v) in directed-rounding interval arithmetic
 * for an exact floating-point (dyadic rational) witness vector v.
 *
 * Theorem: If R_hi < 0, then lambda_min(A_real) <= R_hi < 0 PROVABLY for every A_real in A!
 */
export function certifyIntervalRayleighQuotient(matIv, vec) {
  const n = matIv.length;
  let num = [0, 0];
  let den = [0, 0];
  for (let i = 0; i < n; i++) {
    const vi = [vec[i], vec[i]];
    den = ivAdd(den, ivSqr(vi));
    // Diagonal
    num = ivAdd(num, ivMul(ivSqr(vi), matIv[i][i]));
    // Symmetric off-diagonals
    for (let j = i + 1; j < n; j++) {
      const vj = [vec[j], vec[j]];
      const term = ivMul([2, 2], ivMul(ivMul(vi, vj), matIv[i][j]));
      num = ivAdd(num, term);
    }
  }
  const quotient = ivDiv(num, den);
  return {
    quotient,
    certifiedNegative: quotient[1] < 0,
    certifiedPositive: quotient[0] > 0,
    upperBoundLambdaMin: quotient[1]
  };
}

/**
 * Exact midpoint float matrix from an interval matrix (for witness eigenvector search).
 */
export function intervalMatrixMidpoint(matIv) {
  return matIv.map((row) => Float64Array.from(row, (c) => ivMid(c)));
}
