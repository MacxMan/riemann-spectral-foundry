import test from "node:test";
import assert from "node:assert/strict";

import {
  certifyNewmanContinuumFlowTube,
  certifyContinuumPairNonCollision,
  buildShellPerturbedIntervalWeilMatrix,
  certifyIntervalSchurBlock,
  addCertifiedOfflineQuadruple,
  analyzePolymathPlattTrudgianBarrier
} from "./continuumNewmanAndIntervalSchurEngine.mjs";
import { buildCertifiedWeilMatrixInterval } from "./rigorousIntervalCertEngine.mjs";

test("Certified Continuum-Time Newman Flow Tubes prove unique simple C^infty z_1(t) and z_2(t) and non-collision for ALL t in [-0.15, +0.20]", () => {
  const tube1 = certifyNewmanContinuumFlowTube({
    tStart: -0.15,
    tEnd: 0.2,
    nSlabs: 7,
    zStartGuess: 28.3564,
    zHalfPadding: 0.012,
    nPanels: 128,
    zSubBoxes: 1,
    tolMid: 1e-5
  });
  assert.equal(tube1.continuumCertified, true);
  assert.equal(tube1.zeroTimeGaps, true);
  assert.equal(tube1.allEdgesGlued, true);
  assert.ok(tube1.globalVelocityRange[1] < -0.5, `Expected strictly negative velocity, got [${tube1.globalVelocityRange}]`);

  const tube2 = certifyNewmanContinuumFlowTube({
    tStart: -0.15,
    tEnd: 0.2,
    nSlabs: 7,
    zStartGuess: 42.157,
    zHalfPadding: 0.018,
    nPanels: 160,
    zSubBoxes: 2,
    tolMid: 5e-4
  });
  assert.equal(tube2.continuumCertified, true);
  assert.equal(tube2.zeroTimeGaps, true);
  assert.equal(tube2.allEdgesGlued, true);

  const pairCert = certifyContinuumPairNonCollision(tube1, tube2);
  assert.equal(pairCert.nonCollisionCertified, true);
  assert.ok(pairCert.minGapLowerBound > 13.5, `Expected continuum gap > 13.5, got ${pairCert.minGapLowerBound}`);
});

test("Rump-Certified Interval Block-Schur Complement certifies PD on prime-only resonant Weil blocks and negative witnesses off-line or on shell-perturbed primes", () => {
  // Prime-only interval Weil matrix at L = 1.6, N = 14 (primes <= 24, 0 zeta calls)
  const ivWeil = buildCertifiedWeilMatrixInterval(1.6, 14, 96);
  // Active resonant partition: inner modes {7, 10}, outer mode {12} (all strictly PD on true primes)
  const scTrue = certifyIntervalSchurBlock(ivWeil.M, [7, 10], [12], 1.5);
  assert.equal(scTrue.innerPosDefCertified, true);
  assert.equal(scTrue.schurPosDefCertified, true);
  assert.ok(scTrue.schurMinPivotLo > 0);
  assert.equal(scTrue.schurNegativeCertified, false);

  // Off-line Bombieri quadruple in outer passband {11, 12, 13} (gamma ~ 24.5)
  // keeps inner block {7, 10} strictly PD while driving certified interval Schur < 0
  const ivWeilOff = addCertifiedOfflineQuadruple(ivWeil.M, 1.6, [{ delta: 0.34, gamma: 24.5 }]);
  const scOff = certifyIntervalSchurBlock(ivWeilOff, [7, 10], [11, 12, 13], 0);
  assert.equal(scOff.innerPosDefCertified, true);
  assert.equal(scOff.schurNegativeCertified, true);
  assert.ok(scOff.upperBoundLambdaMin < -0.1, `Expected certified negative Schur < -0.1, got ${scOff.upperBoundLambdaMin}`);

  // Perturbing primes strictly in outer shell (exp(2*1.1), exp(2*1.6)] = (9, 24]
  // shatters certified interval Schur positivity!
  const ivShellDrop = buildShellPerturbedIntervalWeilMatrix(1.1, 1.6, 14, 0.0, 96);
  const scDrop = certifyIntervalSchurBlock(ivShellDrop.M, [7, 10], [8, 9, 11, 12, 13], 0);
  assert.equal(scDrop.innerPosDefCertified, true);
  assert.equal(scDrop.schurNegativeCertified, true);
  assert.ok(scDrop.upperBoundLambdaMin < -0.2, `Expected certified negative shell-drop Schur < -0.2, got ${scDrop.upperBoundLambdaMin}`);
});

test("Polymath-15 / Platt-Trudgian quantitative barrier anchors exactly at Lambda <= 0.20 (T_0 = 3e12) and stays strictly > 0 for all finite horizons", () => {
  const audit = analyzePolymathPlattTrudgianBarrier();
  const pt = audit.milestones.find((m) => m.horizonT0 === 3e12);
  assert.ok(pt);
  assert.equal(pt.projectedLambdaUpper, 0.2);
  assert.equal(audit.allFiniteHorizonsStrictlyPositive, true);
});
