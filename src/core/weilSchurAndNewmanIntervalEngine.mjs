/**
 * WEIL SCHUR-COMPLEMENT RENORMALIZATION FLOW (OBL-G1) & RIGOROUS DIRECTED-ROUNDING
 * INTERVAL ENGINE FOR DE BRUIJN-NEWMAN H_t(z) (OBL-G2).
 *
 * Implements (100% first-principles, zero external dependencies):
 *   1. Exact isometric embedding Q: L^2([-L1, L1]) -> L^2([-L2, L2]) in the
 *      Dirichlet-cosine basis, exact orthonormal completion U = [U_1, U_perp],
 *      and block decomposition of the prime-only Weil matrix M_W(L2, N2):
 *        U^T M_W(L2, N2) U = [[A, C], [C^T, B]].
 *   2. Exact Albert-Schur complement S_eps(L1 -> L2) = B - C^T (A + eps I)^{-1} C
 *      and near-kernel Cauchy-Schwarz compatibility diagnostics measuring the
 *      non-local prime-cancellation conspiracy required to extend Weil positivity
 *      from L1 to L2 (OBL-G1).
 *   3. Exact directed-rounding interval evaluator `ivNewmanH(tIv, zIv)` for the
 *      de Bruijn-Newman entire function H_t(z) = int_0^infty e^{t u^2} Phi(u) cos(z u) du
 *      with provable series-tail bound (n > 5), provable integral-tail bound (u > 1.6),
 *      and Midpoint + 2nd-order Interval Taylor Jet quadrature, plus certified interval
 *      bracketing of Newman zeros z_k(t) across t in [-0.15, +0.20] (OBL-G2).
 *
 * Zero external dependencies — pure Node.js (>= 18).
 * Author: macxman
 */

import {
  omegaK,
  buildPrimeOnlyWeilMatrix,
  addOfflineQuadrupleToWeilMatrix,
  addOnlineZeroPairToWeilMatrix,
  jacobiSymmetricEigensystem
} from "./weilQuadraticFormEngine.mjs";
import {
  nUp,
  ivAdd,
  ivSub,
  ivMul,
  ivSqr,
  ivDiv,
  ivNeg,
  ivExp,
  ivCos,
  ivSin,
  ivMaxAbs,
  IV_PI
} from "./rigorousIntervalCertEngine.mjs";

// ============================================================================
// 1. EXACT NESTED SUPPORT EMBEDDING & WEIL SCHUR-COMPLEMENT RG FLOW (OBL-G1)
// ============================================================================

/**
 * Exact L^2 inner product <phi_m^{(L2)}, phi_k^{(L1)}> on [-L1, L1] (L1 < L2):
 *   (1 / sqrt(L1 L2)) * int_{-L1}^{L1} cos(w2 x) cos(w1 x) dx
 *   = (1 / sqrt(L1 L2)) * [ sin((w2 - w1) L1)/(w2 - w1) + sin((w2 + w1) L1)/(w2 + w1) ].
 */
export function nestedCosineOverlap(m, L2, k, L1) {
  const w2 = omegaK(m, L2);
  const w1 = omegaK(k, L1);
  const dm = w2 - w1;
  const dp = w2 + w1;
  const t1 = Math.abs(dm) < 1e-12 ? L1 : Math.sin(dm * L1) / dm;
  const t2 = Math.abs(dp) < 1e-12 ? L1 : Math.sin(dp * L1) / dp;
  return (t1 + t2) / Math.sqrt(L1 * L2);
}

/**
 * Build exact orthonormal block frame U = [U_1, U_perp] in R^{N2 x N2} where
 * columns of U_1 (N2 x N1) span the isometric image of L^2([-L1, L1]) inside
 * the N2-dimensional Dirichlet-cosine subspace of L^2([-L2, L2]), and columns
 * of U_perp (N2 x (N2 - N1)) span the exact orthogonal boundary-annulus complement.
 */
export function buildNestedSupportFrame(L1, N1, L2, N2) {
  if (!(L1 < L2)) throw new Error(`Requires L1 < L2, got L1=${L1}, L2=${L2}`);
  if (!(N1 < N2)) throw new Error(`Requires N1 < N2, got N1=${N1}, N2=${N2}`);

  // Raw embedding matrix Q (N2 x N1)
  const Q = Array.from({ length: N2 }, (_, m) =>
    Float64Array.from({ length: N1 }, (_, k) => nestedCosineOverlap(m, L2, k, L1))
  );

  // Check raw isometric fidelity ||Q^T Q - I_{N1}||_max
  let rawIsoError = 0;
  for (let i = 0; i < N1; i++) {
    for (let j = 0; j < N1; j++) {
      let s = 0;
      for (let m = 0; m < N2; m++) s += Q[m][i] * Q[m][j];
      rawIsoError = Math.max(rawIsoError, Math.abs(s - (i === j ? 1 : 0)));
    }
  }

  // Twice-iterated Modified Gram-Schmidt (exact machine-precision orthonormalization)
  const cols = [];
  for (let k = 0; k < N1; k++) {
    const v = Float64Array.from({ length: N2 }, (_, m) => Q[m][k]);
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < cols.length; j++) {
        let dot = 0;
        for (let m = 0; m < N2; m++) dot += v[m] * cols[j][m];
        for (let m = 0; m < N2; m++) v[m] -= dot * cols[j][m];
      }
    }
    let norm = 0;
    for (let m = 0; m < N2; m++) norm += v[m] * v[m];
    norm = Math.sqrt(norm);
    for (let m = 0; m < N2; m++) v[m] /= norm;
    cols.push(v);
  }

  // Complete to full orthonormal basis of R^{N2} using standard basis pivots with max residual
  for (let added = 0; added < N2 - N1; added++) {
    let bestE = -1;
    let bestNorm = -1;
    let bestVec = null;
    for (let e = 0; e < N2; e++) {
      const v = new Float64Array(N2);
      v[e] = 1.0;
      for (let pass = 0; pass < 2; pass++) {
        for (let j = 0; j < cols.length; j++) {
          let dot = 0;
          for (let m = 0; m < N2; m++) dot += v[m] * cols[j][m];
          for (let m = 0; m < N2; m++) v[m] -= dot * cols[j][m];
        }
      }
      let norm2 = 0;
      for (let m = 0; m < N2; m++) norm2 += v[m] * v[m];
      if (norm2 > bestNorm) {
        bestNorm = norm2;
        bestE = e;
        bestVec = v;
      }
    }
    if (bestE < 0 || bestNorm < 1e-12) {
      throw new Error("Failed to complete orthonormal frame");
    }
    const invN = 1 / Math.sqrt(bestNorm);
    for (let m = 0; m < N2; m++) bestVec[m] *= invN;
    cols.push(bestVec);
  }

  // Verify orthogonality ||U^T U - I||_max
  let orthoError = 0;
  for (let i = 0; i < N2; i++) {
    for (let j = i; j < N2; j++) {
      let s = 0;
      for (let m = 0; m < N2; m++) s += cols[i][m] * cols[j][m];
      orthoError = Math.max(orthoError, Math.abs(s - (i === j ? 1 : 0)));
    }
  }

  return {
    L1,
    N1,
    L2,
    N2,
    U1: cols.slice(0, N1),
    Uperp: cols.slice(N1),
    U: cols,
    rawIsoError,
    orthoError
  };
}

function projectBlock(M, colsLeft, colsRight) {
  const r = colsLeft.length;
  const c = colsRight.length;
  const n = M.length;
  // Precompute M * colsRight
  const MR = Array.from({ length: c }, (_, j) => {
    const v = colsRight[j];
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0;
      const row = M[i];
      for (let k = 0; k < n; k++) s += row[k] * v[k];
      out[i] = s;
    }
    return out;
  });
  const B = Array.from({ length: r }, () => new Float64Array(c));
  for (let i = 0; i < r; i++) {
    const u = colsLeft[i];
    for (let j = 0; j < c; j++) {
      let s = 0;
      const mv = MR[j];
      for (let k = 0; k < n; k++) s += u[k] * mv[k];
      B[i][j] = s;
    }
  }
  return B;
}

/**
 * Analyze the exact Weil Renormalization-Group (RG) Schur-complement step L1 -> L2:
 *   U^T M2 U = [[A, C], [C^T, B]]
 *
 * Computes:
 *   - Nesting fidelity ||A - M_W(L1, N1)||_F (when compared against independent M1),
 *   - Regularized Albert-Schur complement S_eps = B - C^T (A + eps I)^{-1} C
 *     using exact spectral decomposition of A,
 *   - Exact Cauchy-Schwarz compatibility ratio on the ground mode u_0 of A:
 *       rho_CS(u_0) = ||C^T u_0||_2^2 / (max(1e-15, u_0^T A u_0) * lambda_max(B)),
 *   - Min eigenvalue of full M2 and min eigenvalue of Schur complement S_eps.
 */
export function analyzeWeilRGStep(M2, frame, epsReg = 1e-8) {
  const A = projectBlock(M2, frame.U1, frame.U1);
  const C = projectBlock(M2, frame.U1, frame.Uperp);
  const B = projectBlock(M2, frame.Uperp, frame.Uperp);
  const n1 = frame.N1;
  const nPerp = frame.N2 - frame.N1;

  // Symmetrize A and B cleanly against float rounding
  for (let i = 0; i < n1; i++) {
    for (let j = i + 1; j < n1; j++) {
      const avg = 0.5 * (A[i][j] + A[j][i]);
      A[i][j] = A[j][i] = avg;
    }
  }
  for (let i = 0; i < nPerp; i++) {
    for (let j = i + 1; j < nPerp; j++) {
      const avg = 0.5 * (B[i][j] + B[j][i]);
      B[i][j] = B[j][i] = avg;
    }
  }

  const eigA = jacobiSymmetricEigensystem(A, 160);
  const eigB = jacobiSymmetricEigensystem(B, 160);
  const eigFull = jacobiSymmetricEigensystem(M2, 180);

  // Compute C^T u_r for every eigenvector u_r of A
  const ctU = eigA.eigenvectors.map((u) => {
    const v = new Float64Array(nPerp);
    for (let j = 0; j < nPerp; j++) {
      let s = 0;
      for (let i = 0; i < n1; i++) s += C[i][j] * u[i];
      v[j] = s;
    }
    return v;
  });

  // Regularized Schur complement S_eps = B - sum_r (1 / (lam_r + epsReg)) * (C^T u_r)(C^T u_r)^T
  // Only invert positive/near-zero modes with lam_r + epsReg > 0 (or exact pseudoinverse above epsReg)
  const S = B.map((row) => Float64Array.from(row));
  let schurDrainTrace = 0;
  for (let r = 0; r < n1; r++) {
    const lam = eigA.eigenvalues[r];
    if (lam > epsReg) {
      const inv = 1 / lam;
      const v = ctU[r];
      for (let i = 0; i < nPerp; i++) {
        schurDrainTrace += inv * v[i] * v[i];
        for (let j = i; j < nPerp; j++) {
          S[i][j] -= inv * v[i] * v[j];
        }
      }
    }
  }
  for (let i = 0; i < nPerp; i++) {
    for (let j = i + 1; j < nPerp; j++) S[j][i] = S[i][j];
  }
  const eigS = jacobiSymmetricEigensystem(S, 160);

  // Near-kernel range leakage: max ||C^T u_r||_2 over modes with |lam_r| <= 1e-6
  let nearKernelCount = 0;
  let maxNearKernelLeakage = 0;
  for (let r = 0; r < n1; r++) {
    if (Math.abs(eigA.eigenvalues[r]) <= 1e-6) {
      nearKernelCount++;
      let n2 = 0;
      for (let j = 0; j < nPerp; j++) n2 += ctU[r][j] * ctU[r][j];
      maxNearKernelLeakage = Math.max(maxNearKernelLeakage, Math.sqrt(n2));
    }
  }

  // Ground-mode coupling norm ||C^T u_0||_2
  let ctU0Norm2 = 0;
  for (let j = 0; j < nPerp; j++) ctU0Norm2 += ctU[0][j] * ctU[0][j];
  const groundCouplingNorm = Math.sqrt(ctU0Norm2);
  const lamMaxB = Math.max(1e-12, eigB.eigenvalues[nPerp - 1]);

  // Exact Schur-compatibility excess: min eigenvalue of S_eps (and full M2)
  return {
    A,
    B,
    C,
    S,
    minEigA: eigA.eigenvalues[0],
    minEigB: eigB.eigenvalues[0],
    maxEigB: lamMaxB,
    minEigSchur: eigS.eigenvalues[0],
    minEigFull: eigFull.eigenvalues[0],
    schurDrainTrace,
    nearKernelCount,
    maxNearKernelLeakage,
    groundCouplingNorm,
    groundCauchySchwarzRatio: ctU0Norm2 / (Math.max(1e-12, Math.abs(eigA.eigenvalues[0])) * lamMaxB)
  };
}

/**
 * Build a prime-only Weil matrix M_W(L2, N2) with optional multiplicative noise
 * applied ONLY to primes in the outer shell (exp(2*L1), exp(2*L2)] to test the
 * non-local range-cancellation conspiracy of OBL-G1!
 */
export function buildShellPerturbedWeilMatrix(L1, L2, N2, shellScale = 1.0, nq = 80) {
  const base = buildPrimeOnlyWeilMatrix(L2, N2, nq);
  if (Math.abs(shellScale - 1.0) < 1e-15) return base;
  // Reconstruct the exact prime-power shell contribution in (exp(2*L1), exp(2*L2)]
  // and shift it by (shellScale - 1.0)
  const deltaScale = shellScale - 1.0;
  const maxN1 = Math.floor(Math.exp(2 * L1));
  const maxN2 = base.maxPrimePower;
  // Simple prime-power check up to maxN2
  const isPrimePower = (n) => {
    for (let p = 2; p * p <= n; p++) {
      if (n % p === 0) {
        let m = n;
        while (m % p === 0) m /= p;
        return m === 1 ? p : 0;
      }
    }
    return n >= 2 ? n : 0;
  };
  const evalAuto = (j, k, L, x) => {
    if (x >= 2 * L) return 0;
    const wj = omegaK(j, L);
    const wk = omegaK(k, L);
    if (j === k) return (1 - x / (2 * L)) * Math.cos(wj * x) + Math.sin(wj * x) / (2 * wj * L);
    const a = x - L, b = L, dm = wj - wk, dp = wj + wk;
    return (
      (Math.sin(dm * b + wk * x) - Math.sin(dm * a + wk * x)) / dm +
      (Math.sin(dp * b - wk * x) - Math.sin(dp * a - wk * x)) / dp
    ) / (2 * L);
  };

  const shellPrimes = [];
  for (let n = maxN1 + 1; n <= maxN2; n++) {
    const p = isPrimePower(n);
    if (p > 0) shellPrimes.push({ n, lnN: Math.log(n), weight: (2 * Math.log(p)) / Math.sqrt(n) });
  }

  const M = base.M.map((r) => Float64Array.from(r));
  for (let j = 0; j < N2; j++) {
    for (let k = j; k < N2; k++) {
      let s = 0;
      for (const pp of shellPrimes) s += pp.weight * evalAuto(j, k, L2, pp.lnN);
      // Remember Weil matrix has -primeSum, so scaling shell by shellScale adds -deltaScale * s
      M[j][k] -= deltaScale * s;
      M[k][j] = M[j][k];
    }
  }
  return { ...base, M, shellPrimePowerCount: shellPrimes.length, shellScale };
}

export { addOfflineQuadrupleToWeilMatrix, addOnlineZeroPairToWeilMatrix };

// ============================================================================
// 2. RIGOROUS DIRECTED-ROUNDING ORDER-8 TAYLOR-MODEL ENGINE FOR NEWMAN H_t(z)
// ============================================================================

// Normalized Interval Taylor Series (Taylor Model of order K):
//   array `a` of length K+1 where a[k] encloses f^{(k)}(u) / k! over u in [uLo, uHi].
const TM_ORDER = 8; // even order => exact remainder term (2 r^{K+1}/(K+1)) * c_K([a, b])

function tmConst(cIv, K = TM_ORDER) {
  const out = Array.from({ length: K + 1 }, () => [0, 0]);
  out[0] = cIv;
  return out;
}

function tmVar(uIv, K = TM_ORDER) {
  const out = Array.from({ length: K + 1 }, () => [0, 0]);
  out[0] = uIv;
  if (K >= 1) out[1] = [1, 1];
  return out;
}

function tmAdd(a, b) {
  return a.map((ai, k) => ivAdd(ai, b[k]));
}

function tmSub(a, b) {
  return a.map((ai, k) => ivSub(ai, b[k]));
}

function tmScale(a, cIv) {
  return a.map((ai) => ivMul(ai, cIv));
}

function tmMul(a, b) {
  const K = a.length - 1;
  const out = Array.from({ length: K + 1 }, () => [0, 0]);
  for (let k = 0; k <= K; k++) {
    let s = [0, 0];
    for (let j = 0; j <= k; j++) {
      s = ivAdd(s, ivMul(a[j], b[k - j]));
    }
    out[k] = s;
  }
  return out;
}

function tmExp(a) {
  const K = a.length - 1;
  const out = Array.from({ length: K + 1 }, () => [0, 0]);
  out[0] = ivExp(a[0]);
  for (let k = 1; k <= K; k++) {
    let s = [0, 0];
    for (let j = 1; j <= k; j++) {
      s = ivAdd(s, ivMul([j, j], ivMul(a[j], out[k - j])));
    }
    out[k] = ivDiv(s, [k, k]);
  }
  return out;
}

function tmCosSin(a) {
  const K = a.length - 1;
  const c = Array.from({ length: K + 1 }, () => [0, 0]);
  const s = Array.from({ length: K + 1 }, () => [0, 0]);
  c[0] = ivCos(a[0]);
  s[0] = ivSin(a[0]);
  for (let k = 1; k <= K; k++) {
    let sc = [0, 0];
    let ss = [0, 0];
    for (let j = 1; j <= k; j++) {
      const ja = ivMul([j, j], a[j]);
      sc = ivAdd(sc, ivMul(ja, s[k - j]));
      ss = ivAdd(ss, ivMul(ja, c[k - j]));
    }
    c[k] = ivNeg(ivDiv(sc, [k, k]));
    s[k] = ivDiv(ss, [k, k]);
  }
  return { cos: c, sin: s };
}

/**
 * Exact Order-8 Interval Taylor Model for Riemann's super-exponentially decaying kernel:
 *   Phi(u) = sum_{n=1}^{5} (2 pi^2 n^4 e^{9u} - 3 pi n^2 e^{5u}) * exp(-pi n^2 e^{4u}) + R_5(u)
 *
 * Provable series tail bound for n >= 6 and u >= 0:
 *   pi n^2 e^{4u} >= 36 pi > 113.09 => |R_5^{(k)}(u)/k!| < 1e-24 for all 0 <= k <= 8 and u >= 0.
 */
function tmRiemannPhi(uIv, nTerms = 5) {
  const uT = tmVar(uIv, TM_ORDER);
  const e4u = tmExp(tmScale(uT, [4, 4]));
  const e5u = tmExp(tmScale(uT, [5, 5]));
  const e9u = tmExp(tmScale(uT, [9, 9]));
  const pi2 = ivSqr(IV_PI);

  let sum = tmConst([0, 0], TM_ORDER);
  for (let n = 1; n <= nTerms; n++) {
    const n2 = [n * n, n * n];
    const n4 = [n * n * n * n, n * n * n * n];
    const c1 = ivMul([2, 2], ivMul(pi2, n4));
    const c2 = ivMul([3, 3], ivMul(IV_PI, n2));
    const pref = tmSub(tmScale(e9u, c1), tmScale(e5u, c2));
    const argExp = tmScale(e4u, ivNeg(ivMul(IV_PI, n2)));
    sum = tmAdd(sum, tmMul(pref, tmExp(argExp)));
  }

  const tail = 1e-24;
  return sum.map((ck) => ivAdd(ck, [-tail, tail]));
}

// Cache exact Phi(u) Taylor models per (nPanels, uMax) grid (independent of t and z!)
const PHI_GRID_CACHE = new Map();

function getPhiTaylorGrid(nPanels, uMax) {
  const key = `${nPanels}:${uMax}`;
  if (PHI_GRID_CACHE.has(key)) return PHI_GRID_CACHE.get(key);
  const h = uMax / nPanels;
  const panels = [];
  for (let i = 0; i < nPanels; i++) {
    const a = i * h;
    const b = i === nPanels - 1 ? uMax : (i + 1) * h;
    const m = 0.5 * (a + b);
    const rIv = ivMul([0.5, 0.5], ivSub([b, b], [a, a]));
    // Precompute exact odd powers 2 * r^{k+1} / (k + 1) for even k = 0, 2, 4, 6, 8
    const weights = {};
    let rPow = rIv;
    for (let k = 0; k <= TM_ORDER; k += 2) {
      weights[k] = ivDiv(ivMul([2, 2], rPow), [k + 1, k + 1]);
      if (k < TM_ORDER) rPow = ivMul(rPow, ivSqr(rIv));
    }
    const uMid = tmVar([m, m], TM_ORDER);
    const uBox = tmVar([a, b], TM_ORDER);
    panels.push({
      m,
      a,
      b,
      weights,
      uMid,
      u2Mid: tmMul(uMid, uMid),
      phiMid: tmRiemannPhi([m, m], 5),
      uBox,
      u2Box: tmMul(uBox, uBox),
      phiBox: tmRiemannPhi([a, b], 5)
    });
  }
  PHI_GRID_CACHE.set(key, panels);
  return panels;
}

function integrateTaylorModelPanel(tmMid, tmBox, weights) {
  // Exact Taylor's Theorem on [m - r, m + r] (even TM_ORDER = 8):
  //   int_{m-r}^{m+r} f(u) du in sum_{k=0,2,4,6} (2 r^{k+1}/(k+1)) c_k(m) + (2 r^9 / 9) c_8([a, b])
  let s = [0, 0];
  for (let k = 0; k < TM_ORDER; k += 2) {
    s = ivAdd(s, ivMul(weights[k], tmMid[k]));
  }
  return ivAdd(s, ivMul(weights[TM_ORDER], tmBox[TM_ORDER]));
}

/**
 * Rigorous directed-rounding interval enclosure for de Bruijn-Newman H_t(z),
 * dH_t/dz, and dH_t/dt = -d^2 H_t/dz^2 using Order-8 Interval Taylor-Model Quadrature:
 *   H_t(z)     = int_0^infty e^{t u^2} Phi(u) cos(z u) du
 *   H_t'(z)    = -int_0^infty u e^{t u^2} Phi(u) sin(z u) du
 *   dH_t/dt    = int_0^infty u^2 e^{t u^2} Phi(u) cos(z u) du
 *
 * Integral tail bound on [1.6, infty) with |t| <= 1: < 1e-24 (provable elementary bound).
 */
export function ivNewmanHAndDerivs(tIv, zIv, nPanels = 128, uMax = 1.6) {
  if (ivMaxAbs(tIv) > 1.0) {
    throw new Error(`ivNewmanHAndDerivs requires |t| <= 1.0 for tail certificate, got [${tIv}]`);
  }
  const panels = getPhiTaylorGrid(nPanels, uMax);
  let H = [0, 0];
  let Hz = [0, 0];
  let Ht = [0, 0];
  let Htz = [0, 0];

  for (let i = 0; i < panels.length; i++) {
    const p = panels[i];
    // Midpoint Taylor models
    const envMid = tmMul(tmExp(tmScale(p.u2Mid, tIv)), p.phiMid);
    const trigMid = tmCosSin(tmScale(p.uMid, zIv));
    const uEnvMid = tmMul(p.uMid, envMid);
    const u2EnvMid = tmMul(p.u2Mid, envMid);
    const fHMid = tmMul(envMid, trigMid.cos);
    const fHzMid = tmScale(tmMul(uEnvMid, trigMid.sin), [-1, -1]);
    const fHtMid = tmMul(u2EnvMid, trigMid.cos);
    const fHtzMid = tmScale(tmMul(tmMul(p.uMid, u2EnvMid), trigMid.sin), [-1, -1]);

    // Box Taylor models for rigorous order-8 Lagrange remainder c_8([a, b])
    const envBox = tmMul(tmExp(tmScale(p.u2Box, tIv)), p.phiBox);
    const trigBox = tmCosSin(tmScale(p.uBox, zIv));
    const uEnvBox = tmMul(p.uBox, envBox);
    const u2EnvBox = tmMul(p.u2Box, envBox);
    const fHBox = tmMul(envBox, trigBox.cos);
    const fHzBox = tmScale(tmMul(uEnvBox, trigBox.sin), [-1, -1]);
    const fHtBox = tmMul(u2EnvBox, trigBox.cos);
    const fHtzBox = tmScale(tmMul(tmMul(p.uBox, u2EnvBox), trigBox.sin), [-1, -1]);

    H = ivAdd(H, integrateTaylorModelPanel(fHMid, fHBox, p.weights));
    Hz = ivAdd(Hz, integrateTaylorModelPanel(fHzMid, fHzBox, p.weights));
    Ht = ivAdd(Ht, integrateTaylorModelPanel(fHtMid, fHtBox, p.weights));
    Htz = ivAdd(Htz, integrateTaylorModelPanel(fHtzMid, fHtzBox, p.weights));
  }

  const tailErr = 1e-24;
  return {
    H: ivAdd(H, [-tailErr, tailErr]),
    Hz: ivAdd(Hz, [-tailErr, tailErr]),
    Ht: ivAdd(Ht, [-tailErr, tailErr]),
    Htz: ivAdd(Htz, [-tailErr, tailErr]),
    tailBound: tailErr
  };
}

/**
 * Certify a strict interval bracket [zLo, zHi] containing a unique simple real zero
 * of Newman's H_t(z) via directed-rounding interval bisection (with trisection
 * fallback when midpoint lands directly on the root) followed by Certified Interval
 * Newton contraction, plus certified heat-flow velocity dz/dt = -H_t / H_z.
 */
export function certifyNewmanZeroAtTime(t, zGuess, halfWidth = 0.25, tol = 1e-7, nPanels = 160) {
  const tIv = [t, t];
  let a = zGuess - halfWidth;
  let b = zGuess + halfWidth;

  const evalA = ivNewmanHAndDerivs(tIv, [a, a], nPanels);
  const evalB = ivNewmanHAndDerivs(tIv, [b, b], nPanels);

  const sA = evalA.H[0] > 0 ? 1 : evalA.H[1] < 0 ? -1 : 0;
  const sB = evalB.H[0] > 0 ? 1 : evalB.H[1] < 0 ? -1 : 0;
  if (sA === 0 || sB === 0 || sA === sB) {
    throw new Error(
      `Failed initial Newman sign bracket at t=${t}, zGuess=${zGuess}: H(a)=[${evalA.H}], H(b)=[${evalB.H}]`
    );
  }

  for (let it = 0; it < 48; it++) {
    if (b - a <= tol) break;
    const mid = 0.5 * (a + b);
    const eMid = ivNewmanHAndDerivs(tIv, [mid, mid], nPanels);
    if (eMid.H[0] > 0) {
      if (sA > 0) a = mid;
      else b = mid;
    } else if (eMid.H[1] < 0) {
      if (sA < 0) a = mid;
      else b = mid;
    } else {
      // Midpoint interval encloses 0 (e.g. zGuess landed right on the root):
      // probe asymmetric trisection points to shrink both sides safely!
      const m1 = a + 0.35 * (b - a);
      const m2 = a + 0.65 * (b - a);
      const e1 = ivNewmanHAndDerivs(tIv, [m1, m1], nPanels);
      const e2 = ivNewmanHAndDerivs(tIv, [m2, m2], nPanels);
      let shrunk = false;
      if ((sA > 0 && e1.H[0] > 0) || (sA < 0 && e1.H[1] < 0)) {
        a = m1;
        shrunk = true;
      }
      if ((sB > 0 && e2.H[0] > 0) || (sB < 0 && e2.H[1] < 0)) {
        b = m2;
        shrunk = true;
      }
      if (!shrunk) break;
    }
  }

  // Certified Interval Newton tightening (3 steps):
  // If 0 not in H'([a,b]), then any root in [a,b] is unique, simple, and lies in
  // N([a,b]) = m - H(m) / H'([a,b]).
  let bracketEval = ivNewmanHAndDerivs(tIv, [a, b], nPanels);
  for (let nit = 0; nit < 3; nit++) {
    const nonZeroDeriv = bracketEval.Hz[0] > 0 || bracketEval.Hz[1] < 0;
    if (!nonZeroDeriv) break;
    const m = 0.5 * (a + b);
    const eMid = ivNewmanHAndDerivs(tIv, [m, m], nPanels);
    const step = ivDiv(eMid.H, bracketEval.Hz);
    const newtonIv = ivSub([m, m], step);
    const newA = Math.max(a, newtonIv[0]);
    const newB = Math.min(b, newtonIv[1]);
    if (newA < newB && newB - newA < b - a) {
      a = newA;
      b = newB;
      bracketEval = ivNewmanHAndDerivs(tIv, [a, b], nPanels);
    } else {
      break;
    }
  }

  const simpleUniqueRootCertified = bracketEval.Hz[0] > 0 || bracketEval.Hz[1] < 0;
  const velocityDzDt = simpleUniqueRootCertified
    ? ivNeg(ivDiv(bracketEval.Ht, bracketEval.Hz))
    : null;

  return {
    t,
    zLo: a,
    zHi: b,
    zMid: 0.5 * (a + b),
    width: b - a,
    simpleUniqueRootCertified,
    velocityDzDt,
    bracketHz: bracketEval.Hz
  };
}
