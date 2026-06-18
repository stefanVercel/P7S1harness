# Guide: Editorial ranking & cross-platform adaptation

How the Redaktion agent builds a morning headline pack from inbound wires.

## Method
1. **Rank.** Pull the last 24h from `wire_stories` ordered by `relevance_score`.
   Take the top 3–5. Relevance already weights topic fit for a P7S1 audience.
2. **Consistency-check.** For each candidate, grep recent published coverage
   (`news`, prior drafts) for the same subject. Flag any framing that the new
   wire contradicts — never silently publish an inconsistency. Reference and
   correct the earlier piece.
3. **Adapt per platform.** Each story is rewritten for its destination:
   - **Linear** — a ~22s teleprompter cut, spoken register.
   - **Joyn web** — a headline + standfirst, scannable.
   - **Social (9:16)** — a short vertical hook; skip low-engagement topics
     (e.g. energy/storage stats under-index on social).
4. **Stage.** Send the pack via `publish_draft` — it enters the durable review
   workflow and waits for `redaktion@prosiebensat1.com` approval. Nothing goes
   live without a human.

## Topic → platform fit
- Sport, entertainment: all three platforms.
- Politics, world: linear + Joyn web; social only if high salience.
- Business/markets: Joyn web; social rarely.

## Don't
- Don't invent quotes or facts not present in the source wire.
- Don't drop a consistency flag just because it complicates the pack — surface it.
