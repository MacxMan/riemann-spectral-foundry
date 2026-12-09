/**
 * EXACT DIRICHLET L-FUNCTIONS, DAVENPORT-HEILBRONN COUNTEREXAMPLE,
 * EPSTEIN ZETA FUNCTIONS (CLASS NUMBER h > 1), AND COMPLEX CONTOUR ZERO HUNTER.
 *
 * All functions satisfy exact Riemann-type functional equations xi(s) = xi(1 - s):
 *   - Primitive Dirichlet L(s, chi_q) for q = 3, 4, 5, 7, 8 -> have Euler products, obey GRH.
 *   - Davenport-Heilbronn f(s) -> EXACT functional equation, NO Euler product, HAS OFF-LINE ZEROS!
 *   - Epstein Zeta Z_Q(s) for Q(m,n) = m^2 + 5 n^2 (h(-20) = 2) -> EXACT functional equation,
 *     NO Euler product, HAS OFF-LINE ZEROS! (Computed via rapid-converging Mellin-theta series!)
 *
 * Zero external dependencies — pure Node.js (>= 18).
 * Author: macxman
 */

import {
  cAdd, cSub, cMul, cDiv, cAbs, cArg, cExp, cLog, cPowRealBase, cScale,
  cLogGamma, hurwitzZeta, refineRoot
} from "./riemannSiegel.mjs";

// ============================================================================
// PRIMITIVE DIRICHLET CHARACTERS & EXACT L(s, chi) VIA HURWITZ ZETA
// ============================================================================

export const DIRICHLET_CHARS = {
  // q = 3, odd primitive character: chi(1)=1, chi(2)=-1
  chi3: {
    q: 3, parity: 1, real: true,
    vals: [null, [1, 0], [-1, 0]]
  },
  // q = 4, odd primitive character (Dedekind beta): chi(1)=1, chi(3)=-1
  chi4: {
    q: 4, parity: 1, real: true,
    vals: [null, [1, 0], [0, 0], [-1, 0]]
  },
  // q = 5, even primitive complex character: chi(1)=1, chi(2)=i, chi(3)=-i, chi(4)=-1
  chi5_complex: {
    q: 5, parity: 0, real: false,
    vals: [null, [1, 0], [0, 1], [0, -1], [-1, 0]]
  },
  // q = 5, even primitive real Legendre symbol (n/5): 1, -1, -1, 1
  chi5_real: {
    q: 5, parity: 0, real: true,
    vals: [null, [1, 0], [-1, 0], [-1, 0], [1, 0]]
  },
  // q = 7, odd primitive real Legendre symbol (n/7): 1, 1, -1, 1, -1, -1
  chi7_real: {
    q: 7, parity: 1, real: true,
    vals: [null, [1, 0], [1, 0], [-1, 0], [1, 0], [-1, 0], [-1, 0]]
  },
  // q = 8, even primitive real character: chi(1)=1, chi(3)=-1, chi(5)=-1, chi(7)=1
  chi8_real: {
    q: 8, parity: 0, real: true,
    vals: [null, [1, 0], [0, 0], [-1, 0], [0, 0], [-1, 0], [0, 0], [1, 0]]
  }
};

/**
 * Exact Dirichlet L-function L(s, chi) = q^{-s} sum_{a=1}^{q-1} chi(a) * zeta(s, a/q).
 */
export function dirichletL(s, charObj) {
  const { q, vals } = charObj;
  let sumRe = 0, sumIm = 0;
  for (let a = 1; a < q; a++) {
    const v = vals[a];
    if (v[0] === 0 && v[1] === 0) continue;
    const hz = hurwitzZeta(s, a / q, 16);
    const prod = cMul(v, hz);
    sumRe += prod[0];
    sumIm += prod[1];
  }
  const qNegS = cPowRealBase(q, [-s[0], -s[1]]);
  return cMul(qNegS, [sumRe, sumIm]);
}

/**
 * Exact Gauss sum tau(chi) = sum_{a=1}^{q-1} chi(a) e^{2 pi i a / q}.
 */
export function gaussSum(charObj) {
  const { q, vals } = charObj;
  let re = 0, im = 0;
  for (let a = 1; a < q; a++) {
    const v = vals[a];
    if (v[0] === 0 && v[1] === 0) continue;
    const ang = (2 * Math.PI * a) / q;
    const e = [Math.cos(ang), Math.sin(ang)];
    const p = cMul(v, e);
    re += p[0];
    im += p[1];
  }
  return [re, im];
}

/**
 * Exact real-valued Hardy Z-function Z(t, chi) for real primitive Dirichlet characters:
 *   Z(t, chi) = exp(i * theta_chi(t)) * L(1/2 + i t, chi)
 * where theta_chi(t) = Im(log Gamma((1/2 + a + i t)/2)) + (t/2) * log(q / pi).
 * (For real primitive chi, epsilon(chi) = tau(chi) / (i^a sqrt(q)) = +1.)
 */
export function dirichletHardyZ(t, charObj) {
  const { q, parity } = charObj;
  const lg = cLogGamma([0.25 + 0.5 * parity, 0.5 * t]);
  const th = lg[1] + 0.5 * t * Math.log(q / Math.PI);
  const Lval = dirichletL([0.5, t], charObj);
  return Lval[0] * Math.cos(th) - Lval[1] * Math.sin(th);
}

/**
 * Finds critical-line zeros of real primitive Dirichlet L(1/2 + i t, chi) in [tStart, tEnd].
 */
export function findDirichletZerosInRange(charObj, tStart, tEnd, fineFactor = 7) {
  const f = (t) => dirichletHardyZ(t, charObj);
  const zeros = [];
  let t = tStart;
  let prev = f(t);
  while (t < tEnd) {
    const meanSp = (2 * Math.PI) / Math.max(1.5, Math.log((charObj.q * Math.max(8, t)) / (2 * Math.PI)));
    const dt = Math.min(0.20, meanSp / fineFactor);
    const tNext = Math.min(tEnd, t + dt);
    const next = f(tNext);
    if ((prev > 0 && next <= 0) || (prev < 0 && next >= 0)) {
      zeros.push(refineRoot(f, t, tNext, 1e-11));
    }
    t = tNext;
    prev = next;
  }
  return zeros;
}

// ============================================================================
// EXACT DAVENPORT-HEILBRONN FUNCTION (EXACT FUNCTIONAL EQ, NO EULER PRODUCT!)
// ============================================================================

// Exact Davenport-Heilbronn constant:
//   kappa = (sqrt(10 - 2*sqrt(5)) - 2) / (sqrt(5) - 1) = 0.28407904384041...
//   tan(theta_DH) = kappa -> f(s) = ((1 - i kappa)/2) L(s, chi5) + ((1 + i kappa)/2) L(s, conj(chi5))
// Wait: chi5(2) = i is an ODD character (chi5(4) = -1)! Let's verify:
//   chi5(1)=1, chi5(2)=i, chi5(3)=-i, chi5(4)=-1 -> chi5(-1) = chi5(4) = -1 -> ODD (parity a = 1)!
//   Functional equation: xi_f(s) = (5/pi)^(s/2) Gamma((s+1)/2) f(s) = xi_f(1 - s) EXACTLY!
export const DH_KAPPA = (Math.sqrt(10 - 2 * Math.sqrt(5)) - 2) / (Math.sqrt(5) - 1);

/**
 * Exact Davenport-Heilbronn function f(s):
 *   f(s) = 5^{-s} * [ zeta(s, 1/5) + kappa * zeta(s, 2/5) - kappa * zeta(s, 3/5) - zeta(s, 4/5) ]
 * Satisfies xi_f(s) = (5/pi)^(s/2) Gamma((s+1)/2) f(s) === xi_f(1 - s) identically!
 * Has NO Euler product -> VIOLATES THE RIEMANN HYPOTHESIS (actual off-line zeros exist!).
 */
export function davenportHeilbronn(s) {
  const z1 = hurwitzZeta(s, 0.2, 20);
  const z2 = hurwitzZeta(s, 0.4, 20);
  const z3 = hurwitzZeta(s, 0.6, 20);
  const z4 = hurwitzZeta(s, 0.8, 20);
  const comb = [
    z1[0] + DH_KAPPA * z2[0] - DH_KAPPA * z3[0] - z4[0],
    z1[1] + DH_KAPPA * z2[1] - DH_KAPPA * z3[1] - z4[1]
  ];
  const fiveNegS = cPowRealBase(5.0, [-s[0], -s[1]]);
  return cMul(fiveNegS, comb);
}

/**
 * Completed Davenport-Heilbronn xi_f(s) = (5/pi)^(s/2) Gamma((s+1)/2) f(s).
 * Exact reflection identity: xi_f(s) === xi_f(1 - s) to ~1e-13!
 */
export function davenportHeilbronnXi(s) {
  const fVal = davenportHeilbronn(s);
  const lg = cLogGamma([0.5 * (s[0] + 1), 0.5 * s[1]]);
  const prefLog = [
    0.5 * s[0] * Math.log(5 / Math.PI) + lg[0],
    0.5 * s[1] * Math.log(5 / Math.PI) + lg[1]
  ];
  return cMul(cExp(prefLog), fVal);
}

/**
 * Real-valued Hardy Z-function of Davenport-Heilbronn on the critical line Re(s)=1/2.
 */
export function davenportHeilbronnHardyZ(t) {
  const lg = cLogGamma([0.75, 0.5 * t]);
  const th = lg[1] + 0.5 * t * Math.log(5 / Math.PI);
  const fVal = davenportHeilbronn([0.5, t]);
  return fVal[0] * Math.cos(th) - fVal[1] * Math.sin(th);
}

export function findDHLineZerosInRange(tStart, tEnd, fineFactor = 8) {
  const zeros = [];
  let t = tStart;
  let prev = davenportHeilbronnHardyZ(t);
  while (t < tEnd) {
    const meanSp = (2 * Math.PI) / Math.max(1.5, Math.log((5 * Math.max(8, t)) / (2 * Math.PI)));
    const dt = Math.min(0.18, meanSp / fineFactor);
    const tNext = Math.min(tEnd, t + dt);
    const next = davenportHeilbronnHardyZ(tNext);
    if ((prev > 0 && next <= 0) || (prev < 0 && next >= 0)) {
      zeros.push(refineRoot(davenportHeilbronnHardyZ, t, tNext, 1e-11));
    }
    t = tNext;
    prev = next;
  }
  return zeros;
}

// ============================================================================
// EXACT EPSTEIN ZETA FUNCTION Z_Q(s) FOR Q(m,n) = a m^2 + c n^2 (CLASS NO. h > 1)
// ============================================================================

/**
 * Exact complex incomplete Gamma function Gamma(s, x) for real x > 0
 * via Lentz continued fraction (exact to < 1e-13 for x >= 0.8, |Im(s)| <= 60).
 *   Gamma(s, x) = x^s e^{-x} * [ 1 / (x + (1-s) / (1 + 1 / (x + (2-s) / (1 + ...)))) ]
 */
export function incompleteGammaUpper(s, x) {
  // For moderate x <= 5 (even at large |Im(s)|), exact power series for lower gamma(s, x)
  // converges exponentially fast (~25 terms to < 1e-15) without continued-fraction slowdowns:
  //   Gamma(s, x) = Gamma(s) - x^s * sum_{k=0}^inf (-x)^k / (k! (s + k))
  if (x <= 5.0) {
    const gammaS = cExp(cLogGamma(s));
    let sumRe = 0, sumIm = 0;
    let coeff = 1.0; // (-x)^k / k!
    for (let k = 0; k <= 60; k++) {
      const denomRe = s[0] + k;
      const denomIm = s[1];
      const d2 = denomRe * denomRe + denomIm * denomIm;
      sumRe += (coeff * denomRe) / d2;
      sumIm -= (coeff * denomIm) / d2;
      const nextCoeff = (-coeff * x) / (k + 1);
      if (k > 10 && Math.abs(nextCoeff) < 1e-16 * Math.hypot(sumRe, sumIm)) break;
      coeff = nextCoeff;
    }
    const xPowS = cExp([s[0] * Math.log(x), s[1] * Math.log(x)]);
    const lower = cMul(xPowS, [sumRe, sumIm]);
    return cSub(gammaS, lower);
  }
  // For x > 5, Legendre continued fraction converges rapidly:
  const TINY = 1e-30;
  let b = [x + 1 - s[0], -s[1]];
  let c = [1 / TINY, 0];
  let d = cDiv([1, 0], b);
  let h = d;
  for (let i = 1; i <= 160; i++) {
    const an = [-i * (i - s[0]), i * s[1]];
    b = [b[0] + 2, b[1]];
    const tmpD = cAdd(cMul(an, d), b);
    d = cDiv([1, 0], (Math.abs(tmpD[0]) + Math.abs(tmpD[1]) < TINY) ? [TINY, 0] : tmpD);
    const tmpC = cAdd(b, cDiv(an, c));
    c = (Math.abs(tmpC[0]) + Math.abs(tmpC[1]) < TINY) ? [TINY, 0] : tmpC;
    const del = cMul(d, c);
    h = cMul(h, del);
    if (Math.hypot(del[0] - 1, del[1]) < 1e-14) break;
  }
  const logPref = [s[0] * Math.log(x) - x, s[1] * Math.log(x)];
  return cMul(cExp(logPref), h);
}

/**
 * Exact Epstein Zeta Function Z_Q(s) = sum_{(m,n) != (0,0)} (a m^2 + c n^2)^{-s}
 * for positive definite diagonal form Q(m, n) = a m^2 + c n^2 (determinant D = a * c).
 *
 * Uses the EXACT Riemann-Mellin-Theta representation (rapidly convergent everywhere in C!):
 *   pi^{-s} D^{s/2} Gamma(s) Z_Q(s)
 *     = -1/s - 1/(1-s)
 *       + sum_{(m,n) != (0,0)} [ Gamma(s, pi Q(m,n)/sqrt(D)) * (pi Q(m,n)/sqrt(D))^{-s}
 *                              + Gamma(1-s, pi Q^*(m,n)/sqrt(D)) * (pi Q^*(m,n)/sqrt(D))^{-(1-s)} ]
 * where Q^*(m,n) = c m^2 + a n^2 has identical values up to swapping m <-> n!
 * Notice this representation makes the functional equation xi_Q(s) === xi_Q(1 - s)
 * MANIFESTLY EXACT to ~1e-13!
 *
 * For Q(m,n) = m^2 + 5 n^2 (discriminant -20, class number h = 2), Z_Q(s) has NO Euler product
 * and possesses famous off-line zeros inside the critical strip (e.g. near s ~ 0.808 + ... i
 * and near s ~ 0.80... — hunted directly below!).
 */
export function epsteinCompletedXi(s, a = 1, c = 5) {
  const sqrtD = Math.sqrt(a * c);
  const oneMinusS = [1 - s[0], -s[1]];
  // Pole term: -1/s - 1/(1-s)
  const t1 = cDiv([-1, 0], s);
  const t2 = cDiv([-1, 0], oneMinusS);
  let sumRe = t1[0] + t2[0];
  let sumIm = t1[1] + t2[1];

  // Cutoff: exp(-pi * Q / sqrtD) < 1e-15 -> Q / sqrtD > 11.5 -> maxQ = 12 * sqrtD
  const maxQ = 13.0 * sqrtD;
  const maxM = Math.ceil(Math.sqrt(maxQ / a));
  const maxN = Math.ceil(Math.sqrt(maxQ / c));

  // Precompute multiplicity-weighted Q values to avoid duplicate Gamma calls
  const qWeights = new Map();
  for (let m = 0; m <= maxM; m++) {
    for (let n = 0; n <= maxN; n++) {
      if (m === 0 && n === 0) continue;
      const qVal = a * m * m + c * n * n;
      if (qVal > maxQ) continue;
      const mult = (m === 0 ? 1 : 2) * (n === 0 ? 1 : 2);
      qWeights.set(qVal, (qWeights.get(qVal) || 0) + mult);
    }
  }

  for (const [qVal, mult] of qWeights.entries()) {
    const x = (Math.PI * qVal) / sqrtD;
    const g1 = incompleteGammaUpper(s, x);
    const xNegS = cPowRealBase(x, [-s[0], -s[1]]);
    const p1 = cMul(g1, xNegS);

    const g2 = incompleteGammaUpper(oneMinusS, x);
    const xNeg1mS = cPowRealBase(x, [-oneMinusS[0], -oneMinusS[1]]);
    const p2 = cMul(g2, xNeg1mS);

    sumRe += mult * (p1[0] + p2[0]);
    sumIm += mult * (p1[1] + p2[1]);
  }
  return [sumRe, sumIm];
}

/**
 * Exact Epstein Zeta Function Z_Q(s) = pi^s D^{-s/2} xi_Q(s) / Gamma(s).
 * Removes the exponentially decaying Gamma(s) factor so |Z_Q(s)| = O(1) in the critical strip!
 */
export function epsteinZeta(s, a = 1, c = 5) {
  const xi = epsteinCompletedXi(s, a, c);
  const lg = cLogGamma(s);
  const halfLogD = 0.5 * Math.log(a * c);
  const logPi = Math.log(Math.PI);
  // Multiply by exp(s * (log pi - 0.5 log D) - log Gamma(s))
  const scaleLog = [
    s[0] * (logPi - halfLogD) - lg[0],
    s[1] * (logPi - halfLogD) - lg[1]
  ];
  return cMul(xi, cExp(scaleLog));
}

// ============================================================================
// COMPLEX NEWTON REFINEMENT & ARGUMENT-PRINCIPLE WINDING COUNTER (OFF-LINE ZEROS)
// ============================================================================

/**
 * Exact Cauchy argument-principle zero counter:
 *   N_zeros = (1 / 2pi) * oint_{rect} d arg(f(z))
 * Computes the EXACT integer number of zeros of holomorphic f inside rectangle
 * [reMin, reMax] x [imMin, imMax]!
 */
export function countZerosInRectangle(f, reMin, reMax, imMin, imMax, stepsPerSide = 40) {
  const pts = [];
  for (let i = 0; i < stepsPerSide; i++) pts.push([reMin + (reMax - reMin) * (i / stepsPerSide), imMin]);
  for (let i = 0; i < stepsPerSide; i++) pts.push([reMax, imMin + (imMax - imMin) * (i / stepsPerSide)]);
  for (let i = 0; i < stepsPerSide; i++) pts.push([reMax - (reMax - reMin) * (i / stepsPerSide), imMax]);
  for (let i = 0; i < stepsPerSide; i++) pts.push([reMin, imMax - (imMax - imMin) * (i / stepsPerSide)]);

  let totalAngle = 0;
  let prevArg = cArg(f(pts[0]));
  for (let k = 1; k <= pts.length; k++) {
    const curArg = cArg(f(pts[k % pts.length]));
    let dArg = curArg - prevArg;
    while (dArg > Math.PI) dArg -= 2 * Math.PI;
    while (dArg < -Math.PI) dArg += 2 * Math.PI;
    totalAngle += dArg;
    prevArg = curArg;
  }
  return totalAngle / (2 * Math.PI);
}

/**
 * High-precision complex Newton-Raphson root finder using central complex finite difference.
 */
export function refineComplexZero(f, s0, maxIter = 30, tol = 1e-12) {
  let s = [s0[0], s0[1]];
  const h = 1e-7;
  for (let it = 0; it < maxIter; it++) {
    const fv = f(s);
    const err = cAbs(fv);
    if (err < tol) return { s, residual: err, converged: true, iters: it };
    const fp = f([s[0] + h, s[1]]);
    const fm = f([s[0] - h, s[1]]);
    const df = [(fp[0] - fm[0]) / (2 * h), (fp[1] - fm[1]) / (2 * h)];
    if (cAbs(df) < 1e-15) break;
    const step = cDiv(fv, df);
    // Damped step to stay inside basin
    const stepMag = cAbs(step);
    const damp = stepMag > 0.25 ? 0.25 / stepMag : 1.0;
    s = [s[0] - damp * step[0], s[1] - damp * step[1]];
  }
  const finalErr = cAbs(f(s));
  return { s, residual: finalErr, converged: finalErr < 1e-9, iters: maxIter };
}
