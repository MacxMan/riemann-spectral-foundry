#!/usr/bin/env node
/**
 * UNIFIED FROZEN VERIFICATION RUNNER — RIEMANN SPECTRAL OBSTRUCTION FOUNDRY.
 *
 * Executes all 17 independent analytic-number-theory, spectral-physics, and
 * rigorous interval-certification campaigns,
 * verifies exact frozen referee hash consistency, writes receipts/latest_verification.json,
 * and exits non-zero if any theorem, residual, or outer-wall check fails.
 *
 * Zero external dependencies — pure Node.js (>= 18).
 * Author: macxman
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { REFEREE_CONFIG, REFEREE_HASH } from "../src/core/spectralStats.mjs";
import { runCampaign1 } from "../src/campaign1_weil_euler_product_duality.mjs";
import { runCampaign2 } from "../src/campaign2_gue_chaos_and_berry_wall.mjs";
import { runCampaign3 } from "../src/campaign3_debruijn_newman_dyson_flow.mjs";
import { runCampaign4 } from "../src/campaign4_offline_zeros_and_li_obstruction.mjs";
import { runCampaign5 } from "../src/campaign5_hilbert_polya_spectral_synthesis.mjs";
import { runCampaign6 } from "../src/campaign6_debruijn_newman_chiral_defect.mjs";
import { runCampaign7 } from "../src/campaign7_weil_bombieri_connes_positivity.mjs";
import { runCampaign8 } from "../src/campaign8_connes_moscovici_prolate_weil.mjs";
import { runCampaign9 } from "../src/campaign9_adelic_semilocal_trace_operator.mjs";
import { runCampaign10 } from "../src/campaign10_function_field_rh_contrast.mjs";
import { runCampaign11 } from "../src/campaign11_rigorous_interval_millennium_cert.mjs";
import { runCampaign12 } from "../src/campaign12_weil_rg_schur_and_newman_interval_barrier.mjs";
import { runCampaign13 } from "../src/campaign13_continuum_newman_tube_and_interval_schur.mjs";
import { runCampaign14 } from "../src/campaign14_four_front_infinity_assault.mjs";
import { runCampaign15 } from "../src/campaign15_baez_duarte_emission_sign_assault.mjs";
import { runCampaign16 } from "../src/campaign16_guth_maynard_connes_silent_moat.mjs";
import { runCampaign17 } from "../src/campaign17_holonomic_braid_euler_flow.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

const tStart = Date.now();
const runners = [
  { id: "campaign1", fn: runCampaign1 },
  { id: "campaign2", fn: runCampaign2 },
  { id: "campaign3", fn: runCampaign3 },
  { id: "campaign4", fn: runCampaign4 },
  { id: "campaign5", fn: runCampaign5 },
  { id: "campaign6", fn: runCampaign6 },
  { id: "campaign7", fn: runCampaign7 },
  { id: "campaign8", fn: runCampaign8 },
  { id: "campaign9", fn: runCampaign9 },
  { id: "campaign10", fn: runCampaign10 },
  { id: "campaign11", fn: runCampaign11 },
  { id: "campaign12", fn: runCampaign12 },
  { id: "campaign13", fn: runCampaign13 },
  { id: "campaign14", fn: runCampaign14 },
  { id: "campaign15", fn: runCampaign15 },
  { id: "campaign16", fn: runCampaign16 },
  { id: "campaign17", fn: runCampaign17 }
];

console.log("========================================================================");
console.log("  RIEMANN SPECTRAL OBSTRUCTION FOUNDRY — FULL FROZEN VERIFICATION");
console.log(`  Suite: ${REFEREE_CONFIG.suite} | Frozen Referee Hash: ${REFEREE_HASH}`);
console.log("========================================================================");

const results = [];
let passedCount = 0;

for (const r of runners) {
  const res = r.fn();
  const hashMatch = res.refereeHash === REFEREE_HASH;
  const ok = res.status === "VERIFIED" && hashMatch;
  if (ok) passedCount++;
  results.push({ id: r.id, hashMatch, ...res });
  console.log(
    `  [${ok ? "VERIFIED" : "FAILED  "}] ${res.campaign} (${res.elapsedMs} ms)`
  );
}

const totalElapsedMs = Date.now() - tStart;
const allPassed = passedCount === runners.length;

const receipt = {
  suite: REFEREE_CONFIG.suite,
  refereeHash: REFEREE_HASH,
  refereeConfig: REFEREE_CONFIG,
  nodeVersion: process.version,
  verifiedCount: passedCount,
  totalCampaigns: runners.length,
  overallStatus: allPassed ? "ALL_VERIFIED" : "FAILED",
  totalElapsedMs,
  campaigns: results
};

const receiptsDir = path.join(repoRoot, "receipts");
fs.mkdirSync(receiptsDir, { recursive: true });
const receiptPath = path.join(receiptsDir, "latest_verification.json");
fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + "\n", "utf8");

console.log("------------------------------------------------------------------------");
console.log(
  `  SUMMARY: ${passedCount}/${runners.length} VERIFIED | Total time: ${totalElapsedMs} ms`
);
console.log(`  Receipt written to: receipts/latest_verification.json`);
console.log("========================================================================");

if (!allPassed) {
  process.exit(1);
}
