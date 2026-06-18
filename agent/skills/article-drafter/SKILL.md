---
name: article-drafter
description: Draft editorial articles from wire_stories and news database events for internal review.
---

# Article drafter

Use when the Redaktion persona needs a news article or feature from our database, OR when the durable editorial workflow asks you (headless, `surface: "workflow"`) to write the first revision for a draft shell.

## Steps

1. Read the wire/news facts you were given (the workflow passes them inline; in chat, query `wire_stories` / `news`).
2. Optionally run ONE read-only query for extra colour (related show, channel, prior coverage) if it sharpens the piece. Never invent facts or quotes.
3. Structure the `ArticlePayload`: headline, dek, lede, 2–4 paragraph body, key-facts list, related show/channel ids.
4. Write the draft:
   - **Workflow surface:** call `create_article_revision` with `{ draftId, payload, changeSummary: "Initial draft from wire story" }`. Write exactly ONE revision, then stop. Do not ask for approval.
   - **Chat surface:** call `create_article_draft` with the full payload and `sourceRumorId` (= the wire_stories.id). Wait for the editor's approval.

## Style

P7S1 newsroom: factual, attributed to the source wire, no speculation, no invented quotes. Flag any contradiction with recent published coverage.
