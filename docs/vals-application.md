# Vals AI Fellowship Application: HarnessMark

Draft answers. Numbers are from the coding pilot run on 2026-06-05. Edit to fit
the form's field lengths.

## One-line pitch

HarnessMark measures scaffold sensitivity: how much a model's measured
performance and ranking change when the surrounding agent harness changes,
while the tasks and scoring stay fixed.

## Proposed benchmark

I am building HarnessMark, a benchmark for measuring scaffold sensitivity in
frontier AI agents. It evaluates the same models on the same tasks under
multiple harness variants, then measures how scores, rankings, cost, latency,
and failure modes change.

The core question is whether model rankings stay stable when the harness around
the model changes. In a deployed system the model is rarely a raw completion
endpoint. It sits inside prompts, planners, tool interfaces, retry loops, and
budget limits. HarnessMark treats those scaffolds as first-class experimental
variables instead of fixed assumptions.

## Motivation

Public leaderboards report a single score per model, as if performance were a
property of the model alone. Deployed agents do not work that way. A model that
looks best under a direct single call may not be best under planning, tool use,
or retries, and a model that looks weak may improve sharply with the right
scaffold. If rankings move under realistic harnesses, then a leaderboard that
hides the harness is reporting an artifact of one scaffold choice, not a
deployment-relevant fact. HarnessMark exists to measure when that happens.

## The pilot

Before the fellowship I built a working coding-agent pilot end to end.

- 20 software-engineering tasks: bug fixes, security audits, legacy refactors,
  concurrency, tool and API reasoning, system design, and strict
  instruction-following. Each task carries a rubric, an expected-behavior
  description, and an allowlist of failure-mode tags so failures aggregate
  cleanly. Tasks are written to contain a specific hidden trap rather than to
  be trivia.
- 3 models through one OpenRouter key: Claude Opus 4.8, GPT-5, and Qwen3 Coder
  (one frontier, one alternative frontier, one open-weight).
- 3 harnesses: a direct baseline, a plan-then-answer harness, and a
  critique-and-retry harness.
- A neutral judge, gemini-3.1-pro-preview, chosen because it shares no vendor
  with any candidate, which limits self-preference bias.

The runner executes the full model by harness by task matrix, scores each
attempt against its rubric, records token cost and latency, and writes raw runs,
aggregates, and a report. The full run was 180 attempts, of which 179 scored and
1 was excluded as an infrastructure error. Total candidate model cost was about
8.26 dollars.

## What the pilot found

The honest result has three parts.

First, the two frontier models are statistically indistinguishable on this task
set. GPT-5 finished at 9.85 harness-adjusted and Claude Opus 4.8 at 9.81. Paired
across the 20 tasks, their mean difference is 0.04 with a 95% interval of
[-0.15, 0.07], and they tie outright on most tasks. The two ranking flips they
produce across harnesses ride on sub-0.1-point gaps and are within noise. I
report them as noise rather than dressing them up as a finding.

Second, the open model is cleanly separated. Both frontier models beat Qwen3
Coder by roughly 1.5 points with intervals that exclude zero, winning 14 of 20
tasks to zero or one. The open model is also the most scaffold-sensitive of the
three, with the widest score spread across harnesses.

Third, and most useful for a science-of-evals program, the benchmark caught its
own mistake. An earlier run scored two truncated GPT-5 responses as zero. GPT-5
is reasoning-heavy, and a tight token budget cut its answer to empty before any
text was emitted. Those two false zeros manufactured four ranking flips that
looked like a clean finding. The fix was to treat an empty or truncated response
as an infrastructure error, retry it once with a larger budget, and exclude it
if it stays empty, rather than ever scoring it as a capability of zero. After the
fix the four flips disappeared. The benchmark's first job is to not fool itself,
and this is a worked example of it doing so.

A smaller behavioral finding: all three models, including both frontier models,
mishandle the webhook task in the same way, processing synchronously before
acknowledging. Shared blind spots like this are exactly what a harness-aware
benchmark surfaces.

## What I would build during the fellowship

The pilot is deliberately small and honest about its limits. With Vals
infrastructure and mentorship I would grow it into a stronger benchmark by:

- expanding the task set and raising difficulty, since frontier models saturate
  several current tasks and a harder set is needed to separate them
- adding harness families that use real tool execution instead of the pilot's
  self-review stand-in for the retry harness
- adding a second and third judge to measure inter-judge agreement and reduce
  single-judge bias, rather than relying on one model
- improving test-based scoring where tasks support deterministic checks
- auditing logs for reward hacking, invalid tests, and qualitative behavior
  changes across harnesses
- publishing a methodology report on when rankings are stable and when they are
  scaffold-dependent, with guidance for how leaderboards should disclose harness
  assumptions

## Why Vals

The project sits directly in science-of-evals work: construct validity,
divergence between leaderboard numbers and real deployments, agentic evaluation,
log analysis, and measurement reliability. It does not need Vals to fund a
dashboard. It asks Vals to support a concrete measurement program that already
has a working implementation, a real pilot, and a demonstrated instinct for
separating signal from artifact.

## Links

- Live leaderboard: /evals (HarnessMark coding pilot)
- Methodology: judge-llm/harnessmark/methodology.md
- Report: judge-llm/harnessmark/results/reports/coding-pilot-report.md
- Visual: motionAI-base HarnessMark composition
