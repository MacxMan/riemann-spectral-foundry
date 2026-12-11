import test from "node:test";
import assert from "node:assert/strict";

import {
  nextUp,
  nextDown,
  ivAdd,
  ivSub,
  ivMul,
  ivDiv,
  ivSqrt,
  ivExp,
  ivLog,
  ivCos,
  ivSin,
  ivContains,
  ivContainsZero,
  ivWidth,
  IV_PI,
  ivRiemannSiegelTheta,
  ivZetaEulerMaclaurin,
  ivHardyZ,
  certifyRHOnCompactStrip,
  buildCertifiedWeilMatrixInterval,
  addCertifiedOfflineQuadruple,
  certifyIntervalLDLPosDef,
  certifyIntervalRayleighQuotient,
  intervalMatrixMidpoint
} from "./rigorousIntervalCertEngine.mjs";
import { buildPrimeOnlyWeilMatrix, jacobiSymmetricEigensystem } from "./weilQuadraticFormEngine.mjs";

test("IEEE-754 directed rounding nextDown/nextUp satisfies strict bit-level inequalities", () => {
  for (const x of [-1e5, -1, -1e-12, 0, 1e-12, 1, Math.PI, 1e8]) {
    const lo = nextDown(x);
    const hi = nextUp(x);
    assert.ok(lo < x, `nextDown(${x}) must be strictly < ${x}`);
    assert.ok(hi > x, `nextUp(${x}) must be strictly > ${x}`);
  }
  assert.equal(nextUp(0), Number.MIN_VALUE);
  assert.equal(nextDown(0), -Number.MIN_VALUE);
  assert.equal(nextDown(Infinity), Number.MAX_VALUE);
  assert.equal(nextUp(-Infinity), -Number.MAX_VALUE);

  // Fundamental outward enclosure of 1/3 * 3 = 1 and sqrt(2)^2 = 2
  const oneThird = ivDiv([1, 1], [3, 3]);
  assert.ok(ivContains(ivMul(oneThird, [3, 3]), 1.0));
  const sq2 = ivSqrt([2, 2]);
  assert.ok(ivContains(ivMul(sq2, sq2), 2.0));
  assert.ok(ivContains(ivExp(ivLog([7, 7])), 7.0));

  // Critical points inside trig intervals
  assert.equal(ivCos([-0.1, 0.2])[1], 1);
  assert.equal(ivCos([3.0, 3.3])[0], -1);
  assert.equal(ivSin([1.4, 1.7])[1], 1);
  assert.equal(ivSin([4.6, 4.9])[0], -1);
});

test("Certified Euler-Maclaurin zeta(s) strictly encloses exact classical values", () => {
  // zeta(2) = pi^2 / 6
  const z2 = ivZetaEulerMaclaurin([2, 2], [0, 0], 24, 6);
  const exactZ2 = (Math.PI * Math.PI) / 6;
  assert.ok(ivContains(z2.re, exactZ2), `zeta(2) enclosure [${z2.re}] must contain pi^2/6`);
  assert.ok(ivContainsZero(z2.im));
  assert.ok(ivWidth(z2.re) < 1e-10);

  // zeta(4) = pi^4 / 90
  const z4 = ivZetaEulerMaclaurin([4, 4], [0, 0], 24, 6);
  const exactZ4 = Math.pow(Math.PI, 4) / 90;
  assert.ok(ivContains(z4.re, exactZ4));
  assert.ok(ivWidth(z4.re) < 1e-10);

  // zeta(0) = -1/2
  const z0 = ivZetaEulerMaclaurin([0, 0], [0, 0], 24, 6);
  assert.ok(ivContains(z0.re, -0.5));
  assert.ok(ivContainsZero(z0.im));

  // zeta(-1) = -1/12
  const zm1 = ivZetaEulerMaclaurin([-1, -1], [0, 0], 24, 6);
  assert.ok(ivContains(zm1.re, -1 / 12));
  assert.ok(ivContainsZero(zm1.im));
});

test("Certified Binet-Stirling theta(t) & Hardy Z(t) bracket gamma_1 = 14.1347251417...", () => {
  const th = ivRiemannSiegelTheta([14.134725141734694, 14.134725141734694]);
  assert.ok(ivWidth(th.theta) < 1e-10);

  const zLo = ivHardyZ([14.13472, 14.13472]);
  const zHi = ivHardyZ([14.13473, 14.13473]);
  assert.ok(zLo.zVal[1] < 0, `Z(14.13472) must be strictly negative, got [${zLo.zVal}]`);
  assert.ok(zHi.zVal[0] > 0, `Z(14.13473) must be strictly positive, got [${zHi.zVal}]`);
  assert.ok(ivContainsZero(zLo.imagPart));
  assert.ok(ivContainsZero(zHi.imagPart));
});

test("Certified compact-domain RH proof on (0, 50.5] proves exact count N(50.5) = 10 simple on-line zeros", () => {
  const cert = certifyRHOnCompactStrip(50.5, 1e-8);
  assert.equal(cert.exactZeroCountCertified, true);
  assert.equal(cert.allSimpleAndOnLineCertified, true);
  assert.equal(cert.certifiedTotalZeros, 10);
  assert.equal(cert.certifiedSignChangeCount, 10);
  assert.ok(cert.maxBracketWidth <= 1e-8);
  assert.ok(ivContains([cert.certifiedZeros[0].gammaLo, cert.certifiedZeros[0].gammaHi], 14.134725141734694));
});

test("Rump-certified Weil interval matrix encloses float matrix, certifies resonant PD on-line and negative witness off-line", () => {
  const L = 1.6;
  const N = 14;
  const ivWeil = buildCertifiedWeilMatrixInterval(L, N, 96);
  const floatWeil = buildPrimeOnlyWeilMatrix(L, N, 80);

  // Every float matrix entry must lie inside the certified interval enclosure (up to float quad tolerance)
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const [lo, hi] = ivWeil.M[i][j];
      const fVal = floatWeil.M[i][j];
      assert.ok(
        fVal >= lo - 1e-8 && fVal <= hi + 1e-8,
        `Float M[${i}][${j}]=${fVal} outside certified interval [${lo}, ${hi}]`
      );
    }
  }

  // Certify strict positive definiteness via interval LDL^T on prime-only resonant submatrix {7, 10, 12}
  const idx = [7, 10, 12];
  const subIv = idx.map((i) => idx.map((j) => ivWeil.M[i][j]));
  const pdCert = certifyIntervalLDLPosDef(subIv, 0);
  assert.equal(pdCert.certifiedPositiveDefinite, true);
  assert.ok(pdCert.minPivotLo > 2.0, `Expected minPivotLo > 2.0, got ${pdCert.minPivotLo}`);

  // Certify strict shifted lower bound on full L=1.25, N=4 near-singular Weil matrix
  const ivSmall = buildCertifiedWeilMatrixInterval(1.25, 4, 64);
  const shiftCert = certifyIntervalLDLPosDef(ivSmall.M, -0.02);
  assert.equal(shiftCert.certifiedPositiveDefinite, true);

  // Inject passband off-line Bombieri quadruples and certify negative eigenvalue via rational Rayleigh witness
  const offSmall = addCertifiedOfflineQuadruple(ivSmall.M, 1.25, [{ delta: 0.28, gamma: 5.5 }]);
  const eigSmall = jacobiSymmetricEigensystem(intervalMatrixMidpoint(offSmall));
  const raySmall = certifyIntervalRayleighQuotient(offSmall, eigSmall.eigenvectors[0]);
  assert.equal(raySmall.certifiedNegative, true);
  assert.ok(raySmall.upperBoundLambdaMin < -0.1);

  const offLarge = addCertifiedOfflineQuadruple(ivWeil.M, L, [{ delta: 0.28, gamma: 16.0 }]);
  const eigLarge = jacobiSymmetricEigensystem(intervalMatrixMidpoint(offLarge));
  const rayLarge = certifyIntervalRayleighQuotient(offLarge, eigLarge.eigenvectors[0]);
  assert.equal(rayLarge.certifiedNegative, true);
  assert.ok(rayLarge.upperBoundLambdaMin < -0.05);
});
