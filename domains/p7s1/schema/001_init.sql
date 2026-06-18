-- ProSiebenSat.1 Intelligence Harness schema (read-only demo data).
-- Media domain: channels, shows (inventory), advertisers, campaigns,
-- audience_segments, wire_stories (editorial trigger) and news.

create table if not exists public.channels (
  id text primary key,
  name text not null,
  short_name text not null,
  type text,                       -- linear | streaming | radio
  launched int,
  hq_city text,
  owner text default 'ProSiebenSat.1',
  flagship_show text,
  target_demo text,
  weekly_reach_m numeric,          -- weekly unique reach, millions
  avg_daily_reach_m numeric,
  share_of_viewing_pct numeric,    -- % share of total viewing
  ad_revenue_eur bigint,           -- annual gross ad revenue, euros
  primary_color text,
  secondary_color text
);

create table if not exists public.shows (
  id text primary key,
  channel_id text references public.channels(id),
  channel_name text,
  title text not null,
  genre text,
  format text,                     -- series | show | movie | news | sports | factual
  slot text,                       -- primetime | access | daytime | late
  weekday text,
  season text,
  episodes int,
  first_aired int,
  rights_until int,
  is_flagship boolean default false,
  is_original boolean default false,
  avg_viewers_m numeric,           -- average audience, millions
  target_demo text,                -- e.g. "A 14-49"
  demo_share_pct numeric,          -- market share in target demo
  ad_slots int,                    -- sellable ad slots per episode
  cpm_eur int,                     -- cost per mille in target demo
  status text                      -- airing | upcoming | ended | optioned
);

create table if not exists public.advertisers (
  id text primary key,
  name text not null,
  sector text,                     -- automotive | retail | finance | telco | cpg | pharma | tech
  hq_city text,
  primary_demo text,
  annual_budget_eur bigint,        -- yearly media budget, euros
  is_key_account boolean default false
);

create table if not exists public.campaigns (
  id text primary key,
  advertiser_id text references public.advertisers(id),
  advertiser_name text,
  name text not null,
  quarter text,                    -- e.g. "Q4-2026"
  budget_eur bigint,
  channels text,                   -- comma-separated channel ids/names
  primary_demo text,
  reach_m numeric,                 -- projected unique reach, millions
  cpm_eur int,
  status text,                     -- proposed | booked | live | completed
  flight_start date,
  flight_end date
);

create table if not exists public.audience_segments (
  id text primary key,
  name text not null,
  description text,
  size_m numeric,                  -- segment size, millions
  index_vs_pop int,                -- affinity index vs general population (100 = avg)
  avg_age numeric,
  top_channel_id text references public.channels(id),
  top_genre text
);

-- wire_stories: incoming wire/industry stories. The editorial agent drafts
-- articles from these (the trigger event, analogous to a rumour feed).
create table if not exists public.wire_stories (
  id text primary key,
  show_id text references public.shows(id),
  channel_id text references public.channels(id),
  category text,                   -- ratings | streaming | advertising | industry | regulation
  headline text,
  summary text,
  source text,
  date date,
  priority int,                    -- 1 (highest) .. 5
  relevance_pct int,
  status text                      -- breaking | developing | confirmed
);

create table if not exists public.news (
  id text primary key,
  date date,
  category text,
  channel_id text,
  show_id text,
  headline text,
  summary text,
  source text
);

create index if not exists shows_channel_idx on public.shows (channel_id);
create index if not exists shows_viewers_idx on public.shows (avg_viewers_m desc);
create index if not exists shows_genre_idx on public.shows (genre);
create index if not exists campaigns_advertiser_idx on public.campaigns (advertiser_id);
create index if not exists campaigns_quarter_idx on public.campaigns (quarter);
create index if not exists wire_stories_show_idx on public.wire_stories (show_id);
create index if not exists wire_stories_date_idx on public.wire_stories (date desc);

-- Convenience view: channel reach leaderboard.
create or replace view public.channel_reach_ranking as
  select id, name, weekly_reach_m, share_of_viewing_pct, ad_revenue_eur
  from public.channels order by weekly_reach_m desc;
