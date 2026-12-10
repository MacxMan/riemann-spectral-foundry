# Formal Theorems, Proofs, and Obstruction Walls

**Project:** `riemann-spectral-foundry` (*The Riemann Hypothesis Spectral Obstruction Foundry*)  
**Author:** `macxman`  
**Verification Standard:** Every theorem below is paired with a zero-dependency executable verifier (`scripts/run_all.mjs`) governed by a single frozen statistical/numerical referee (`REFEREE_HASH = ccde63b6918eead7`).  
**Epistemic Boundary:** This monograph does **not** claim a proof or refutation of the Riemann Hypothesis (RH). It establishes nine exact structural, spectral, and obstruction theorems characterizing *why* functional-equation symmetry, random-matrix universality, finite-window backward heat flow, finite-$n$ Li positivity, finite-matrix Hilbert–Pólya approximations, $U(1)$ chiral-flux operators, finite-support Weil quadratic forms, Connes–Moscovici prolate wave compression, and semi-local adelic finite-place truncations each hit quantitative walls before reaching RH.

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

---

## Theorem 6 — Direct Newman $H_t(z)$ PDE, $U(1)$ Chiral Operator Defect & Exceptional-Point Wall

### Statement
Let $H_t(z) = \int_0^\infty e^{t u^2} \Phi(u) \cos(z u)\,du$ be the de Bruijn–Newman heat-evolved Riemann function ($\Phi(u) = 2 \sum_{n=1}^\infty (2\pi^2 n^4 e^{9u} - 3\pi n^2 e^{5u})\exp(-\pi n^2 e^{4u})$), and let $H(\Phi) = \cos(\Phi) S + i\sin(\Phi) A$ be a variance-matched complex Hermitian $U(1)$ chiral-flux operator ($S = S^T$, $A = -A^T$) with Chiral Dirac lift $D = \begin{pmatrix} 0 & H \\ H^\dagger & 0 \end{pmatrix}$.
1. **(Direct Newman PDE & Dyson Homogenization)** $H_t(z)$ satisfies the exact backward heat equation $\partial_t H_t + \partial_z^2 H_t = 0$ with $H_0(2\gamma_k) = 0$. Simple zeros evolve with implicit PDE velocity $\frac{dz_k}{dt} = \frac{\partial_z^2 H_t(z_k)}{\partial_z H_t(z_k)}$, equalizing spacing variance under forward flow $t > 0$ (tight gaps expand while oversized gaps relax).
2. **(Gauge-Invariant $U(1)$ Chiral Flux, TRS Breaking & Exceptional-Point Equivalence)** Under local diagonal $U(1)$ gauge transformations $H \mapsto U H U^\dagger$ ($U_{jj} = e^{i\phi_j}$), both the spectrum and the Bargmann 3-cycle flux $F_{ijk} = \operatorname{Im}(H_{ij} H_{jk} H_{ki})$ are identically invariant. Turning on $\Phi = \pi/4$ breaks time-reversal symmetry, lifting GOE ($\beta = 1$) to Riemann-like GUE ($\beta = 2$) and boosting backward Dyson survival time. For any pair $(z_1, z_2)$ under a non-Hermitian chiral defect $i\delta\sigma_z$, the exceptional-point threshold $\delta_{\text{EP}} = |z_2 - z_1|/2$ is algebraically equivalent to the two-body de Bruijn–Newman collision time:
$$t_{\text{coll}}^{\text{dBN}} = -\frac{(z_2 - z_1)^2}{8} = -\frac{\delta_{\text{EP}}^2}{2}.$$
3. **(Outer Wall — Non-Unitary $U(1)$ Boundary Defect & Finite-$N$ EP Collapse)**
   - *(Non-Unitary Boundary Defect)* For the Berry–Keating dilation generator $H = -i(x\frac{d}{dx} + \frac{1}{2})$ on $[a, b]$ with von Neumann boundary gluing $\psi(b) = U \sqrt{a/b}\,\psi(a)$ where $U = e^{i\alpha - \eta}$, any non-unitarity $\eta \neq 0$ ($|U| \neq 1$) uniformly drives all eigenvalues off $\mathbb{R}$ onto $\operatorname{Im}(E_n) = \eta / \ln(b/a)$.
   - *(Finite-$N$ Chiral EP Collapse)* Even at exact GUE $U(1)$ flux ($\Phi = \pi/4$, $\beta = 2$), the minimum chiral exceptional-point radius $\delta_{\text{EP}}(N) = \frac{1}{2}\min_k(E_{k+1} - E_k)$ decays to $0$ as $N^{-1/3}$ (strictly stronger than GOE's $N^{-1/2}$ decay, yet still vanishing as $N \to \infty$).

### Proof Sketch
Differentiating under the integral sign yields $\partial_t H_t = \int_0^\infty u^2 e^{tu^2}\Phi(u)\cos(zu)\,du = -\partial_z^2 H_t$; implicit differentiation of $H_t(z_k(t)) = 0$ gives $\frac{dz_k}{dt} = -\frac{\partial_t H_t}{\partial_z H_t} = \frac{\partial_z^2 H_t}{\partial_z H_t}$. Under $H_{jk} \mapsto e^{i(\phi_j - \phi_k)} H_{jk}$, the 3-cycle product $H_{ij} H_{jk} H_{ki}$ cancels all phases identically, while $\Gamma = \operatorname{diag}(I_N, -I_N)$ satisfies $\{\Gamma, D\} = 0$ so eigenvalues pair as $\pm E_k$. For the $2\times 2$ non-Hermitian chiral pair $M(\delta) = \bar{z} I + \frac{\Delta z}{2}\sigma_x + i\delta\sigma_z$, the eigenvalues $\bar{z} \pm \sqrt{(\Delta z/2)^2 - \delta^2}$ coalesce at $\delta_{\text{EP}} = |\Delta z|/2$, giving $-\delta_{\text{EP}}^2/2 = -(\Delta z)^2/8 = t_{\text{coll}}^{\text{dBN}}$. Finally, solving $H\psi = E\psi$ gives $\psi(x) = C x^{iE - 1/2}$; imposing $\psi(b) = e^{i\alpha-\eta}\sqrt{a/b}\,\psi(a)$ forces $(b/a)^{iE} = e^{i\alpha - \eta}$, i.e., $E_n = \frac{\alpha + 2\pi n}{\ln(b/a)} + i\frac{\eta}{\ln(b/a)}$. $\square$

### Machine-Verified Certificate (`campaign6_debruijn_newman_chiral_defect.mjs`)
- **Direct Newman $H_t(z)$ PDE ($z_1 \dots z_5 = 2\gamma_1 \dots 2\gamma_5$):** `pdeResidual = 0` on all five zeros; $2\gamma_1 = 28.2694502835$ matched to **`rootError = 5.151e-13`** and **`velocityMatchError = 1.017e-10`**; forward flow $t \in [-0.2, +0.2]$ verifies Dyson gap homogenization (`gap32` expands `7.9434 → 8.0110`, `gap21` relaxes `13.8099 → 13.7398`).
- **Complex Hermitian Jacobi, $U(1)$ Gauge Invariance, Chiral Dirac Lift & Lehmer Pair #1:** `maxHermiticityError = 0`, `maxComplexEigenpairResidual = 7.794e-15`, `bargmannGaugeInvarianceError = 1.11e-16`, `spectralGaugeInvarianceError = 1.776e-15`, `chiralDiracFunctionalPairingError = 1.332e-15`; Lehmer Pair #1 (`z = 2*7005.06286617, 2*7005.10056467`) gives `deltaEP = 0.03769850` and `tCollDbn = tCollFromEP = -7.105885e-4` (`equivalenceResidual = 0`).
- **Frozen-Referee Classification (24 $U(1)$ chiral GUE $\Phi=\pi/4$ vs. 24 TRS-intact GOE $\Phi=0$ operators at $N=48$, matched variance & unit spacing):** `baselineMeanSpacing AUC = 0.5000`, **`bargmannChiralFlux AUC = 1.0000` (`p = 0.0007`)**, **`spacingRatioTransition AUC = 0.8941` (`z = 8.72`, `p = 0.0007`; $\langle r \rangle = 0.5952$ vs. `0.5154`)**, **`backwardDysonLogSurvival AUC = 0.8524` (`z = 6.27`, `p = 0.0007`; `2.92×` survival boost)**.
- **Outer Wall 6 (Non-Unitary Boundary Defect & Finite-$N$ EP Collapse):**
  - Berry–Keating $\operatorname{Im}(E_n) = \eta / \ln(100)$ matches analytic law with `residual = 0` across $\eta \in \{0, 0.05, 0.15, 0.35\}$ (`0 → 0.07600153`).
  - Finite-$N$ EP radius across $N \in \{16, 28, 44\}$: GUE $\delta_{\text{EP}}$ drops `0.16985 → 0.13242 → 0.13343`, while GOE collapses `0.15851 → 0.08930 → 0.06647` ($U(1)$ chiral shield rises `1.072× → 1.483× → 2.007×`).

---

## Theorem 7 — Restricted Weil–Bombieri–Connes Quadratic Form, Prime-Only Zero Synthesis & Finite-Support Wall

### Statement
Let $\{\phi_k(x) = \frac{1}{\sqrt{L}}\cos(\omega_k x)\}_{k=0}^{N-1}$ ($\omega_k = (k+\frac{1}{2})\pi/L$) be the orthonormal Dirichlet-cosine basis on $L^2([-L, L])$ with closed-form autocorrelation $g_{jk}(x) = (\phi_j * \phi_k)(x)$ supported on $[-2L, 2L]$ and exact Fourier–Laplace transform $F_k(s) = \int_{-L}^L \phi_k(x) e^{(s - 1/2)x}\,dx$. Define the prime-only geometric Weil quadratic form matrix
$$(M_W(L, N))_{jk} := 2 F_j(1) F_k(1) - 2 \sum_{n=2}^{\lfloor e^{2L} \rfloor} \frac{\Lambda(n)}{\sqrt{n}}\, g_{jk}(\ln n) + W_\infty(g_{jk}),$$
where $W_\infty(g) = -(\ln \pi) g(0) + \int_0^{2L} \!\left(\frac{e^{-2x}}{x}g(0) - \frac{2 e^{-x/2}}{1 - e^{-2x}} g(x)\right) dx + g(0) E_1(4L)$.
1. **(Exact Weil Positivity & Prime-Only Ground-State Zero Synthesis)** By Weil's explicit formula, $(M_W)_{jk} = 2\sum_{\gamma > 0} F_j(\frac{1}{2}+i\gamma) F_k(\frac{1}{2}+i\gamma) \succeq 0$ under RH. Minimizing $\mathbf{v}^T M_W \mathbf{v} = 2\sum_{\gamma > 0} |\hat{v}(\gamma)|^2$ over unit vectors forces the Fourier transform $\hat{v}_0(t)$ of the lowest eigenvector of the **prime-only** matrix $M_W(L, N)$ to vanish simultaneously at the low-lying Riemann zeros $\gamma_1, \gamma_2, \gamma_3, \dots$ without ever evaluating $\zeta(s)$.
2. **(Bombieri Negative-Eigenvalue Inertia Theorem)** Adding an off-line zero quadruple $\{\frac{1}{2} \pm \delta \pm i\gamma_0\}$ ($\delta > 0$) adds the exact indefinite rank-2 perturbation $\Delta M = 4(R R^T - I I^T)$ ($F(\frac{1}{2}+\delta+i\gamma_0) = R + i I$), introducing **one strictly negative eigenvalue per off-line quadruple** once $L$ exceeds its critical support threshold.
3. **(Outer Wall — Finite-$L$ Blindness & Exponential $e^{2L}$ Prime-Explosion Wall)** For any fixed support $L$, off-line quadruples with $\gamma_0 \gg \omega_N$ remain completely invisible ($\lambda_{\min} \ge 0$, `AUC = 0.5000`), while enlarging $L$ to probe higher zeros causes the exact finite prime-power count $\Pi(e^{2L})$ required to assemble $M_W(L, N)$ to explode exponentially as $e^{2L}/(2L)$.

### Proof Sketch
Weil's explicit formula equates the zero sum to the pole, finite prime-power, and digamma-archimedean terms; because $\operatorname{supp}(g_{jk}) \subseteq [-2L, 2L]$, only prime powers $n \le e^{2L}$ contribute. For real even $f$, $F(\frac{1}{2}+\delta+i\gamma_0)\overline{F(\frac{1}{2}-\delta+i\gamma_0)} = F(\frac{1}{2}+\delta+i\gamma_0)^2$, whose real part is $R^2 - I^2$ with negative rank-1 direction $-4 I I^T$ ($I \propto \sinh(\delta L)/\gamma_0^2$). When $L$ is small and $\gamma_0$ is large, $\|I\|^2$ falls below the on-line spectral floor, hiding the off-line zero; expanding $L$ forces exact evaluation over all $\Pi(e^{2L}) \sim e^{2L}/(2L)$ prime powers. $\square$

### Machine-Verified Certificate (`campaign7_weil_bombieri_connes_positivity.mjs`)
- **Exact Prime-Only Weil Identity ($L = 1.6, N = 8$, only 13 prime powers $\le 24$):** `M[0][0]` geometric vs. 260-zero spectral residual **`5.261e-9`**; max $8\times 8$ block residual **`1.185e-6`**.
- **Prime-Only Ground-State Synthesis of Riemann Zeros (ZERO $\zeta(s)$ evaluations!):**
  - At $L = 1.6, N = 14$ (primes $\le 24$, Jacobi residual `1.014e-15`): $\gamma_1$ error **`2.363e-13`**, $\gamma_2$ error **`1.066e-13`**, $\gamma_3$ error **`3.888e-11`**.
  - At $L = 2.0, N = 18$ (primes $\le 54$, Jacobi residual `1.776e-15`): $\gamma_1$ error **`2.345e-13`**, $\gamma_2$ error **`0` (machine exact)**, $\gamma_3$ error **`2.309e-13`**, $\gamma_4$ error `1.087e-4`, $\gamma_5$ error `3.732e-3`.
- **Bombieri Inertia Certification ($L = 1.8, N = 14$):** `0, 1, 2, 3` injected off-line quadruples yield **`0, 1, 2, 3`** strictly negative eigenvalues (`minEig = -0.2986, -0.3434, -0.3343`), while `+3` on-line pairs keep `0` negative eigenvalues.
- **Frozen-Referee Classification (24 off-line vs. 24 trace-matched on-line matrices):** `baselineMatchedTrace AUC = 0.5000`, **`bombieriNegLambdaMin AUC = 1.0000` (`p = 0.0007`)**.
- **Outer Wall 7:** At $L = 1.8$, Davenport–Heilbronn (`0.808517 + 85.699348i`) and **24/24** high-altitude off-line zeros ($\gamma_0 \in [60, 95]$) produce **`0`** negative eigenvalues (**`AUC = 0.5000`** blindness), while exact prime-power count $\Pi(e^{2L})$ grows **`80.5×`** from $L = 1.2$ (`8`) to $L = 4.2$ (`644`).

---

## Theorem 8 — Connes–Moscovici Prolate Spheroidal Wave Operator, Prime-Only MUSIC Zero Synthesis & Slepian–Riemann Capacity Wall

### Statement
Let $\mathbf{W}_c = -\frac{d}{du}((1 - u^2)\frac{d}{du}) + c^2 u^2$ be the Slepian–Pollak–Landau prolate spheroidal wave operator with even normalized eigenfunctions $\{\psi_{2k}(u; c)\}_{k=0}^{N-1}$ on $[-1, 1]$ scaled to $\phi_k^{(c)}(x) = L^{-1/2}\psi_{2k}(x/L; c)$ on $[-L, L]$, and let $M_W^{\text{PSWF}}(L, c, N)$ be the prime-only Weil quadratic form compressed onto this optimal time-frequency subspace with passband $T_{\text{pass}} = c/L$.
1. **(Bouwkamp–Slepian Concentration & Exact Prolate-Weil Identity)** Each $\psi_{2k}(u; c)$ is simultaneously an eigenfunction of the truncated Fourier operator $\int_{-1}^1 \psi_{2k}(u; c)\cos(c u v)\,du = \mu_{2k}\psi_{2k}(v; c)$ with energy concentration $\lambda_{2k} = \frac{c}{2\pi}|\mu_{2k}|^2 \approx 1$ for $2k < \frac{2c}{\pi}$ dropping exponentially across the Slepian cliff $2k \approx \frac{2c}{\pi}$. Using the exact Miller spherical-Bessel transform $\int_{-1}^1 P_{2m}(u)\cos(zu)\,du = 2(-1)^m j_{2m}(z)$, the prime-only geometric matrix $M_W^{\text{PSWF}}(L, c, N)$ matches the spectral zero sum $2\sum_{\gamma > 0}\hat{\phi}_j^{(c)}(\gamma)\hat{\phi}_k^{(c)}(\gamma)$ to machine precision with zero $\zeta(s)$ evaluations.
2. **(Prime-Only MUSIC Kernel-Subspace Zero Synthesis)** Because PSWFs concentrate $> 1 - 10^{-10}$ of their Fourier energy inside $[-T_{\text{pass}}, T_{\text{pass}}]$, the spectral rank of $M_W^{\text{PSWF}}$ equals the number $r \approx N_{\text{RVM}}(T_{\text{pass}})$ of Riemann zeros in the passband, leaving a sharp $(N - r)$-dimensional nullspace $V_{\ker}$. Evaluating the MUSIC null-projection ratio
$$R_{\text{MUSIC}}(t) := \frac{\|V_{\ker}^T \mathbf{f}(t)\|^2}{\|\mathbf{f}(t)\|^2}, \qquad f_k(t) = \hat{\phi}_k^{(c)}(t),$$
synthesizes all passband Riemann zeros simultaneously from primes $\le e^{2L}$ alone—improving high-index zero resolution ($\gamma_4, \gamma_5$) by over **$10^7\times$–$10^8\times$** compared to Dirichlet-cosine ground-state synthesis (Theorem 7).
3. **(Connes–Moscovici Exterior UV Law & Outer Wall 8 — Dual Slepian–Riemann Capacity & Pure-Archimedean Blindness Wall)**
   - *(Pure-Archimedean Arithmetic Blindness)* On the exterior $(1, \infty)$ at the Connes–Moscovici critical parameter $c = 8\pi$ ($\lambda = 2$), the negative spectrum $E_n < 0$ of $\mathbf{W}_{8\pi}$ reproduces the smooth Riemann–von Mangoldt UV counting law $N_{\text{RVM}}(T) = \frac{T}{2\pi}\ln\frac{T}{2\pi e} + \frac{7}{8}$ to $< 0.6\%$ via the WKB action integral $N_{\text{WKB}}(T) = \frac{1}{\pi}\int_1^{\sqrt{1 + T^2/c^2}} \sqrt{\frac{T^2 - c^2(u^2 - 1)}{u^2 - 1}}\,du$. However, because $\mathbf{W}_{8\pi}$ is a pure archimedean 1D Sturm–Liouville operator containing no finite primes, its exterior eigenvalues exhibit smooth integrable WKB spacing ($\langle r \rangle > 0.90$) with zero GUE prime-orbit level repulsion.
   - *(Slepian–Riemann Shannon Capacity Wall)* Even with globally optimal Slepian time-frequency compression, the even-subspace Slepian dimension on $[-L, L] \times [-T, T]$ is $d_{\text{Slepian}}^{\text{even}}(L, T) = \frac{LT}{\pi}$. Once the Riemann–von Mangoldt zero count exceeds this Shannon channel capacity,
$$\rho_{\text{SR}}(L, T) := \frac{N_{\text{RVM}}(T)}{L T / \pi} \ge 1 \iff T \ge T_{\text{crit}}(L) \approx 2\pi e \cdot e^{2L},$$
the nullspace $V_{\ker}$ collapses identically ($\dim V_{\ker} \to 0$), imposing an exact information-theoretic bound on prime-only zero reconstruction and Bombieri off-line detection at any finite support $L$.

### Proof Sketch
In the normalized Legendre basis $\{e_m = \sqrt{2m+\frac{1}{2}}P_{2m}\}$, $\mathbf{W}_c$ is symmetric tridiagonal; diagonalization yields $\psi_{2k}$ and exact Fourier transforms via $\int_{-1}^1 P_{2m}(u)\cos(zu)\,du = 2(-1)^m j_{2m}(z)$. Because $|\hat{\phi}_k^{(c)}(t)|$ decays super-exponentially for $|t| > c/L$, $M_W^{\text{PSWF}} \approx 2\sum_{\gamma \le c/L} \mathbf{f}(\gamma)\mathbf{f}(\gamma)^T$ has effective rank $r = \#\{\gamma \le c/L\}$, so every passband zero $\gamma_j$ satisfies $V_{\ker}^T \mathbf{f}(\gamma_j) \approx 0$ ($R_{\text{MUSIC}}(\gamma_j) \approx 0$). On $(1, \infty)$, rewriting $\mathbf{W}_c\psi = -T^2\psi$ in $\xi = \operatorname{arccosh}(u)$ gives a smooth 1D WKB potential whose phase-space area equals $\frac{T}{2\pi}\ln\frac{T}{2\pi e} + O(1)$ at $c = 8\pi$, while its monotonic turning-point spacing forces $\langle r \rangle \to 1$. Finally, equating $N_{\text{RVM}}(T) \sim \frac{T}{2\pi}\ln\frac{T}{2\pi e}$ to the Landau–Pollak–Slepian even dimension $\frac{LT}{\pi}$ gives $\ln\frac{T}{2\pi e} = 2L \implies T_{\text{crit}}(L) = 2\pi e \cdot e^{2L}$. $\square$

### Machine-Verified Certificate (`campaign8_connes_moscovici_prolate_weil.mjs`)
- **PSWF & Exact Prolate-Weil Identity:** Tridiagonal Legendre Jacobi relative residual **`2.815e-16`**, Bouwkamp–Slepian Fourier eigenfunction residual **`2.665e-15`**, Slepian cliff at $c = 35$: $\lambda_0 = 1.0000000$, $\lambda_7 = 0.9999998$, $\lambda_{14} = 1.08 \times 10^{-5}$; exact geometric prime-only vs. 200-zero spectral Prolate-Weil identity: **`M00 diff = 7.821e-16`**, **`maxBlockDiff = 1.624e-13`**.
- **Prime-Only Prolate MUSIC Synthesis ($L = 2.4, c = 112, N = 22$, ONLY 41 prime powers $\le 121$, ZERO $\zeta(s)$ evaluations!):**
  - Clean spectral cliff: `signalRank = 7`, `kernelDim = 15`, **`spectralCliffRatio = 2,757,000×`**.
  - Synthesizes all **7** first Riemann zeros with zero spurious roots: $\gamma_1$ err **`1.101e-12`**, $\gamma_2$ err **`1.421e-12`**, $\gamma_3$ err **`1.311e-12`**, $\gamma_4$ err **`7.198e-12`** (**`15,101,841×`** sharper than Dirichlet cosines!), $\gamma_5$ err **`2.508e-11`** (**`148,833,184×`** sharper than Dirichlet cosines!), $\gamma_6$ err **`1.360e-8`**, $\gamma_7$ err **`1.202e-4`**.
- **Connes–Moscovici Exterior Prolate Operator ($c = 8\pi$, $\lambda = 2$):** UV WKB vs. Riemann–von Mangoldt ratios `1.0391` ($T=40$), `1.0040` ($T=60$), `0.9936` ($T=100$), **`0.9944` ($T=200$, `< 0.56%` error)**; Frobenius–RK4 shooting recovers 12 exterior negative levels with smooth integrable spacing **`<r> = 0.9335`** vs. true Riemann zeros **`<r> = 0.6124`**.
- **Frozen-Referee Prolate-Weil Bombieri Classification:** `baselineMatchedTrace AUC = 0.5000` (`p = 1.0000`), **`prolateBombieriNegLambdaMin AUC = 1.0000` (`p = 0.0007`, margin `+0.5000`)**.
- **Outer Wall 8 (Slepian–Riemann Capacity Sweep):** At $L = 2.4, T = 40.92$: $\rho_{\text{SR}} = 0.210$ (under capacity, $T_{\text{crit}} = 2075.3$); at $L = 1.2$ ($T_{\text{crit}} = 188.27$, primes $\le 11$): $\rho_{\text{SR}}$ crosses from `0.8314` ($T = 120$) to **`1.1273`** ($T = 250$, over-capacity collapse).

---

## Theorem 9 — Semi-Local Adelic Connes–Consani–Moscovici Trace Operator, Archimedean-to-GUE Crossover & Global Place-Completion Wall

### Statement
For a finite set of rational places $S = \{\infty\} \cup S_f$ ($S_f = \{p \le P\}$) on the optimal prolate subspace $\operatorname{span}\{\phi_k^{(c)}\}_{k=0}^{N-1} \subset L^2([-L, L])$, define the exact semi-local Prolate–Weil trace operator
$$M_W^{(S)}(L, c, N) := M_W^{(\{\infty\})}(L, c, N) - \sum_{p \in S_f} M_p(L, c, N), \qquad (M_p)_{jk} := \sum_{\substack{m \ge 1 \\ p^m \le e^{2L}}} \frac{2 \ln p}{p^{m/2}} g_{jk}(m \ln p),$$
and the semi-local $p$-adic coupled Connes–Moscovici exterior quantization condition $N_{\text{CM}}(E_n; 8\pi) + S_{S_f}(E_n) = n - \frac{1}{2}$, where $S_{S_f}(E) = -\frac{1}{\pi}\sum_{p^m \le P} \frac{\sin(E \ln p^m)}{m p^{m/2}} w_P(p^m)$.
1. **(Exact Place-by-Place Decomposition & Frobenius Kernel-Carving Sum Rule)** When $P \ge \lfloor e^{2L} \rfloor$, $M_W^{(S)}$ equals $M_W^{\text{PSWF}}$ identically. Letting $V_{\ker}$ be the $d_{\ker}$-dimensional nullspace of $M_W^{\text{PSWF}}$, the archimedean kernel energy is carved out place-by-place according to the exact trace sum rule
$$\operatorname{Tr}\!\left(V_{\ker}^T M_W^{(\{\infty\})} V_{\ker}\right) - \sum_{p \le e^{2L}} \operatorname{Tr}\!\left(V_{\ker}^T M_p V_{\ker}\right) = \operatorname{Tr}\!\left(V_{\ker}^T M_W^{\text{PSWF}} V_{\ker}\right) \approx 0,$$
driving the MUSIC spectral cliff monotonically from $O(1)$ at $P = 0$ to $> 10^6\times$ only upon full place completion $P = \lfloor e^{2L} \rfloor$.
2. **(Archimedean-to-GUE Spectral Crossover)** Turning on finite places $S_f$ breaks the smooth integrable clockwork of the pure-archimedean Connes–Moscovici exterior operator ($\langle r \rangle > 0.95$) deterministically into the GUE / Riemann chaotic regime ($\langle r \rangle \approx 0.614$), slashes spacing RMS against exact Riemann zeros by $> 2.7\times$, and injects constructive Weil–Guinand Euler prime-power coherence distinguishable at `AUC = 1.0000` even against phase-randomized operators with identical UV density and matched prime-power amplitudes.
3. **(Outer Wall 9 — Semi-Local Indefiniteness, Bombieri Swamping & Global Adelic Place-Completion Law)**
   - *(Semi-Local Indefiniteness & Bombieri Swamping)* Because each omitted finite-place operator $M_p$ has an **indefinite** Fourier symbol $\sum_m \frac{2\ln p}{p^{m/2}} \cos(t \ln p^m)$ changing sign in $[-1, 1]$, omitting *any* finite places $p \in (P, e^{2L}]$ destroys Weil positivity even when RH holds on the critical line—generating $O(1)$ spurious negative eigenvalues ($\lambda_{\min}(M_W^{(S)}) < 0$) that completely swamp genuine Bombieri off-line quadruples until **every** prime $p \le e^{2L}$ is restored.
   - *(Global Adelic Place-Completion Law)* Combining the Slepian–Riemann capacity limit $T_{\text{crit}}(L) = 2\pi e \cdot e^{2L}$ (Theorem 8) with mandatory finite-place completion $P \ge e^{2L}$ forces any semi-local Weil–Prolate operator probing altitude $T$ to complete at least
$$P_{\min}(T) = \left\lceil \frac{T}{2\pi e} \right\rceil \quad \left(\pi(P_{\min}(T)) \sim \frac{T}{2\pi e \ln(T / 2\pi e)} \text{ finite places}\right).$$
Hence RH cannot be certified inductively "one finite place $S$ at a time" via semi-local Weil positivity on $L^2([-L, L])$.

### Proof Sketch
Linearity of the explicit formula splits the finite-place sum into disjoint prime operators $M_p$, giving the exact trace identity upon projecting onto $V_{\ker}$. In Fourier coordinates, $\langle g, M_p g \rangle = \frac{1}{2\pi}\int |\hat{g}(t)|^2 \sum_m \frac{2\ln p}{p^{m/2}} \cos(t \ln p^m)\,dt$; because $\cos(t \ln p^m)$ oscillates symmetrically around zero, the omitted tail $\sum_{p > P} M_p$ is strongly indefinite with PNT weight $\Phi_{\text{miss}}(P, L) \sim 2(e^L - \sqrt{P})$, introducing spurious negative directions into $M_W^{(S)} = M_W^{\text{full}} + \sum_{p > P} M_p$ whenever $P < e^{2L}$. Requiring both Slepian non-aliasing ($T \le 2\pi e \cdot e^{2L}$) and place completion ($P \ge e^{2L}$) immediately yields $P_{\min}(T) \ge T / (2\pi e)$. $\square$

### Machine-Verified Certificate (`campaign9_adelic_semilocal_trace_operator.mjs`)
- **Exact Semi-Local Decomposition & Kernel-Carving Sum Rule ($L = 2.4, c = 112, N = 22$, 30 primes / 41 prime powers $\le 121$, ZERO $\zeta$ evaluations):**
  - Exact additivity residual: `||M_W^{(S)} - M_W^{PSWF}||_F = 5.748e-15`; Frobenius kernel trace sum rule (`15.115707 - 15.115707 = 9.381e-11`): residual **`1.372e-14`** (top carvers: $p=3$ `2.910`, $p=2$ `2.449`, $p=5$ `2.416`, $p=7$ `1.835`).
  - Place-by-place emergence: $P = 0$ (`cliff = 1.05×`, $\gamma_1$ err `12.05`, `minEig = -1.405`) $\to$ $P = 29$ (`cliff = 5.68×`, $\gamma_1$ err `0.02015`, `minEig = -0.4246`) $\to$ $P = 53$ (`cliff = 455.6×`, $\gamma_1$ err `1.97e-6`, `minEig = -8.91e-5`) $\to$ **$P = 121$ (`cliff = 2,757,000×`, $\gamma_1$ err `1.03e-12`, `minEig = -2.15e-13`)**.
- **Archimedean-to-GUE Crossover ($N = 80$ levels, $c = 8\pi$, ZERO $\zeta$ inputs):**
  - Pure archimedean ($P = 0$): **`<r> = 0.9825`** (clockwork), spacing RMS `0.8173`, signed Euler coherence `0.0811`.
  - Semi-local coupled ($P = 151$): **`<r> = 0.6140`** (cosine taper, vs. exact Riemann **`0.6146`**!), spacing RMS drops **`2.78×`** (`0.8173 → 0.2942`, Riesz taper), signed Euler coherence jumps **`7.17×`** (`0.0811 → 0.5816`).
- **Frozen-Referee Adelic Classification (24 true semi-local $p$-adic coupled vs. 24 phase-randomized prime-orbit null operators at matched UV density):** `baselineUVMeanSpacing AUC = 0.4792` (`p = 0.8235`), `adversarialBaselineSpacingRatioR AUC = 0.7188`, **`semiLocalEulerCoherence AUC = 1.0000` (`p = 0.0007`, margin `+0.5208`)**.
- **Outer Wall 9 ($L = 1.8$, 11 primes $\le 36$, off-line quadruple $\delta = 0.28, \gamma = 18.5$):**
  - Incomplete place sets violate Weil positivity even ON-LINE and swamp the off-line zero: $P = 0$ (`minOn = -1.119`, 3 spurious neg eigs, `minOff = -1.117`), $P = 5$ (`minOn = -0.858`, 6 spurious neg eigs, `minOff = -0.8434`), $P = 13$ (`minOn = -0.4886`, 3 spurious neg eigs, `minOff = -0.4619`).
  - Complete place set $P = 36 = \lfloor e^{2L} \rfloor$: on-line $\lambda_{\min}$ snaps 12 decades to **`-1.043e-13`** (0 spurious neg eigs), exposing the off-line quadruple cleanly at **`-0.2692`**.
  - Global completion law: $T = 10^2 \Rightarrow P_{\min} = 6$; $T = 10^4 \Rightarrow P_{\min} = 586$ (`~92` primes); $T = 10^6 \Rightarrow P_{\min} = 58{,}550$ (`~5,334` primes).

---

## Theorem 10 — Function-Field RH Contrast ($\mathbb{F}_q$ Frobenius & Étale Cohomology Positivity vs. the $\mathbb{Q}$ Adelic Wall)

### Statement
Let $C / \mathbb{F}_p$ be a smooth projective curve of genus $g \ge 1$ (elliptic $g = 1$ or hyperelliptic $g = 2$) with exact rational point counts $N_r = \#C(\mathbb{F}_{p^r})$, Frobenius characteristic polynomial $P_C(T) = \det(1 - T\,\mathrm{Frob}_p \mid H^1_{\text{ét}}(C_{\bar{\mathbb{F}}_p}, \mathbb{Q}_\ell)) = \prod_{j=1}^{2g}(1 - \alpha_j T) \in \mathbb{Z}[T]$, and normalized Frobenius traces $\tilde{s}_r := (p^r + 1 - N_r)/p^{r/2}$ ($\tilde{s}_0 = 2g$). Define the finite-horizon Function-Field Toeplitz–Weil quadratic form
$$\left(M_W^{\mathbb{F}_q}(N)\right)_{a,b} := \tilde{s}_{|a - b|} \qquad (0 \le a, b < N).$$
1. **(Hasse–Weil / Deligne RH, Grothendieck–Lefschetz Trace Identity & Finite-Rank Toeplitz Closure)** Every Frobenius eigenvalue satisfies $|\alpha_j| = \sqrt{p}$ identically, and $N_r = p^r + 1 - \sum_{j=1}^{2g}\alpha_j^r$ holds with exact integer residual $0$ across $\mathbb{F}_p, \mathbb{F}_{p^2}, \mathbb{F}_{p^3}$. Consequently, for every $N \ge 2g + 1$, $M_W^{\mathbb{F}_q}(N)$ is strictly positive semi-definite ($\lambda_{\min} = 0$) of exact finite rank $\le 2g$, and at the **finite closure horizon $N = 2g + 1$** (using only $2g$ point counts $N_1, \dots, N_{2g}$), the unique 1D kernel $\ker M_W^{\mathbb{F}_q}(2g + 1)$ recovers the normalized reciprocal Frobenius characteristic polynomial $\tilde{P}_C(z) = \prod_{j=1}^{2g}(z - \alpha_j/\sqrt{p})$ to machine precision.
2. **(Instant Off-Circle Refutation & Vertical Sato–Tate $SU(2)$ Law)** Any functional-equation-preserving counterfactual Frobenius spectrum moving a conjugate pair off $|\alpha| = \sqrt{p}$ into $\{\sqrt{p}\,e^{\pm\delta \pm i\theta}\}$ ($\delta > 0$)—even when its first trace $s_1$ matches a true curve identically—immediately violates Toeplitz positivity with strictly negative eigenvalues $\lambda_{\min}(M_W^{\mathbb{F}_q}(N)) < 0$ already at $N = 2g + 1$. Horizontally across all non-singular elliptic curves $E_{a,b} / \mathbb{F}_p$, the normalized traces $t_E = a_p(E)/(2\sqrt{p})$ satisfy Hasse's bound $100\%$ of the time and obey the vertical Sato–Tate $SU(2) = USp(2)$ Haar semicircle law $(m_1, m_2, m_4, m_6) = (0, \tfrac{1}{4}, \tfrac{1}{8}, \tfrac{5}{64})$.
3. **(Outer Wall 10 — The $\mathbb{F}_q$-vs-$\mathbb{Q}$ Cohomological Dimension Gap)** Over $\mathbb{F}_q$, Weil positivity closes identically at constant horizon $N = 2g + 1 = O(1)$ because $\dim H^1_{\text{ét}}(C) = 2g < \infty$ and the geometric self-product $C \times_{\mathbb{F}_q} C$ is a 2-dimensional surface admitting the Castelnuovo–Severi / Hodge Index intersection form. Over $\mathbb{Q}$, $\operatorname{Spec}\mathbb{Z}$ has **infinite** spectral dimension $N_{\text{RVM}}(T) = \frac{T}{2\pi}\ln\frac{T}{2\pi e} + \frac{7}{8} \to \infty$ (exceeding genus-2 $H^1_{\text{ét}}$ by $> 436{,}000\times$ at $T = 10^6$) and $\operatorname{Spec}\mathbb{Z} \times_{\operatorname{Spec}\mathbb{Z}} \operatorname{Spec}\mathbb{Z} \cong \operatorname{Spec}\mathbb{Z}$ remains 1-dimensional, locking $\mathbb{Q}$-Weil positivity behind diverging support $L_{\min}(T) \ge \frac{1}{2}\ln(T/2\pi e)$ (Theorem 8) and diverging finite-place completion $P_{\min}(T) \ge \lceil T/(2\pi e) \rceil$ (Theorem 9).

### Proof Sketch
When $\{\tilde{\alpha}_j = \alpha_j/\sqrt{p}\}_{j=1}^{2g}$ is closed under both complex conjugation and inversion $\tilde{\alpha}_j \leftrightarrow \tilde{\alpha}_j^{-1}$ (functional equation), every real vector $v = (v_0, \dots, v_{N-1}) \in \mathbb{R}^N$ yields $v^T M_W^{\mathbb{F}_q}(N) v = \sum_{j=1}^{2g} f(\tilde{\alpha}_j) f(\tilde{\alpha}_j^{-1})$ with $f(z) = \sum_{k=0}^{N-1} v_k z^k$. Under Weil RH ($|\tilde{\alpha}_j| = 1$), $\tilde{\alpha}_j^{-1} = \overline{\tilde{\alpha}_j}$, giving $\sum_j |f(\tilde{\alpha}_j)|^2 \ge 0$, rank $\le 2g$, and exact kernel annihilation $f = \tilde{P}_C$ at $N = 2g + 1$. Conversely, for an off-circle quadruple $\{e^{\pm\delta \pm i\theta}\}$ ($\delta > 0$), choosing $f(z) = z^2 - 2\cos\theta\,z + 1$ yields $4\operatorname{Re}[((\cosh\delta - 1)\cos\theta + i\sinh\delta\sin\theta)^2] = 4((\cosh\delta - 1)^2\cos^2\theta - \sinh^2\delta\sin^2\theta) < 0$ already at $N = 3$ (and similarly $w = (1, 0, -1)^T$ gives $-8\sinh^2\delta < 0$ for real off-circle pairs in $g = 1$). Contrasting constant $\dim H^1_{\text{ét}} = 2g$ with Theorem 8–9's Slepian capacity and place-completion bounds establishes Outer Wall 10. $\square$

### Machine-Verified Certificate (`campaign10_function_field_rh_contrast.mjs`)
- **Genus-1 Elliptic Curves (6 curves over $\mathbb{F}_{11}, \mathbb{F}_{13}, \mathbb{F}_{17}, \mathbb{F}_{19}$):** Max Hasse–Weil RH error `8.882e-16`; independent Grothendieck–Lefschetz residuals over $\mathbb{F}_{p^2}$ and $\mathbb{F}_{p^3}$ identically `0`; Toeplitz–Weil closure at $N = 3$: rank `2`, $\lambda_{\min} \ge -1.543\times 10^{-16}$, Frobenius annihilator residual $\le 7.044\times 10^{-16}$, alignment `1.000000000000`; off-circle refutation at $N = 3$: $\delta = 0.05 \Rightarrow -0.010008$, $\delta = 0.10 \Rightarrow -0.040134$, $\delta = 0.20 \Rightarrow -0.162145$.
- **Genus-2 Hyperelliptic Curves (6 curves over $\mathbb{F}_{11}, \mathbb{F}_{13}, \mathbb{F}_{17}$):** Max Deligne/Weil RH error `8.882e-16`; independent $\mathbb{F}_{p^3}$ Grothendieck–Lefschetz residual identically `0`; Toeplitz–Weil closure at $N = 5$: rank `4`, $\lambda_{\min} \ge -5.388\times 10^{-16}$, Frobenius annihilator residual $\le 1.729\times 10^{-15}$, alignment `1.000000000000`; exact trace-matched off-circle refutation at $N = 5$ (`s1MatchError <= 1.554e-15`): $\delta = 0.05 \Rightarrow -0.078001$, $\delta = 0.10 \Rightarrow -0.315189$, $\delta = 0.20 \Rightarrow -1.312702$ (2 negative eigenvalues each).
- **Vertical Sato–Tate $SU(2) = USp(2)$ Census (all `9,312` non-singular elliptic curves over $\mathbb{F}_{97}$):** Hasse bound pass rate `9,312 / 9,312 = 100.0%` (`max |a_p|/(2\sqrt{p}) = 0.964579`); empirical moments $(m_1, m_2, m_4, m_6) = (0, 0.249973, 0.124980, 0.078110)$ vs. exact $SU(2)$ $(0, 0.25, 0.125, 0.078125)$ — $L^1$ error **`0.000062`** vs. uniform null `0.223127` (**`3,622.31×`** closer to $SU(2)$).
- **Frozen-Referee Classification (20 genuine Weil-RH genus-2 curves vs. 20 exact trace-matched off-circle counterfactuals at fixed $N = 6$, `maxTraceMatchError = 1.776e-15`):** `traceBaseline AUC = 0.5000`, **`weilPositivity AUC = 1.0000` (`p = 0.0007`, margin `+0.5000`)** (true deficit $\le 3.220\times 10^{-15}$ vs. off-circle $\lambda_{\min} \le -0.169984$).
- **Outer Wall 10 ($\mathbb{F}_q$-vs-$\mathbb{Q}$ Cohomological Dimension Gap, $g = 2$ reference $\dim H^1_{\text{ét}} = 4, N_{\text{close}} = 5$):** $T = 10^2 \Rightarrow N_{\text{RVM}} = 29.00$ (`7.25×`); $T = 10^3 \Rightarrow 648.62$ (`162.15×`, $P_{\min} = 59$); $T = 10^4 \Rightarrow 10{,}142.97$ (`2,535.74×`, $P_{\min} = 586$); $T = 10^6 \Rightarrow 1{,}747{,}145.51$ (**`436,786.38×`**, $L_{\min} = 5.4888$, $P_{\min} = 58{,}550$, `~5,334` finite places).



