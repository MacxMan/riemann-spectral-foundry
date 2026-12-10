import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeEllipticCurveFp,
  analyzeGenus2CurveFp,
  analyzeFunctionFieldWeilMatrix,
  buildFunctionFieldWeilMatrix,
  buildTraceMatchedOffCircleGenus2,
  buildOffCircleGenus1,
  runExactSatoTateEllipticCensus,
  buildCohomologicalGapTable
} from "./functionFieldWeilEngine.mjs";
import { jacobiSymmetricEigensystem } from "./weilQuadraticFormEngine.mjs";

test("Genus-1 & genus-2 curves satisfy exact Weil/Deligne RH |alpha|=sqrt(p) and Grothendieck-Lefschetz over F_p, F_{p^2}, F_{p^3}", () => {
  // Genus 1: E: y^2 = x^3 + 2x + 3 over F_13
  const e13 = analyzeEllipticCurveFp(13, 2, 3, { verifyF3: true });
  assert.equal(e13.hasseSatisfied, true);
  assert.ok(e13.maxWeilRhError < 1e-13, `maxWeilRhError=${e13.maxWeilRhError}`);
  assert.equal(e13.glResidual2, 0, "F_{p^2} Grothendieck-Lefschetz mismatch");
  assert.equal(e13.glResidual3, 0, "F_{p^3} Grothendieck-Lefschetz mismatch");

  // Genus 2: C: y^2 = x^5 + x^3 + 2x + 1 over F_11
  const c11 = analyzeGenus2CurveFp(11, [1, 2, 0, 1, 0, 1], { verifyF3: true });
  assert.equal(c11.weilRhSatisfied, true);
  assert.ok(c11.maxWeilRhError < 1e-13, `genus-2 maxWeilRhError=${c11.maxWeilRhError}`);
  assert.equal(c11.glResidual1, 0);
  assert.equal(c11.glResidual2, 0);
  assert.equal(c11.glResidual3, 0, "Independent F_{p^3} Grothendieck-Lefschetz mismatch");
});

test("Function-field Toeplitz-Weil matrix closes at exact rank 2g with exact Frobenius annihilator and instant off-circle refutation", () => {
  // Genus-1 closure at N = 3 = 2g + 1
  const e13 = analyzeEllipticCurveFp(13, 2, 3, { verifyF3: false });
  const wE = analyzeFunctionFieldWeilMatrix(e13, 3);
  assert.ok(wE.rank <= 2);
  assert.ok(wE.minEig >= -1e-12, `Genus-1 Weil PSD failed: ${wE.minEig}`);
  assert.ok(wE.annihilatorResidual < 1e-13, `annihilatorResidual=${wE.annihilatorResidual}`);
  assert.ok(wE.kernelAlignment > 0.999999999999);

  // Off-circle genus-1 instant refutation at N = 3
  const offG1 = buildOffCircleGenus1(13, 0.15, 6);
  const eigOffG1 = jacobiSymmetricEigensystem(buildFunctionFieldWeilMatrix(offG1.tracesNorm, 3), 180);
  assert.ok(eigOffG1.eigenvalues[0] < -0.05, `Expected negative eigenvalue, got ${eigOffG1.eigenvalues[0]}`);

  // Genus-2 closure at N = 5 = 2g + 1
  const c13 = analyzeGenus2CurveFp(13, [2, 1, 3, 0, 1, 1], { verifyF3: false });
  const wC = analyzeFunctionFieldWeilMatrix(c13, 5);
  assert.ok(wC.rank <= 4);
  assert.ok(wC.minEig >= -1e-12, `Genus-2 Weil PSD failed: ${wC.minEig}`);
  assert.ok(wC.annihilatorResidual < 1e-12, `genus-2 annihilatorResidual=${wC.annihilatorResidual}`);
  assert.ok(wC.kernelAlignment > 0.999999999999);

  // Trace-matched off-circle genus-2 instant refutation at N = 5
  const offG2 = buildTraceMatchedOffCircleGenus2(c13.s1, 13, 0.12, 8);
  assert.ok(offG2.s1MatchError < 1e-12, `trace match error=${offG2.s1MatchError}`);
  const eigOffG2 = jacobiSymmetricEigensystem(buildFunctionFieldWeilMatrix(offG2.tracesNorm, 5), 200);
  assert.ok(eigOffG2.eigenvalues[0] < -0.05, `Expected negative genus-2 off-circle eigenvalue, got ${eigOffG2.eigenvalues[0]}`);
});

test("Exact Sato-Tate SU(2) elliptic census and Outer Wall 10 F_q-vs-Q cohomological gap", () => {
  const st = runExactSatoTateEllipticCensus(67);
  assert.equal(st.hassePassRate, 1);
  assert.ok(st.curveCount > 4000);
  assert.ok(st.su2L1Error < 0.015, `su2L1Error=${st.su2L1Error}`);
  assert.ok(st.su2VsUniformRatio > 15, `su2VsUniformRatio=${st.su2VsUniformRatio}`);

  const gap = buildCohomologicalGapTable([100, 1000, 10000, 1000000], 2);
  assert.equal(gap.length, 4);
  assert.equal(gap[0].fqCohomologyDim, 4);
  assert.equal(gap[3].fqCohomologyDim, 4);
  assert.ok(gap[3].dimensionGapRatio > 40000, `dimensionGapRatio=${gap[3].dimensionGapRatio}`);
});
