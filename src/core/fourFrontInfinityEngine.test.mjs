import test from "node:test";
import assert from "node:assert/strict";

import {
  computeCertifiedPolyaJensenMoments,
  certifyJensenHyperbolicity,
  computeGORZCubicHermiteDeviation,
  computeGORZCubicHermiteProfile,
  verifyTuranLogConcavityImmunity,
  findJensenOfflineZeroDetectionThreshold,
  buildSmoothGaussianWeilMatrix,
  analyzeGaussianWeilSemigroupFlow,
  exactNarrowClassNumber,
  enumerateExactSL2ZPrimitiveGeodesics,
  compareSelbergEmissionVsRiemannAbsorption,
  buildPrimeOnlyWeilMatrix
} from "./fourFrontInfinityEngine.mjs";

test("FRONT 1: Directed-rounding Polya-Jensen moments Rump-certify Hermite hyperbolicity for d=2,3,4, GORZ turnover/decay, Turan log-concavity blind spot, and coarse-to-fine off-line zero detection", () => {
  const mom = computeCertifiedPolyaJensenMoments(14, 0.0, 96, 1.65);
  // H_0(0) = gamma_0 = xi(1/2)/8 = 0.062140097...
  assert.ok(mom.gammaCoeff[0][0] > 0.06214 && mom.gammaCoeff[0][1] < 0.062141);

  // Coarse (d=2 Turan), Intermediate (d=3 cubic), Fine (d=4 quartic) Rump-certified hyperbolicity (27/27)
  for (let n = 0; n <= 10; n++) {
    const c2 = certifyJensenHyperbolicity(mom.gammaCoeff, 2, n);
    assert.equal(c2.hyperbolicityCertified, true, `d=2, n=${n} Turan failed`);
  }
  for (let n = 0; n <= 8; n++) {
    const c3 = certifyJensenHyperbolicity(mom.gammaCoeff, 3, n);
    assert.equal(c3.hyperbolicityCertified, true, `d=3, n=${n} Hermite failed`);
  }
  for (let n = 0; n <= 6; n++) {
    const c4 = certifyJensenHyperbolicity(mom.gammaCoeff, 4, n);
    assert.equal(c4.hyperbolicityCertified, true, `d=4, n=${n} Hermite failed`);
  }

  // Exact GORZ cubic Hermite profile: stays >13.9x inside |kappa|<2 and decays post-peak (n=10 -> 30 -> 60)
  const g0 = computeGORZCubicHermiteDeviation(mom.gammaCoeff, 0);
  assert.ok(g0.hyperbolic && g0.absKappa < 0.1);
  const gorz = computeGORZCubicHermiteProfile([0, 10, 30, 60]);
  assert.ok(gorz.every((r) => r.hyperbolic && r.absKappa < 0.15));
  assert.ok(gorz[3].absKappa < gorz[2].absKappa && gorz[2].absKappa < gorz[1].absKappa);

  // Prekopa-Leindler log-concavity immunity: d=2 Turan stays > 1 even under backward Newman flow t = -20
  const blind = verifyTuranLogConcavityImmunity([0, -1, -5, -20], 0);
  assert.equal(blind.allTuranBlindToBackwardFlow, true);

  // Coarse-to-fine off-line zero detection threshold sharpens strictly: delta_crit(2,0) > delta_crit(3,0) > delta_crit(4,4)
  const th2 = findJensenOfflineZeroDetectionThreshold(mom.bCoeff, 2, 0);
  const th3 = findJensenOfflineZeroDetectionThreshold(mom.bCoeff, 3, 0);
  const th4 = findJensenOfflineZeroDetectionThreshold(mom.bCoeff, 4, 4);
  assert.ok(th2.bracketed && th3.bracketed && th4.bracketed);
  assert.ok(th2.deltaCrit > th3.deltaCrit && th3.deltaCrit > th4.deltaCrit,
    `Expected sharper resolution: ${th2.deltaCrit} > ${th3.deltaCrit} > ${th4.deltaCrit}`);
  assert.ok(th2.lambdaMinAtDelta2 > 0 && th4.lambdaMinAtDelta2 < 0);
});

test("FRONT 2: Smooth Gaussian-Heat Weil semigroup converges to exact Weil at large sigma, stays PSD, and has an intrinsically indefinite generator", () => {
  // Exact convergence check: at sigma = 50, smooth Gaussian Weil matches buildPrimeOnlyWeilMatrix identically
  const exact = buildPrimeOnlyWeilMatrix(1.4, 8, 80).M;
  const smoothInf = buildSmoothGaussianWeilMatrix(1.4, 8, 50.0, 1.0, 1.1, 80).M;
  let maxDiff = 0;
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) maxDiff = Math.max(maxDiff, Math.abs(exact[i][j] - smoothInf[i][j]));
  }
  assert.ok(maxDiff < 1e-3, `Expected Gaussian Weil convergence at large sigma, got maxDiff=${maxDiff}`);

  const flow = analyzeGaussianWeilSemigroupFlow(1.6, 10, [0.45, 0.7, 1.0]);
  for (const step of flow.ladder) {
    assert.ok(step.minEigPSD > -1e-4, `Smooth Weil at sigma=${step.sigma} must stay PSD, got ${step.minEigPSD}`);
  }
  // At fine scale sigma = 1.0, generator dM/dsigma is indefinite!
  assert.equal(flow.ladder[2].generatorIndefinite, true);
});

test("FRONT 3 & 4: Exact SL_2(Z) narrow class numbers h^+(D), primitive geodesics, and Selberg emission (+) vs. Riemann absorption (-) sign obstruction", () => {
  // Exact classical narrow class numbers: h^+(5)=1, h^+(8)=1, h^+(12)=2, h^+(21)=2, h^+(24)=2
  assert.equal(exactNarrowClassNumber(5), 1);
  assert.equal(exactNarrowClassNumber(8), 1);
  assert.equal(exactNarrowClassNumber(12), 2);
  assert.equal(exactNarrowClassNumber(21), 2);

  const geods = enumerateExactSL2ZPrimitiveGeodesics(20);
  // First geodesic is trace 3, count 1, length = 2*ln((3+sqrt(5))/2) = 1.9248473...
  assert.equal(geods[0].trace, 3);
  assert.equal(geods[0].count, 1);
  assert.ok(Math.abs(geods[0].length - 2 * Math.log((3 + Math.sqrt(5)) / 2)) < 1e-12);

  const cmp = compareSelbergEmissionVsRiemannAbsorption(1.6, 10, 80);
  assert.equal(cmp.selbergEmission.staysPosDefUnderTruncation, true);
  assert.equal(cmp.absorptionSignObstruction.riemannBreaksPositivityUnderTruncation, true);
});
