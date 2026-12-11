import test from "node:test";
import assert from "node:assert/strict";

import {
  buildNestedSupportFrame,
  analyzeWeilRGStep,
  buildShellPerturbedWeilMatrix,
  addOfflineQuadrupleToWeilMatrix,
  ivNewmanHAndDerivs,
  certifyNewmanZeroAtTime
} from "./weilSchurAndNewmanIntervalEngine.mjs";
import { buildPrimeOnlyWeilMatrix } from "./weilQuadraticFormEngine.mjs";
import { ivContains } from "./rigorousIntervalCertEngine.mjs";

test("Nested Dirichlet-cosine frame embeds L^2([-L1, L1]) into L^2([-L2, L2]) with exact Weil nesting", () => {
  const L1 = 1.4, N1 = 6;
  const L2 = 1.8, N2 = 14;
  const frame = buildNestedSupportFrame(L1, N1, L2, N2);
  assert.ok(frame.orthoError < 1e-14, `Orthonormality error ${frame.orthoError} too large`);
  assert.ok(frame.rawIsoError < 5e-3, `Raw isometric embedding error ${frame.rawIsoError} too large`);

  const m2 = buildPrimeOnlyWeilMatrix(L2, N2, 80).M;
  const rg = analyzeWeilRGStep(m2, frame, 1e-7);

  // On true Riemann primes, both full M2 and regularized Schur complement S_eps stay PSD
  assert.ok(rg.minEigFull > -1e-10, `True M2 minEig ${rg.minEigFull} must be >= 0`);
  assert.ok(rg.minEigSchur > -1e-6, `True Schur complement minEig ${rg.minEigSchur} must be >= 0`);
  assert.ok(rg.maxNearKernelLeakage < 5e-3, `True near-kernel leakage ${rg.maxNearKernelLeakage} should be tiny`);
});

test("Perturbing outer-shell primes or injecting an off-line quadruple shatters Schur-complement positivity", () => {
  const L1 = 1.4, N1 = 6;
  const L2 = 1.8, N2 = 14;
  const frame = buildNestedSupportFrame(L1, N1, L2, N2);

  // 1. Off-line Bombieri quadruple drives Schur complement strictly negative
  const m2 = buildPrimeOnlyWeilMatrix(L2, N2, 80).M;
  const mOff = addOfflineQuadrupleToWeilMatrix(m2, L2, [{ delta: 0.28, gamma: 16.5 }]);
  const rgOff = analyzeWeilRGStep(mOff, frame, 1e-7);
  assert.ok(rgOff.minEigSchur < -0.05, `Expected off-line Schur minEig < -0.05, got ${rgOff.minEigSchur}`);

  // 2. Omitting outer-shell primes (shellScale = 0) destroys positivity & spikes near-kernel leakage
  const mShellDrop = buildShellPerturbedWeilMatrix(L1, L2, N2, 0.0, 80).M;
  const rgDrop = analyzeWeilRGStep(mShellDrop, frame, 1e-7);
  assert.ok(rgDrop.minEigSchur < -0.05, `Expected dropped-shell Schur minEig < -0.05, got ${rgDrop.minEigSchur}`);
});

test("Directed-rounding interval Newman H_t(z) certifies unique simple zero z_1 = 2*gamma_1 and heat-flow velocity across t in [-0.15, +0.20]", () => {
  const twoGamma1 = 2 * 14.134725141734694;
  const c0 = certifyNewmanZeroAtTime(0.0, twoGamma1, 0.3, 1e-7, 160);
  assert.equal(c0.simpleUniqueRootCertified, true);
  assert.ok(ivContains([c0.zLo, c0.zHi], twoGamma1), `Interval [${c0.zLo}, ${c0.zHi}] must contain 2*gamma_1`);
  assert.ok(c0.width <= 1e-7, `Expected width <= 1e-7, got ${c0.width}`);
  // Analytic velocity dz_1/dt at t = 0 is -0.57963058...
  assert.ok(ivContains(c0.velocityDzDt, -0.57963058), `Velocity interval [${c0.velocityDzDt}] must enclose -0.57963058`);

  // Also certify z_2 = 2*gamma_2 at t = 0 (where |H_0| ~ 1e-7!)
  const twoGamma2 = 2 * 21.022039638771555;
  const c0z2 = certifyNewmanZeroAtTime(0.0, twoGamma2, 0.3, 1e-4, 160);
  assert.equal(c0z2.simpleUniqueRootCertified, true);
  assert.ok(ivContains([c0z2.zLo, c0z2.zHi], twoGamma2), `Interval [${c0z2.zLo}, ${c0z2.zHi}] must contain 2*gamma_2`);

  // Also certify at Platt-Trudgian upper bound t = +0.20 and negative time t = -0.15
  const cPos = certifyNewmanZeroAtTime(0.20, 28.1536, 0.3, 1e-6, 128);
  const cNeg = certifyNewmanZeroAtTime(-0.15, 28.3564, 0.3, 1e-6, 128);
  assert.equal(cPos.simpleUniqueRootCertified, true);
  assert.equal(cNeg.simpleUniqueRootCertified, true);
  // Repulsion/drift monotonicity: z_1(-0.15) > z_1(0) > z_1(+0.20) strictly!
  assert.ok(cNeg.zLo > c0.zHi && c0.zLo > cPos.zHi);

  // Direct interval evaluation sanity at z = 0, t = 0: H_0(0) = xi(1/2)/8 = 0.062140097...
  const hOrigin = ivNewmanHAndDerivs([0, 0], [0, 0], 64);
  assert.ok(hOrigin.H[0] > 0.0621 && hOrigin.H[1] < 0.0622, `Expected H_0(0) ~ 0.06214, got [${hOrigin.H}]`);
});
