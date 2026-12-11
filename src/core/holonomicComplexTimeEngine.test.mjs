import test from "node:test";
import assert from "node:assert/strict";

import {
  verifyComplexNewmanEntirety,
  steerExactNewmanZerosAlongLoop,
  steerAppellClusterAlongComplexLoop,
  evaluateWeilCyclicLoopHolonomy,
  evaluateEulerPrimeLoopCoherence,
  smoothRiemannVonMangoldtZeros,
  verifyComplexWeilRealSliceMatch
} from "./holonomicComplexTimeEngine.mjs";
import { findFirstRiemannZeros } from "./riemannSiegel.mjs";

test("Exact complex-time Newman H_t(z) is entire in (t, z) in C^2, obeys complex heat PDE, and yields trivial monodromy W=0 in Re(t)>0", () => {
  const ent = verifyComplexNewmanEntirety({ re: -0.08, im: 0.14 }, { re: 28.26945, im: 0.25 });
  assert.ok(ent.pdeResidual < 1e-13, `Complex heat PDE residual too high: ${ent.pdeResidual}`);
  assert.ok(ent.crResidualT < 1e-10, `Cauchy-Riemann residual in t too high: ${ent.crResidualT}`);
  assert.ok(ent.crResidualZ < 1e-10, `Cauchy-Riemann residual in z too high: ${ent.crResidualZ}`);

  const zeros2 = findFirstRiemannZeros(2).map((g) => 2 * g);
  const loop = steerExactNewmanZerosAlongLoop(zeros2, { re: 0.2, im: 0.0 }, 0.15, 48);
  assert.equal(loop.isIdentityMonodromy, true);
  assert.equal(loop.discriminantWindingInt, 0);
  assert.ok(loop.maxReturnError < 1e-10);
  assert.ok(loop.maxPdeResidual < 1e-13);
});

test("Complex-time holonomic steering bypasses backward-flow singularities and separates Lehmer Pair #1 (Re(t)<0 swap) vs. Davenport-Heilbronn (Re(t)>0 swap)", () => {
  // Lehmer Pair #1 in centered z = 2*gamma coordinates (gap dz = 0.075397 -> t_coll = -dz^2/8 = -7.106e-4)
  const dzLehmer = 2 * (7005.10056469 - 7005.06286618);
  const lehmerCluster = [
    { re: -0.5 * dzLehmer, im: 0 },
    { re: +0.5 * dzLehmer, im: 0 },
    { re: +1.1, im: 0 }
  ];
  const tCollLehmer = -(dzLehmer * dzLehmer) / 8;

  // Right half-plane loop (Re(t) in [0.0005, 0.0035]): ZERO collisions -> W = 0, identity
  const lehmerRight = steerAppellClusterAlongComplexLoop(
    lehmerCluster,
    { re: 0.002, im: 0 },
    0.0015,
    96
  );
  assert.equal(lehmerRight.isIdentity, true);
  assert.equal(lehmerRight.discriminantWindingInt, 0);
  assert.ok(lehmerRight.pdeResidual < 1e-8);

  // Left half-plane loop encircling t_coll < 0: bypasses singularity smoothly, swaps z_1 <-> z_2, W = 1!
  const lehmerLeft = steerAppellClusterAlongComplexLoop(
    lehmerCluster,
    { re: tCollLehmer, im: 0 },
    0.0005,
    128
  );
  assert.equal(lehmerLeft.hasBraidSwap, true);
  assert.equal(lehmerLeft.discriminantWindingInt, 1);
  assert.ok(lehmerLeft.windingQuantizationErr < 1e-4);
  assert.ok(lehmerLeft.minPairGapAlongLoop > 0.03);

  // Certified Davenport-Heilbronn off-line zero (delta = 0.308517 -> z_+- = +-0.617034i -> t_coll = +0.1904 in Re(t) > 0!)
  const dhDelta = 0.8085171825 - 0.5;
  const dhCluster = [
    { re: 0, im: +2 * dhDelta },
    { re: 0, im: -2 * dhDelta },
    { re: 4.5, im: 0 }
  ];
  // Strictly right half-plane loop Re(t) in [0.04, 0.34] catches exact Z_2 swap & W = 1!
  const dhRight = steerAppellClusterAlongComplexLoop(dhCluster, { re: 0.19, im: 0 }, 0.15, 128);
  assert.equal(dhRight.hasBraidSwap, true);
  assert.equal(dhRight.discriminantWindingInt, 1);
  assert.ok(dhRight.windingQuantizationErr < 1e-4);
  assert.ok(dhRight.minPairGapAlongLoop > 0.4);
});

test("Prime-only Weil cyclic commutator contrasts Cauchy-Riemann 1D flatness vs. O(1) Additive-Heat x Multiplicative-Prime holonomy, while Euler coherence resolves Davenport-Heilbronn", () => {
  // Exact real-slice match with Campaign 14
  const slice = verifyComplexWeilRealSliceMatch(1.6, 8, 1.0);
  assert.ok(slice.maxIm < 1e-15);
  assert.ok(slice.maxReDiff < 1e-13, `Real-slice Weil match diff too high: ${slice.maxReDiff}`);

  const M = 8;
  // (a) Pure holomorphic 1D complex-time loop: Cauchy-Riemann forces [d_alpha M, d_beta M] = 0 -> near-flat!
  const holo1DLoop = Array.from({ length: M }, (_, k) => ({
    re: 0.6 + 0.35 * Math.cos((2 * Math.PI * k) / M),
    im: 0.35 * Math.sin((2 * Math.PI * k) / M)
  }));
  const hol1D = evaluateWeilCyclicLoopHolonomy(1.6, 6, holo1DLoop);
  assert.ok(hol1D.frobNorm < 1e-5, `Pure 1D holomorphic loop should be Cauchy-Riemann flat, got ${hol1D.frobNorm}`);

  // (b) Coupled 2D Additive-Heat (alpha) x Multiplicative-Prime (shellScale) holonomic loop: [d_alpha M, d_lambda M] != 0 -> O(1)!
  const coupled2DCW = Array.from({ length: M }, (_, k) => ({
    tau: { re: 0.6 + 0.35 * Math.cos((2 * Math.PI * k) / M), im: 0 },
    shellScale: 1.0 + 0.25 * Math.sin((2 * Math.PI * k) / M)
  }));
  const coupled2DCCW = [...coupled2DCW].reverse();
  const palindrome2D = [coupled2DCW[0], coupled2DCW[2], coupled2DCW[4], coupled2DCW[2]];

  const holCW = evaluateWeilCyclicLoopHolonomy(1.6, 6, coupled2DCW);
  const holCCW = evaluateWeilCyclicLoopHolonomy(1.6, 6, coupled2DCCW);
  const holPal = evaluateWeilCyclicLoopHolonomy(1.6, 6, palindrome2D);

  assert.ok(holCW.frobNorm > 1e-3, `Coupled 2D (heat x prime-shell) loop commutator expected > 1e-3, got ${holCW.frobNorm}`);
  assert.ok(holCW.frobNorm / Math.max(hol1D.frobNorm, 1e-15) > 1e4, "2D additive-multiplicative loop must exceed 1D Cauchy-Riemann flat loop by > 1e4x");
  assert.ok(holPal.frobNorm < 1e-13, `Reversible palindrome must vanish, got ${holPal.frobNorm}`);

  // Exact loop-reversal antisymmetry: M_cyc(-Gamma) = -M_cyc(Gamma)
  let maxAntiErr = 0;
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      maxAntiErr = Math.max(
        maxAntiErr,
        Math.hypot(holCW.Cr[i][j] + holCCW.Cr[i][j], holCW.Ci[i][j] + holCCW.Ci[i][j])
      );
    }
  }
  assert.ok(maxAntiErr < 1e-12, `Loop reversal antisymmetry error too high: ${maxAntiErr}`);

  // Euler prime-power coherence on 120 Riemann zeros vs. exact smooth Riemann-von Mangoldt counterfactual
  const rZeros = findFirstRiemannZeros(120);
  const eulerRiemann = evaluateEulerPrimeLoopCoherence(rZeros, 40);
  const smoothWeyl = smoothRiemannVonMangoldtZeros(120);
  const eulerBroken = evaluateEulerPrimeLoopCoherence(smoothWeyl, 40);
  assert.ok(eulerRiemann.eulerPrimeSnr > 8.0, `Expected Riemann Euler SNR > 8, got ${eulerRiemann.eulerPrimeSnr}`);
  assert.ok(eulerRiemann.top12PrimePowerHits >= 11, `Expected >= 11/12 prime-power hits, got ${eulerRiemann.top12PrimePowerHits}`);
  assert.ok(eulerBroken.eulerPrimeSnr < 1.2, `Expected Euler-broken smooth Weyl SNR < 1.2, got ${eulerBroken.eulerPrimeSnr}`);
  assert.ok(eulerRiemann.eulerPrimeSnr / Math.max(eulerBroken.eulerPrimeSnr, 1e-6) > 10);
});
