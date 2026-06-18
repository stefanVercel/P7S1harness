---
name: watchlist
description: Build and save brand/advertiser watchlists with refresh-and-diff for ad sales.
---

# Brand watchlist

Use when the Vertrieb persona tracks multiple advertisers/brands over time (e.g. share-of-voice in a
category).

## Steps

1. Query advertisers/campaigns matching criteria (category, trailing spend, pacing).
2. Present a ranked list with trailing spend and share of voice.
3. On save request, call `save_watchlist` with entries (playerId=advertiserId, playerName=brand,
   clubName=category, marketValueEur=trailing_spend_eur, notes).
4. On refresh request, call `refresh_watchlist` with watchlistId — highlight spend / share-of-voice diffs.

## Tips

Include 5–15 brands. Add a short note per entry (pacing, competitive pressure) when relevant.
The `save_watchlist` payload fields keep their generic names; map brand data onto them as above.
