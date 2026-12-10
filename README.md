# `riemann-spectral-foundry`

**The Riemann Hypothesis Spectral Obstruction Foundry** — a zero-dependency, deterministic analytic number theory and spectral physics verification suite built in pure Node.js (`>= 18`).

> **Epistemic Boundary:** This repository does **not** claim a proof or refutation of the Riemann Hypothesis (RH). It certifies ten exact mathematical laws and ten quantitative **outer walls** demonstrating precisely where functional-equation symmetry, GUE random-matrix universality, backward de Bruijn–Newman Dyson flow, finite-$n$ Li positivity, finite-matrix Hilbert–Pólya operators, $U(1)$ chiral-flux operators, finite-support Weil quadratic forms, Connes–Moscovici prolate wave compression, semi-local adelic finite-place truncations, and the finite-rank $\mathbb{F}_q$ function-field étale closure diverge from the infinite-dimensional $\operatorname{Spec}\mathbb{Z}$ wall over $\mathbb{Q}$.

---

## Quick Verification (Zero Dependencies, ~13 Seconds)

```bash
npm test
# or separately:
node --test src/core/chiralDbnEngine.test.mjs src/core/weilQuadraticFormEngine.test.mjs src/core/prolateWeilEngine.test.mjs src/core/adelicSemiLocalEngine.test.mjs src/core/functionFieldWeilEngine.test.mjs
node scripts/run_all.mjs
```

Expected output: `15/15` unit tests `PASS` and `10/10 VERIFIED` under frozen statistical/numerical referee hash `ccde63b6918eead7`, writing a machine-verifiable receipt to `receipts/latest_verification.json`.

---

## Verified Campaigns & Outer Walls

| Campaign | Exact Mathematical Engine & Certificate | Frozen-Referee Benchmark | Compiled Outer Wall |
| :--- | :--- | :--- | :--- |
| **1. Weil–Guinand Euler Duality** (`src/campaign1_weil_euler_product_duality.mjs`) | 260 exact Riemann zeros (`SNR = 9.57`, **14/14** top spikes in `[2, 40]` are prime powers); Dirichlet $L(s,\chi_4)$ recovers **100%** of mod-4 prime signs. | Real $L$-function windows vs. density-matched GUE counterfeits: **`AUC = 0.9717`** (`z = 22.97`, `p = 0.0007`; baselines `0.5000` / `0.7383`). | **Nyquist Bandwidth Wall** ($n > \gamma_{\max}/\pi = 69.7$): prime-power AUC collapses from **`0.9959`** (`[2, 45]`) to **`0.5948`** (`[500, 620]`, `p = 0.19`). |
| **2. GUE Chaos & Berry Wall** (`src/campaign2_gue_chaos_and_berry_wall.mjs`) | 259 exact high-altitude Riemann zeros at $t \in [10000, 10220]$: $\langle r \rangle = 0.6192$, $P(s < 0.25) = 0.0116$ vs. Dumitriu–Edelman GUE (`0.6009`), GOE (`0.5336`), Poisson (`0.3862`). | Arithmetic GUE windows vs. GOE/Poisson at unit spacing: **`AUC = 0.9967`** (`z = 124.55`, `p = 0.0007`; mean spacing `0.5000`). | **Berry's 1985 Saturation Wall**: exact Pandey $\Delta_3(32)$ saturates flat at **`0.1390`** ($T \approx 200$) and **`0.1735`** ($T \approx 10100$) far below GUE **`0.2346`**. |
| **3. de Bruijn–Newman Dyson Flow** (`src/campaign3_debruijn_newman_dyson_flow.mjs`) | Exact 2-body collision theorem $t_{\text{coll}} = -(\Delta\gamma)^2/8$ verified to **`3.51e-9`**; exact **Lehmer Pair #1** (`7005.06286618 / 7005.10056469`) collapses at **`t = -1.78e-4`** (**`119.5×`** faster than same-altitude blocks!). | Primitive Riemann/GUE vs. superposed $L(\chi_3)L(\chi_4)$/Poisson at unit spacing: **`AUC = 0.9444`** (`z = 13.48`, `p = 0.0007`; baseline `0.5000`). | **Extremal Lehmer Fragility Wall**: local backward survival time vanishes as $\tau_{\text{coll}}(N) \sim N^{-2/3}$ (empirical slope **`-0.6685`** vs. theoretical **`-0.6667`**). |
| **4. Off-Line Zeros & Li Delay** (`src/campaign4_offline_zeros_and_li_obstruction.mjs`) | Certified off-line zeros with exact functional equations: **Davenport–Heilbronn** `0.8085171825 + 85.6993484854i` (`|f| = 1.41e-14`, winding `= 1.000000`); **Epstein** $Z_{m^2+64n^2}$ `0.705503980905` (`|Z| = 1.85e-15`) & $Z_{m^2+100n^2}$ `0.813367836786` (`|Z| = 3.02e-15`). | Li visibility delay law verified to **`R² = 0.99997`**; super-critical detection (`n = 600`): **`AUC = 0.9833`** (`p = 0.0007`). | **Finite-$n$ Li Blindness Wall**: at $n \le 180$ on $\gamma_0 \in [35, 86]$, **30/30** off-line spectra stay strictly positive (**`AUC = 0.5000`**). Davenport–Heilbronn hides until **`n_crit = 330,025`**! |
| **5. Hilbert–Pólya Synthesis** (`src/campaign5_hilbert_polya_spectral_synthesis.mjs`) | Explicit real-symmetric $N \times N$ prime-coupled Berry–Keating operators (`||H - H^T|| = 0`, eigenpair residual `5.76e-14`): turning on primes to $P = 29$ cuts RMS error vs. $\gamma_1 \dots \gamma_{45}$ from **`0.488`** to **`0.057`** (`r_fluct = 0.9988`). | Prime-coupled vs. random-perturbed Weyl operators at matched density: **`AUC = 1.0000`** (`p = 0.0007`; baseline `0.5000`). | **Dual UV/IR Truncation Wall**: IR prime-tail floor remains **`0.1376`** at $P = 251$, while UV discrete lattice dispersion error reaches **`91.0%`** at $k/N = 0.458$. |
| **6. Direct Newman $H_t(z)$ PDE & $U(1)$ Chiral Defect** (`src/campaign6_debruijn_newman_chiral_defect.mjs`) | Direct $\partial_t H_t + \partial_z^2 H_t = 0$ on Riemann's $\Phi(u)$ (`pdeRes = 0`, $2\gamma_1$ err `5.15e-13`, Dyson gap homogenization); exact Complex Hermitian Jacobi (`res = 7.79e-15`), local $U(1)$ Bargmann gauge invariance (`1.11e-16`), Chiral Dirac $\pm E_k$ lift (`1.33e-15`), & Lehmer Pair #1 $t_{\text{coll}} = -\delta_{\text{EP}}^2/2$ (`res = 0`). | Variance- & spacing-matched $U(1)$ chiral GUE ($\Phi=\pi/4$) vs. GOE ($\Phi=0$): Bargmann flux **`AUC = 1.0000`**, $\langle r \rangle$ **`AUC = 0.8941`** (`0.5952` vs `0.5154`), Dyson survival **`AUC = 0.8524`** (**`2.92×`** boost; baseline `0.5000`, all `p = 0.0007`). | **Non-Unitary $U(1)$ Boundary & Finite-$N$ EP Wall**: any $|U| = e^{-\eta} \neq 1$ pushes Berry–Keating off $\mathbb{R}$ by $\operatorname{Im} E_n = \eta/\ln(b/a)$ (`res = 0`); even at GUE $\Phi=\pi/4$, $\delta_{\text{EP}}(N)$ decays (`0.170 → 0.133` at $N=16 \to 44$, though $2.01\times$ stronger than GOE). |
| **7. Weil–Bombieri–Connes Quadratic Form** (`src/campaign7_weil_bombieri_connes_positivity.mjs`) | Exact prime-only $M_W(L, N)$ (`M[0][0]` err `5.26e-9`, ZERO $\zeta$ evaluations): ground-state eigenvector synthesizes $\gamma_1, \gamma_2, \gamma_3$ to **`2.3e-13` / `0` / `2.3e-13`** from primes $\le 54$ alone (`L=2.0`, plus $\gamma_4, \gamma_5$); exact Bombieri inertia `0 → 1 → 2 → 3` negative eigenvalues on off-line quadruples. | Off-line vs. trace-matched on-line Weil matrices at $L=1.8$: $-\lambda_{\min}(M_W)$ **`AUC = 1.0000`** (`p = 0.0007`; trace baseline `0.5000`). | **Finite-$L$ Blindness & $e^{2L}$ Prime-Explosion Wall**: at $L=1.8$, **24/24** high-altitude off-line zeros ($\gamma_0 \in [60, 95]$, incl. Davenport–Heilbronn) show **`0`** negative eigenvalues (**`AUC = 0.5000`**); prime-power count explodes **`80.5×`** from $L=1.2$ to $L=4.2$. |
| **8. Connes–Moscovici Prolate Weil & MUSIC** (`src/campaign8_connes_moscovici_prolate_weil.mjs`) | Exact PSWFs (`Jacobi res = 2.82e-16`, Bouwkamp–Slepian Fourier `2.67e-15`, Prolate-Weil `M00 diff = 7.82e-16`): prime-only MUSIC ($L=2.4, c=112, N=22$, **41** prime powers $\le 121$, ZERO $\zeta$ evals, cliff `2.76e6×`) synthesizes **$\gamma_1 \dots \gamma_7$** (`gamma_4` err `7.20e-12`, **`1.51e7×`** sharper; `gamma_5` err `2.51e-11`, **`1.49e8×`** sharper than Dirichlet cosines!); exterior WKB matches Riemann–von Mangoldt to `< 0.56%` at $T=200$. | Prolate-Weil off-line vs. trace-matched on-line Bombieri detection: $-\lambda_{\min}(M_W^{\text{PSWF}})$ **`AUC = 1.0000`** (`p = 0.0007`; trace baseline `0.5000`). | **Dual Slepian–Riemann Capacity & Pure-Archimedean Wall**: exterior prolate WKB yields smooth clockwork spacings (**`<r> = 0.9335`** vs. Riemann `0.6124`, zero prime-orbit repulsion); Prolate-Weil collapses identically once $\rho_{\text{SR}} = N_{\text{RVM}}(T)/(LT/\pi) \ge 1$ ($T \ge 2\pi e \cdot e^{2L}$: at $L=1.2$, $\rho_{\text{SR}} = 0.831 \to 1.127$ across $T_{\text{crit}} = 188.27$). |
| **9. Semi-Local Adelic Trace Operator** (`src/campaign9_adelic_semilocal_trace_operator.mjs`) | Exact place-by-place decomposition $M_W^{(S)} = M_W^{(\{\infty\})} - \sum_{p \in S_f} M_p$ (`Frobenius res = 5.75e-15`, Frobenius kernel-carving trace sum rule `1.37e-14`, cliff `1.05× → 2.76e6×`, $\gamma_1$ err `12.05 → 1.03e-12`); coupling Connes–Moscovici ($c=8\pi$) to $p$-adic prime orbits breaks clockwork **`<r> = 0.9825`** into exact GUE **`0.6140`** (vs. Riemann `0.6146`), cuts spacing RMS **`2.78×`**, and boosts Euler coherence **`7.17×`**. | Semi-local $p$-adic coupled Connes–Moscovici vs. phase-randomized prime-orbit null at matched UV density: signed Euler coherence **`AUC = 1.0000`** (`p = 0.0007`; UV baseline `0.4792`, `<r>` baseline `0.7188`). | **Semi-Local Indefiniteness, Bombieri Swamping & Global Place-Completion Wall**: omitting ANY prime $p \in (P, e^{2L}]$ destroys Weil positivity even on-line (`-1.119` at $P=0$, `-0.4886` at $P=13$, 3–6 spurious neg eigs!) and swamps genuine `-0.2692` Bombieri off-line signals until ALL primes $p \le e^{2L}$ are completed (`-1.04e-13` on-line), enforcing $P_{\min}(T) \ge T / (2\pi e)$. |
| **10. Function-Field RH Contrast ($\mathbb{F}_q$ vs. $\mathbb{Q}$)** (`src/campaign10_function_field_rh_contrast.mjs`) | Exact genus-1 elliptic (`6` curves) & genus-2 hyperelliptic (`6` curves) point counts over $\mathbb{F}_p, \mathbb{F}_{p^2}, \mathbb{F}_{p^3}$: Hasse–Weil/Deligne RH $|\alpha_j| = \sqrt{p}$ to **`8.88e-16`**, Grothendieck–Lefschetz integer residual **`0`**, Toeplitz–Weil exact closure at $N = 2g + 1$ (rank `2g`, Frobenius annihilator res $\le 1.73\times 10^{-15}$, alignment `1.000000000000`); exact vertical Sato–Tate $SU(2)$ census over all **`9,312`** elliptic curves over $\mathbb{F}_{97}$ (100% Hasse, $L^1$ err **`0.000062`**, **`3,622×`** closer than uniform). | 20 true Weil-RH genus-2 curves vs. 20 exact trace-matched off-circle counterfactuals (`trace err = 1.78e-15`) at fixed $N = 6$: $\lambda_{\min}(M_W^{\mathbb{F}_q}(6))$ **`AUC = 1.0000`** (`p = 0.0007`; trace baseline **`0.5000`**, margin `+0.5000`). | **$\mathbb{F}_q$-vs-$\mathbb{Q}$ Cohomological Dimension Gap**: over $\mathbb{F}_q$, $\dim H^1_{\text{ét}}(C) = 2g = O(1)$ closes Weil positivity at finite $N = 2g + 1$ with instant off-circle refutation; over $\mathbb{Q}$, $\operatorname{Spec}\mathbb{Z}$ has infinite spectral dimension ($N_{\text{RVM}}(10^6) / 4 = \mathbf{436{,}786\times}$ genus-2 $H^1_{\text{ét}}$) and lacks a 2D surface self-product $C \times_{\mathbb{F}_q} C$ with a classical Hodge Index form. |

---

## Repository Structure

```text
riemann-spectral-foundry/
├── .github/workflows/verify.yml                    # Automated Node 20 & 22 CI unit + 10-campaign verification
├── docs/
│   ├── THEOREMS_AND_PROOFS.md                      # 10 formal theorems, proofs, and exact certificates
│   └── riemann_spectral_obstructions.tex           # Compile-ready arXiv LaTeX preprint
├── receipts/
│   └── latest_verification.json                    # Frozen-referee machine verification receipt
├── scripts/
│   └── run_all.mjs                                 # Executes all 10 campaigns & validates referee hash
├── src/
│   ├── core/
│   │   ├── riemannSiegel.mjs                       # Exact Euler-Maclaurin + Gabcke C0/C1/C2 Riemann-Siegel engine
│   │   ├── dirichletAndEpstein.mjs                 # Primitive Dirichlet L, Davenport-Heilbronn, Epstein zeta, Cauchy contour
│   │   ├── spectralStats.mjs                       # Weil duality, Pandey Delta_3, Dumitriu-Edelman GUE/GOE, frozen referee
│   │   ├── chiralDbnEngine.mjs                     # Direct Newman H_t(z) PDE, Complex Hermitian Jacobi, U(1) chiral & EP engine
│   │   ├── chiralDbnEngine.test.mjs                # Deterministic node:test unit suite for Newman PDE & U(1) chiral primitives
│   │   ├── weilQuadraticFormEngine.mjs             # Prime-only restricted Weil-Bombieri-Connes quadratic form & Jacobi engine
│   │   ├── weilQuadraticFormEngine.test.mjs        # Deterministic node:test unit suite for Weil-Bombieri-Connes engine
│   │   ├── prolateWeilEngine.mjs                   # Connes-Moscovici PSWFs, exact Miller Bessel Fourier, Prolate-Weil & MUSIC engine
│   │   ├── prolateWeilEngine.test.mjs              # Deterministic node:test unit suite for PSWF & Prolate-Weil primitives
│   │   ├── adelicSemiLocalEngine.mjs               # Semi-local adelic place decomposition, p-adic crossover & completion wall engine
│   │   ├── adelicSemiLocalEngine.test.mjs          # Deterministic node:test unit suite for semi-local adelic engine
│   │   ├── functionFieldWeilEngine.mjs             # Exact F_q Frobenius, Grothendieck-Lefschetz, Toeplitz-Weil & Sato-Tate engine
│   │   └── functionFieldWeilEngine.test.mjs        # Deterministic node:test unit suite for function-field Weil RH primitives
│   ├── campaign1_weil_euler_product_duality.mjs
│   ├── campaign2_gue_chaos_and_berry_wall.mjs
│   ├── campaign3_debruijn_newman_dyson_flow.mjs
│   ├── campaign4_offline_zeros_and_li_obstruction.mjs
│   ├── campaign5_hilbert_polya_spectral_synthesis.mjs
│   ├── campaign6_debruijn_newman_chiral_defect.mjs
│   ├── campaign7_weil_bombieri_connes_positivity.mjs
│   ├── campaign8_connes_moscovici_prolate_weil.mjs
│   ├── campaign9_adelic_semilocal_trace_operator.mjs
│   └── campaign10_function_field_rh_contrast.mjs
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
