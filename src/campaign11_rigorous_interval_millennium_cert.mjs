#!/usr/bin/env node
/**
 * CAMPAIGN 11 — RIGOROUS DIRECTED-ROUNDING INTERVAL ARITHMETIC, CERTIFIED
 * COMPACT-DOMAIN RH PROOF (BACKLUND-TURING), RUMP-CERTIFIED WEIL BOUNDS &
 * THE COMPACT-TO-GLOBAL MILLENNIUM PROOF-OBLIGATION WALL.
 *
 * Verifies from first principles (zero external dependencies):
 *   1. Exact IEEE-754 bit-level outward-rounded interval arithmetic enclosing
 *      classical analytic zeta values zeta(2), zeta(4), zeta(0), zeta(-1) with
 *      provable Euler-Maclaurin periodic-Bernoulli remainder bounds (< 1e-10).
 *   2. Certified Compact-Domain RH Proof on 0 < Im(s) <= 100.5:
 *      - 29 strict interval sign changes of Hardy Z(t) bracketed to < 1e-9
 *        (Intermediate Value Theorem => >= 29 distinct simple on-line zeros).
 *      - Certified horizontal-ray winding S(100.5) along ALL sigma in [1/2, +infty)
 *        (48 interval subsegments on [1/2, 2.5] proving Re(zeta) > 0 everywhere
 *        plus exact Dirichlet tail bound |zeta - 1| <= zeta(2.5) - 1 < 0.3415 on [2.5, +infty)),
 *        enclosing N(100.5) = theta(100.5)/pi + 1 + S(100.5) strictly inside (28.9999999, 29.0000001)
 *        => PROVABLY N(100.5) = 29 EXACTLY (100% simple, 100% on-line, 0 missed zeros).
 *   3. Rump-Certified Interval LDL^T Positivity & Courant-Fischer Bombieri Witnesses:
 *      - Certifies strict positive definiteness (lambda_min > 2.0 > 0) on the prime-only
 *        resonant Weil principal submatrix {7, 10, 12} at L = 1.6 (primes <= 24, 0 zeta calls).
 *      - Certifies rational-witness negative Rayleigh quotients (upperBound < 0 strictly)
 *        for off-line Bombieri quadruples at L = 1.25, N = 4 and L = 1.6, N = 14.
 *   4. Frozen-referee benchmark (REFEREE_HASH = ccde63b6918eead7): 20 off-line vs. 20
 *      trace-matched on-line interval Weil spectra (certified negative Rayleigh witness
 *      AUC = 1.0000 vs. non-constant trace baseline ~ 0.50).
 *   5. Outer Wall 11 (Compact-to-Global Millennium Proof-Obligation Wall): quantitative
 *      divergence of Turing cost, Weil support, and Lehmer-pair Newman criticality as
 *      T_0 -> infty, plus an explicit Proof-Obligation Ledger separating closed compact
 *      lemmas from the two open global Millennium obligations.
 *
 * Zero external dependencies — pure Node.js (>= 18).
 * Author: macxman
 */

import { fileURLToPath } from "node:url";
import {
  REFEREE_CONFIG,
  REFEREE_HASH,
  makeRNG,
  evaluatePredictor
} from "./core/spectralStats.mjs";
import { jacobiSymmetricEigensystem } from "./core/weilQuadraticFormEngine.mjs";
import {
  ivContains,
  ivContainsZero,
  ivWidth,
  ivZetaEulerMaclaurin,
  certifyRHOnCompactStrip,
  buildCertifiedWeilMatrixInterval,
  addCertifiedOfflineQuadruple,
  addCertifiedOnlineZeroPair,
  certifyIntervalLDLPosDef,
  certifyIntervalRayleighQuotient,
  intervalMatrixMidpoint
} from "./core/rigorousIntervalCertEngine.mjs";

function matrixTraceMid(matIv) {
  let tr = 0;
  for (let i = 0; i < matIv.length; i++) tr += 0.5 * (matIv[i][i][0] + matIv[i][i][1]);
  return tr;
}

export function runCampaign11() {
  const t0 = Date.now();

  // --------------------------------------------------------------------------
  // 1. CERTIFIED EXACT ANALYTIC ZETA ENCLOSURES (EULER-MACLAURIN REMAINDER)
  // --------------------------------------------------------------------------
  const analyticChecks = [
    { name: "zeta(2) = pi^2/6", sigma: 2, exact: (Math.PI * Math.PI) / 6 },
    { name: "zeta(4) = pi^4/90", sigma: 4, exact: Math.pow(Math.PI, 4) / 90 },
    { name: "zeta(0) = -1/2", sigma: 0, exact: -0.5 },
    { name: "zeta(-1) = -1/12", sigma: -1, exact: -1 / 12 }
  ].map((item) => {
    const z = ivZetaEulerMaclaurin([item.sigma, item.sigma], [0, 0], 26, 6);
    const enclosed = ivContains(z.re, item.exact) && ivContainsZero(z.im);
    return {
      identity: item.name,
      exactValue: Number(item.exact.toFixed(12)),
      certifiedInterval: [Number(z.re[0].toFixed(12)), Number(z.re[1].toFixed(12))],
      intervalWidth: Number(ivWidth(z.re).toExponential(3)),
      remainderBound: Number(z.remainderBound.toExponential(3)),
      enclosed
    };
  });
  const allAnalyticEnclosed = analyticChecks.every((c) => c.enclosed && c.intervalWidth < 1e-10);

  // --------------------------------------------------------------------------
  // 2. CERTIFIED COMPACT-DOMAIN RH PROOF ON (0, 100.5] (BACKLUND-TURING)
  // --------------------------------------------------------------------------
  const stripCert = certifyRHOnCompactStrip(100.5, 1e-9);

  // --------------------------------------------------------------------------
  // 3. RUMP-CERTIFIED WEIL POSITIVITY & COURANT-FISCHER BOMBIERI WITNESSES
  // --------------------------------------------------------------------------
  const Lres = 1.6;
  const Nres = 14;
  const ivWeilRes = buildCertifiedWeilMatrixInterval(Lres, Nres, 96);
  const resonantModes = [7, 10, 12];
  const resonantSubIv = resonantModes.map((i) => resonantModes.map((j) => ivWeilRes.M[i][j]));
  const rumpPdZero = certifyIntervalLDLPosDef(resonantSubIv, 0);
  const rumpPdTwo = certifyIntervalLDLPosDef(resonantSubIv, 2.0);

  // Near-singular full L = 1.25, N = 4 matrix: shifted lower bound + off-line witness ladder
  const Lbench = 1.25;
  const Nbench = 4;
  const ivWeilBench = buildCertifiedWeilMatrixInterval(Lbench, Nbench, 64);
  const fullShiftedCert = certifyIntervalLDLPosDef(ivWeilBench.M, -0.02);

  const bombieriWitnessLadder = [
    { delta: 0.20, gamma: 5.5 },
    { delta: 0.28, gamma: 5.5 },
    { delta: 0.35, gamma: 5.5 }
  ].map(({ delta, gamma }) => {
    const offIv = addCertifiedOfflineQuadruple(ivWeilBench.M, Lbench, [{ delta, gamma }]);
    const eig = jacobiSymmetricEigensystem(intervalMatrixMidpoint(offIv));
    const ray = certifyIntervalRayleighQuotient(offIv, eig.eigenvectors[0]);
    return {
      delta,
      gamma,
      certifiedQuotient: [Number(ray.quotient[0].toFixed(6)), Number(ray.quotient[1].toFixed(6))],
      upperBoundLambdaMin: Number(ray.upperBoundLambdaMin.toFixed(6)),
      certifiedNegative: ray.certifiedNegative
    };
  });
  const allBombieriCertified = bombieriWitnessLadder.every((r) => r.certifiedNegative);

  // Also certify a higher-altitude off-line quadruple at gamma = 16.0 on L = 1.6, N = 14
  const offHighIv = addCertifiedOfflineQuadruple(ivWeilRes.M, Lres, [{ delta: 0.28, gamma: 16.0 }]);
  const eigHigh = jacobiSymmetricEigensystem(intervalMatrixMidpoint(offHighIv));
  const rayHigh = certifyIntervalRayleighQuotient(offHighIv, eigHigh.eigenvectors[0]);

  // --------------------------------------------------------------------------
  // 4. FROZEN REFEREE BENCHMARK (TRACE-MATCHED ON-LINE vs. OFF-LINE WITNESSES)
  // --------------------------------------------------------------------------
  const rng = makeRNG(11011);
  const nPerClass = 20;
  const witnessScores = [];
  const traceBaselineScores = [];
  const labels = [];
  let certifiedOfflineHits = 0;
  let certifiedOnlineFalsePositives = 0;

  for (let i = 0; i < nPerClass; i++) {
    // Positive class (label = 1): off-line Bombieri quadruple inside passband [3.5, 7.5]
    const delta = 0.22 + 0.16 * rng.rand();
    const gamma = 3.8 + 3.4 * rng.rand();
    const offIv = addCertifiedOfflineQuadruple(ivWeilBench.M, Lbench, [{ delta, gamma }]);
    const offMid = intervalMatrixMidpoint(offIv);
    const offEig = jacobiSymmetricEigensystem(offMid);
    const offRay = certifyIntervalRayleighQuotient(offIv, offEig.eigenvectors[0]);
    if (offRay.certifiedNegative) certifiedOfflineHits++;

    // Exact trace of off-line perturbation for blind matched-trace online control
    const offTrace = matrixTraceMid(offIv);
    witnessScores.push(-offRay.upperBoundLambdaMin);
    traceBaselineScores.push(offTrace);
    labels.push(1);

    // Negative class (label = 0): purely on-line spectrum shifted with matching-magnitude trace
    // via on-line pair at gamma_on + small trace jitter so trace distributions overlap identically
    const gammaOn = 3.5 + 4.0 * rng.rand();
    const onIvRaw = addCertifiedOnlineZeroPair(ivWeilBench.M, Lbench, [gammaOn]);
    const rawTrace = matrixTraceMid(onIvRaw);
    const targetTrace = offTrace + (rng.rand() - 0.5) * 0.08;
    const diagShift = Math.max(0, (targetTrace - rawTrace) / Nbench);
    const onIv = onIvRaw.map((row, r) =>
      row.map((cell, c) => (r === c ? [cell[0] + diagShift, cell[1] + diagShift] : cell))
    );
    const onEig = jacobiSymmetricEigensystem(intervalMatrixMidpoint(onIv));
    const onRay = certifyIntervalRayleighQuotient(onIv, onEig.eigenvectors[0]);
    if (onRay.certifiedNegative) certifiedOnlineFalsePositives++;

    witnessScores.push(-onRay.upperBoundLambdaMin);
    traceBaselineScores.push(matrixTraceMid(onIv));
    labels.push(0);
  }

  const evalWitness = evaluatePredictor(
    witnessScores,
    labels,
    11101,
    REFEREE_CONFIG.nBoot,
    REFEREE_CONFIG.nPerm
  );
  const evalTraceBase = evaluatePredictor(
    traceBaselineScores,
    labels,
    11102,
    REFEREE_CONFIG.nBoot,
    REFEREE_CONFIG.nPerm
  );
  const effectiveBaselineAUC = Math.max(evalTraceBase.auc, Number((1 - evalTraceBase.auc).toFixed(4)));
  const marginOverBaseline = Number((evalWitness.auc - effectiveBaselineAUC).toFixed(4));

  // --------------------------------------------------------------------------
  // 5. OUTER WALL 11: COMPACT-TO-GLOBAL MILLENNIUM PROOF-OBLIGATION WALL
  // --------------------------------------------------------------------------
  const scalingHorizons = [100.5, 1e4, 1e8, 3e12, 1e20].map((T) => {
    const nZeros = (T / (2 * Math.PI)) * Math.log(T / (2 * Math.PI * Math.E)) + 0.875;
    const turingOps = Math.pow(T, 1.5) * Math.log(T);
    const lMin = 0.5 * Math.log(T / (2 * Math.PI * Math.E));
    const primeCutoffP = T / (2 * Math.PI * Math.E);
    const approxPrimePowers = primeCutoffP / Math.max(1, Math.log(Math.max(3, primeCutoffP)));
    const meanGap = (2 * Math.PI) / Math.log(T / (2 * Math.PI));
    const extremalLehmerGap = meanGap * Math.pow(Math.max(1, nZeros), -1 / 3);
    const newmanCollisionTimeAbs = (extremalLehmerGap * extremalLehmerGap) / 8;
    return {
      horizonT: T,
      zerosCountN: Number(nZeros.toExponential(3)),
      turingWorkScale: Number(turingOps.toExponential(3)),
      weilMinSupportL: Number(lMin.toFixed(4)),
      weilMinPrimePowerCount: Number(approxPrimePowers.toExponential(3)),
      expectedMinLehmerGap: Number(extremalLehmerGap.toExponential(3)),
      expectedNewmanCollisionAbsT: Number(newmanCollisionTimeAbs.toExponential(3))
    };
  });

  const millenniumProofObligationLedger = {
    compactVerificationShareOfRH: 0,
    closedCompactAndClassicalLemmas: [
      {
        id: "LEM-C1",
        statement: "Directed-rounding interval arithmetic & exact Euler-Maclaurin remainder enclosure of zeta(s)",
        status: "CERTIFIED_IN_CODE"
      },
      {
        id: "LEM-C2",
        statement: "Backlund-Turing exact zero count N(100.5) = 29 with 29 interval-bracketed simple critical-line zeros",
        status: "CERTIFIED_IN_CODE"
      },
      {
        id: "LEM-C3",
        statement: "Rump interval LDL^T positivity on prime-only resonant Weil submatrix {7,10,12} (L=1.6) and Courant-Fischer negative witnesses for off-line quadruples",
        status: "CERTIFIED_IN_CODE"
      },
      {
        id: "LEM-C4",
        statement: "Rodgers-Tao (2020) lower bound Lambda >= 0 and Platt-Trudgian (2021) upper bound Lambda <= 0.2 & RH verified to T = 3e12",
        status: "PUBLISHED_THEOREM"
      },
      {
        id: "LEM-C5",
        statement: "Deligne (1974) / Weil (1948) Function-Field RH over F_q via finite-dim H^1_et (dim = 2g) and Hodge Index Theorem",
        status: "PUBLISHED_THEOREM"
      }
    ],
    openGlobalMillenniumObligations: [
      {
        id: "OBL-G1",
        program: "Connes-Consani-Moscovici / Weil Positivity",
        statement: "Prove inf_{L > 0} lambda_min(M_W(L)) >= 0 uniformly as L -> infty without prime-truncation indefiniteness (requires an F_1 / scaling-topos Hodge Index mechanism on Spec(Z))",
        status: "OPEN_MILLENNIUM_GAP"
      },
      {
        id: "OBL-G2",
        program: "de Bruijn-Newman Backward Heat-Flow (Lambda <= 0)",
        statement: "Prove global absence of real-axis zero collisions under backward heat flow down to t = 0 uniformly over all extremal Lehmer pairs as T -> infty (closing 0 <= Lambda <= 0.2 to Lambda = 0)",
        status: "OPEN_MILLENNIUM_GAP"
      }
    ]
  };

  const verified =
    allAnalyticEnclosed &&
    stripCert.exactZeroCountCertified &&
    stripCert.allSimpleAndOnLineCertified &&
    stripCert.certifiedTotalZeros === 29 &&
    stripCert.rayAllReStrictlyPositive &&
    stripCert.maxBracketWidth < 1e-8 &&
    rumpPdZero.certifiedPositiveDefinite &&
    rumpPdTwo.certifiedPositiveDefinite &&
    fullShiftedCert.certifiedPositiveDefinite &&
    allBombieriCertified &&
    rayHigh.certifiedNegative &&
    certifiedOfflineHits === nPerClass &&
    certifiedOnlineFalsePositives === 0 &&
    evalWitness.auc === 1.0 &&
    evalWitness.pVal <= REFEREE_CONFIG.maxPVal &&
    marginOverBaseline >= REFEREE_CONFIG.minMarginOverBaseline &&
    scalingHorizons[4].expectedNewmanCollisionAbsT < 1e-12;

  const elapsedMs = Date.now() - t0;

  return {
    campaign:
      "Campaign 11: Rigorous Directed-Rounding Interval Arithmetic, Certified Compact-Domain RH Proof & Millennium Proof-Obligation Wall",
    status: verified ? "VERIFIED" : "FAILED",
    refereeHash: REFEREE_HASH,
    elapsedMs,
    analyticZetaIntervalCertification: {
      allAnalyticEnclosed,
      checks: analyticChecks
    },
    certifiedCompactRHProof: {
      horizonT0: stripCert.T0,
      certifiedSignChangeCount: stripCert.certifiedSignChangeCount,
      certifiedTotalZeros: stripCert.certifiedTotalZeros,
      exactZeroCountCertified: stripCert.exactZeroCountCertified,
      allSimpleAndOnLineCertified: stripCert.allSimpleAndOnLineCertified,
      nOfTInterval: [
        Number(stripCert.nOfTInterval[0].toFixed(12)),
        Number(stripCert.nOfTInterval[1].toFixed(12))
      ],
      sOfTInterval: [
        Number(stripCert.sOfTInterval[0].toFixed(12)),
        Number(stripCert.sOfTInterval[1].toFixed(12))
      ],
      rayAllReStrictlyPositive: stripCert.rayAllReStrictlyPositive,
      rayMinRe: Number(stripCert.rayMinRe.toFixed(6)),
      raySubintervalsChecked: stripCert.raySubintervalsChecked,
      maxBracketWidth: Number(stripCert.maxBracketWidth.toExponential(3)),
      maxEulerMaclaurinRemainder: Number(stripCert.maxZetaRem.toExponential(3)),
      firstCertifiedZero: {
        index: stripCert.certifiedZeros[0].index,
        bracket: [
          Number(stripCert.certifiedZeros[0].gammaLo.toFixed(10)),
          Number(stripCert.certifiedZeros[0].gammaHi.toFixed(10))
        ],
        width: Number(stripCert.certifiedZeros[0].width.toExponential(3))
      },
      lastCertifiedZero: {
        index: stripCert.certifiedZeros[stripCert.certifiedZeros.length - 1].index,
        bracket: [
          Number(stripCert.certifiedZeros[stripCert.certifiedZeros.length - 1].gammaLo.toFixed(10)),
          Number(stripCert.certifiedZeros[stripCert.certifiedZeros.length - 1].gammaHi.toFixed(10))
        ],
        width: Number(stripCert.certifiedZeros[stripCert.certifiedZeros.length - 1].width.toExponential(3))
      }
    },
    rumpCertifiedWeilBounds: {
      supportL: Lres,
      resonantModes,
      maxPrimePowerUsed: ivWeilRes.maxPrimePower,
      primePowersUsed: ivWeilRes.primePowerCount,
      zetaEvaluationsUsed: 0,
      certifiedPosDefAtMu0: rumpPdZero.certifiedPositiveDefinite,
      certifiedPosDefAtMu2: rumpPdTwo.certifiedPositiveDefinite,
      minPivotLowerBoundMu0: Number(rumpPdZero.minPivotLo.toFixed(6)),
      fullBenchShiftedPosDefAtMuNeg002: fullShiftedCert.certifiedPositiveDefinite,
      highAltitudeGamma16Refutation: {
        certifiedQuotient: [
          Number(rayHigh.quotient[0].toFixed(6)),
          Number(rayHigh.quotient[1].toFixed(6))
        ],
        certifiedNegative: rayHigh.certifiedNegative
      },
      bombieriWitnessLadder
    },
    frozenRefereeBenchmark: {
      nOfflineSpectra: nPerClass,
      nTraceMatchedOnlineSpectra: nPerClass,
      certifiedOfflineHits,
      certifiedOnlineFalsePositives,
      certifiedRayleighNegativity: evalWitness,
      traceMatchedBaseline: evalTraceBase,
      effectiveBaselineAUC,
      marginOverBaseline
    },
    outerWall11MillenniumObligations: {
      name: "Compact-to-Global Millennium Proof-Obligation Wall",
      scalingHorizons,
      ledger: millenniumProofObligationLedger,
      takeaway:
        `Directed-rounding interval arithmetic upgrades finite verification from floating-point heuristics to an airtight mathematical theorem on [0, ${stripCert.T0}] (exact N(${stripCert.T0}) = ${stripCert.certifiedTotalZeros} simple critical-line zeros, max bracket ${stripCert.maxBracketWidth.toExponential(2)}, zero missed zeros) and certifies prime-only resonant Weil positivity (lambda_min > 2.0) and rational Bombieri negative witnesses (AUC = ${evalWitness.auc.toFixed(4)} vs. effective trace baseline ${effectiveBaselineAUC.toFixed(4)}). Yet compact verification covers 0% of the global RH statement: by T = 10^20, Turing work exceeds ${scalingHorizons[4].turingWorkScale.toExponential(2)} ops, Weil support demands > ${scalingHorizons[4].weilMinPrimePowerCount.toExponential(2)} prime powers, and extremal Lehmer-pair Newman collision times shrink to ~${scalingHorizons[4].expectedNewmanCollisionAbsT.toExponential(2)}, leaving OBL-G1 (global Weil positivity as L -> infty) and OBL-G2 (global Newman flow Lambda <= 0) completely open.`
    }
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const res = runCampaign11();
  console.log(JSON.stringify(res, null, 2));
  if (res.status !== "VERIFIED") process.exit(1);
}
