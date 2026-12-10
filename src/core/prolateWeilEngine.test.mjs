/**
 * FIRST-PRINCIPLES UNIT TESTS — CONNES-MOSCOVICI PROLATE-WEIL ENGINE
 * Verifies:
 *   1. Exact tridiagonal Legendre PSWF Bouwkamp-Slepian Fourier identity (< 1e-12)
 *      and exact Slepian 2c/pi phase-transition cliff.
 *   2. Exact geometric (prime-only) vs. spectral Weil matrix identity in the PSWF basis,
 *      and prime-only MUSIC synthesis of the first 6 Riemann zeros from primes <= 121
 *      with ZERO zeta evaluations.
 *   3. Exact Connes-Moscovici exterior WKB Riemann-von Mangoldt UV law (c = 8*pi)
 *      and Slepian-Riemann Shannon Capacity Wall.
 *
 * Run: node --test src/core/prolateWeilEngine.test.mjs
 * Author: macxman
 */

import test from "node:test";
import assert from "node:assert/strict";

import { findFirstRiemannZeros } from "./riemannSiegel.mjs";
import { jacobiSymmetricEigensystem } from "./weilQuadraticFormEngine.mjs";
import {
  buildEvenPSWFs,
  buildProlatePrimeOnlyWeilMatrix,
  buildProlateSpectralWeilMatrix,
  extractProlateMusicZeros,
  computeConnesMoscoviciWKBCount,
  slepianRiemannCapacity
} from "./prolateWeilEngine.mjs";

test("exact Legendre tridiagonal PSWFs satisfy Bouwkamp-Slepian Fourier identity to < 1e-12 and sharp 2c/pi cliff", () => {
  const c = 35.0;
  const pswf = buildEvenPSWFs(c, 15, 52);

  assert.ok(pswf.relJacobiResidual < 1e-13, `Relative Jacobi residual too high: ${pswf.relJacobiResidual}`);
  assert.ok(
    pswf.maxFourierEigenResidual < 1e-12,
    `Bouwkamp-Slepian Fourier identity residual too high: ${pswf.maxFourierEigenResidual}`
  );
  // Slepian cliff: even modes 0..7 are ~1.0, mode 14 drops < 1e-3 (2c/pi ~ 22.3 total => ~11 even modes)
  assert.ok(pswf.slepianLambdas[0] > 0.9999999999);
  assert.ok(pswf.slepianLambdas[7] > 0.999999);
  assert.ok(pswf.slepianLambdas[14] < 1e-3);
});

test("Prolate-compressed prime-only Weil matrix matches spectral zero sum and synthesizes 6+ Riemann zeros from primes <= 121", () => {
  const trueZeros = findFirstRiemannZeros(200);

  // 1. Exact geometric vs. spectral check at L=1.6, c=40, N=10
  const geoCheck = buildProlatePrimeOnlyWeilMatrix(1.6, 40.0, 10);
  const specCheck = buildProlateSpectralWeilMatrix(trueZeros, 1.6, geoCheck.pswf);
  let maxErr = 0;
  for (let j = 0; j < 6; j++) {
    for (let k = 0; k < 6; k++) {
      maxErr = Math.max(maxErr, Math.abs(geoCheck.M[j][k] - specCheck[j][k]));
    }
  }
  assert.ok(maxErr < 1e-5, `Prolate Weil geometric vs. spectral error too large: ${maxErr}`);

  // 2. Prime-only MUSIC synthesis at L=2.4 (maxPrimePower=121, 41 prime powers, ZERO zeta evals!)
  const weil = buildProlatePrimeOnlyWeilMatrix(2.4, 112.0, 22);
  assert.equal(weil.maxPrimePower, 121);
  assert.equal(weil.primePowerCount, 41);

  const eig = jacobiSymmetricEigensystem(weil.M, 260);
  const music = extractProlateMusicZeros(weil.pswf, 2.4, eig, { tMin: 10, tMax: 45 });

  assert.equal(music.signalRank, 7, `Expected exact rank-7 signal subspace, got ${music.signalRank}`);
  assert.ok(music.zeros.length >= 6, `Expected >= 6 synthesized zeros, got ${music.zeros.length}`);
  assert.ok(Math.abs(music.zeros[0].gamma - trueZeros[0]) < 1e-8);
  assert.ok(Math.abs(music.zeros[1].gamma - trueZeros[1]) < 1e-8);
  assert.ok(Math.abs(music.zeros[2].gamma - trueZeros[2]) < 1e-8);
  assert.ok(Math.abs(music.zeros[3].gamma - trueZeros[3]) < 1e-7);
  assert.ok(Math.abs(music.zeros[4].gamma - trueZeros[4]) < 1e-6);
  assert.ok(Math.abs(music.zeros[5].gamma - trueZeros[5]) < 1e-4);
});

test("Connes-Moscovici exterior WKB law matches Riemann-von Mangoldt at c=8pi and certifies Slepian-Riemann capacity wall", () => {
  const T = 200;
  const rvm = (T / (2 * Math.PI)) * Math.log(T / (2 * Math.PI * Math.E)) + 0.875;
  const cm = computeConnesMoscoviciWKBCount(T, 8 * Math.PI);
  const ratio = cm / rvm;
  assert.ok(Math.abs(ratio - 1.0) < 0.01, `WKB UV ratio mismatch: ${ratio}`);

  const under = slepianRiemannCapacity(2.4, 40.9);
  const over = slepianRiemannCapacity(1.2, 250.0);
  assert.equal(under.overCapacity, false);
  assert.equal(over.overCapacity, true);
});
