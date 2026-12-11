import test from "node:test";
import assert from "node:assert/strict";

import {
  verifyPrimeMultiplicativeSilentMoat,
  optimizeContinuousSilentMoatSet,
  evaluateGuthMaynardGramTrace,
  computeGuthMaynardZeroDensityEnvelope,
  verifyConnes2026FivePrimeSynthesis
} from "./guthMaynardSilentMoatEngine.mjs";
import { findFirstRiemannZeros } from "./riemannSiegel.mjs";

test("Primes form an exact all-order multiplicative Silent-Moat Sidon set (0 4-wave & 0 6-wave collisions) verified by Parseval 4th moment", () => {
  const res = verifyPrimeMultiplicativeSilentMoat();
  for (const row of res.ladder) {
    assert.equal(row.primes.nonTrivialImd3, 0, `Primes must have 0 IMD3 hits at K=${row.K}`);
    assert.ok(row.primes.kurtosis4 < 2.0);
    assert.ok(row.integers1toK.nonTrivialImd3 > 300);
    assert.ok(row.geometricCrystal.nonTrivialImd3 > row.integers1toK.nonTrivialImd3);
  }
  assert.equal(res.sixWavePrimes16.nonTrivial6Wave, 0);
  assert.ok(res.sixWaveInts16.nonTrivial6Wave > 50000);
  assert.ok(res.parsevalChecks16.primesRelErr < 0.02);
  assert.ok(res.parsevalChecks16.intsEmpirical > 3.1);
  assert.ok(res.parsevalChecks16.geomEmpirical > 10.0);
});

test("Guth-Maynard 6th-power matrix trace obeys exact Schatten hierarchy, breaks Ingham 12/5 -> 30/13, and separates Silent-Moat vs. Crystal IMD3 energy", () => {
  const env = computeGuthMaynardZeroDensityEnvelope();
  assert.ok(Math.abs(env.inghamPeakA - 2.4) < 1e-12);
  assert.ok(Math.abs(env.guthMaynardPeakA - 30 / 13) < 1e-12);
  assert.ok(Math.abs(env.atSevenTenths.guthMaynardA - 30 / 13) < 1e-5);
  assert.ok(Math.abs(env.atThreeQuarters.guthMaynardA - 20 / 9) < 1e-5);
  assert.ok(Math.abs(env.atThreeQuarters.guthMaynardExp - 5 / 9) < 1e-5);
  assert.ok(env.guthMaynardShortIntervalTheta < env.huxleyShortIntervalTheta);
  assert.equal(env.atThreeQuarters.strictlyImprovesClassical, true);

  const rZeros = findFirstRiemannZeros(24);
  const R = rZeros.length;
  const Tmin = rZeros[0];
  const Tmax = rZeros[R - 1];
  const crystal = Array.from({ length: R }, (_, i) => Tmin + (i * (Tmax - Tmin)) / (R - 1));
  const silentMoat = optimizeContinuousSilentMoatSet(R, Tmin, Tmax, {
    delta: 0.5,
    minGap: 1.2,
    steps: 320,
    seed: 16001
  });

  const gmCrystal = evaluateGuthMaynardGramTrace(crystal, 80, 0.5);
  const gmRiemann = evaluateGuthMaynardGramTrace(rZeros, 80, 0.5);
  const gmSilent = evaluateGuthMaynardGramTrace(silentMoat, 80, 0.5);

  for (const gm of [gmCrystal, gmRiemann, gmSilent]) {
    assert.equal(gm.schattenHierarchyExact, true);
    assert.ok(gm.tr2MatchResidual < 1e-11);
    assert.ok(gm.tr3MatchResidual < 1e-10);
    assert.ok(gm.schatten6 < gm.schatten4);
  }

  // Both Riemann zeros and Silent-Moat cut non-trivial IMD3 energy by >2.5x vs. Periodic Crystal!
  assert.ok(gmRiemann.imd3Energy.nonTrivialImd3 < gmCrystal.imd3Energy.nonTrivialImd3 / 2.5);
  assert.ok(gmSilent.imd3Energy.nonTrivialImd3 < gmCrystal.imd3Energy.nonTrivialImd3 / 3.5);
});

test("Connes (Feb 2026) 5-prime (<13) Prolate-Weil form synthesizes gamma_1..gamma_3 to <1e-7 with 0 zeta calls, while composite IMD3 corruption shatters positivity", () => {
  const c5 = verifyConnes2026FivePrimeSynthesis();
  assert.equal(c5.zetaEvaluationsUsed, 0);
  assert.equal(c5.imd3Prime5Hits, 0);
  assert.equal(c5.imd3Colliding5Hits, 20);
  assert.ok(c5.synthesizedZeros[0].absError < 1e-8);
  assert.ok(c5.synthesizedZeros[1].absError < 1e-7);
  assert.ok(c5.synthesizedZeros[2].absError < 1e-7);
  assert.ok(c5.minEigTrue5Primes > -1e-11);
  assert.ok(c5.minEigCompositeCorrupted < -0.5);
});
