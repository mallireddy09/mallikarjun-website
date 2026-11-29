# Implicit Invariants, Formal Proofs, and Counterexamples

This document catalogs the implicit invariants discovered across the portfolio codebase, presents their formal mathematical proofs or concrete counterexamples, and records the fixes verified by `src/property.test.tsx`.

---

## 1. Largest-Remainder Quota & Pie Conservation Invariant (`src/data/projectDemo.ts`)

### Implicit Invariant
Given $k \ge 1$ category amounts $a = (a_1, \dots, a_k) \in \mathbb{R}_{\ge 0}^k$, the displayed integer percentages $p = (p_1, \dots, p_k) \in \mathbb{Z}_{\ge 0}^k$ must satisfy:
1. **Exact Conservation**: $\sum_{i=1}^k p_i = 100$.
2. **Quota Rule**: For $S = \sum_{i=1}^k a_i > 0$ and exact quota $q_i = 100 \frac{a_i}{S}$, $\lfloor q_i \rfloor \le p_i \le \lceil q_i \rceil$ (hence $|p_i - q_i| < 1$).
3. **Monotonicity**: $a_i > a_j \implies p_i \ge p_j$.

### Counterexample Found (When $S = 0$)
In the original implementation:
```ts
const exact = selectedRows.map(row => row.amount / spent * 100);
```
When $S = \text{spent} = 0$ (e.g., `expenses = [0, 0, 0, 0]`), `0 / 0 * 100` evaluates to `NaN`, `percentages` becomes `[NaN, NaN, NaN, NaN]`, `remaining` becomes `NaN`, and $\sum p_i = \text{NaN} \ne 100$.
- **Fix**: `largestRemainderPercentages` guards `if (total <= 0 || amounts.length === 0) return amounts.map((_, i) => (i === 0 ? 100 : 0));`.

### Formal Proof (for $S > 0$)
Let $q_i = 100 \frac{a_i}{S}$, $f_i = \lfloor q_i \rfloor$, and $r_i = q_i - f_i \in [0, 1)$.
1. Since $\sum_{i=1}^k q_i = 100 \frac{\sum_{i=1}^k a_i}{S} = 100$, we have:
   $$R = 100 - \sum_{i=1}^k f_i = \sum_{i=1}^k (q_i - f_i) = \sum_{i=1}^k r_i.$$
2. Because $f_i \in \mathbb{Z}$, $R = 100 - \sum_{i=1}^k f_i$ is an integer. Moreover, since $0 \le r_i < 1$ for all $i \in \{1, \dots, k\}$,
   $$0 \le \sum_{i=1}^k r_i < k \implies R \in \{0, 1, \dots, k - 1\}.$$
3. Sorting indices by descending $r_i$ (with deterministic tie-breaking by index) and incrementing the top $R$ floor values by $1$ yields:
   $$\sum_{i=1}^k p_i = \sum_{i=1}^k f_i + R = 100.$$
4. For any incremented index, $r_i > 0 \implies q_i > f_i \implies p_i = f_i + 1 = \lceil q_i \rceil$. For any non-incremented index, $p_i = f_i = \lfloor q_i \rfloor$. Thus $\lfloor q_i \rfloor \le p_i \le \lceil q_i \rceil$ and $|p_i - q_i| < 1$.
5. If $a_i > a_j$, then $q_i > q_j$. Either $f_i \ge f_j + 1$ (so $p_i \ge f_i \ge f_j + 1 \ge p_j$), or $f_i = f_j$ and $r_i = q_i - f_i > q_j - f_j = r_j$ (so if $j$ receives $+1$, $i$ also receives $+1$, giving $p_i \ge p_j$). $\blacksquare$

---

## 2. Double-Entry Ledger Conservation & Tab Indexing Invariant (`src/data/projectDemo.ts`)

### Implicit Invariant
For all timestamps $t \in \mathbb{R}$:
1. `phoneDemoTab(t)` $\in \{0, 1, 2\}$.
2. $\text{spent} = \sum_{i=1}^4 \text{expenses}_i = \text{balance} = \text{income} - \text{saved}$.
3. Every screen $s \in \{\text{friends}, \text{groups}, \text{activity}\}$ satisfies $\sum_{r \in s} r.\text{amount} = \text{spent}$.
4. The pie wedge angles $\Delta \theta_i = 2\pi \frac{\text{pie}_i.\text{amount}}{\text{spent}}$ partition $[-\frac{\pi}{2}, \frac{3\pi}{2}]$ with $\sum_i \Delta \theta_i = 2\pi$.

### Counterexample Found (Negative / Non-Finite `time`)
In the original implementation:
```ts
export function phoneDemoTab(time: number) {
  return Math.floor(time / PHONE_SCREEN_DURATION) % PHONE_DEMO_TABS.length;
}
```
For `time = -1`, `Math.floor(-1 / 4200) % 3 === -1`, so `MONEY_FRAMES[phoneDemoTab(-1)]` is `undefined` and `moneyFrame(-1)` throws `TypeError`.
- **Fix**: Euclidean modulo with finiteness guard:
  `((Math.floor(time / PHONE_SCREEN_DURATION) % TAB_COUNT) + TAB_COUNT) % TAB_COUNT`.

### Formal Proof of Group Aggregation Conservation
Let $R = \{1, 2, 3, 4\}$ be the record indices and $\sim$ be the equivalence relation $i \sim j \iff \text{group}(i) = \text{group}(j)$. Because the quotient set $R / {\sim}$ partitions $R$ into disjoint equivalence classes $G_1, \dots, G_m$:
$$\sum_{g \in \text{groups}} g.\text{amount} = \sum_{c=1}^m \sum_{i \in G_c} \text{expenses}_i = \sum_{i \in R} \text{expenses}_i = \text{spent}. \quad \blacksquare$$

---

## 3. Rocket Kinematics, $C^1$ Smoothness & Periodicity Invariant (`src/data/projectDemo.ts`)

### Implicit Invariant
For all $t \in \mathbb{R}$ and period $T = \text{FLIGHT\_DURATION} = 16000\text{ ms}$:
1. **Periodicity**: $\forall k \in \mathbb{Z},\; \text{flightFrame}(t + k T) = \text{flightFrame}(t)$.
2. **Bounds**: $p \in [0, 1)$, $h(p) \in [0, 1]$, $\text{altitude} \in [0, H_{\max}]$, $\text{smoke} \in [0, 0.8]$.
3. **$C^1$ Smoothness**: $h(t)$ is continuously differentiable across all phase boundaries $p \in \{0.12, 0.35, 0.48, 0.85\}$, and $v(t) = H_{\max} \frac{dh}{dt}$ is continuous ($C^0$) everywhere on $\mathbb{R}$.

### Counterexample Found (Negative `time`)
In the original implementation, `progress = time % FLIGHT_DURATION / FLIGHT_DURATION` produced `progress = -0.0625 < 0` for `time = -1000`, violating both $p \in [0, 1)$ and periodicity $\text{flightFrame}(-1000) \ne \text{flightFrame}(15000)$.
- **Fix**: Euclidean modulo `normalized = ((time % FLIGHT_DURATION) + FLIGHT_DURATION) % FLIGHT_DURATION`.

### Formal Proof of $C^1$ Continuity
With $\text{ease}(u) = \frac{1 - \cos(\pi u)}{2}$ on $u \in [0, 1]$:
- $\text{ease}(0) = 0$, $\text{ease}(1) = 1$, and $\text{ease}'(u) = \frac{\pi}{2} \sin(\pi u)$, which vanishes at both endpoints: $\text{ease}'(0) = \frac{\pi}{2}\sin(0) = 0$ and $\text{ease}'(1) = \frac{\pi}{2}\sin(\pi) = 0$.
- By the chain rule on ascent $p \in [0.12, 0.35)$ with $u(t) = \frac{t/T - 0.12}{0.23}$:
  $$v(t) = H_{\max} \frac{d}{dt}\text{ease}(u(t)) = H_{\max} \frac{\pi}{2 \cdot 0.23 \cdot (T / 1000)} \sin(\pi u(t)),$$
  which satisfies $\lim_{p \to 0.12^+} v = 0 = \lim_{p \to 0.12^-} v$ and $\lim_{p \to 0.35^-} v = 0 = \lim_{p \to 0.35^+} v$.
- On descent $p \in [0.48, 0.85)$ with $w(t) = \frac{t/T - 0.48}{0.37}$ and $h = 1 - \text{ease}(w)$:
  $$v(t) = -H_{\max} \frac{\pi}{2 \cdot 0.37 \cdot (T / 1000)} \sin(\pi w(t)),$$
  which vanishes at $w = 0$ ($p = 0.48$) and $w = 1$ ($p = 0.85$). Thus $h \in C^1(\mathbb{R})$ and $v \in C^0(\mathbb{R})$. $\blacksquare$

---

## 4. $SO(3)$ Unit-Sphere, Perspective Positivity & Slowdown Termination (`src/helper/sphere.ts`)

### Implicit Invariant
1. Every point $p_i = (x_i, y_i, z_i)$ lies on the unit sphere $S^2$: $x_i^2 + y_i^2 + z_i^2 = 1$.
2. The perspective scale factor $\text{scaleProjected} = \frac{P}{P + z_i R_g}$ is strictly positive and finite.
3. The mouse-out velocity decay $V^{(k+1)} = V^{(k)} / 1.3$ terminates in at most $14$ ticks.

### Counterexamples Found
1. When `SAMPLES === 1`, `1 - (i / (SAMPLES - 1)) * 2` divided `0 / 0 = NaN`.
2. When an `<svg>` element had $0$ children, `svg.children[0].tagName` threw `TypeError`.
- **Fixes**: `const y = SAMPLES > 1 ? 1 - (i / (SAMPLES - 1)) * 2 : 0;` and `first?.tagName === "g"`.

### Formal Proof
1. **Unit-Sphere Preservation**: Initially $y_i \in [-1, 1]$, $r_i = \sqrt{1 - y_i^2}$, $x_i = r_i \cos\theta_i$, $z_i = r_i \sin\theta_i$, so $x_i^2 + y_i^2 + z_i^2 = r_i^2(\cos^2\theta_i + \sin^2\theta_i) + y_i^2 = 1$. Each 2D Givens rotation $R_z(V_X), R_y(V_Y), R_x(V_Z) \in SO(3)$ is orthogonal ($\|R u\|_2 = \|u\|_2$), so $\|R_x(V_Z) R_y(V_Y) R_z(V_X) p_i\|_2 = 1$.
2. **Perspective Denominator Positivity**: Since $W, H \ge 1$, $P = c W$ with $c \in \{0.8, 1.2\} \ge 0.8$, $R_g = \frac{\min(W, H)}{3.2} \le \frac{W}{3.2} = 0.3125 W$, and $z_i \in [-1, 1]$:
   $$P + z_i R_g \ge 0.8 W - 0.3125 W = 0.4875 W > 0 \implies 0 < \frac{0.8}{1.1125} \le \text{scaleProjected} \le \frac{1.2}{1.2 - 0.3125} < 1.36.$$
3. **Slowdown Termination Bound**: Since $|e.\text{offsetX} - W/2| \le W/2$ and $\text{MOUSE\_SPEED} = 0.05$, $|V^{(0)}| \le 0.025$. With $\text{MIN\_SPEED} = 0.0007$:
   $$|V^{(k)}| = \frac{|V^{(0)}|}{1.3^k} \le 0.0007 \iff k \ge \frac{\ln(0.025 / 0.0007)}{\ln(1.3)} \approx 13.61 \implies k \le 14 \text{ steps } (2.8\text{ s}). \quad \blacksquare$$

---

## 5. Hero Preview Region Containment & Trigger Disjointness (`src/hooks/useHeroPreviewRegion.ts`)

### Implicit Invariant
Whenever `computeHeroPreviewRegion(viewport, text, icons, options)` returns $R \ne \text{null}$:
1. $16 \le R.\text{left}$, $16 \le R.\text{top}$, $R.\text{left} + R.\text{width} \le W - 16$, $R.\text{top} + R.\text{height} \le H - 16$.
2. $R.\text{width} \ge 180$ and $R.\text{height} \ge 100$.
3. If `trigger` $T$ is given, $R \cap ([T.\text{left}-12, T.\text{right}+12] \times [T.\text{top}-12, T.\text{bottom}+12]) = \emptyset$.

### Counterexample Found
When `right - left < 180` on a narrow screen (`W >= 212`), `next` fell back to `{ left: 16, top: 16, width: W - 32, height: H - 32 }`, but the subsequent `trigger` split used `right - left` (`< 180`) instead of `next.width`, causing `next.width < 180` to discard valid split regions, and `W < 212` without a trigger returned a region with `width < 180`.
- **Fix**: Guard fallback with `W - 32 >= 180 && H - 32 >= 100` and compute `above`/`below` splits using `next.left` and `next.width`.

### Formal Proof
When $R$ overlaps the 12px-expanded trigger $T_{+12}$, `above` has vertical interval $[16, \min(H-16, T.\text{top}-12)]$ (strictly above $T.\text{top}-12$) and `below` has vertical interval $[\max(16, T.\text{bottom}+12), H-16]$ (strictly below $T.\text{bottom}+12$). Both are vertically disjoint from $(T.\text{top}-12, T.\text{bottom}+12)$, and the final guard `if (next.width < 180 || next.height < 100) next = null` guarantees minimum dimensions and positive height. $\blacksquare$
