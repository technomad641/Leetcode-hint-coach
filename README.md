# LeetCode Hint Coach 📱

An iPhone-first study app built around a curated LeetCode/NeetCode problem list. It presents one problem at a time and reveals progressive hints without immediately exposing a solution.

## Current app

- 22 problems from the uploaded problem list.
- One-problem-at-a-time study flow.
- Three progressive hints per problem.
- Solved / review / skip state stored locally on the iPhone.
- Progress dashboard and review queue.
- Direct links to each NeetCode problem.
- Installable on iPhone as a Home Screen web app (PWA).
- Offline app shell through a service worker.
- GitHub Pages deployment through GitHub Actions.

## Project roadmap

### Phase 1 — Live content pipeline

**Goal:** Move from a static `questions.json` catalog to a live system where the Google Doc is the source of truth, a backend maintains the problem catalog, and AI generates/stores progressive hints.

**Progress: 20% — MVP client is complete; backend/content pipeline is next.**

- [x] iPhone-first PWA and study UI
- [x] 22-problem initial catalog
- [x] Three progressive hints per problem
- [x] Solved / review / skip state
- [x] Local progress persistence keyed by problem URL
- [x] Review queue and progress dashboard
- [x] Service worker / offline app shell
- [x] GitHub Pages deployment
- [ ] Inspect and formalize the Google Doc source format
- [ ] Build Google Docs → problem extraction/sync service
- [ ] Add persistent backend database/catalog
- [ ] Preserve existing user progress when questions are added/changed
- [ ] Add AI hint generation and server-side hint storage
- [ ] Replace the PWA's static `questions.json` dependency with backend APIs
- [ ] End-to-end test: Google Doc → sync → database → AI hints → iPhone PWA

### Phase 2 — Interactive AI coaching

Turn static progressive hints into an adaptive coach that can understand the user's attempted approach and provide the smallest useful next hint.

- [ ] User submits an approach / partial solution
- [ ] AI evaluates the approach
- [ ] Detect where the user is stuck
- [ ] Generate a targeted next hint
- [ ] Track coaching/hint progression

### Phase 3 — Personalized study system

- [ ] Adaptive problem selection
- [ ] Spaced repetition
- [ ] Mistake-based review queue
- [ ] Daily study plan
- [ ] Progress and learning analytics

## Phase 1 architecture

```text
                    ┌──────────────────┐
                    │   Google Doc     │
                    │  Problem source  │
                    └────────┬─────────┘
                             │
                             │ Google Docs API
                             ▼
                    ┌──────────────────┐
                    │   Sync Service   │
                    │                  │
                    │ Extract URLs     │
                    │ Diff problems    │
                    │ Detect changes   │
                    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │     Database     │
                    │                  │
                    │ Problem          │
                    │ URL              │
                    │ Metadata         │
                    │ Hints            │
                    └────────┬─────────┘
                             │
                  ┌──────────┴──────────┐
                  ▼                     ▼
          ┌──────────────┐      ┌──────────────┐
          │ AI Hint      │      │ PWA / iPhone │
          │ Generator    │      │ Hint Coach   │
          └──────────────┘      └──────────────┘
```

### Important design decisions

1. **Google Doc is the source of truth for the problem list.**
2. **The problem URL is the stable identity.** Existing local progress must survive catalog synchronization.
3. **Hints are generated/stored server-side**, rather than generated on every hint request from the iPhone.
4. **No Google OAuth credentials or AI API secrets belong in the PWA.**
5. The first backend implementation should stay intentionally small; avoid unnecessary infrastructure until the end-to-end flow works.

### Target data model

```json
{
  "id": "longest-consecutive-sequence",
  "title": "Longest Consecutive Sequence",
  "url": "https://neetcode.io/problems/longest-consecutive-sequence/question",
  "date": "7/18",
  "hints": [
    "Conceptual direction",
    "Relevant technique or data structure",
    "Implementation-level guidance without full code"
  ],
  "hintVersion": 1
}
```

### Target data flow

```text
Google Doc
   ↓
Extract LeetCode/NeetCode URLs
   ↓
Normalize + deduplicate
   ↓
Diff against database by stable URL
   ↓
New/changed problems
   ↓
AI generates 3 progressive hints
   ↓
Store problem + hints
   ↓
PWA fetches current catalog
   ↓
User studies on iPhone
```

## Current Phase 1 handoff / context

This section is intentionally kept in the README so a future work session can resume without reconstructing today's discussion.

**Last planning session:** August 23, 2026

**Current state:** The client-side MVP exists and is functional. Phase 1 is now the priority.

**Immediate next task:** Inspect the user's Google Doc containing the LeetCode problem list and determine its exact structure before implementing the parser/sync service.

**What is needed from the user:**

1. Provide/connect the Google Doc currently used as the source of LeetCode problems.
2. Confirm that the existing Google Doc should remain the source of truth for the problem list.
3. Decide/confirm the backend hosting choice when implementation starts. AWS serverless (API Gateway + Lambda + DynamoDB) is the current recommendation, but this is not locked in.
4. Choose/confirm the AI provider/model for server-side hint generation when we reach that milestone.

**Do not do yet:**

- Do not redesign the existing PWA unnecessarily.
- Do not manually add a large number of new questions before the sync pipeline exists.
- Do not put Google OAuth credentials or AI API keys in the client.
- Do not remove URL-based local progress identity; synchronization must preserve existing progress.

**Definition of done for Phase 1:**

A new LeetCode/NeetCode URL added to the Google Doc can be discovered by the sync service, stored in the backend, receive three AI-generated progressive hints, and appear in the iPhone PWA without manually editing `questions.json` — while existing user progress remains intact.

## Run on iPhone

After GitHub Pages is enabled for this repository, open the deployed site in Safari on the iPhone and choose **Share → Add to Home Screen**.

## Architecture

The client is deliberately static today: HTML/CSS/JavaScript plus a JSON question catalog. This keeps the core study experience simple and lets progress stay on-device.

The Phase 1 goal is to evolve this into a static PWA backed by a small authenticated sync/API service. The long-term sync service should use the Google Docs API to:

1. Watch the configured Google Doc for changes.
2. Fetch the document when it changes.
3. Extract new/changed LeetCode URLs.
4. Diff them against the catalog.
5. Add newly discovered questions while preserving local progress by stable URL.
6. Generate/store progressive hints server-side.

Do not put Google OAuth credentials or API secrets in the iPhone/PWA client.
