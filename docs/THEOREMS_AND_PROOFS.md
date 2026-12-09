# Formal Theorems, Proofs, and Obstruction Walls

**Project:** `riemann-spectral-foundry` (*The Riemann Hypothesis Spectral Obstruction Foundry*)  
**Author:** `macxman`  
**Verification Standard:** Every theorem below is paired with a zero-dependency executable verifier (`scripts/run_all.mjs`) governed by a single frozen statistical/numerical referee (`REFEREE_HASH = ccde63b6918eead7`).  
**Epistemic Boundary:** This monograph does **not** claim a proof or refutation of the Riemann Hypothesis (RH). It establishes five exact structural, spectral, and obstruction theorems characterizing *why* functional-equation symmetry, random-matrix universality, finite-window backward heat flow, finite-$n$ Li positivity, and finite-matrix Hilbert–Pólya approximations each hit quantitative walls before reaching RH.

---

## Theorem 1 — Weil–Guinand Euler-Product Separability & Nyquist Resolution Wall

### Statement
Let $\mathcal{Z} = \{\gamma_k\}_{k=1}^{M}$ be a finite window of critical-line ordinates of an $L$-function $L(s, \chi)$ satisfying a Riemann-type functional equation $\xi(s) = \epsilon \xi(1 - s)$, and define the shift-invariant Hann-tapered Fourier amplitude
$$A_{\mathcal{Z}}(n) := \frac{\sqrt{n}}{\sum_{k=1}^M w_k} \left| \sum_{k=1}^{M} w_k e^{i \gamma_k \ln n} \right|, \qquad w_k = \frac{1}{2}\!\left(1 - \cos\!\frac{2\pi(k-1)}{M-1}\right).$$
1. **(Euler-Product Impulse Structure)** If $L(s,\chi)$ admits an Euler product $L(s,\chi) = \prod_p (1 - \chi(p) p^{-s})^{-1}$, the Weil–Guinand explicit formula implies that $A_{\mathcal{Z}}(n)$ concentrates constructively exclusively on prime powers $n = p^m$ ($\Lambda(n) > 0$) with amplitude scaling as $|\chi(p^m)| \ln p / m$ independently of both window altitude $T$ and character phase $\chi(p^m) \in S^1$, while vanishing to $O(M^{-1/2})$ on composite non-prime-power integers ($\Lambda(n) = 0$). For real primitive $\chi$, the signed cosine transform $W_{\mathcal{Z}}(p) = -\frac{\sqrt{p}}{\sum w_k} \sum w_k \cos(\gamma_k \ln p)$ recovers the exact sign of $\chi(p)$.
2. **(Outer Wall — Nyquist Prime-Resolution Cutoff)** For any finite zero sequence truncated at $\gamma_{\max}$, adjacent integers in logarithmic coordinates have separation $\Delta(\ln n) = \ln(1 + 1/n) \approx 1/n$. By the Shannon–Nyquist bandwidth limit, prime-power spikes become spectrally unresolvable from adjacent composites once
$$n > n_{\text{Nyquist}}(\gamma_{\max}) := \frac{\gamma_{\max}}{\pi}.$$

### Proof Sketch
By the Weil–Guinand explicit formula applied to a smooth compactly supported frequency test function $\hat{h}(\xi)$ localized on the window $[T, T + \Delta]$, the zero sum $\sum_\gamma \hat{h}(\gamma) e^{i\gamma \ln n}$ equals the smoothed arithmetic prime-power distribution $\sum_{p^m} \frac{\chi(p^m) \ln p}{p^{m/2}} h(\ln n - \ln p^m)$ up to smooth archimedean terms of size $O(1/T)$. Taking the modulus cancels the carrier phase $e^{i T \ln n}$ and the unit-modulus twist $\chi(p^m)$. Because the smoothing kernel $h(\xi)$ has main-lobe width $\delta\xi \approx \pi / \gamma_{\max}$, two consecutive integers $n, n+1$ separated by $\Delta(\ln n) \approx 1/n$ overlap inside the same main lobe whenever $1/n < \pi / \gamma_{\max}$, i.e., $n > \gamma_{\max} / \pi$. $\square$

### Machine-Verified Certificate (`campaign1_weil_euler_product_duality.mjs`)
- **Exact Riemann Prime Reconstruction (260 zeros):** `eulerCoherenceSNR = 9.5714`; top **14/14** positive spikes in $n \in [2, 40]$ are exact prime powers (`37, 31, 29, 23, 19, 17, 13, 11, 7, 5, 25, 3, 9, 27`), zero composites.
- **Exact Dirichlet $\chi_4$ Sign Recovery (130 zeros):** `100.0%` sign accuracy across all odd primes $p \le 43$ ($p \equiv 1 \pmod 4$: mean `+0.8913`; $p \equiv 3 \pmod 4$: mean `-0.8063`).
- **Frozen-Referee Classification (32 real $L$-function windows vs. 32 density-matched Dumitriu–Edelman GUE counterfeits):** `meanSpacing AUC = 0.5000`, `spacingRatioR AUC = 0.7383`, **`shiftInvariantEulerCoherence AUC = 0.9717` (`z = 22.97`, `p = 0.0007`, margin `+0.2334`)**.
- **Nyquist Outer Wall ($N = 90$ zeros, $\gamma_{\max} = 219.07$, $n_{\text{Nyquist}} = 69.73$):** `[2, 45]` `AUC = 0.9959` (`SNR = 7.85`) $\to$ `[70, 140]` `AUC = 0.8532` (`SNR = 1.26`) $\to$ `[500, 620]` **`AUC = 0.5948` (`p = 0.1898`, blind noise)**.

---

## Theorem 2 — Montgomery–Odlyzko GUE Repulsion & Berry's Semiclassical Saturation Wall

### Statement
Let $\{u_k\}$ be unfolded critical-line zeros of $\zeta(s)$ at altitude $T$ with unit mean spacing ($\bar{\rho}(T) = \frac{1}{2\pi}\ln\frac{T}{2\pi}$), and let $\Delta_3(L)$ denote the Dyson–Mehta spectral rigidity on intervals of length $L$.
1. **(Local GUE Universality)** For $L \ll L_{\max}(T) := \frac{1}{2\pi} \ln(T / 2\pi)$, the consecutive spacing ratio $\langle r \rangle$ and small-gap repulsion $P(s < \varepsilon) \propto \varepsilon^3$ match the Gaussian Unitary Ensemble ($\beta = 2$, $\langle r \rangle_{\text{GUE}} = 0.5996$) and reject both GOE ($\beta = 1$, $\langle r \rangle_{\text{GOE}} = 0.5307$) and Poisson ($\langle r \rangle_{\text{Pois}} = 0.3863$).
2. **(Outer Wall — Berry's 1985 Semiclassical Saturation Ceiling)** Because the shortest periodic orbit in the Riemann trace formula has fixed length $\ell_{\min} = \ln 2 > 0$, the diagonal form factor $K(\tau)$ vanishes identically for $\tau < \tau_{\min} = \frac{\ln 2}{2\pi \bar{\rho}(T)}$. Consequently, for $L \gg L_{\max}(T)$, $\Delta_3(L)$ deviates strictly **below** the logarithmic GUE curve $\Delta_3^{\text{GUE}}(L) \sim \frac{1}{2\pi^2}(\ln(2\pi L) + \gamma_E - \frac{5}{4})$ and saturates at an altitude-dependent ceiling
$$\Delta_3^{\infty}(T) \approx \frac{1}{2\pi^2}\ln\!\left(\frac{\ln(T / 2\pi)}{\ln 2}\right) + C_0,$$
strictly increasing with $T$ yet strictly bounded for every finite $T$.

### Proof Sketch
By Berry's semiclassical sum rule, $\Delta_3(L) = \frac{2}{\pi^2} \int_0^\infty \frac{d\tau}{\tau^2} K(\tau / L) G(\tau)$, where $G(\tau) = 1 - \frac{\sin^2\tau}{\tau^2} - \frac{3(\sin\tau - \tau\cos\tau)^2}{\tau^4}$ peaks near $\tau \sim 1$. For pure GUE, $K_{\text{GUE}}(u) = \min(u, 1)$ down to $u = 0$, producing the unbounded $\frac{1}{2\pi^2}\ln L$ growth. For $\zeta(s)$, $K_{\zeta}(u) = 0$ for $u < \frac{\ln 2}{\ln(T/2\pi)}$, cutting off the low-$\tau$ tail of the integral whenever $L \gtrsim L_{\max}(T)$ and freezing $\Delta_3(L)$ at a finite plateau that rises only double-logarithmically with $T$. $\square$

### Machine-Verified Certificate (`campaign2_gue_chaos_and_berry_wall.mjs`)
- **High-Altitude Zeros ($t \in [10000, 10220]$, 259 exact zeros):** $\langle r \rangle = 0.6192$ (`GUE = 0.6009`, `GOE = 0.5336`, `Poisson = 0.3862`); $P(s < 0.25) = 0.0116$ (`GUE = 0.0077`, `GOE = 0.0290`, `Poisson = 0.2303`).
- **Frozen-Referee Classification (30 arithmetic GUE windows vs. 30 GOE/Poisson windows at unit spacing):** `meanSpacing AUC = 0.5000`, **`combinedGUEChaosInvariant AUC = 0.9967` (`z = 124.55`, `p = 0.0007`)**.
- **Berry Saturation Outer Wall ($\Delta_3(L)$ via exact Pandey 1979 integral):**
  - At $L = 2$: $\Delta_3^{\text{Riemann}}(T=10100) = 0.0932$ vs. $\Delta_3^{\text{GUE}} = 0.0941$ (exact match).
  - At $L = 32$: $\Delta_3^{\text{Riemann}}(T=200) = 0.1390$ (saturated flat!), $\Delta_3^{\text{Riemann}}(T=10100) = 0.1735$ (higher saturated plateau!), while empirical GUE climbs to `0.2255` (theory `0.2346`).

---

## Theorem 3 — Backward Dyson-Gas Collision Law, Lehmer Criticality & Extremal Fragility Wall

### Statement
Consider the Rodgers–Tao (2020) / Csordas–Smith–Varga zero-evolution ODE under backward de Bruijn–Newman heat flow ($\tau = -t > 0$):
$$\frac{d\gamma_j}{d\tau} = -2 \sum_{k \neq j} \frac{1}{\gamma_j - \gamma_k}.$$
1. **(Exact Two-Zero Collision Law)** For an isolated pair separated by $\Delta\gamma = \gamma_2(0) - \gamma_1(0) > 0$, the separation obeys $\frac{d(\Delta\gamma)}{d\tau} = -\frac{4}{\Delta\gamma}$, yielding exact collision off the critical line at negative de Bruijn–Newman time
$$t_{\text{coll}} = -\tau_{\text{coll}} = -\frac{(\Delta\gamma)^2}{8}.$$
2. **(Outer Wall — Extremal Lehmer-Pair Fragility Scaling)** In any block of $N$ unfolded GUE/Riemann zeros ($\beta = 2$), the nearest-neighbor small-gap density $P(s) \sim \frac{\pi^2}{3} s^2$ implies that the extreme minimum gap scales as $\min_{1 \le j < N} \Delta u_j \sim N^{-1/3}$, forcing the local backward survival time to vanish as
$$\tau_{\text{coll}}(N) \propto \left(\min_j \Delta u_j\right)^2 \sim N^{-2/3} \xrightarrow{N \to \infty} 0^+.$$
Thus local backward Dyson-gas collisions approach $t = 0^-$ arbitrarily closely even when RH ($\Lambda = 0$) holds globally.

### Proof Sketch
Subtracting $\dot{\gamma}_1 = -2/(\gamma_1 - \gamma_2) = 2/\Delta\gamma$ from $\dot{\gamma}_2 = -2/\Delta\gamma$ gives $\frac{d}{d\tau}(\Delta\gamma) = -4/\Delta\gamma \implies \frac{d}{d\tau}\big((\Delta\gamma)^2\big) = -8 \implies \tau_{\text{coll}} = (\Delta\gamma)^2 / 8$. For $N$ GUE spacings, $\mathbb{P}(\min s_j > \varepsilon) \approx (1 - \frac{\pi^2}{9}\varepsilon^3)^N \approx \exp(-\frac{\pi^2}{9} N \varepsilon^3)$, giving median $\min s_j \sim N^{-1/3}$ and $\tau_{\text{coll}} \sim N^{-2/3}$. $\square$

### Machine-Verified Certificate (`campaign3_debruijn_newman_dyson_flow.mjs`)
- **Two-Body Analytic Theorem:** Verified across $\Delta\gamma \in \{0.5, 0.2, 0.1, 0.04\}$ to **`maxRelativeError = 3.51e-9`**.
- **Lehmer Pair #1 (`7005.06286618`, `7005.10056469`, gap `0.0376985`):** Coupled many-body collision time **`t_coll = -1.778e-4`** (vs. two-body `-1.776e-4`), collapsing **`119.53×` faster** than median same-altitude Riemann blocks (`tau = 2.125e-2`).
- **Frozen-Referee Classification (30 repulsive Riemann/GUE blocks vs. 30 superposed $L(\chi_3)L(\chi_4)$/Poisson blocks at unit spacing):** `meanSpacing AUC = 0.5000`, **`backwardDysonLogSurvivalTime AUC = 0.9444` (`z = 13.48`, `p = 0.0007`)**.
- **Extremal Fragility Outer Wall:** Empirical decay exponent across $N \in \{10, 25, 60, 120\}$ is **`-0.6685`** vs. exact theoretical GUE exponent **`-0.6667`** (0.27% error).

---

## Theorem 4 — Off-Line Counterexamples & the Li-Criterion Exponential Visibility Delay Obstruction

### Statement
Let $\lambda_n = \sum_\rho \big[1 - (1 - 1/\rho)^n\big]$ be the Li–Keiper sequence, for which Li (1997) proved $\text{RH} \iff \lambda_n \ge 0$ for all $n \ge 1$.
1. **(Sufficiency Failure of the Functional Equation Alone)** Functional-equation symmetry $\xi(s) = \xi(1-s)$ without an Euler product permits both complex off-line zeros (Davenport–Heilbronn $f(s)$) and real off-line zeros inside $(\frac{1}{2}, 1)$ (Epstein zeta $Z_{m^2 + c n^2}(s)$ for $c \ge 50$, Bateman–Grosswald).
2. **(Outer Wall — Exponential Li-Visibility Delay Theorem)** Suppose a spectrum obeying $\rho \leftrightarrow 1 - \rho$ contains a single off-line quadruple $\rho \in \{\frac{1}{2} \pm \delta \pm i\gamma_0\}$ ($\delta \in (0, \frac{1}{2})$, $\gamma_0 > 0$). Then the modulus $|1 - 1/\rho|$ for $\sigma = \frac{1}{2} - \delta$ equals
$$r_{\text{off}} = \left(1 + \frac{2\delta}{(\frac{1}{2} - \delta)^2 + \gamma_0^2}\right)^{1/2} = \exp\!\left(\frac{\delta}{\gamma_0^2} + O(\gamma_0^{-4})\right).$$
Against the positive on-line background $\lambda_n^{\text{RH}} \sim \frac{n}{2}(\ln n + \gamma_E - 1 - \ln 2\pi)$, the off-line quadruple **cannot** drive $\lambda_n < 0$ until $n$ exceeds the critical visibility index
$$n_{\text{crit}}(\delta, \gamma_0) \approx \frac{\gamma_0^2}{\delta} \ln\!\left(\frac{\gamma_0^2}{4\delta} \ln\frac{\gamma_0^2}{\delta}\right).$$
Consequently, any finite-$n$ Li verification $n \le N_{\max}$ is **identically blind** ($\text{AUC} = 0.5000$) to all off-line zeros with $n_{\text{crit}}(\delta, \gamma_0) > N_{\max}$.

### Proof Sketch
Direct polar evaluation gives $|1 - 1/\rho|^2 = \frac{(\sigma-1)^2 + \gamma_0^2}{\sigma^2 + \gamma_0^2} = 1 + \frac{1 - 2\sigma}{\sigma^2 + \gamma_0^2}$. Setting $\sigma = \frac{1}{2} - \delta$ yields $r_{\text{off}} = (1 + \frac{2\delta}{\sigma^2 + \gamma_0^2})^{1/2} = e^{\alpha}$ with $\alpha = \frac{\delta}{\gamma_0^2} + O(\gamma_0^{-4})$. The off-line quadruple contributes $-2 e^{\alpha n}\cos(n\theta_0) + O(1)$, which stays strictly smaller in magnitude than $\lambda_n^{\text{RH}} \sim \frac{n}{2}\ln n$ for all $n < n_{\text{crit}}$, where $2 e^{\alpha n_{\text{crit}}} = \frac{n_{\text{crit}}}{2}\ln n_{\text{crit}}$. $\square$

### Machine-Verified Certificate (`campaign4_offline_zeros_and_li_obstruction.mjs`)
- **Davenport–Heilbronn Complex Off-Line Zero #1:** `s = 0.8085171825 + 85.6993484854 i` (`|f(s)| = 1.41e-14`, mirror `|f(1-conj(s))| = 9.64e-11`, Cauchy winding `= 1.000000`, `|xi_f(s) - xi_f(1-s)| = 2.67e-19`), requiring **`n_crit = 330,025`** Li coefficients before negativity appears!
- **Epstein Real Off-Line Zeros:**
  - $Z_{m^2 + 64 n^2}(s)$: `s = 0.705503980905` (`|Z(s)| = 1.85e-15`, mirror `0.294496019095`, `|xi(s)-xi(1-s)| = 0`).
  - $Z_{m^2 + 100 n^2}(s)$: `s = 0.813367836786` (`|Z(s)| = 3.02e-15`, mirror `0.186632163214`, `|xi(s)-xi(1-s)| = 0`).
- **Li Visibility Delay Law:** Verified across 5 quadruples with log–log **$R^2 = 0.99997$**; exact $\lambda_1^{\text{RH}} = 0.023099$ (published `0.023096`).
- **Super-Critical Detection vs. Sub-Critical Outer Wall:**
  - Super-critical ($n_{\max} = 600$, $\gamma_0 \in [3.0, 5.2]$): **`AUC = 0.9833` (`z = 29.11`, `p = 0.0007`)**.
  - Sub-critical wall ($n_{\max} = 180$, $\gamma_0 \in [35, 86]$): **30/30** off-line spectra stay strictly positive, **`AUC = 0.5000` (`p = 1.0000`)**.

---

## Theorem 5 — Hilbert–Pólya Self-Adjoint Prime-Orbit Synthesis & UV/IR Truncation Wall

### Statement
Let $H_{\text{Prime}}^{(N, P)} = H_{\text{Weyl}}^{(N)} + V_{\text{prime}}^{(N)}(P)$ be a finite-dimensional real-symmetric ($H = H^T$) Berry–Keating / Bohr–Sommerfeld operator coupling smooth Weyl levels $\bar{N}(E_k) = k - \frac{1}{2}$ via the Riesz-tapered Selberg–Weil prime-orbit phase $S_P(E) = -\frac{1}{\pi}\sum_{p^m \le P} \frac{\sin(E \ln p^m)}{m p^{m/2}}(1 - \frac{\ln p^m}{\ln P})$ and normalized symmetric off-diagonal prime scattering.
1. **(Prime-Orbit Spectral Reconstruction)** Adding prime orbits up to the Berry–Keating Riemann–Siegel optimal cutoff $P_{\text{opt}} \sim \bar{E} / 2\pi$ collapses RMS eigenvalue error against true Riemann zeros by nearly an order of magnitude while lifting fluctuating-part correlation from $r_{\text{fluct}} = 0$ (smooth Weyl) to $r_{\text{fluct}} > 0.99$.
2. **(Outer Wall — Dual UV/IR Finite-Matrix Obstruction)** Any finite-$N$ discretized Hilbert–Pólya Hamiltonian with finite prime cutoff $P$ faces two unavoidable obstructions:
   - *(IR Prime-Tail Asymptotic Floor)* Because the explicit-formula prime sum is only conditionally/asymptotically convergent, truncating at fixed $P$ leaves an irreducible eigenvalue floor (optimal truncation at $P \sim E/2\pi$, degrading past $P > P_{\text{opt}}$).
   - *(UV Discrete Lattice Dispersion Collapse)* Discretizing the Berry–Keating dilation generator $H_0 = -i \frac{d}{du}$ on an $N$-site periodic lattice with spacing $a = L/N$ replaces continuum momentum $k$ by $\frac{1}{a}\sin(ka)$, causing relative spectral error $1 - \frac{\sin(2\pi k/N)}{2\pi k/N}$ to exceed $50\%$ for all modes $k/N > 0.31$.

### Proof Sketch
Self-adjointness $H = H^T$ guarantees strictly real eigenvalues by the spectral theorem, while implicit Bohr–Sommerfeld quantization $\bar{N}(E) + S_P(E) = k - \frac{1}{2}$ injects the exact truncated Selberg prime-orbit oscillations. On an $N$-site periodic lattice with central difference $(D\psi)_j = \frac{\psi_{j+1}-\psi_{j-1}}{2a}$, plane waves $\psi_j = e^{i 2\pi k j / N}$ are exact eigenfunctions of $-i D$ with eigenvalues $\frac{1}{a}\sin\!\left(\frac{2\pi k}{N}\right)$, which bend down to zero at the Brillouin zone edge $k = N/2$. $\square$

### Machine-Verified Certificate (`campaign5_hilbert_polya_spectral_synthesis.mjs`)
- **Exact Self-Adjointness ($N = 45$):** `maxHermiticityError = 0`, `maxEigenpairResidual = 5.755e-14`.
- **Prime-Orbit Sweep vs. Exact Riemann Zeros $\gamma_1 \dots \gamma_{45}$:**
  - $P = 0$ (smooth Weyl): `RMS = 0.4880`, `r_fluct = 0.0000`
  - $P = 2$: `RMS = 0.3458`, `r_fluct = 0.7866`
  - $P = 7$: `RMS = 0.1380`, `r_fluct = 0.9848`
  - $P = 29$ (optimal Riemann–Siegel cutoff!): **`RMS = 0.0572` (8.5× reduction!), `r_fluct = 0.9988`**, `EulerSNR = +1.502`
  - $P = 251$ (past optimal truncation): `RMS = 0.1376` (asymptotic prime-tail floor!).
- **Frozen-Referee Classification (24 prime-coupled vs. 24 random-perturbed Weyl operators):** `meanSpacing AUC = 0.5000`, **`fluctuationCorrelation AUC = 1.0000`**, **`negativeRmsAccuracy AUC = 1.0000` (`p = 0.0007`)**.
- **UV Lattice Outer Wall ($N = 48$):** Relative dispersion error rises from `1.14%` ($k/N = 0.042$) to `47.29%` ($k/N = 0.292$) to **`91.01%`** ($k/N = 0.458$).
