---
description: Compare two or more P7S1 channels, shows, or advertisers side by side — reach, CPM, target share, spend, or audience fit. Use when the user asks to "compare", "vs", or "which performs better".
---

# Channel / show / advertiser comparison

## Comparing channels

Pull both rows from `channels` and compare:
`weekly_reach_m`, `kind` (linear/avod), `core_target`, `ad_revenue_eur`.
Then surface each channel's 3 top shows via `query_database`:

```sql
select channel_id, title, genre, avg_viewers_m, target_share_pct
from shows
where channel_id in ('<a>','<b>')
order by channel_id, avg_viewers_m desc;
```

Render a two-column comparison table, then a short verdict on where each channel is stronger
(reach vs efficiency vs target fit).

## Comparing advertisers / campaigns

Pull rows and compare `trailing_spend_eur`, `category`, and their campaigns' budget, CPM, reach, and
pacing. Note category context — compare like with like, and say so if categories differ.

Keep it to a tight comparison table + a one-paragraph takeaway. Cite figures exactly (€m, reach in m, CPM €).
