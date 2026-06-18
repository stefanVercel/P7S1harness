---
description: Analyze the P7S1 ad-sales market — category spend, pacing, share of voice, at-risk segments, and campaign trends. Use when the user asks about spend by category, "which advertisers are at risk", pacing, share of voice, or competitive pressure.
---

# Category & competitive spend analysis

## Tools

- Campaigns: `campaigns` table
  (columns: advertiser_id, quarter, target_group, channel_mix, budget_eur, cpm_eur, reach_m, pacing_pct, status, brand_safety_notes).
- Advertisers: `advertisers` (category, agency, trailing_spend_eur).
- Reach context: `channels` and `audience_segments`.

## Playbook

- **"Spend by category"** → join `campaigns` to `advertisers`, group by `category`, sum `budget_eur`
  for the quarter. Show category, total spend, campaign count.
- **"Who's at risk / pacing down?"** → compare a category's quarter-over-quarter `budget_eur` and look
  at `pacing_pct < 100`. Surface category, projected decline %, and the driving advertisers.
- **"Share of voice"** → a brand's `budget_eur` as a share of its category total for the quarter.
- **"Biggest campaigns"** → order `campaigns` by `budget_eur desc` where `status in ('booked','live')`.

Always state pacing and status honestly, and attribute spend to the advertiser/agency. Note that
figures are demo-grade for 2026.
