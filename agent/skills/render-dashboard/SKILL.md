---
description: Render P7S1-style dashboards combining SQL, charts, and cards. Use for channel reach leaderboards, campaign-spend boards, show performance, audience segments, and category breakdowns.
---

# Render dashboard

Use for rich dashboard answers. Combine SQL + charts + cards in one `finalize_answer`.

## Templates

### Channel reach leaderboard
```sql
SELECT name, weekly_reach_m, kind, ad_revenue_eur
FROM channel_reach_ranking LIMIT 10;
```
Chart: horizontal bar, xKey=name, yKey=weekly_reach_m
Cards: top 3 channels as metric cards

### Campaign spend by category
```sql
SELECT a.category, SUM(c.budget_eur) AS spend, COUNT(*) AS campaigns
FROM campaigns c JOIN advertisers a ON a.id = c.advertiser_id
WHERE c.quarter = 'Q4-2026'
GROUP BY a.category ORDER BY spend DESC;
```
Chart: bar of category vs spend

### Top shows by target share
```sql
SELECT title, channel_id, genre, avg_viewers_m, target_share_pct
FROM shows ORDER BY target_share_pct DESC LIMIT 10;
```
Chart: bar of title vs target_share_pct

### Daypart audience distribution
```sql
SELECT daypart, ROUND(AVG(avg_viewers_m),2) AS avg_viewers
FROM shows GROUP BY daypart ORDER BY avg_viewers DESC;
```
Chart: column bar daypart vs avg_viewers

### Audience segment board
```sql
SELECT code, name, reach_m, index_vs_pop, primary_channels
FROM audience_segments ORDER BY reach_m DESC;
```
Cards: segment cards for top 3

### Pacing tracker (at-risk campaigns)
```sql
SELECT name, quarter, budget_eur, pacing_pct, status
FROM campaigns WHERE pacing_pct < 100
ORDER BY budget_eur DESC LIMIT 15;
```

## Presentation

The dashboard renders in the CANVAS (right pane), not inline in the chat. Compose it
cohesively so each block appears exactly once — never duplicate the same data:

- A few headline stat **cards** for the TOP entities (a distinct summary, not a verbatim
  copy of the table's first rows).
- ONE primary **chart** for visual emphasis.
- ONE detail **table** for the full ranking (≤50 rows). Do NOT emit two tables of the
  same ranking.
- 2–5 `keyObservations` bullets.

Rules:

- Always call `create_chart` before referencing charts in `finalize_answer`.
- The `answer` text stays concise (1–6 sentences); it shows in the chat with a
  "Dashboard ready" affordance and again as the lede in the canvas.
- Use `table` for full rankings; charts for visual emphasis.
- In demo mode, list semantic files consulted in `semanticRefs`.
