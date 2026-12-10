import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateNewmanHt,
  findNewmanZero,
  jacobiComplexHermitian,
  verifyComplexHermitianEigenpairs,
  applyLocalU1Gauge,
  computeBargmannChiralFlux,
  sampleU1ChiralMatrix,
  buildChiralDiracLift,
  evaluateChiralExceptionalPair,
  berryKeatingU1BoundarySpectrum
} from "./chiralDbnEngine.mjs";
import { makeRNG } from "./spectralStats.mjs";

test("Newman H_0(2*gamma_1)=0 and exact backward heat PDE dH/dt + d^2H/dz^2 = 0 hold to < 1e-13", () => {
  const z1Target = 2 * 14.134725141734693;
  const r = findNewmanZero(0, z1Target);
  assert.ok(Math.abs(r.z - z1Target) < 1e-12);
  assert.ok(r.pdeResidual < 1e-14);
  const fdVel = (findNewmanZero(1e-4, r.z).z - findNewmanZero(-1e-4, r.z).z) / 2e-4;
  assert.ok(Math.abs(r.velocityDzDt - fdVel) < 1e-8);
  const check = evaluateNewmanHt(0.1, z1Target);
  assert.ok(check.pdeResidual < 1e-14);
});

test("Complex Hermitian Jacobi eigensolver and U(1) Bargmann 3-cycle gauge invariance hold to < 1e-13", () => {
  const rng = makeRNG(9911);
  const { Hr, Hi } = sampleU1ChiralMatrix(18, Math.PI / 4, rng);
  const eig = jacobiComplexHermitian(Hr, Hi);
  const cert = verifyComplexHermitianEigenpairs(Hr, Hi, eig);
  assert.equal(cert.maxHermError, 0);
  assert.ok(cert.maxEigenpairResidual < 1e-12);

  // Local diagonal U(1) gauge transform must preserve BOTH spectrum AND Bargmann 3-cycle flux!
  const phases = Array.from({ length: 18 }, () => rng.rand() * 2 * Math.PI);
  const fluxBefore = computeBargmannChiralFlux(Hr, Hi);
  assert.ok(fluxBefore > 0.1);
  const gauged = applyLocalU1Gauge(Hr, Hi, phases);
  const fluxAfter = computeBargmannChiralFlux(gauged.Hr, gauged.Hi);
  assert.ok(Math.abs(fluxAfter - fluxBefore) < 1e-13);

  const eigG = jacobiComplexHermitian(gauged.Hr, gauged.Hi);
  for (let i = 0; i < 18; i++) {
    assert.ok(Math.abs(eigG.eigenvalues[i] - eig.eigenvalues[i]) < 1e-12);
  }
});

test("Chiral Dirac lift produces exact +-E_k functional symmetry and exact delta_EP <-> t_coll equivalence", () => {
  const rng = makeRNG(7733);
  const { Hr, Hi } = sampleU1ChiralMatrix(8, Math.PI / 4, rng);
  const { Dr, Di } = buildChiralDiracLift(Hr, Hi);
  const eigD = jacobiComplexHermitian(Dr, Di);
  const n2 = eigD.eigenvalues.length;
  for (let i = 0; i < n2 / 2; i++) {
    assert.ok(Math.abs(eigD.eigenvalues[i] + eigD.eigenvalues[n2 - 1 - i]) < 1e-12);
  }

  // Exact Lehmer pair #1 exceptional point equivalence: t_coll = -delta_EP^2 / 2
  const z1 = 2 * 7005.06286617;
  const z2 = 2 * 7005.10056467;
  const sub = evaluateChiralExceptionalPair(z1, z2, 0.01);
  assert.equal(sub.isReal, true);
  assert.ok(sub.equivalenceResidual < 1e-18);
  const sup = evaluateChiralExceptionalPair(z1, z2, sub.deltaEP * 1.1);
  assert.equal(sup.isReal, false);
  assert.ok(sup.eigs[1].im > 0);

  // Non-unitary U(1) boundary defect shifts spectrum off R uniformly
  const spec0 = berryKeatingU1BoundarySpectrum(5, Math.log(10), 0.3, 0);
  const specEta = berryKeatingU1BoundarySpectrum(5, Math.log(10), 0.3, 0.25);
  assert.ok(spec0.every((e) => e.im === 0));
  assert.ok(specEta.every((e) => Math.abs(e.im - 0.25 / Math.log(10)) < 1e-15));
});
