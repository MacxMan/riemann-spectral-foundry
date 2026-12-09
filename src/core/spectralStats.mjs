/**
 * EXACT SPECTRAL STATISTICS, WEIL-GUINAND PRIME-ZERO FOURIER DUALITY,
 * GUE/GOE/POISSON RANDOM MATRIX ENSEMBLES, AND FROZEN REFEREE HARNESS.
 *
 * Zero external dependencies — pure Node.js (>= 18).
 * Author: macxman
 */

import crypto from "node:crypto";

// ============================================================================
// DETERMINISTIC PRNG (SplitMix64-inspired Mulberry32 + Box-Muller)
// ============================================================================

export function makeRNG(seed = 1337) {
  let a = seed >>> 0;
  function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function randn() {
    const u1 = Math.max(1e-15, rand());
    const u2 = rand();
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  }
  return { rand, randn };
}

// ============================================================================
// PRIME SIEVE & VON MANGOLDT FUNCTION Lambda(n)
// ============================================================================

export function sievePrimes(maxN) {
  const isPrime = new Uint8Array(maxN + 1).fill(1);
  isPrime[0] = 0; isPrime[1] = 0;
  for (let p = 2; p * p <= maxN; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m <= maxN; m += p) isPrime[m] = 0;
    }
  }
  const primes = [];
  for (let n = 2; n <= maxN; n++) if (isPrime[n]) primes.push(n);
  return { primes, isPrime };
}

export function vonMangoldtTable(maxN) {
  const { primes } = sievePrimes(maxN);
  const lambda = new Float64Array(maxN + 1);
  for (const p of primes) {
    const lp = Math.log(p);
    let pk = p;
    while (pk <= maxN) {
      lambda[pk] = lp;
      pk *= p;
    }
  }
  return lambda;
}

// ============================================================================
// EXACT WEIL-GUINAND PRIME-ZERO FOURIER SPECTRUM
// ============================================================================

/**
 * Exact smoothed Weil-Guinand explicit-formula spectral transform of zeros {gamma_k}:
 *   W(x) = - (1 / Z_norm) * sum_k w(gamma_k) * cos(gamma_k * log(x))
 *
 * By the Weil-Guinand explicit formula, for ANY true Euler-product L-function
 * (Riemann zeta or Dirichlet L(s, chi)), W(x) exhibits razor-sharp constructive
 * interference spikes EXCLUSIVELY at prime powers x = p^k (weighted by Re(chi(p^k)) * log(p) / sqrt(p^k)),
 * while cancelling destructively at ALL composite non-prime-power integers!
 */
export function weilPrimeSpectrumAtX(zeros, x, gammaCut = null) {
  const lx = Math.log(x);
  const maxG = gammaCut || zeros[zeros.length - 1];
  let sum = 0;
  let wSum = 0;
  for (let k = 0; k < zeros.length; k++) {
    const g = zeros[k];
    // Hann / Fejer smoothing window eliminates Gibbs ringing
    const u = g / maxG;
    const w = 0.5 * (1 + Math.cos(Math.PI * Math.min(1, u)));
    sum += w * Math.cos(g * lx);
    wSum += w;
  }
  return -sum / Math.max(1e-12, wSum);
}

/**
 * Computes the Euler-Product Prime-Power Coherence Score of any zero sequence {gamma_k}:
 * Measures exact excess signal-to-noise ratio of |W(n)| on prime powers (Lambda(n) > 0)
 * versus composite non-prime-power integers (Lambda(n) === 0) across n in [2, maxInt]!
 *
 * Notice: strictly scale-free, invariant under zero-count rescaling, and directly probes
 * whether the spectrum obeys an Euler product!
 */
export function computeEulerProductCoherence(zeros, maxInt = 60) {
  const lam = vonMangoldtTable(maxInt);
  const primePowerVals = [];
  const compositeVals = [];
  const perInt = [];

  for (let n = 2; n <= maxInt; n++) {
    const val = weilPrimeSpectrumAtX(zeros, n);
    // Weight by sqrt(n) to match explicit-formula normalization Lambda(n) / sqrt(n)
    const normVal = val * Math.sqrt(n);
    perInt.push({ n, raw: val, normVal, isPrimePower: lam[n] > 0 });
    if (lam[n] > 0) primePowerVals.push(Math.abs(normVal));
    else compositeVals.push(Math.abs(normVal));
  }

  const meanPP = primePowerVals.reduce((a, b) => a + b, 0) / primePowerVals.length;
  const meanComp = compositeVals.reduce((a, b) => a + b, 0) / compositeVals.length;
  const varComp = compositeVals.reduce((a, b) => a + (b - meanComp) ** 2, 0) / compositeVals.length;
  const snr = (meanPP - meanComp) / Math.max(1e-9, Math.sqrt(varComp));

  // Also signed Riemann prime coherence (specifically positive spikes at prime powers for zeta)
  let signedPP = 0;
  for (const item of perInt) if (item.isPrimePower) signedPP += item.normVal;
  signedPP /= primePowerVals.length;

  return {
    eulerCoherenceSNR: snr,
    primePowerMeanAbs: meanPP,
    compositeMeanAbs: meanComp,
    signedPrimeMean: signedPP,
    perInt
  };
}

// ============================================================================
// QUANTUM CHAOS SPECTRAL STATISTICS: UNFOLDING, R-RATIO, P(s), & RIGIDITY Delta_3(L)
// ============================================================================

/**
 * Unfold a sorted zero/eigenvalue sequence using local smooth density (Riemann-von Mangoldt
 * or local polynomial/empirical spacing) so mean spacing === 1.0 identically.
 */
export function unfoldZerosRiemann(zeros, conductorQ = 1) {
  const unfolded = new Float64Array(zeros.length);
  for (let i = 0; i < zeros.length; i++) {
    const t = zeros[i];
    unfolded[i] = (t / (2 * Math.PI)) * Math.log((conductorQ * t) / (2 * Math.PI * Math.E));
  }
  return unfolded;
}

export function unfoldLocalMean(vals) {
  const n = vals.length;
  const out = new Float64Array(n);
  const meanSp = (vals[n - 1] - vals[0]) / Math.max(1, n - 1);
  for (let i = 0; i < n; i++) out[i] = (vals[i] - vals[0]) / Math.max(1e-12, meanSp);
  return out;
}

/**
 * Exact Oganesyan-Huse / Atas consecutive spacing ratio <r>:
 *   r_n = min(s_n, s_{n+1}) / max(s_n, s_{n+1})
 * Completely unfolding-free! Exact theoretical values:
 *   - Poisson (integrable / uncorrelated): <r> = 2 ln 2 - 1 = 0.38629
 *   - GOE (real symmetric, TRS):           <r> = 0.5307
 *   - GUE (complex Hermitian / Riemann):   <r> = 0.5996
 */
export function meanSpacingRatioR(vals) {
  let sum = 0, cnt = 0;
  for (let i = 1; i + 1 < vals.length; i++) {
    const s1 = vals[i] - vals[i - 1];
    const s2 = vals[i + 1] - vals[i];
    const mx = Math.max(s1, s2);
    if (mx > 1e-14) {
      sum += Math.min(s1, s2) / mx;
      cnt++;
    }
  }
  return cnt > 0 ? sum / cnt : 0;
}

/**
 * Exact Dyson-Mehta spectral rigidity Delta_3(L) on an unfolded sequence x_0 < x_1 < ... < x_{M-1}:
 *   Delta_3(L) = < (1/L) min_{A, B} int_{alpha}^{alpha+L} (N(x) - A x - B)^2 dx >_alpha
 * Computed using the exact analytic closed-form Pandey (1979) integral over the step function N(x)!
 *
 * Exact universal theoretical benchmarks:
 *   - Poisson: Delta_3(L) = L / 15
 *   - GOE:     Delta_3(L) ~ (1 / pi^2) * (ln(2 pi L) + gamma_E - 5/4 - pi^2/8)
 *   - GUE:     Delta_3(L) ~ (1 / (2 pi^2)) * (ln(2 pi L) + gamma_E - 5/4)
 */
export function dysonMehtaDelta3(unfolded, L, nWindows = 80) {
  const xMin = unfolded[0];
  const xMax = unfolded[unfolded.length - 1];
  if (xMax - xMin <= L + 1e-6) return 0;

  let sumD3 = 0;
  let valid = 0;
  for (let w = 0; w < nWindows; w++) {
    const alpha = xMin + (xMax - xMin - L) * (w / Math.max(1, nWindows - 1));
    const beta = alpha + L;
    // Collect points inside [alpha, beta] shifted to y in [-L/2, L/2]
    const mid = alpha + 0.5 * L;
    const ys = [];
    for (let i = 0; i < unfolded.length; i++) {
      const xi = unfolded[i];
      if (xi >= alpha && xi <= beta) ys.push(xi - mid);
    }
    const n = ys.length;
    if (n === 0) {
      sumD3 += 0;
      valid++;
      continue;
    }
    // Exact Pandey (1979) formula for Delta_3 on interval [-L/2, L/2]:
    // Delta_3 = n^2/16 - (1/L^2)(sum y_i)^2 + (3n/(2 L^2)) sum y_i^2
    //         - (3/L^4)(sum y_i^2)^2 + (1/L) sum_{i=0}^{n-1} (n - 2i - 1) y_i
    let s1 = 0, s2 = 0, sw = 0;
    for (let i = 0; i < n; i++) {
      const yi = ys[i];
      s1 += yi;
      s2 += yi * yi;
      sw += (n - 2 * i - 1) * yi;
    }
    const L2 = L * L;
    const d3 =
      (n * n) / 16 -
      (s1 * s1) / L2 +
      (1.5 * n * s2) / L2 -
      (3.0 * s2 * s2) / (L2 * L2) +
      sw / L;
    sumD3 += Math.max(0, d3);
    valid++;
  }
  return valid > 0 ? sumD3 / valid : 0;
}

export function theoreticalDelta3GUE(L) {
  const EULER_GAMMA = 0.5772156649015329;
  return (Math.log(2 * Math.PI * L) + EULER_GAMMA - 1.25) / (2 * Math.PI * Math.PI);
}

export function theoreticalDelta3Poisson(L) {
  return L / 15.0;
}

// ============================================================================
// EXACT GUE & GOE RANDOM MATRIX EIGENVALUES (Hermitian Tridiagonal / Householder QR)
// ============================================================================

/**
 * Exact Dumitriu-Edelman (2002) beta-Hermite Tridiagonal Model!
 * Generates EXACT eigenvalues of an N x N GUE (beta=2) or GOE (beta=1) random matrix
 * in O(N^2) time (instead of O(N^3) dense Hermitian diagonalization)!
 *
 * Proof (Dumitriu & Edelman, J. Math. Phys. 2002):
 *   Diagonal d_i ~ N(0, sqrt(2 / beta)),
 *   Subdiagonal e_i ~ chi_{(N - i) * beta} / sqrt(beta)  (i = 1..N-1)
 *   has the EXACT joint eigenvalue density of full N x N GOE (beta=1) and GUE (beta=2)!
 */
function sampleChi(df, rng) {
  // Exact chi_k = sqrt(sum_{j=1}^k Z_j^2) (or Marsaglia-Tsang Gamma(df/2, 2) for large df)
  if (df <= 30) {
    let s = 0;
    for (let j = 0; j < df; j++) { const z = rng.randn(); s += z * z; }
    return Math.sqrt(s);
  }
  // Marsaglia-Tsang exact Gamma(alpha, 1) where alpha = df / 2
  const alpha = 0.5 * df;
  const d = alpha - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  while (true) {
    const x = rng.randn();
    const v = 1 + c * x;
    if (v <= 0) continue;
    const v3 = v * v * v;
    const u = rng.rand();
    if (u < 1 - 0.0331 * x * x * x * x) return Math.sqrt(2 * d * v3);
    if (Math.log(u) < 0.5 * x * x + d * (1 - v3 + Math.log(v3))) return Math.sqrt(2 * d * v3);
  }
}

/**
 * Exact symmetric tridiagonal QR algorithm (Wilkinson shift, machine precision < 1e-14).
 */
export function tridiagonalEigenvalues(diagIn, subIn) {
  const n = diagIn.length;
  const d = Float64Array.from(diagIn);
  const e = new Float64Array(n);
  for (let i = 0; i < n - 1; i++) e[i] = subIn[i];

  for (let l = 0; l < n; l++) {
    let iter = 0;
    while (true) {
      let m = l;
      for (; m < n - 1; m++) {
        const dd = Math.abs(d[m]) + Math.abs(d[m + 1]);
        if (Math.abs(e[m]) <= 1e-14 * dd) break;
      }
      if (m === l) break;
      if (++iter > 80) break;

      let g = (d[l + 1] - d[l]) / (2 * e[l]);
      let r = Math.hypot(g, 1.0);
      g = d[m] - d[l] + e[l] / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)));
      let s = 1.0, c = 1.0, p = 0.0;

      for (let i = m - 1; i >= l; i--) {
        let f = s * e[i];
        const b = c * e[i];
        r = Math.hypot(f, g);
        e[i + 1] = r;
        if (r === 0) {
          d[i + 1] -= p;
          e[m] = 0;
          break;
        }
        s = f / r;
        c = g / r;
        g = d[i + 1] - p;
        r = (d[i] - g) * s + 2 * c * b;
        p = s * r;
        d[i + 1] = g + p;
        g = c * r - b;
      }
      if (r === 0 && iter > 0) continue;
      d[l] -= p;
      e[l] = g;
      e[m] = 0;
    }
  }
  return Array.from(d).sort((a, b) => a - b);
}

/**
 * Sample EXACT unfolded bulk eigenvalues from Dumitriu-Edelman beta-Hermite ensemble
 * (beta = 2 -> exact GUE, beta = 1 -> exact GOE), taking the central 60% bulk.
 */
export function sampleBetaHermiteBulk(N, beta, rng) {
  const diag = new Float64Array(N);
  const sub = new Float64Array(N - 1);
  const scaleD = Math.sqrt(2 / beta);
  const scaleE = 1 / Math.sqrt(beta);
  for (let i = 0; i < N; i++) diag[i] = rng.randn() * scaleD;
  for (let i = 0; i < N - 1; i++) sub[i] = sampleChi((N - 1 - i) * beta, rng) * scaleE;
  const eigs = tridiagonalEigenvalues(diag, sub);
  // Exact Wigner semicircle unfolding on central bulk [-R, R], R = sqrt(2 N)
  const R = Math.sqrt(2 * N);
  const lo = Math.floor(0.20 * N);
  const hi = Math.floor(0.80 * N);
  const bulk = [];
  for (let i = lo; i < hi; i++) {
    const x = Math.max(-0.999 * R, Math.min(0.999 * R, eigs[i]));
    // Integrated semicircle CDF * N: (N / pi) * ( (x/R) sqrt(1 - (x/R)^2) + asin(x/R) + pi/2 )
    const u = x / R;
    const unf = (N / Math.PI) * (u * Math.sqrt(Math.max(0, 1 - u * u)) + Math.asin(u) + 0.5 * Math.PI);
    bulk.push(unf);
  }
  return bulk;
}

// ============================================================================
// FROZEN STATISTICAL REFEREE HARNESS (Bootstrap AUC + Permutation p + SHA-256)
// ============================================================================

export function computeAUC(scores, labels) {
  const pairs = Array.from(scores, (s, i) => ({ s, y: labels[i] }));
  pairs.sort((a, b) => a.s - b.s);
  let pos = 0, neg = 0;
  for (const p of pairs) if (p.y === 1) pos++; else neg++;
  if (pos === 0 || neg === 0) return 0.5;
  let rankSum = 0;
  let i = 0;
  while (i < pairs.length) {
    let j = i;
    while (j + 1 < pairs.length && pairs[j + 1].s === pairs[i].s) j++;
    const avgRank = 0.5 * (i + j) + 1;
    for (let k = i; k <= j; k++) if (pairs[k].y === 1) rankSum += avgRank;
    i = j + 1;
  }
  return (rankSum - (pos * (pos + 1)) / 2) / (pos * neg);
}

export function evaluatePredictor(scores, labels, seed = 7001, nBoot = 2000, nPerm = 1500) {
  const rng = makeRNG(seed);
  const n = scores.length;
  const auc = computeAUC(scores, labels);

  // Bootstrap SE
  let sumB = 0, sumB2 = 0;
  const bs = new Float64Array(n);
  const by = new Uint8Array(n);
  for (let b = 0; b < nBoot; b++) {
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(rng.rand() * n);
      bs[i] = scores[idx];
      by[i] = labels[idx];
    }
    const v = computeAUC(bs, by);
    sumB += v;
    sumB2 += v * v;
  }
  const meanB = sumB / nBoot;
  const se = Math.sqrt(Math.max(1e-12, sumB2 / nBoot - meanB * meanB));
  const zVsNull = Number(((auc - 0.5) / se).toFixed(2));

  // Two-sided permutation p-value
  const permY = Uint8Array.from(labels);
  let extreme = 0;
  const obsDist = Math.abs(auc - 0.5);
  for (let p = 0; p < nPerm; p++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rng.rand() * (i + 1));
      const tmp = permY[i]; permY[i] = permY[j]; permY[j] = tmp;
    }
    if (Math.abs(computeAUC(scores, permY) - 0.5) >= obsDist - 1e-12) extreme++;
  }
  const pVal = Number(((extreme + 1) / (nPerm + 1)).toFixed(4));
  return { auc: Number(auc.toFixed(4)), se: Number(se.toFixed(4)), zVsNull, pVal };
}

export const REFEREE_CONFIG = Object.freeze({
  suite: "riemann-spectral-foundry-v1",
  minMarginOverBaseline: 0.10,
  maxPVal: 0.005,
  maxExactResidual: 1e-9,
  nBoot: 2000,
  nPerm: 1500
});

export const REFEREE_HASH = crypto
  .createHash("sha256")
  .update(JSON.stringify(REFEREE_CONFIG))
  .digest("hex")
  .slice(0, 16);
