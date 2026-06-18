---
name: digest
description: Compile the morning headline pack / wire digest from the database for Redaktion.
---

# Headline pack / wire digest

Use when the Redaktion persona needs a roundup of the day's top wire stories.

## Steps

1. Query `wire_stories` ordered by `relevance_score desc`, recent `ingested_at`.
2. Run a consistency-check: cross-reference `news` and prior coverage for contradictions; flag any.
3. Structure items: headline, summary, relevance, topic, source, sourceRumorId (= wire_stories.id).
   Adapt the strongest items per platform (linear / Joyn web / 9:16 social).
4. Call `save_digest` with title, periodLabel, intro, and items array.

## Style

Brief, scannable bullets. Lead with highest-relevance stories. Surface consistency flags explicitly —
never bury a contradiction with earlier published coverage.
