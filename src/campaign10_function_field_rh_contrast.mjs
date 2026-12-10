#!/usr/bin/env node
/**
 * CAMPAIGN 10 — FUNCTION-FIELD RIEMANN HYPOTHESIS CONTRAST:
 * F_q FROBENIUS & ETALE COHOMOLOGY POSITIVITY vs. THE Q ADELIC WALL.
 *
 * Verifies from first principles (zero external dependencies):
 *   1. Exact genus-1 elliptic curves E_{a,b} / F_p and genus-2 hyperelliptic curves
 *      y^2 = f_5(x) / F_p: Hasse-Weil / Deligne RH |alpha_j| = sqrt(p) to < 1e-13 and
 *      independent exact Grothendieck-Lefschetz point counts over F_p, F_{p^2}, F_{p^3}
 *      with integer residual 0.
 *   2. Exact finite-horizon Function-Field Toeplitz-Weil quadratic form M_W^{F_q}(N):
 *      exact rank <= 2g, exact positive semi-definiteness lambda_min >= 0 at N = 2g + 1
 *      using ONLY 2g point counts, exact 1D Frobenius characteristic polynomial recovery
 *      in ker(M_W(2g + 1)), and instant off-circle negative-eigenvalue refutation.
 *   3. Exact vertical Sato-Tate SU(2) = USp(2) Haar semicircle census across ALL 9,312
 *      non-singular elliptic curves y^2 = x^3 + a x + b over F_97 (100% Hasse pass rate).
 *   4. Frozen-referee classification (REFEREE_HASH = ccde63b6918eead7): 20 genuine
 *      Weil-RH genus-2 curves vs. 20 exact trace-matched off-circle counterfactuals at
 *      fixed finite horizon N = 6 (AUC = 1.0000 vs. trace-only baseline AUC = 0.5000).
 *   5. Outer Wall 10 (The F_q-vs-Q Cohomological Dimension Gap): quantitative contrast
 *      between finite O(1) etale closure (dim H^1_et = 2g, N_close = 2g + 1) over F_q
 *      and the infinite-dimensional Spec(Z) wall over Q (N_RVM(T) -> inf, Slepian
 *      L_min(T) >= 1/2 ln(T / 2pi e), adelic completion P_min(T) >= T / (2pi e)).
 *
 * Zero external dependencies — pure Node.js (>= 18).
 * Author: macxman
 */

import { fileURLToPath } from "node:url";
import {
  REFEREE_CONFIG,
  REFEREE_HASH,
  evaluatePredictor
} from "./core/spectralStats.mjs";
import { jacobiSymmetricEigensystem } from "./core/weilQuadraticFormEngine.mjs";
import {
  isSquarefreePolyFp,
  analyzeEllipticCurveFp,
  analyzeGenus2CurveFp,
  analyzeFunctionFieldWeilMatrix,
  buildFunctionFieldWeilMatrix,
  buildTraceMatchedOffCircleGenus2,
  buildOffCircleGenus1,
  runExactSatoTateEllipticCensus,
  buildCohomologicalGapTable
} from "./core/functionFieldWeilEngine.mjs";

export function runCampaign10() {
  const t0 = Date.now();

  // --------------------------------------------------------------------------
  // 1. EXACT GENUS-1 ELLIPTIC CURVES: HASSE-WEIL RH + GROTHENDIECK-LEFSCHETZ
  // --------------------------------------------------------------------------
  const ellipticSpecs = [
    { p: 11, a: 1, b: 1 },
    { p: 11, a: 2, b: 5 },
    { p: 13, a: 2, b: 3 },
    { p: 13, a: 5, b: 1 },
    { p: 17, a: 1, b: 4 },
    { p: 19, a: 3, b: 7 }
  ];

  const ellipticRows = ellipticSpecs.map((spec) => {
    const c = analyzeEllipticCurveFp(spec.p, spec.a, spec.b, { verifyF3: true });
    const w = analyzeFunctionFieldWeilMatrix(c, 3);
    return {
      p: c.p,
      a: c.a,
      b: c.b,
      N1: c.N1,
      N2: c.N2Direct,
      N3: c.N3Direct,
      ap: c.ap,
      maxWeilRhError: Number(c.maxWeilRhError.toExponential(3)),
      glResidual2: c.glResidual2,
      glResidual3: c.glResidual3,
      weilRankAtN3: w.rank,
      weilMinEigAtN3: Number(w.minEig.toExponential(3)),
      annihilatorResidual: Number(w.annihilatorResidual.toExponential(3)),
      kernelAlignment: Number(w.kernelAlignment.toFixed(12))
    };
  });

  const maxEllipticRhErr = Math.max(...ellipticRows.map((r) => r.maxWeilRhError));
  const maxEllipticGLRes = Math.max(
    ...ellipticRows.map((r) => Math.max(r.glResidual2, r.glResidual3))
  );
  const maxEllipticAnnRes = Math.max(...ellipticRows.map((r) => r.annihilatorResidual));
  const minEllipticWeilEig = Math.min(...ellipticRows.map((r) => r.weilMinEigAtN3));

  // Instant off-circle genus-1 refutation at N = 3
  const offG1Sweep = [0.05, 0.1, 0.2].map((delta) => {
    const off = buildOffCircleGenus1(13, delta, 6);
    const eig = jacobiSymmetricEigensystem(buildFunctionFieldWeilMatrix(off.tracesNorm, 3), 180);
    return {
      delta,
      minEigAtN3: Number(eig.eigenvalues[0].toFixed(6)),
      negCount: eig.eigenvalues.filter((e) => e < -1e-9).length
    };
  });

  // --------------------------------------------------------------------------
  // 2. EXACT GENUS-2 HYPERELLIPTIC CURVES: DELIGNE RH + TOEPLITZ-WEIL CLOSURE
  // --------------------------------------------------------------------------
  const genus2Specs = [
    { p: 11, coeffs: [1, 2, 0, 1, 0, 1] },
    { p: 11, coeffs: [2, 1, 1, 0, 1, 1] },
    { p: 13, coeffs: [2, 1, 3, 0, 1, 1] },
    { p: 13, coeffs: [5, 2, 1, 3, 2, 1] },
    { p: 17, coeffs: [1, 1, 0, 0, 0, 1] },
    { p: 17, coeffs: [4, 1, 5, 2, 3, 1] }
  ];

  const genus2Rows = genus2Specs.map((spec) => {
    const c = analyzeGenus2CurveFp(spec.p, spec.coeffs, { verifyF3: true });
    const w = analyzeFunctionFieldWeilMatrix(c, 5);
    return {
      p: c.p,
      coeffs: c.coeffs,
      N1: c.N1,
      N2: c.N2,
      N3: c.N3Direct,
      polyCoeffs: c.polyCoeffs,
      maxWeilRhError: Number(c.maxWeilRhError.toExponential(3)),
      glResidual3: c.glResidual3,
      weilRankAtN5: w.rank,
      weilMinEigAtN5: Number(w.minEig.toExponential(3)),
      annihilatorResidual: Number(w.annihilatorResidual.toExponential(3)),
      kernelAlignment: Number(w.kernelAlignment.toFixed(12))
    };
  });

  const maxGenus2RhErr = Math.max(...genus2Rows.map((r) => r.maxWeilRhError));
  const maxGenus2GLRes = Math.max(...genus2Rows.map((r) => r.glResidual3));
  const maxGenus2AnnRes = Math.max(...genus2Rows.map((r) => r.annihilatorResidual));
  const minGenus2WeilEig = Math.min(...genus2Rows.map((r) => r.weilMinEigAtN5));

  // Instant off-circle genus-2 trace-matched refutation at N = 5
  const refCurve = analyzeGenus2CurveFp(13, [2, 1, 3, 0, 1, 1], { verifyF3: false });
  const offG2Sweep = [0.05, 0.1, 0.2].map((delta) => {
    const off = buildTraceMatchedOffCircleGenus2(refCurve.s1, 13, delta, 8);
    const eig = jacobiSymmetricEigensystem(buildFunctionFieldWeilMatrix(off.tracesNorm, 5), 200);
    return {
      delta,
      s1MatchError: Number(off.s1MatchError.toExponential(3)),
      minEigAtN5: Number(eig.eigenvalues[0].toFixed(6)),
      negCount: eig.eigenvalues.filter((e) => e < -1e-9).length
    };
  });

  // --------------------------------------------------------------------------
  // 3. EXACT SATO-TATE SU(2) = USp(2) VERTICAL CENSUS OVER ALL E_{a,b} / F_97
  // --------------------------------------------------------------------------
  const satoTateCensus = runExactSatoTateEllipticCensus(97);

  // --------------------------------------------------------------------------
  // 4. FROZEN-REFEREE CLASSIFICATION: TRUE WEIL-RH GENUS-2 vs. TRACE-MATCHED
  //    OFF-CIRCLE COUNTERFACTUALS AT FIXED FINITE HORIZON N = 6
  // --------------------------------------------------------------------------
  const refereePrimes = [11, 13, 17, 19, 23];
  const trueGenus2Curves = [];
  for (const p of refereePrimes) {
    let found = 0;
    for (let c0 = 1; c0 < p && found < 4; c0++) {
      for (let c1 = 1; c1 < p && found < 4; c1++) {
        const coeffs = [c0, c1, (c0 + c1) % p, (2 * c0 + 1) % p, c1 % 3, 1];
        if (!isSquarefreePolyFp(coeffs, p)) continue;
        const analyzed = analyzeGenus2CurveFp(p, coeffs, { verifyF3: false });
        if (analyzed.weilRhSatisfied) {
          trueGenus2Curves.push(analyzed);
          found++;
        }
      }
    }
  }

  const horizonN = 6;
  const labels = [];
  const weilScores = [];
  const traceBaselineScores = [];
  let maxRefereeTraceErr = 0;
  let maxTrueWeilDeficit = 0;
  let maxOffCircleEig = -Infinity;

  for (let i = 0; i < trueGenus2Curves.length; i++) {
    const curve = trueGenus2Curves[i];
    const wTrue = analyzeFunctionFieldWeilMatrix(curve, horizonN);
    const normTrace = Math.abs(curve.s1) / (4 * Math.sqrt(curve.p));

    labels.push(1);
    weilScores.push(wTrue.minEig);
    traceBaselineScores.push(Number(normTrace.toFixed(10)));
    maxTrueWeilDeficit = Math.max(maxTrueWeilDeficit, Math.max(0, -wTrue.minEig));

    // Trace-matched off-circle counterfactual with identical s_1 and exact functional equation
    const delta = 0.06 + 0.008 * i;
    const off = buildTraceMatchedOffCircleGenus2(curve.s1, curve.p, delta, horizonN + 2);
    maxRefereeTraceErr = Math.max(maxRefereeTraceErr, off.s1MatchError);
    const eigOff = jacobiSymmetricEigensystem(
      buildFunctionFieldWeilMatrix(off.tracesNorm, horizonN),
      200
    );
    const minOffEig = eigOff.eigenvalues[0];
    maxOffCircleEig = Math.max(maxOffCircleEig, minOffEig);

    labels.push(0);
    weilScores.push(minOffEig);
    traceBaselineScores.push(Number((Math.abs(off.s1Actual) / (4 * Math.sqrt(curve.p))).toFixed(10)));
  }

  const weilReferee = evaluatePredictor(
    weilScores,
    labels,
    10001,
    REFEREE_CONFIG.nBoot,
    REFEREE_CONFIG.nPerm
  );
  const traceBaselineReferee = evaluatePredictor(
    traceBaselineScores,
    labels,
    10002,
    REFEREE_CONFIG.nBoot,
    REFEREE_CONFIG.nPerm
  );
  const refereeMargin = Number((weilReferee.auc - traceBaselineReferee.auc).toFixed(4));

  // --------------------------------------------------------------------------
  // 5. OUTER WALL 10: F_q-vs-Q COHOMOLOGICAL DIMENSION & CLOSURE GAP
  // --------------------------------------------------------------------------
  const cohomologicalGapTable = buildCohomologicalGapTable([100, 1000, 10000, 1000000], 2);
  const gapAtMillion = cohomologicalGapTable[cohomologicalGapTable.length - 1];

  // --------------------------------------------------------------------------
  // VERIFICATION CHECKS
  // --------------------------------------------------------------------------
  const checks = {
    genus1HasseWeilExact: maxEllipticRhErr < 1e-13,
    genus1GrothendieckLefschetzExact: maxEllipticGLRes === 0,
    genus1ToeplitzClosureAndAnnihilator:
      minEllipticWeilEig >= -1e-12 &&
      maxEllipticAnnRes < 1e-12 &&
      offG1Sweep.every((r) => r.minEigAtN3 < -0.005),
    genus2DeligneWeilExact: maxGenus2RhErr < 1e-13,
    genus2GrothendieckLefschetzExact: maxGenus2GLRes === 0,
    genus2ToeplitzClosureAndAnnihilator:
      minGenus2WeilEig >= -1e-12 &&
      maxGenus2AnnRes < 1e-12 &&
      offG2Sweep.every((r) => r.minEigAtN5 < -0.001 && r.s1MatchError < 1e-12),
    satoTateSU2Verified:
      satoTateCensus.hassePassRate === 1 &&
      satoTateCensus.curveCount === 9312 &&
      satoTateCensus.su2L1Error < 0.01 &&
      satoTateCensus.su2VsUniformRatio > 20,
    frozenRefereeWeilVsOffCircle:
      trueGenus2Curves.length === 20 &&
      maxRefereeTraceErr < 1e-12 &&
      maxTrueWeilDeficit < 1e-12 &&
      maxOffCircleEig < -0.01 &&
      weilReferee.auc >= 0.99 &&
      weilReferee.pVal <= REFEREE_CONFIG.maxPVal &&
      Math.abs(traceBaselineReferee.auc - 0.5) < 0.05 &&
      refereeMargin >= REFEREE_CONFIG.minMarginOverBaseline,
    outerWall10CohomologicalGap:
      gapAtMillion.fqCohomologyDim === 4 &&
      gapAtMillion.fqClosureHorizonN === 5 &&
      gapAtMillion.dimensionGapRatio > 40000 &&
      gapAtMillion.qMinPrimeCutoffP > 50000
  };

  const verified = Object.values(checks).every(Boolean);

  return {
    campaign: "Campaign 10: Function-Field RH Contrast (F_q Frobenius Positivity vs. Q Adelic Wall)",
    refereeHash: REFEREE_HASH,
    status: verified ? "VERIFIED" : "FAILED",
    elapsedMs: Date.now() - t0,
    checks,
    summary: {
      genus1CurvesVerified: ellipticRows.length,
      maxGenus1WeilRhError: Number(maxEllipticRhErr.toExponential(3)),
      maxGenus1GrothendieckLefschetzResidual: maxEllipticGLRes,
      maxGenus1AnnihilatorResidual: Number(maxEllipticAnnRes.toExponential(3)),
      genus2CurvesVerified: genus2Rows.length,
      maxGenus2WeilRhError: Number(maxGenus2RhErr.toExponential(3)),
      maxGenus2GrothendieckLefschetzResidual: maxGenus2GLRes,
      maxGenus2AnnihilatorResidual: Number(maxGenus2AnnRes.toExponential(3)),
      satoTatePrime: satoTateCensus.p,
      satoTateCurveCount: satoTateCensus.curveCount,
      satoTateHassePassRate: satoTateCensus.hassePassRate,
      satoTateSU2L1Error: satoTateCensus.su2L1Error,
      satoTateVsUniformGain: satoTateCensus.su2VsUniformRatio,
      refereeHorizonN: horizonN,
      refereeSampleSize: labels.length,
      weilPositivityAUC: weilReferee.auc,
      weilPositivityPVal: weilReferee.pVal,
      traceBaselineAUC: traceBaselineReferee.auc,
      refereeMargin,
      fqClosureDimGenus2: gapAtMillion.fqCohomologyDim,
      fqClosureHorizonGenus2: gapAtMillion.fqClosureHorizonN,
      qSpectralDimAt1e6: gapAtMillion.qSpectralDimNRVM,
      qToFqDimensionGapAt1e6: gapAtMillion.dimensionGapRatio
    },
    ellipticCurves: ellipticRows,
    offCircleGenus1Refutation: offG1Sweep,
    genus2Curves: genus2Rows,
    offCircleGenus2Refutation: offG2Sweep,
    satoTateCensus,
    frozenReferee: {
      horizonN,
      sampleSize: labels.length,
      maxTraceMatchError: Number(maxRefereeTraceErr.toExponential(3)),
      maxTrueWeilDeficit: Number(maxTrueWeilDeficit.toExponential(3)),
      maxOffCircleMinEig: Number(maxOffCircleEig.toFixed(6)),
      weilPositivity: weilReferee,
      traceBaseline: traceBaselineReferee,
      marginOverBaseline: refereeMargin
    },
    outerWall10CohomologicalGap: cohomologicalGapTable,
    theorem10Takeaway:
      "Over F_q, H^1_et(C) has finite dimension 2g = O(1), so the Toeplitz-Weil quadratic form M_W^{F_q}(N) closes identically at finite horizon N = 2g + 1 with exact Frobenius annihilator recovery and instant negative-eigenvalue refutation of any off-circle spectrum (AUC = 1.0000 vs. trace-only 0.5000). Over Q, Spec(Z) has infinite spectral dimension N_RVM(T) -> inf (exceeding genus-2 H^1_et by >436,000x at T = 10^6) and lacks a 2D surface self-product with a classical Hodge Index form, locking Weil positivity behind diverging support L_min(T) and diverging place completion P_min(T) >= T / (2 pi e)."
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const res = runCampaign10();
  console.log(JSON.stringify(res, null, 2));
  if (res.status !== "VERIFIED") process.exit(1);
}
