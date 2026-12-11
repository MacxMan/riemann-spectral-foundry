import test from "node:test";
import assert from "node:assert/strict";

import {
  BURNOL_BAEZ_DUARTE_CONST,
  verifyVasyuninSL2ZHolonomy,
  buildVasyuninGramSystem,
  solveBaezDuarteGramSchur,
  evaluatePRZZMobiusInVasyuninNorm,
  certifyVasyuninGramAndZeroFreeRegion,
  exactConjugatePairBlaschkeFloor,
  evaluateBlaschkeCounterfactualDistance,
  analyzeBaezDuarteLogarithmicHorizonWall
} from "./baezDuarteVasyuninEngine.mjs";

test("Vasyunin cotangent sum satisfies exact SL_2(Z) T-periodicity, parity, S-symmetry, and matches direct integration to < 1e-8", () => {
  const hol = verifyVasyuninSL2ZHolonomy();
  assert.ok(hol.maxTShiftErr < 1e-13, `T-shift residual too high: ${hol.maxTShiftErr}`);
  assert.ok(hol.maxParityErr < 1e-13, `Parity residual too high: ${hol.maxParityErr}`);
  assert.ok(hol.maxSymmetryErr < 1e-15, `Symmetry residual too high: ${hol.maxSymmetryErr}`);
  assert.ok(
    hol.maxDirectIntegrationErr < 1e-8,
    `Direct integration mismatch: ${hol.maxDirectIntegrationErr}`
  );
});

test("Pole-cancelled Baez-Duarte-Vasyunin Gram-Schur flow stays strictly PD, descends monotonically onto Burnol-Baez-Duarte law, and aligns with 4-term PRZZ Mobius mollifier", () => {
  const sys = buildVasyuninGramSystem(128);
  const ladder = [2, 4, 8, 16, 32, 64, 128].map((N) => solveBaezDuarteGramSchur(sys, N));

  for (let i = 0; i < ladder.length; i++) {
    assert.equal(ladder[i].strictlyPosDef, true);
    assert.ok(ladder[i].poleConstraintResidual < 1e-12);
    if (i > 0) {
      assert.ok(
        ladder[i].d2PoleCancelled < ladder[i - 1].d2PoleCancelled,
        `Expected strict monotone descent at N=${ladder[i].N}`
      );
    }
  }

  // At N=128, d2_0 * ln(128) converges within 2% of exact Burnol-Baez-Duarte constant 0.0461914!
  const last = ladder[ladder.length - 1];
  const relErr = Math.abs(last.d2TimesLogN - BURNOL_BAEZ_DUARTE_CONST) / BURNOL_BAEZ_DUARTE_CONST;
  assert.ok(relErr < 0.02, `Expected <2% match to Burnol constant, got ${(relErr * 100).toFixed(2)}%`);

  // 4-term PRZZ Mobius mollifier compresses 128 modes to 4 parameters within 1.25x of full optimum,
  // while diagonal-only diverges > 1.4!
  const przz = evaluatePRZZMobiusInVasyuninNorm(sys, 128, 4);
  assert.ok(przz.d2PRZZPoly < 0.012, `Expected PRZZ-4 < 0.012, got ${przz.d2PRZZPoly}`);
  assert.ok(przz.d2PRZZPoly < przz.d2LinearRescaled && przz.d2LinearRescaled < przz.d2LinearUnscaled);
  assert.ok(przz.linearDiagOnlyDiverging > 1.4 && przz.linearCancellationRatio > 20);
});

test("Directed-rounding interval Vasyunin certification proves unconditional zero-zeta zero-free region & exact conjugate-pair Blaschke floor", () => {
  const cert = certifyVasyuninGramAndZeroFreeRegion(128, 24);
  assert.equal(cert.zetaEvaluationsUsed, 0);
  assert.equal(cert.gramPosDefCertified, true);
  assert.equal(cert.fullMatrixCongruenceCertifiedDim, 128);
  assert.ok(cert.fullMatrixMinGershgorinLo > 0.99, `Expected Gershgorin min > 0.99, got ${cert.fullMatrixMinGershgorinLo}`);
  assert.equal(cert.ldlCrossCheckCertified, true);
  assert.ok(cert.gramMinPivotLo > 0);
  assert.ok(cert.d2CertifiedUpperBound < 0.0098, `Expected certified d2 < 0.0098, got ${cert.d2CertifiedUpperBound}`);
  assert.ok(cert.d2IntervalWidth < 1e-8);
  // Zero-zeta certified zero-free height near beta=0.99 surpasses gamma_1 = 14.1347!
  assert.ok(
    cert.unconditionalZeroFreeRegion.maxZeroFreeHeightAtBeta0_99 > 14.1347,
    `Expected height > 14.1347, got ${cert.unconditionalZeroFreeRegion.maxZeroFreeHeightAtBeta0_99}`
  );
  assert.ok(cert.unconditionalZeroFreeRegion.realAxisExcludedInterval[0] < 0.502);

  // Exact conjugate-pair Blaschke floor matches independent 2x2 Szego inverse to < 1e-14
  const bf = exactConjugatePairBlaschkeFloor(0.3, 2.0);
  assert.ok(bf.szegoMatchResidual < 1e-14);
  const cf = evaluateBlaschkeCounterfactualDistance(cert.d2CertifiedUpperBound, 0.25, 8.0);
  assert.ok(cf.d2Offline > cf.hardBlaschkeFloor && cf.d2Offline > cert.d2CertifiedUpperBound);

  // Outer Wall 15: subtle off-line zero at gamma_1=14.1347, delta=0.01 requires super-astronomical N
  const wall = analyzeBaezDuarteLogarithmicHorizonWall();
  assert.equal(wall.allHighAltitudeRequireSuperAstronomicalN, true);
});
