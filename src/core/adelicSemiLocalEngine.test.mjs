/**
 * DETERMINISTIC NODE:TEST UNIT SUITE — SEMI-LOCAL ADELIC CONNES-CONSANI-MOSCOVICI ENGINE.
 * Zero external dependencies — pure Node.js (>= 18).
 * Author: macxman
 */

import test from "node:test";
import assert from "node:assert/strict";

import { findFirstRiemannZeros } from "./riemannSiegel.mjs";
import { buildProlatePrimeOnlyWeilMatrix } from "./prolateWeilEngine.mjs";
import {
  buildSemiLocalPlaceDecomposition,
  assembleSemiLocalWeilMatrix,
  frobeniusDiff,
  runSemiLocalKernelCarvingSweep,
  quantizeSemiLocalConnesMoscoviciSpectrum,
  evaluateSemiLocalBombieriMasking,
  adelicCompletionScalingTable
} from "./adelicSemiLocalEngine.mjs";

test("exact place-by-place semi-local decomposition sums identically to M_W^{PSWF} and satisfies kernel trace sum rule", () => {
  const L = 1.8;
  const c = 68;
  const N = 16;
  const decomp = buildSemiLocalPlaceDecomposition(L, c, N);
  const fullSemi = assembleSemiLocalWeilMatrix(decomp, decomp.maxPrimePower);
  const direct = buildProlatePrimeOnlyWeilMatrix(L, c, N, { pswf: decomp.pswf });

  const diff = frobeniusDiff(fullSemi.M, direct.M);
  assert.ok(diff < 1e-13, `Place decomposition vs direct M_W^{PSWF} mismatch: ${diff}`);

  const trueZeros = findFirstRiemannZeros(12);
  const sweep = runSemiLocalKernelCarvingSweep(decomp, [0, 2, 5, 13, decomp.maxPrimePower], trueZeros);
  assert.ok(
    sweep.traceSumRuleResidual < 1e-11,
    `Frobenius kernel trace sum rule residual too large: ${sweep.traceSumRuleResidual}`
  );
  // Adding finite places carves the kernel subspace trace monotonically down to ~0
  assert.ok(sweep.archKernelTrace > 5.0);
  assert.ok(sweep.trajectory[4].kernelSubspaceTrace < 1e-4);
  assert.ok(sweep.trajectory[4].spectralCliffRatio > sweep.trajectory[0].spectralCliffRatio * 100);
});

test("semi-local p-adic prime-orbit coupling breaks pure-archimedean clockwork (<r> > 0.90) into GUE regime (<r> ~ 0.61)", () => {
  const trueZeros = findFirstRiemannZeros(80);
  const pureArch = quantizeSemiLocalConnesMoscoviciSpectrum(80, 0);
  const coupledRiesz = quantizeSemiLocalConnesMoscoviciSpectrum(80, 151, { taper: "riesz" });
  const coupledCosine = quantizeSemiLocalConnesMoscoviciSpectrum(80, 151, { taper: "cosine" });

  assert.ok(
    pureArch.meanSpacingRatioR > 0.95,
    `Pure archimedean must be clockwork (<r> > 0.95), got ${pureArch.meanSpacingRatioR}`
  );
  assert.ok(
    coupledCosine.meanSpacingRatioR > 0.57 && coupledCosine.meanSpacingRatioR < 0.66,
    `Semi-local coupled spectrum must hit GUE regime (~0.60-0.62), got ${coupledCosine.meanSpacingRatioR}`
  );

  // Check spacing-RMS reduction against exact Riemann zero spacings (eliminates O(1) Maslov offset)
  const spacingRms = (lvls) => {
    let s = 0;
    for (let i = 1; i < lvls.length; i++) {
      const d = (lvls[i] - lvls[i - 1]) - (trueZeros[i] - trueZeros[i - 1]);
      s += d * d;
    }
    return Math.sqrt(s / (lvls.length - 1));
  };
  const spArch = spacingRms(pureArch.levels);
  const spCoupled = spacingRms(coupledRiesz.levels);
  assert.ok(
    spCoupled < spArch * 0.42,
    `Semi-local prime coupling must slash spacing RMS > 2.4x: arch=${spArch}, coupled=${spCoupled}`
  );
  assert.ok(
    coupledCosine.signedEulerPrimeMean > pureArch.signedEulerPrimeMean * 5.0,
    `Signed Weil-Guinand Euler prime coherence must surge >5x: arch=${pureArch.signedEulerPrimeMean}, coupled=${coupledCosine.signedEulerPrimeMean}`
  );
});

test("Outer Wall 9: truncating finite places violates Weil positivity on-line, swamps Bombieri off-line detection, and enforces P_min(T) >= T/(2*pi*e)", () => {
  const L = 1.8;
  const c = 68;
  const N = 16;
  const decomp = buildSemiLocalPlaceDecomposition(L, c, N);
  const quads = [{ delta: 0.28, gamma: 18.5 }];
  const masking = evaluateSemiLocalBombieriMasking(decomp, quads, [0, 3, 13, decomp.maxPrimePower]);

  // Incomplete semi-local sets (P < e^{2L}) violate Weil positivity even ON-LINE (spurious negative eigenvalues!)
  // and completely swamp the genuine Bombieri off-line drop!
  assert.equal(masking[0].weilPositivityViolatedOnLine, true);
  assert.equal(masking[0].offlineSwamped, true);
  assert.ok(masking[0].minEigOnLine < -0.5, `Expected O(1) spurious negativity at P=0, got ${masking[0].minEigOnLine}`);
  assert.equal(masking[2].weilPositivityViolatedOnLine, true);
  assert.equal(masking[2].offlineSwamped, true);

  // ONLY complete place set P = floor(e^{2L}) restores exact PSD Weil positivity on-line (< 1e-11)
  // and isolates the genuine off-line quadruple cleanly!
  const fullRow = masking[masking.length - 1];
  assert.equal(fullRow.weilPositivityViolatedOnLine, false, `Full S must satisfy Weil PSD on-line: ${JSON.stringify(fullRow)}`);
  assert.equal(fullRow.offlineSwamped, false, `Full S must isolate off-line quadruple cleanly: ${JSON.stringify(fullRow)}`);
  assert.ok(fullRow.minEigOnLine > -1e-11);
  assert.ok(fullRow.minEigWithOffline < -0.2);

  const scaling = adelicCompletionScalingTable([100, 10000, 1000000]);
  assert.ok(scaling[0].minPrimeCutoffP >= 6);
  assert.ok(scaling[2].minPrimeCutoffP > 58000);
});
