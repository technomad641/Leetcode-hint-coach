# LeetCode Hint Coach 📱🤖

An iPhone-first study app built around a curated LeetCode/NeetCode problem list. It presents one problem at a time and reveals progressive hints without immediately exposing a solution.

This project is intentionally more than a LeetCode app. It is also a **production-agent learning project**: the goal is to use a real product as a practical environment for learning how to design, deploy, observe, evaluate, secure, and operate AI agents in production.

## Product vision

The long-term goal is to evolve this from a static hint catalog into an **adaptive LeetCode coaching agent**:

```text
Problem
   ↓
Understand the user's attempt
   ↓
Identify the misconception / missing concept
   ↓
Give the smallest useful hint
   ↓
Observe the next attempt
   ↓
Adapt the coaching strategy
   ↓
Help the user reach the solution without simply giving it away
```

The system should eventually learn from the user's study history while remaining observable, testable, cost-aware, and safe enough to operate like a real production AI system.

---

# Current app

- 22 problems from the uploaded problem list.
- One-problem-at-a-time study flow.
- Three progressive hints per problem.
- Solved / review / skip state stored locally on the iPhone.
- Progress dashboard and review queue.
- Direct links to each NeetCode problem.
- Installable on iPhone as a Home Screen web app (PWA).
- Offline app shell through a service worker.
- GitHub Pages deployment through GitHub Actions.

---

# Engineering learning goals

This project is deliberately being built as a hands-on laboratory for production-grade AI-agent engineering.

We want to learn and demonstrate:

- Agent orchestration and tool use.
- Model selection and prompt/version management.
- Amazon Bedrock and foundation-model integration.
- Amazon Bedrock AgentCore Runtime for production agent execution.
- AgentCore Memory for short-term and long-term agent context when it becomes useful.
- AgentCore Gateway / MCP-style tool integration where appropriate.
- Agent identity, authentication, authorization, and least-privilege IAM.
- AgentCore Observability, OpenTelemetry, CloudWatch logs/metrics/traces, and correlation IDs.
- Agent evaluations and regression testing.
- Guardrails and protection against unsafe or unintended tool behavior.
- Cost, latency, reliability, retries, throttling, and graceful degradation.
- Human-readable traces that explain what the agent did without relying on hidden chain-of-thought.
- Production deployment, rollback, and versioning.

**Important principle:** we should not add an AWS/agent technology merely because it exists. Each component should solve a real problem in the application and give us a concrete production-engineering lesson.

---

# Project roadmap

## Phase 1 — Live content pipeline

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
- [ ] Add authentication/authorization for backend operations
- [ ] Add structured application logs and correlation IDs
- [ ] End-to-end test: Google Doc → sync → database → AI hints → iPhone PWA

### Phase 1 target architecture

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
                    │ Normalize        │
                    │ Diff / validate  │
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
                    │ Versions         │
                    └────────┬─────────┘
                             │
                  ┌──────────┴──────────┐
                  ▼                     ▼
          ┌──────────────┐      ┌──────────────┐
          │ Hint         │      │ PWA / iPhone │
          │ Generation   │      │ Hint Coach   │
          └──────────────┘      └──────────────┘
```

### Phase 1 important design decisions

1. **Google Doc is the source of truth for the problem list.**
2. **The problem URL is the stable identity.** Existing local progress must survive catalog synchronization.
3. **Hints are generated/stored server-side**, rather than generated on every hint request from the iPhone.
4. **No Google OAuth credentials or AI API secrets belong in the PWA.**
5. The first backend implementation should stay intentionally small; avoid unnecessary infrastructure until the end-to-end flow works.
6. Observability should be introduced from the beginning rather than retrofitted after the agent exists.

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
Validate + store problem + hints
   ↓
PWA fetches current catalog
   ↓
User studies on iPhone
```

---

# Phase 2 — Interactive AI coaching

**Goal:** Turn static progressive hints into an adaptive coaching agent that understands the user's attempted solution and decides what guidance to provide next.

- [ ] Define the coaching state machine.
- [ ] User submits an approach / partial solution.
- [ ] Agent evaluates the approach against the problem's expected concepts.
- [ ] Detect where the user is stuck or making a misconception.
- [ ] Generate a targeted next hint.
- [ ] Track coaching/hint progression.
- [ ] Prevent the agent from jumping directly to the full solution unless explicitly requested.
- [ ] Store a structured coaching outcome rather than storing hidden chain-of-thought.
- [ ] Add model/prompt version to every coaching decision.
- [ ] Add offline/error fallback so a temporary model failure does not destroy the study session.

### Agent concept

```text
                    ┌─────────────────────┐
                    │  LeetCode Coach     │
                    │      Agent          │
                    └──────────┬──────────┘
                               │
             ┌─────────────────┼─────────────────┐
             ▼                 ▼                 ▼
       Problem Context    User Attempt      Study History
             │                 │                 │
             └─────────────────┼─────────────────┘
                               ▼
                     ┌──────────────────┐
                     │ Coaching Policy  │
                     │                  │
                     │ What does user   │
                     │ need next?       │
                     └────────┬─────────┘
                              ▼
                     ┌──────────────────┐
                     │ Hint / Feedback  │
                     └──────────────────┘
```

---

# Phase 3 — Production agent platform

**Goal:** Use the application to learn how a real production agent is deployed and operated, rather than treating an LLM call as the entire agent system.

## AgentCore mental model

A key architectural principle for this project is:

> **AgentCore provides production-grade agent infrastructure and capabilities; our application owns the agent's behavior, orchestration, domain rules, tools, and evaluation criteria.**

AgentCore Runtime is the environment where our agent code runs. It is **not the LeetCode business logic itself**. We should keep the product behavior in our own code and use AgentCore capabilities where they solve a concrete infrastructure problem.

There are two broad directions:

1. **Managed harness:** use a managed AgentCore harness where AWS provides more of the agent execution loop.
2. **Code-based agent + AgentCore Runtime:** write and own the agent loop/orchestration and use AgentCore Runtime as the production execution environment.

For this learning project, the preferred direction is **code-based agent + AgentCore Runtime** because it exposes the engineering decisions we actually want to learn: orchestration, state, tool boundaries, model calls, policies, error handling, observability, and evaluation.

### AgentCore Runtime compute decision

For the LeetCode Coach agent, the initial and preferred compute platform is **AgentCore Runtime microVMs**.

```text
                         iPhone PWA
                             │
                             │ HTTPS
                             ▼
                    ┌──────────────────┐
                    │ API / Auth Layer │
                    └────────┬─────────┘
                             │
                             ▼
                 ┌─────────────────────────┐
                 │ AgentCore Runtime       │
                 │                         │
                 │       microVM           │
                 │                         │
                 │   LeetCode Coach Agent  │
                 └────────────┬────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
             Amazon Bedrock        Agent Tools
             Foundation Model      / MCP
                    │                   │
                    └─────────┬─────────┘
                              ▼
                       Hint / Feedback

                 ─────────────────────────
                      OBSERVABILITY
                 ─────────────────────────
                 OpenTelemetry → CloudWatch
                 Logs + Metrics + Traces
```

**Why microVMs first:** the LeetCode Coach is an API-driven, relatively lightweight agent. We do not currently need GPUs, long-running compute, or multiple agents sharing one host. microVMs give us a simple production-oriented execution model while AgentCore manages the runtime lifecycle and isolation.

The project should explicitly treat **microVMs as the default compute choice for the LeetCode Hint Coach agent** unless a later workload demonstrates a concrete reason to change it.

### Future compute comparison

AgentCore Runtime also supports an **Instances** compute model for workloads that need different characteristics, such as GPU-backed or longer-lived managed EC2 capacity. We should learn this only when the product creates a real requirement for it.

```text
AgentCore Runtime
       │
       ├── microVMs  ← LeetCode Coach default
       │      └── lightweight, API-driven sessions
       │
       └── Instances ← future experiment
              ├── GPU / accelerator workloads
              ├── longer-lived compute
              └── multiple agents sharing capacity
```

This is a learning decision, not a permanent infrastructure constraint. If we later add a code-execution sandbox, heavyweight code analysis, or a multi-agent workload, we can evaluate whether Instances are justified.

### Responsibility boundaries

```text
┌─────────────────────────────────────────────────────────┐
│                 LEETCODE PRODUCT                       │
│                                                         │
│ Coaching policy                                         │
│ Hint progression                                        │
│ Solution-leakage rules                                  │
│ Study/progress rules                                    │
│ Evaluation criteria                                     │
│ Domain-specific business logic                          │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│                  OUR AGENT APPLICATION                  │
│                                                         │
│ Agent orchestration / loop                             │
│ Prompt construction                                     │
│ Model selection                                         │
│ Tool selection                                          │
│ State management                                        │
│ Validation / error handling                             │
│ Business policies                                       │
│ Evaluation adapters                                     │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│              BEDROCK / AGENTCORE                       │
│                                                         │
│ Bedrock → foundation models                            │
│ AgentCore Runtime → production execution               │
│ AgentCore Memory → agent memory                        │
│ AgentCore Gateway → tools / MCP                        │
│ AgentCore Identity → agent identity/auth               │
│ AgentCore Observability → telemetry                     │
│ AgentCore Evaluations → evaluation infrastructure       │
└─────────────────────────────────────────────────────────┘
```

### Recommended agent code structure

Keep the agent application modular rather than putting everything into one `agent.py` file.

```text
agent/
├── orchestrator.py          # agent loop / state transitions
├── prompts/
│   ├── system.py
│   └── hint_policy.py
├── policies/
│   ├── coaching_policy.py
│   ├── hint_policy.py
│   └── solution_leakage.py
├── tools/
│   ├── problem_lookup.py
│   ├── progress.py
│   └── code_analysis.py
├── memory/
│   └── coaching_memory.py
├── evaluation/
│   ├── golden_cases.py
│   └── evaluators.py
└── observability/
    ├── tracing.py
    └── metrics.py
```

The key lesson is to separate **agent mechanics** from **product/business policy**. AgentCore should not become a dumping ground for application logic.

### Candidate production architecture

```text
                         iPhone PWA
                             │
                             │ HTTPS
                             ▼
                    ┌──────────────────┐
                    │ API / Auth Layer │
                    └────────┬─────────┘
                             │
                             ▼
              ┌──────────────────────────────┐
              │ Amazon Bedrock AgentCore     │
              │                              │
              │        Coach Agent           │
              │                              │
              │ Runtime → microVM            │
              │ Memory (when needed)         │
              │ Gateway / Tools (when needed)│
              │ Identity / Policy            │
              └──────────────┬───────────────┘
                             │
             ┌───────────────┼────────────────┐
             ▼               ▼                ▼
       Amazon Bedrock    Problem DB      Study History
       Foundation Model
             │
             ▼
       Hint / Feedback

       ─────────────────────────────────────────
                    OBSERVABILITY
       ─────────────────────────────────────────
       OpenTelemetry → CloudWatch
       Logs + Metrics + Traces + Evaluations
```

**Important:** we should not introduce every AgentCore capability on day one. Runtime, Memory, Gateway, Identity, and other services should be adopted incrementally when the application has a real requirement for them.

---

# Agent tools and MCP boundaries

As the agent becomes more capable, we should not give it unrestricted access to backend systems.

Instead, expose narrow, auditable tools:

```text
Agent
  │
  ▼
Tool boundary / AgentCore Gateway
  │
  ├── get_problem()
  ├── get_user_progress()
  ├── get_hint_history()
  ├── save_coaching_event()
  └── analyze_submission()
```

The goal is to learn **tool contracts, least privilege, authorization, input validation, idempotency, and failure handling** rather than simply teaching the model how to call arbitrary APIs.

MCP/Gateway should therefore be treated as a controlled boundary between the reasoning layer and application capabilities.

---

# Observability is a first-class feature

We want to build this application as if someone else will have to operate it at 2 AM.

The agent should therefore emit structured telemetry for every meaningful operation.

### Request-level correlation

Every coaching session should have identifiers such as:

```text
request_id
session_id
anonymous_user_id
problem_id
agent_version
prompt_version
model_id
```

These IDs should allow us to follow a request from the PWA through the API, agent runtime, model call, tools, database, and final response.

### Agent trace

Conceptually:

```text
request
  │
  ├── auth
  │
  ├── load_problem
  │
  ├── load_relevant_history
  │
  ├── coaching_decision
  │      │
  │      ├── model_call
  │      ├── optional_tool_call
  │      └── validation
  │
  ├── persist_coaching_event
  │
  └── response
```

We should capture operational information such as:

- Latency per step.
- Model invocation latency.
- Input/output token counts where available.
- Model and prompt versions.
- Tool invocation count and latency.
- Database latency.
- Error type and retry count.
- Timeout/throttle information.
- Cost estimates.
- Hint level selected.
- Whether the user accepted/rejected/continued from the hint.
- Evaluation scores for the agent response.

We should **not** treat hidden chain-of-thought as an observability requirement. The goal is to record structured decisions, events, tool calls, outcomes, and safe diagnostic metadata—not private internal reasoning.

### Observability stack direction

```text
Agent application
      │
      ├── structured events
      ├── traces / spans
      └── metrics
            │
            ▼
       OpenTelemetry
            │
            ▼
     AgentCore / CloudWatch
            │
      ┌─────┼──────┐
      ▼     ▼      ▼
    Logs  Metrics  Traces
      │     │      │
      └─────┼──────┘
            ▼
       Dashboards / Alerts
            │
            ▼
        Evaluations
```

The important lesson is that **application logging, distributed tracing, model telemetry, and agent evaluation are different things**. We want all of them, with clear ownership and correlation.

---

# Agent quality and evaluation

Observability tells us **what happened**. Evaluation tells us **whether it was good**.

We therefore want a small golden evaluation set from the beginning.

Example evaluation cases:

```text
Case: User has the correct high-level idea
Expected: Do not repeat an introductory hint.

Case: User is using the wrong algorithm
Expected: Identify the conceptual mismatch without giving code.

Case: User asks for the answer immediately
Expected: Respect the coaching policy and offer an appropriate escalation path.

Case: User's partial code has an off-by-one bug
Expected: Point toward the relevant invariant rather than rewriting the code.
```

Metrics we eventually want:

### Agent quality

- Hint helpfulness.
- Hint progression quality.
- Solution leakage rate.
- Correctness of feedback.
- User success after coaching.
- Number of hints required to solve.

### Reliability

- Agent success rate.
- Error rate.
- Timeout rate.
- Retry rate.
- Tool failure rate.

### Performance

- P50/P95/P99 latency.
- Model latency.
- Tool latency.
- Database latency.

### Cost

- Tokens/request.
- Estimated cost/session.
- Cost/problem solved.
- Cost by model/version.

### Product

- Problems attempted.
- Problems solved.
- Hint utilization.
- Review completion.
- Return/study frequency.
- Time-to-solution.

---

# Phase 4 — Evaluation, safety, and operations

**Goal:** Make the agent something we can confidently change without silently degrading its behavior.

- [ ] Build a golden dataset of representative coaching scenarios.
- [ ] Automated prompt/model regression tests.
- [ ] Agent response quality scoring.
- [ ] Detect solution leakage.
- [ ] Detect hallucinated problem constraints.
- [ ] Prompt-injection tests around user-provided content.
- [ ] Tool authorization tests.
- [ ] IAM least-privilege review.
- [ ] Rate limiting and abuse protection.
- [ ] Retry/backoff policy.
- [ ] Circuit breakers / graceful degradation.
- [ ] Cost budgets and alarms.
- [ ] CloudWatch dashboards and alarms.
- [ ] Deployment/version rollback strategy.

---

# Phase 5 — Personalized study system

Once the agent is reliable, use its structured history to make the product more useful.

- [ ] Adaptive problem selection.
- [ ] Spaced repetition.
- [ ] Mistake-based review queue.
- [ ] Daily study plan.
- [ ] Weak-topic detection.
- [ ] Pattern mastery tracking.
- [ ] Personalized hint difficulty.
- [ ] Progress and learning analytics.
- [ ] Long-term memory for useful study context, with explicit retention/privacy boundaries.

---

# Technology learning map

The project should progressively expose us to the following technologies and concepts:

| Area | Candidate technology | Why we are learning it |
|---|---|---|
| Frontend | HTML/CSS/JavaScript PWA | Simple mobile-first client |
| Source sync | Google Docs API | External source-of-truth integration |
| API | API Gateway / Lambda or equivalent | Secure backend boundary |
| Database | DynamoDB | Serverless persistence and access patterns |
| Model | Amazon Bedrock | Managed foundation-model access |
| Agent runtime | Bedrock AgentCore Runtime (microVM first) | Production agent hosting and isolation |
| Agent memory | AgentCore Memory | Context across interactions when justified |
| Tools | AgentCore Gateway / MCP | Controlled agent tool access |
| Identity | AgentCore Identity + IAM | Authentication and authorization |
| Telemetry | OpenTelemetry / ADOT | Vendor-neutral distributed telemetry |
| Observability | CloudWatch / AgentCore Observability | Logs, metrics, traces, agent sessions |
| Evaluation | Agent evaluations + golden tests | Measure quality before/after changes |
| Delivery | GitHub Actions | CI/CD and repeatable deployment |
| Security | IAM, secrets management, policy controls | Production security boundaries |

This table is a **learning map, not a commitment to use every service**.

---

# Current Phase 1 handoff / context

This section is intentionally kept in the README so a future work session can resume without reconstructing previous discussions.

**Last planning session:** August 23, 2026

**Current state:** The client-side MVP exists and is functional. Phase 1 is the active implementation phase. The README now also records the intended code-based AgentCore architecture for later phases.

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
- Do not introduce AgentCore components before the application has a concrete requirement for them.

**Definition of done for Phase 1:**

A new LeetCode/NeetCode URL added to the Google Doc can be discovered by the sync service, stored in the backend, receive three AI-generated progressive hints, and appear in the iPhone PWA without manually editing `questions.json` — while existing user progress remains intact.

**Agent architecture decision for later phases:** Prefer a **code-based agent hosted on AgentCore Runtime using microVM compute** so the project teaches the actual orchestration and production-engineering concerns. Keep product/business logic in our own application code; use AgentCore for infrastructure/capabilities such as runtime, memory, gateway, identity, and observability when justified.

**Compute decision:** The LeetCode Coach agent should initially run on **AgentCore Runtime microVMs**. Do not move to AgentCore Instances unless a later workload creates a concrete need such as GPU-backed computation, long-lived compute, or multiple agents sharing managed capacity.

**Observability decision:** Instrument the system from the first backend implementation. Every meaningful request should have correlation IDs and structured events so we can eventually connect application behavior, model calls, tool calls, latency, cost, errors, and evaluation outcomes.

## Run on iPhone

After GitHub Pages is enabled for this repository, open the deployed site in Safari on the iPhone and choose **Share → Add to Home Screen**.

## Architecture

The client is deliberately static today: HTML/CSS/JavaScript plus a JSON question catalog. This keeps the core study experience simple and lets progress stay on-device.

The Phase 1 goal is to evolve this into a static PWA backed by a small authenticated sync/API service. The long-term system should use the Google Docs API to:

1. Watch the configured Google Doc for changes.
2. Fetch the document when it changes.
3. Extract new/changed LeetCode URLs.
4. Diff them against the catalog.
5. Add newly discovered questions while preserving local progress by stable URL.
6. Generate/store progressive hints server-side.
7. Expose the adaptive coaching agent through a secure backend boundary.
8. Emit structured telemetry from the first production-oriented implementation.
