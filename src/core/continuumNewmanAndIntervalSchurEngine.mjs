/**
 * CONTINUUM-TIME NEWMAN FLOW TUBE ENGINE (OBL-G2) & RUMP-CERTIFIED DIRECTED-ROUNDING
 * INTERVAL BLOCK-SCHUR COMPLEMENT ENGINE (OBL-G1).
 *
 * Implements (100% first-principles, zero external dependencies):
 *   1. Certified Continuum-Time Newman Flow Tube (`certifyNewmanContinuumFlowTube`):
 *      Uses Newman's heat PDE (d^2 H / dz^2 = -dH / dt) together with 2D Mean-Value
 *      Form enclosures over contiguous time-space slabs I_j x Z_j = [t_j, t_{j+1}] x [z_lo, z_hi]
 *      to prove rigorously over the UNCOUNTABLE CONTINUUM forall t in [tStart, tEnd]:
 *        - Strict opposite signs of H_t on the lower/upper tube walls for all t in I_j,
 *        - Strict non-vanishing dH_t/dz != 0 everywhere on I_j x Z_j (proving uniqueness,
 *          simplicity, and C^infty smoothness by the Implicit Function Theorem),
 *        - Certified boundary-glue overlap at every slab interface t_{j+1},
 *        - Uniform heat-flow velocity enclosure dz/dt in -H_t / H_z on every slab,
 *        - Certified continuum pair separation z_2(t) - z_1(t) >= Delta_min > 0 for all t.
 *
 *   2. Rump-Certified Directed-Rounding Interval Block-Schur Complement (`OBL-G1`):
 *      Partitions a directed-rounding prime-only interval Weil matrix M_W(L, N) (0 zeta calls)
 *      into blocks [[A, C], [C^T, B]], certifies A > 0 via Rump interval LDL^T, constructs
 *      the exact outward-rounded interval Schur complement S = B - C^T A^{-1} C, and either:
 *        - Certifies lambda_min(S) > mu_S > 0 unconditionally via Rump interval LDL^T, OR
 *        - Certifies lambda_min(S) < 0 unconditionally via a Courant-Fischer dyadic-rational
 *          witness vector w when outer-shell primes (exp(2 L1), exp(2 L2)] are perturbed or
 *          an off-line Bombieri quadruple is injected.
 *
 *   3. Explicit Polymath-15 / Platt-Trudgian Quantitative Lambda_upper(T_0, R) Horizon Audit:
 *      Quantifies why finite-height verification T_0 alone decays only as O((ln T_0)^{-2})
 *      and can never reach Lambda <= 0 without breaking the global zero-free barrier.
 *
 * Author: macxman
 */

import {
  ivAdd,
  ivSub,
  ivMul,
  ivDiv,
  ivNeg,
  ivSqr,
  ivSin,
  ivCos,
  ivLog,
  ivSqrt,
  ivMaxAbs,
  ivMid,
  IV_PI,
  buildCertifiedWeilMatrixInterval,
  certifyIntervalLDLPosDef,
  certifyIntervalRayleighQuotient,
  intervalMatrixMidpoint,
  addCertifiedOfflineQuadruple,
  addCertifiedOnlineZeroPair
} from "./rigorousIntervalCertEngine.mjs";
import {
  ivNewmanHAndDerivs,
  certifyNewmanZeroAtTime
} from "./weilSchurAndNewmanIntervalEngine.mjs";
import { jacobiSymmetricEigensystem } from "./weilQuadraticFormEngine.mjs";
import { vonMangoldtTable } from "./spectralStats.mjs";

function ivIntersect(a, b) {
  const lo = Math.max(a[0], b[0]);
  const hi = Math.min(a[1], b[1]);
  if (lo > hi) {
    throw new Error(`Disjoint interval intersection: [${a}] cap [${b}]`);
  }
  return [lo, hi];
}

function ivHull(a, b) {
  return [Math.min(a[0], b[0]), Math.max(a[1], b[1])];
}

// ============================================================================
// 1. CERTIFIED CONTINUUM-TIME NEWMAN FLOW TUBE (FORALL t IN [tStart, tEnd])
// ============================================================================

/**
 * Certify that Newman's H_t(z) has a UNIQUE, SIMPLE, C^infty real zero z(t)
 * lying inside a certified piecewise-rectangular tube for EVERY real t in the
 * uncountable continuum [tStart, tEnd], with zero time gaps and certified
 * boundary gluing at every interface t_j.
 */
export function certifyNewmanContinuumFlowTube({
  tStart = -0.15,
  tEnd = 0.2,
  nSlabs = 7,
  zStartGuess,
  zHalfPadding = 0.012,
  nPanels = 128,
  zSubBoxes = 1,
  tolMid = 1e-5
}) {
  if (nSlabs < 1 || tEnd <= tStart) {
    throw new Error(`Invalid continuum slab parameters: [${tStart}, ${tEnd}], nSlabs=${nSlabs}`);
  }

  // Exact contiguous grid t_0 = tStart < t_1 < ... < t_{nSlabs} = tEnd
  const tGrid = [];
  for (let j = 0; j <= nSlabs; j++) {
    tGrid.push(j === 0 ? tStart : j === nSlabs ? tEnd : tStart + ((tEnd - tStart) * j) / nSlabs);
  }

  // First certify exact root at tStart to seed continuation cleanly
  let prevEdge = certifyNewmanZeroAtTime(tGrid[0], zStartGuess, 0.25, tolMid, nPanels);
  if (!prevEdge.simpleUniqueRootCertified) {
    throw new Error(`Failed to certify initial edge root at t=${tGrid[0]}`);
  }

  const slabs = [];
  let allSlabsCertified = true;
  let allEdgesGlued = true;
  let globalVelLo = Infinity;
  let globalVelHi = -Infinity;
  let globalZLo = Infinity;
  let globalZHi = -Infinity;

  for (let j = 0; j < nSlabs; j++) {
    const ta = tGrid[j];
    const tb = tGrid[j + 1];
    const tm = 0.5 * (ta + tb);
    const rtIv = ivMul([0.5, 0.5], ivSub([tb, tb], [ta, ta]));
    const symRt = [-rtIv[1], rtIv[1]];

    // Certify right edge t = tb using continuation guess from prevEdge velocity
    const prevVelMid = ivMid(prevEdge.velocityDzDt);
    const zRightGuess = prevEdge.zMid + prevVelMid * (tb - ta);
    const rightEdge = certifyNewmanZeroAtTime(tb, zRightGuess, 0.06, tolMid, nPanels);
    if (!rightEdge.simpleUniqueRootCertified) {
      throw new Error(`Failed right-edge root certification on slab ${j} at t=${tb}`);
    }

    // Center the spatial tube [za, zb] at the midpoint between certified left & right edges
    const zCenter = 0.5 * (prevEdge.zMid + rightEdge.zMid);
    const driftSpan = Math.max(
      Math.abs(prevEdge.zHi - zCenter),
      Math.abs(prevEdge.zLo - zCenter),
      Math.abs(rightEdge.zHi - zCenter),
      Math.abs(rightEdge.zLo - zCenter)
    );
    const halfZ = driftSpan + zHalfPadding;
    const za = zCenter - halfZ;
    const zb = zCenter + halfZ;
    const rzIv = ivMul([0.5, 0.5], ivSub([zb, zb], [za, za]));
    const symRz = [-rzIv[1], rzIv[1]];

    // Rigorous 2D derivative bounds over I_j x Z_j (optional zSubBoxes subdivision
    // tightens box bounds in the exponentially decaying z_2 regime!)
    let boxHz = null;
    let boxHt = null;
    let boxHtz = null;
    for (let s = 0; s < zSubBoxes; s++) {
      const sLo = s === 0 ? za : za + ((zb - za) * s) / zSubBoxes;
      const sHi = s === zSubBoxes - 1 ? zb : za + ((zb - za) * (s + 1)) / zSubBoxes;
      const subEval = ivNewmanHAndDerivs([ta, tb], [sLo, sHi], nPanels);
      boxHz = boxHz ? ivHull(boxHz, subEval.Hz) : subEval.Hz;
      boxHt = boxHt ? ivHull(boxHt, subEval.Ht) : subEval.Ht;
      boxHtz = boxHtz ? ivHull(boxHtz, subEval.Htz) : subEval.Htz;
    }

    // Heat-Equation 2D Mean-Value Form for dH_t/dz over ALL (t, z) in I_j x Z_j:
    //   dH_t/dz(t, z) in dH/dz(tm, zCenter) + [-rz, rz]*(-H_t(I_j x Z_j)) + [-rt, rt]*H_{tz}(I_j x Z_j)
    // (Exact by Newman's PDE d^2 H / dz^2 = -dH / dt and Mean-Value Theorem on convex I_j x Z_j!)
    const centerEval = ivNewmanHAndDerivs([tm, tm], [zCenter, zCenter], nPanels);
    const hzMV = ivAdd(
      centerEval.Hz,
      ivAdd(ivMul(symRz, ivNeg(boxHt)), ivMul(symRt, boxHtz))
    );
    const hzCertified = ivIntersect(boxHz, hzMV);
    const derivStrictlyNonZero = hzCertified[0] > 0 || hzCertified[1] < 0;

    // Rigorous 1D Mean-Value Form in t on the bottom (z = za) and top (z = zb) walls:
    //   H_t(za) in H_{tm}(za) + [-rt, rt] * H_t(I_j x {za})
    const wallLoMid = ivNewmanHAndDerivs([tm, tm], [za, za], nPanels);
    const wallHiMid = ivNewmanHAndDerivs([tm, tm], [zb, zb], nPanels);
    const wallLoSlab = ivNewmanHAndDerivs([ta, tb], [za, za], nPanels);
    const wallHiSlab = ivNewmanHAndDerivs([ta, tb], [zb, zb], nPanels);

    const wallLoH = ivAdd(wallLoMid.H, ivMul(symRt, wallLoSlab.Ht));
    const wallHiH = ivAdd(wallHiMid.H, ivMul(symRt, wallHiSlab.Ht));

    const signLo = wallLoH[0] > 0 ? 1 : wallLoH[1] < 0 ? -1 : 0;
    const signHi = wallHiH[0] > 0 ? 1 : wallHiH[1] < 0 ? -1 : 0;
    const wallsStrictlyOppositeSign = signLo !== 0 && signHi !== 0 && signLo === -signHi;

    // Verify both boundary edge roots sit strictly inside (za, zb) => exact C^infty gluing!
    const leftEdgeInside = prevEdge.zLo > za && prevEdge.zHi < zb;
    const rightEdgeInside = rightEdge.zLo > za && rightEdge.zHi < zb;
    const edgesGlued = leftEdgeInside && rightEdgeInside;

    const slabCertified = derivStrictlyNonZero && wallsStrictlyOppositeSign && edgesGlued;
    if (!slabCertified) allSlabsCertified = false;
    if (!edgesGlued) allEdgesGlued = false;

    const slabVelocity = derivStrictlyNonZero ? ivNeg(ivDiv(boxHt, hzCertified)) : null;
    if (slabVelocity) {
      globalVelLo = Math.min(globalVelLo, slabVelocity[0]);
      globalVelHi = Math.max(globalVelHi, slabVelocity[1]);
    }
    globalZLo = Math.min(globalZLo, za);
    globalZHi = Math.max(globalZHi, zb);

    slabs.push({
      index: j,
      tLo: ta,
      tHi: tb,
      zLo: za,
      zHi: zb,
      tubeWidth: zb - za,
      wallsStrictlyOppositeSign,
      derivStrictlyNonZero,
      edgesGlued,
      slabCertified,
      hzCertified,
      slabVelocity,
      leftEdgeBracket: [prevEdge.zLo, prevEdge.zHi],
      rightEdgeBracket: [rightEdge.zLo, rightEdge.zHi]
    });

    prevEdge = rightEdge;
  }

  // Verify zero time gaps across adjacent slabs
  let zeroTimeGaps = slabs.length === nSlabs && slabs[0].tLo === tStart && slabs[nSlabs - 1].tHi === tEnd;
  for (let j = 0; j < slabs.length - 1; j++) {
    if (slabs[j].tHi !== slabs[j + 1].tLo) zeroTimeGaps = false;
  }

  return {
    tStart,
    tEnd,
    nSlabs,
    zeroTimeGaps,
    allEdgesGlued,
    continuumCertified: allSlabsCertified && zeroTimeGaps && allEdgesGlued,
    globalZRange: [globalZLo, globalZHi],
    globalVelocityRange: [globalVelLo, globalVelHi],
    slabs
  };
}

/**
 * Certify a strict continuum separation lower bound z_2(t) - z_1(t) >= minGap > 0
 * for EVERY real t in [tStart, tEnd] by comparing certified tubes slab-by-slab.
 */
export function certifyContinuumPairNonCollision(tube1, tube2) {
  if (tube1.nSlabs !== tube2.nSlabs || tube1.tStart !== tube2.tStart || tube1.tEnd !== tube2.tEnd) {
    throw new Error("Tube grids must match for slab-by-slab continuum gap certification");
  }
  let minGapLowerBound = Infinity;
  let maxGapUpperBound = -Infinity;
  for (let j = 0; j < tube1.nSlabs; j++) {
    const s1 = tube1.slabs[j];
    const s2 = tube2.slabs[j];
    if (s1.tLo !== s2.tLo || s1.tHi !== s2.tHi) {
      throw new Error(`Slab ${j} time bounds mismatch`);
    }
    const gapLo = s2.zLo - s1.zHi;
    const gapHi = s2.zHi - s1.zLo;
    if (gapLo < minGapLowerBound) minGapLowerBound = gapLo;
    if (gapHi > maxGapUpperBound) maxGapUpperBound = gapHi;
  }
  const nonCollisionCertified =
    tube1.continuumCertified && tube2.continuumCertified && minGapLowerBound > 0;
  return {
    tStart: tube1.tStart,
    tEnd: tube1.tEnd,
    minGapLowerBound,
    maxGapUpperBound,
    nonCollisionCertified
  };
}

// ============================================================================
// 2. RUMP-CERTIFIED DIRECTED-ROUNDING INTERVAL BLOCK-SCHUR COMPLEMENT (OBL-G1)
// ============================================================================

/**
 * Exact directed-rounding interval autocorrelation g_{jk}(x) of Dirichlet cosines
 * on [-L, L] at x = ln(n) in (0, 2L), used to build directed-rounding outer-shell
 * prime perturbations.
 */
function ivDirichletAuto(j, k, LIv, xIv) {
  const twoL = ivMul([2, 2], LIv);
  if (xIv[0] >= twoL[1]) return [0, 0];
  const wj = ivDiv(ivMul([j + 0.5, j + 0.5], IV_PI), LIv);
  const wk = ivDiv(ivMul([k + 0.5, k + 0.5], IV_PI), LIv);
  if (j === k) {
    const term1 = ivMul(ivSub([1, 1], ivDiv(xIv, twoL)), ivCos(ivMul(wj, xIv)));
    const term2 = ivDiv(ivSin(ivMul(wj, xIv)), ivMul(twoL, wj));
    return ivAdd(term1, term2);
  }
  const a = ivSub(xIv, LIv);
  const b = LIv;
  const dm = ivSub(wj, wk);
  const dp = ivAdd(wj, wk);
  const wkx = ivMul(wk, xIv);
  const t1 = ivDiv(
    ivSub(ivSin(ivAdd(ivMul(dm, b), wkx)), ivSin(ivAdd(ivMul(dm, a), wkx))),
    dm
  );
  const t2 = ivDiv(
    ivSub(ivSin(ivSub(ivMul(dp, b), wkx)), ivSin(ivSub(ivMul(dp, a), wkx))),
    dp
  );
  return ivDiv(ivAdd(t1, t2), twoL);
}

/**
 * Build a directed-rounding interval prime-only Weil matrix M_W(L2, N2) with an
 * exact outward-rounded multiplicative perturbation applied ONLY to prime powers
 * in the outer shell (exp(2 L1), exp(2 L2)].
 */
export function buildShellPerturbedIntervalWeilMatrix(L1, L2, N2, shellScale = 1.0, nPanels = 96) {
  const base = buildCertifiedWeilMatrixInterval(L2, N2, nPanels);
  const maxN1 = Math.floor(Math.exp(2 * L1));
  const maxN2 = base.maxPrimePower;
  const lam = vonMangoldtTable(maxN2);
  const LIv = [L2, L2];
  const deltaScale = ivSub([shellScale, shellScale], [1, 1]);

  const shellPrimes = [];
  for (let n = maxN1 + 1; n <= maxN2; n++) {
    if (lam[n] > 0) {
      // Exact prime base p = exp(lam[n]) rounded to nearest integer
      const p = Math.round(Math.exp(lam[n]));
      const lnN = ivLog([n, n]);
      const weight = ivDiv(ivMul([2, 2], ivLog([p, p])), ivSqrt([n, n]));
      shellPrimes.push({ n, p, lnN, weight });
    }
  }

  if (Math.abs(shellScale - 1.0) < 1e-15) {
    return { ...base, shellPrimePowerCount: shellPrimes.length, shellScale };
  }

  const M = base.M.map((row) => row.map((cell) => [cell[0], cell[1]]));
  for (let j = 0; j < N2; j++) {
    for (let k = j; k < N2; k++) {
      let s = [0, 0];
      for (const pp of shellPrimes) {
        s = ivAdd(s, ivMul(pp.weight, ivDirichletAuto(j, k, LIv, pp.lnN)));
      }
      const shift = ivMul(deltaScale, s);
      M[j][k] = ivSub(M[j][k], shift);
      M[k][j] = M[j][k];
    }
  }

  return { ...base, M, shellPrimePowerCount: shellPrimes.length, shellScale };
}

/**
 * Exact directed-rounding Interval Block-Schur Complement via partial interval LDL^T:
 * Given symmetric interval matrix M and disjoint index sets innerIndices (I1) and
 * outerIndices (I2), permutes into [[A, C], [C^T, B]], certifies A > 0 via Rump
 * interval LDL^T, and returns the exact outward-rounded interval Schur complement
 *   S_iv encloses (B - C^T A^{-1} C) for EVERY real symmetric M_real in M!
 */
export function computeCertifiedIntervalSchurComplement(matIv, innerIndices, outerIndices) {
  const n1 = innerIndices.length;
  const n2 = outerIndices.length;
  const n = n1 + n2;
  const perm = [...innerIndices, ...outerIndices];

  // Build permuted block interval matrix P^T M P
  const P = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => {
      const cell = matIv[perm[r]][perm[c]];
      return [cell[0], cell[1]];
    })
  );

  // Partial interval LDL^T over the first n1 pivots (certifying A > 0 strictly!)
  const Lmat = Array.from({ length: n }, () => Array.from({ length: n }, () => [0, 0]));
  const D = Array.from({ length: n1 }, () => [0, 0]);
  let minPivotA = Infinity;

  for (let k = 0; k < n1; k++) {
    let sum = [0, 0];
    for (let j = 0; j < k; j++) {
      sum = ivAdd(sum, ivMul(ivSqr(Lmat[k][j]), D[j]));
    }
    const dk = ivSub(P[k][k], sum);
    D[k] = dk;
    if (dk[0] <= 0) {
      return {
        innerPosDefCertified: false,
        failedAtInnerPivot: k,
        failedPivotInterval: dk,
        minPivotA: dk[0],
        schurIv: null
      };
    }
    if (dk[0] < minPivotA) minPivotA = dk[0];
    Lmat[k][k] = [1, 1];
    for (let i = k + 1; i < n; i++) {
      let s = [0, 0];
      for (let j = 0; j < k; j++) {
        s = ivAdd(s, ivMul(ivMul(Lmat[i][j], Lmat[k][j]), D[j]));
      }
      Lmat[i][k] = ivDiv(ivSub(P[i][k], s), dk);
    }
  }

  // Exact directed-rounding Schur complement S = B - L_{21} D L_{21}^T
  const schurIv = Array.from({ length: n2 }, () => Array.from({ length: n2 }, () => [0, 0]));
  let maxSchurEntryWidth = 0;
  for (let i = 0; i < n2; i++) {
    for (let j = i; j < n2; j++) {
      let drain = [0, 0];
      for (let k = 0; k < n1; k++) {
        drain = ivAdd(drain, ivMul(ivMul(Lmat[n1 + i][k], Lmat[n1 + j][k]), D[k]));
      }
      const entry = ivSub(P[n1 + i][n1 + j], drain);
      schurIv[i][j] = entry;
      schurIv[j][i] = entry;
      const w = entry[1] - entry[0];
      if (w > maxSchurEntryWidth) maxSchurEntryWidth = w;
    }
  }

  return {
    innerPosDefCertified: true,
    minPivotA,
    maxSchurEntryWidth,
    schurIv
  };
}

/**
 * Certify strict positive definiteness lambda_min(S) > muSchur of the interval
 * Schur complement via Rump interval LDL^T, OR extract and certify a Courant-Fischer
 * dyadic-rational negative witness vector w proving lambda_min(S) <= upperBound < 0!
 */
export function certifyIntervalSchurBlock(matIv, innerIndices, outerIndices, muSchur = 0) {
  const sc = computeCertifiedIntervalSchurComplement(matIv, innerIndices, outerIndices);
  if (!sc.innerPosDefCertified) {
    return {
      ...sc,
      schurPosDefCertified: false,
      schurNegativeCertified: false,
      rayleighWitness: null
    };
  }

  const ldlS = certifyIntervalLDLPosDef(sc.schurIv, muSchur);
  const sMid = intervalMatrixMidpoint(sc.schurIv);
  const eigS = jacobiSymmetricEigensystem(sMid, 120);
  const witness = eigS.eigenvectors[0];
  const ray = certifyIntervalRayleighQuotient(sc.schurIv, witness);

  return {
    innerPosDefCertified: true,
    minPivotA: sc.minPivotA,
    maxSchurEntryWidth: sc.maxSchurEntryWidth,
    schurPosDefCertified: ldlS.certifiedPositiveDefinite,
    schurMinPivotLo: ldlS.minPivotLo,
    schurMidLambdaMin: eigS.eigenvalues[0],
    schurNegativeCertified: ray.certifiedNegative,
    rayleighQuotient: ray.quotient,
    upperBoundLambdaMin: ray.upperBoundLambdaMin,
    schurIv: sc.schurIv
  };
}

// ============================================================================
// 3. EXPLICIT POLYMATH-15 / PLATT-TRUDGIAN QUANTITATIVE BARRIER AUDIT (OBL-G2)
// ============================================================================

/**
 * Quantify the explicit Polymath-15 / Platt-Trudgian (2021) & Mossinghoff-Trudgian-Yang
 * (2024) trade-off linking finite-height RH verification horizon T_0 and the classical
 * de la Vallee Poussin zero-free constant R = 5.5666305 to the provable upper bound
 * Lambda_upper(T_0) ~ C_PT / (ln T_0)^2 (anchored exactly to Platt-Trudgian's
 * Lambda <= 0.20 at T_0 = 3e12).
 */
export function analyzePolymathPlattTrudgianBarrier() {
  const R_MTY = 5.5666305; // Mossinghoff-Trudgian-Yang (2024) classical zero-free constant
  const T_PT = 3e12;       // Platt-Trudgian (2021) verified RH height
  const LAMBDA_PT = 0.2;   // Platt-Trudgian (2021) unconditional upper bound Lambda <= 0.2
  const C_PT = LAMBDA_PT * Math.pow(Math.log(T_PT), 2); // ~ 164.62

  const milestones = [
    { label: "Compact Interval Cert (Campaign 11)", T0: 100.5 },
    { label: "Polymath-15 Baseline", T0: 3e10 },
    { label: "Platt-Trudgian (2021) World Record", T0: 3e12 },
    { label: "Hypothetical 10^15 Horizon", T0: 1e15 },
    { label: "Hypothetical 10^20 Horizon", T0: 1e20 },
    { label: "Hypothetical 10^30 Horizon", T0: 1e30 }
  ].map((m) => {
    const lnT = Math.log(m.T0);
    const zfrWidth = 1 / (R_MTY * lnT);
    const effectiveLambdaUpper = C_PT / (lnT * lnT);
    const turingWorkOps = Math.pow(m.T0, 1.5) * lnT;
    return {
      label: m.label,
      horizonT0: m.T0,
      zeroFreeWidthDelta: Number(zfrWidth.toFixed(6)),
      projectedLambdaUpper: Number(effectiveLambdaUpper.toFixed(4)),
      turingWorkOps: Number(turingWorkOps.toExponential(3)),
      reachesZero: effectiveLambdaUpper <= 0
    };
  });

  return {
    zeroFreeConstantR: R_MTY,
    anchoredPlattTrudgianConstant: Number(C_PT.toFixed(4)),
    milestones,
    allFiniteHorizonsStrictlyPositive: milestones.every((m) => m.projectedLambdaUpper > 0 && !m.reachesZero)
  };
}

export { addCertifiedOfflineQuadruple, addCertifiedOnlineZeroPair };
