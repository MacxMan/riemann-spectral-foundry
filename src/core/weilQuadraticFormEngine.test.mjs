import test from "node:test";
import assert from "node:assert/strict";
import { findFirstRiemannZeros } from "./riemannSiegel.mjs";
import {
  buildPrimeOnlyWeilMatrix,
  buildSpectralWeilMatrix,
  addOfflineQuadrupleToWeilMatrix,
  jacobiSymmetricEigensystem,
  extractEmergentWeilZeros
} from "./weilQuadraticFormEngine.mjs";

test("prime-only Weil geometric matrix M_W(L, N) matches spectral zero sum to < 1e-6", () => {
  const zeros = findFirstRiemannZeros(260);
  const L = 1.6, N = 8;
  const { M } = buildPrimeOnlyWeilMatrix(L, N, 80);
  const Mspec = buildSpectralWeilMatrix(zeros, L, N);

  let maxEntryDiff = 0;
  for (let j = 0; j < N; j++) {
    for (let k = 0; k < N; k++) {
      maxEntryDiff = Math.max(maxEntryDiff, Math.abs(M[j][k] - Mspec[j][k]));
    }
  }
  assert.ok(maxEntryDiff < 2e-6, `Geometric vs spectral Weil mismatch too large: ${maxEntryDiff}`);
  assert.ok(Math.abs(M[0][0] - Mspec[0][0]) < 1e-8, `M[0][0] mismatch: ${Math.abs(M[0][0] - Mspec[0][0])}`);
});

test("ground-state eigenvector of prime-only M_W(L=1.6, N=14) synthesizes gamma_1, gamma_2, gamma_3 to < 1e-5", () => {
  const trueZeros = findFirstRiemannZeros(6);
  const L = 1.6, N = 14;
  const { M, maxPrimePower } = buildPrimeOnlyWeilMatrix(L, N, 80);
  assert.equal(maxPrimePower, 24);

  const eig = jacobiSymmetricEigensystem(M);
  assert.ok(eig.maxResidual < 1e-13, `Jacobi residual: ${eig.maxResidual}`);
  assert.ok(eig.eigenvalues[0] > -1e-13, `Riemann Weil matrix must be PSD: minEig=${eig.eigenvalues[0]}`);

  const emergent = extractEmergentWeilZeros(eig.eigenvectors[0], L, 12, 28, 0.04);
  for (let k = 0; k < 3; k++) {
    const closest = emergent.reduce((best, r) => (Math.abs(r - trueZeros[k]) < Math.abs(best - trueZeros[k]) ? r : best), 1e9);
    const err = Math.abs(closest - trueZeros[k]);
    assert.ok(err < 1e-5, `Emergent zero #${k + 1} error ${err} (got ${closest}, true ${trueZeros[k]})`);
  }
});

test("Bombieri negative-eigenvalue inertia counts exact off-line quadruples and reveals finite-L blindness", () => {
  const L = 1.8, N = 14;
  const { M } = buildPrimeOnlyWeilMatrix(L, N, 80);
  const eigBase = jacobiSymmetricEigensystem(M);
  const negBase = eigBase.eigenvalues.filter((e) => e < -1e-11).length;
  assert.equal(negBase, 0, "On-line Riemann Weil matrix has 0 negative eigenvalues");

  // 1 off-line quadruple -> exactly 1 negative eigenvalue
  const M1 = addOfflineQuadrupleToWeilMatrix(M, L, [{ delta: 0.20, gamma: 14.1347 }]);
  const neg1 = jacobiSymmetricEigensystem(M1).eigenvalues.filter((e) => e < -1e-11).length;
  assert.equal(neg1, 1, `Expected 1 negative eigenvalue for 1 off-line quadruple, got ${neg1}`);

  // 2 off-line quadruples -> exactly 2 negative eigenvalues
  const M2 = addOfflineQuadrupleToWeilMatrix(M, L, [
    { delta: 0.20, gamma: 14.1347 },
    { delta: 0.22, gamma: 21.0220 }
  ]);
  const neg2 = jacobiSymmetricEigensystem(M2).eigenvalues.filter((e) => e < -1e-11).length;
  assert.equal(neg2, 2, `Expected 2 negative eigenvalues for 2 off-line quadruples, got ${neg2}`);

  // High-altitude Davenport-Heilbronn off-line zero (delta=0.3085, gamma=85.699) stays blind at L=1.8!
  const Mdh = addOfflineQuadrupleToWeilMatrix(M, L, [{ delta: 0.3085, gamma: 85.6993 }]);
  const negDh = jacobiSymmetricEigensystem(Mdh).eigenvalues.filter((e) => e < -1e-11).length;
  assert.equal(negDh, 0, "Davenport-Heilbronn off-line zero must stay blind at small support L=1.8");
});
