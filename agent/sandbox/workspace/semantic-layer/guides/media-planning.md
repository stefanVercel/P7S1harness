# Guide: Building a media plan

How the Vertrieb agent turns a brand brief into a defensible cross-channel plan.

## Inputs you need
- **Budget** (e.g. €500K) and **quarter** (e.g. Q4-2026).
- **Target group** — default to the advertiser's category norm:
  - Automotive / premium → `M 25–54`, often `HHI top quartile`.
  - FMCG / retail → `Erwachsene 14–49` (P7S1 core trading currency).
- **Brand-safety constraints** from `advertisers.category` (see below).

## Method
1. Pull addressable reach for the target group from `audience_segments`.
2. Pull candidate inventory: `channels` for reach/CPM, `shows` for adjacency/fit.
3. Split budget by efficiency, not vanity reach:
   - **Joyn AVOD** — low CPM (~€22), addressable, younger skew. Bias here for
     digital-native or performance-minded brands.
   - **Linear** (Sat.1 prime, ProSieben) — high CPM (~€71) but unmatched broad
     reach. Use for launch/awareness bursts.
   - A common premium-automotive split is **70% Joyn AVOD / 30% Sat.1 linear**.
4. State projected unique reach (`campaigns.reach_m`) and blended CPM.
5. Apply brand safety, then stage the proposal via `save_proposal` (needs human approval).

## Brand-safety rules
- **Automotive**: exclude hard-news crash coverage and motorsport-incident adjacency.
- **Pharma**: exclude children's programming.
- **Finance**: avoid gambling-adjacent late-night slots.
Record the applied rule in `campaigns.brand_safety_notes`.

## Don't
- Don't propose pure-linear plans for performance brands "because reach is bigger" —
  show the CPM-efficiency tradeoff.
- Don't book without leaving pacing headroom (target `pacing_pct` ~100, not 130).
