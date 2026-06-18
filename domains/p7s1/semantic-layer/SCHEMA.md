# SQL Schema Reference (2026)

All data is in the Neon `public` schema. Use `query_database` — read-only SELECT/WITH only.
All euro columns (`ad_revenue_eur`, `budget_eur`, `annual_budget_eur`) are in euros; divide by 1e6 for millions.

## channels (6 rows)
`id`, `name`, `short_name`, `type` (linear|streaming|radio), `launched`, `hq_city`, `owner`,
`flagship_show`, `target_demo`, `weekly_reach_m`, `avg_daily_reach_m`, `share_of_viewing_pct`,
`ad_revenue_eur`, `primary_color`, `secondary_color`

## shows (~51 rows)
`id`, `channel_id`, `channel_name`, `title`, `genre`, `format` (series|show|movie|news|sports|factual),
`slot` (primetime|access|daytime|late), `weekday`, `season`, `episodes`, `first_aired`, `rights_until`,
`is_flagship`, `is_original`, `avg_viewers_m`, `target_demo`, `demo_share_pct`, `ad_slots`, `cpm_eur`,
`status` (airing|upcoming|ended|optioned)

## advertisers (18 rows)
`id`, `name`, `sector` (automotive|retail|finance|telco|cpg|pharma|tech), `hq_city`,
`primary_demo`, `annual_budget_eur`, `is_key_account`

## campaigns (~39 rows)
`id`, `advertiser_id`, `advertiser_name`, `name`, `quarter` (e.g. 'Q4-2026'), `budget_eur`,
`channels` (comma-separated), `primary_demo`, `reach_m`, `cpm_eur`,
`status` (proposed|booked|live|completed), `flight_start`, `flight_end`

## audience_segments (7 rows)
`id`, `name`, `description`, `size_m`, `index_vs_pop` (affinity index, 100 = avg), `avg_age`,
`top_channel_id`, `top_genre`

## wire_stories (~28 rows)
Incoming industry/wire stories — the editorial trigger feed.
`id`, `show_id`, `channel_id`, `category` (ratings|streaming|advertising|industry|regulation),
`headline`, `summary`, `source`, `date`, `priority` (1 highest..5), `relevance_pct`,
`status` (breaking|developing|confirmed), `drafted_at`

## news (~22 rows)
`id`, `date`, `category`, `channel_id`, `show_id`, `headline`, `summary`, `source`

## view: channel_reach_ranking
Pre-sorted reach leaderboard: `id`, `name`, `weekly_reach_m`, `share_of_viewing_pct`, `ad_revenue_eur`

## Example queries

```sql
-- Channel reach ranking
SELECT * FROM channel_reach_ranking;

-- Top primetime shows by demo share
SELECT title, channel_name, demo_share_pct, avg_viewers_m, cpm_eur
FROM shows WHERE slot = 'primetime' ORDER BY demo_share_pct DESC LIMIT 10;

-- Q4 2026 campaign pipeline by advertiser
SELECT advertiser_name, name, budget_eur, channels, status
FROM campaigns WHERE quarter = 'Q4-2026' ORDER BY budget_eur DESC;

-- Key-account advertisers by annual budget
SELECT name, sector, annual_budget_eur
FROM advertisers WHERE is_key_account ORDER BY annual_budget_eur DESC;

-- Best audience segments for a channel
SELECT name, size_m, index_vs_pop, top_genre
FROM audience_segments WHERE top_channel_id = 'joyn' ORDER BY index_vs_pop DESC;

-- Highest-relevance breaking wire stories
SELECT headline, category, source, relevance_pct, status
FROM wire_stories WHERE status = 'breaking' ORDER BY relevance_pct DESC LIMIT 10;

-- Total sellable primetime ad slots per channel
SELECT channel_name, SUM(ad_slots) AS slots, ROUND(AVG(cpm_eur)) AS avg_cpm
FROM shows WHERE slot = 'primetime' GROUP BY channel_name ORDER BY slots DESC;
```
