---
description: Build an in-depth media plan / proposal for one advertiser or campaign brief — objective, target group, channel mix (Joyn AVOD vs linear), projected reach, CPM, budget split, brand safety, and risks. Use when the user asks to "build a media plan", "put together a proposal", "plan a campaign", or "how should brand X spend €Y".
---

# Media plan / proposal

Produce a structured, ad-sales media plan for one advertiser or brief. Follow
`guides/media-planning.md` for method.

## Steps

1. **Frame the brief.** Confirm budget, quarter, and target group. If the target group isn't given,
   infer from the advertiser's `category` (automotive/premium → `M 25–54`, FMCG/retail → `Erwachsene 14–49`).
2. **Pull addressable reach.** `query_database` the `audience_segments` for the target group's reach
   and index, and `channels` for weekly reach + typical CPM.
3. **Pick inventory.** Query `shows` for high-fit, brand-safe adjacencies on the chosen channels.
   Respect brand-safety rules (automotive away from crash/incident coverage).
4. **Build the split.** Allocate budget by CPM efficiency, not vanity reach — typically a Joyn AVOD
   majority plus a linear awareness burst. State projected unique reach and blended CPM.

## Proposal shape

- **Objective:** what the campaign is buying (reach / launch / always-on).
- **Target group & segments:** demo + over-indexing `audience_segments`.
- **Channel mix:** % split across Joyn AVOD and linear channels, with CPM per line.
- **Projected reach:** unique reach in millions + blended CPM in €.
- **Brand safety:** the applied exclusion rule.
- **Risks:** pacing, inventory availability, seasonal pressure.
- **Verdict:** a concise recommendation.

Use a compact table for the channel split. On save, call `save_report` (HITL) with the proposal
payload. Cite all figures exactly (euros → €m / €K, reach → m, CPM → €).
