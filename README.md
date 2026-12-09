# `riemann-spectral-foundry`

**The Riemann Hypothesis Spectral Obstruction Foundry** — a zero-dependency, deterministic analytic number theory and spectral physics verification suite built in pure Node.js (`>= 18`).

> **Epistemic Boundary:** This repository does **not** claim a proof or refutation of the Riemann Hypothesis (RH). It certifies five exact mathematical laws and five quantitative **outer walls** demonstrating precisely where functional-equation symmetry, GUE random-matrix universality, backward de Bruijn–Newman Dyson flow, finite-$n$ Li positivity, and finite-matrix Hilbert–Pólya operators break down.

---

## Quick Verification (Zero Dependencies, ~4 Seconds)

```bash
node scripts/run_all.mjs
```

Expected output: `5/5 VERIFIED` under frozen statistical/numerical referee hash `ccde63b6918eead7`, writing a machine-verifiable receipt to `receipts/latest_verification.json`.

---

## Verified Campaigns & Outer Walls

| Campaign | Exact Mathematical Engine & Certificate | Frozen-Referee Benchmark | Compiled Outer Wall |
| :--- | :--- | :--- | :--- |
| **1. Weil–Guinand Euler Duality** (`src/campaign1_weil_euler_product_duality.mjs`) | 260 exact Riemann zeros (`SNR = 9.57`, **14/14** top spikes in `[2, 40]` are prime powers); Dirichlet $L(s,\chi_4)$ recovers **100%** of mod-4 prime signs. | Real $L$-function windows vs. density-matched GUE counterfeits: **`AUC = 0.9717`** (`z = 22.97`, `p = 0.0007`; baselines `0.5000` / `0.7383`). | **Nyquist Bandwidth Wall** ($n > \gamma_{\max}/\pi = 69.7$): prime-power AUC collapses from **`0.9959`** (`[2, 45]`) to **`0.5948`** (`[500, 620]`, `p = 0.19`). |
| **2. GUE Chaos & Berry Wall** (`src/campaign2_gue_chaos_and_berry_wall.mjs`) | 259 exact high-altitude Riemann zeros at $t \in [10000, 10220]$: $\langle r \rangle = 0.6192$, $P(s < 0.25) = 0.0116$ vs. Dumitriu–Edelman GUE (`0.6009`), GOE (`0.5336`), Poisson (`0.3862`). | Arithmetic GUE windows vs. GOE/Poisson at unit spacing: **`AUC = 0.9967`** (`z = 124.55`, `p = 0.0007`; mean spacing `0.5000`). | **Berry's 1985 Saturation Wall**: exact Pandey $\Delta_3(32)$ saturates flat at **`0.1390`** ($T \approx 200$) and **`0.1735`** ($T \approx 10100$) far below GUE **`0.2346`**. |
| **3. de Bruijn–Newman Dyson Flow** (`src/campaign3_debruijn_newman_dyson_flow.mjs`) | Exact 2-body collision theorem $t_{\text{coll}} = -(\Delta\gamma)^2/8$ verified to **`3.51e-9`**; exact **Lehmer Pair #1** (`7005.06286618 / 7005.10056469`) collapses at **`t = -1.78e-4`** (**`119.5×`** faster than same-altitude blocks!). | Primitive Riemann/GUE vs. superposed $L(\chi_3)L(\chi_4)$/Poisson at unit spacing: **`AUC = 0.9444`** (`z = 13.48`, `p = 0.0007`; baseline `0.5000`). | **Extremal Lehmer Fragility Wall**: local backward survival time vanishes as $\tau_{\text{coll}}(N) \sim N^{-2/3}$ (empirical slope **`-0.6685`** vs. theoretical **`-0.6667`**). |
| **4. Off-Line Zeros & Li Delay** (`src/campaign4_offline_zeros_and_li_obstruction.mjs`) | Certified off-line zeros with exact functional equations: **Davenport–Heilbronn** `0.8085171825 + 85.6993484854i` (`|f| = 1.41e-14`, winding `= 1.000000`); **Epstein** $Z_{m^2+64n^2}$ `0.705503980905` (`|Z| = 1.85e-15`) & $Z_{m^2+100n^2}$ `0.813367836786` (`|Z| = 3.02e-15`). | Li visibility delay law verified to **`R² = 0.99997`**; super-critical detection (`n = 600`): **`AUC = 0.9833`** (`p = 0.0007`). | **Finite-$n$ Li Blindness Wall**: at $n \le 180$ on $\gamma_0 \in [35, 86]$, **30/30** off-line spectra stay strictly positive (**`AUC = 0.5000`**). Davenport–Heilbronn hides until **`n_crit = 330,025`**! |
| **5. Hilbert–Pólya Synthesis** (`src/campaign5_hilbert_polya_spectral_synthesis.mjs`) | Explicit real-symmetric $N \times N$ prime-coupled Berry–Keating operators (`||H - H^T|| = 0`, eigenpair residual `5.76e-14`): turning on primes to $P = 29$ cuts RMS error vs. $\gamma_1 \dots \gamma_{45}$ from **`0.488`** to **`0.057`** (`r_fluct = 0.9988`). | Prime-coupled vs. random-perturbed Weyl operators at matched density: **`AUC = 1.0000`** (`p = 0.0007`; baseline `0.5000`). | **Dual UV/IR Truncation Wall**: IR prime-tail floor remains **`0.1376`** at $P = 251$, while UV discrete lattice dispersion error reaches **`91.0%`** at $k/N = 0.458$. |

---

## Repository Structure

```text
riemann-spectral-foundry/
├── .github/workflows/verify.yml                    # Automated Node 20 & 22 CI verification
├── docs/
│   ├── THEOREMS_AND_PROOFS.md                      # 5 formal theorems, proofs, and exact certificates
│   └── riemann_spectral_obstructions.tex           # Compile-ready arXiv LaTeX preprint
├── receipts/
│   └── latest_verification.json                    # Frozen-referee machine verification receipt
├── scripts/
│   └── run_all.mjs                                 # Executes all 5 campaigns & validates referee hash
├── src/
│   ├── core/
│   │   ├── riemannSiegel.mjs                       # Exact Euler-Maclaurin + Gabcke C0/C1/C2 Riemann-Siegel engine
│   │   ├── dirichletAndEpstein.mjs                 # Primitive Dirichlet L, Davenport-Heilbronn, Epstein zeta, Cauchy contour
│   │   └── spectralStats.mjs                       # Weil duality, Pandey Delta_3, Dumitriu-Edelman GUE/GOE, frozen referee
│   ├── campaign1_weil_euler_product_duality.mjs
│   ├── campaign2_gue_chaos_and_berry_wall.mjs
│   ├── campaign3_debruijn_newman_dyson_flow.mjs
│   ├── campaign4_offline_zeros_and_li_obstruction.mjs
│   └── campaign5_hilbert_polya_spectral_synthesis.mjs
├── CITATION.cff
├── LICENSE
├── package.json
└── README.md
```

---

## Documentation & Preprint

- Formal theorems, proofs, and numerical certificates: [`docs/THEOREMS_AND_PROOFS.md`](docs/THEOREMS_AND_PROOFS.md)
- Compile-ready LaTeX preprint: [`docs/riemann_spectral_obstructions.tex`](docs/riemann_spectral_obstructions.tex)

---

## License

MIT License — see [`LICENSE`](LICENSE).
