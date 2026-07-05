---
title: "Kimi K2.6 vs GLM-5.1: I ran both for hours so you don't have to"
description: "Two open weight Chinese frontier models, two weeks apart, both claiming SOTA on agentic coding. Five real tasks via OpenCode, one verdict."
date: "2026-04-27"
---

If you've been around the channel, you saw me run Kimi K2.6 against Claude Opus 4.7 last week. Kimi held its own. Opus still won, but K2.6 made it a fight, which a year ago would have been unthinkable for an open weight model.

So when GLM-5.1 dropped two weeks before K2.6 with that flashy "tops SWE-Bench Pro, beats GPT-5.4 and Opus 4.6" headline, the question wrote itself. Which open weight king is actually king?

I went in expecting a close fight. Up front: I think GLM might have been nerfed, or something happened on serving. It didn't perform anywhere near where the benchmarks suggested it should. Read on, see the receipts, draw your own conclusions.

<figure>
<svg viewBox="0 0 800 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kimi K2.6 vs GLM-5.1 matchup card">
  <defs>
    <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0a0a0a"/>
      <stop offset="100%" stop-color="#1a1410"/>
    </linearGradient>
    <linearGradient id="goldA" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f4c557"/>
      <stop offset="100%" stop-color="#c8932f"/>
    </linearGradient>
  </defs>
  <rect width="800" height="280" fill="url(#bg1)" rx="8"/>
  <g transform="translate(80,60)">
    <text x="0" y="0" fill="#f4c557" font-family="Georgia, serif" font-size="14" font-style="italic" letter-spacing="2">CHALLENGER</text>
    <text x="0" y="42" fill="#fff" font-family="Georgia, serif" font-size="36" font-weight="bold">Kimi K2.6</text>
    <text x="0" y="70" fill="#888" font-family="ui-monospace, monospace" font-size="12">Moonshot AI · 1T MoE · Apr 20, 2026</text>
    <text x="0" y="120" fill="#ddd" font-family="ui-monospace, monospace" font-size="11">256K context</text>
    <text x="0" y="138" fill="#ddd" font-family="ui-monospace, monospace" font-size="11">$0.95 / $4.00 per 1M tok</text>
    <text x="0" y="156" fill="#ddd" font-family="ui-monospace, monospace" font-size="11">SWE-Bench Pro: 58.6</text>
  </g>
  <g transform="translate(400,140)">
    <circle r="38" fill="none" stroke="url(#goldA)" stroke-width="2"/>
    <text x="0" y="8" fill="url(#goldA)" font-family="Georgia, serif" font-size="28" font-weight="bold" text-anchor="middle">VS</text>
  </g>
  <g transform="translate(720,60)">
    <text x="0" y="0" fill="#f4c557" font-family="Georgia, serif" font-size="14" font-style="italic" letter-spacing="2" text-anchor="end">CHALLENGER</text>
    <text x="0" y="42" fill="#fff" font-family="Georgia, serif" font-size="36" font-weight="bold" text-anchor="end">GLM-5.1</text>
    <text x="0" y="70" fill="#888" font-family="ui-monospace, monospace" font-size="12" text-anchor="end">Z.ai · 744B MoE · Apr 7, 2026</text>
    <text x="0" y="120" fill="#ddd" font-family="ui-monospace, monospace" font-size="11" text-anchor="end">200K context</text>
    <text x="0" y="138" fill="#ddd" font-family="ui-monospace, monospace" font-size="11" text-anchor="end">$1.40 / $4.40 per 1M tok</text>
    <text x="0" y="156" fill="#ddd" font-family="ui-monospace, monospace" font-size="11" text-anchor="end">SWE-Bench Pro: 58.4</text>
  </g>
  <line x1="80" y1="240" x2="720" y2="240" stroke="#2a1f17" stroke-width="1"/>
  <text x="400" y="262" fill="#666" font-family="Georgia, serif" font-style="italic" font-size="12" text-anchor="middle">5 prompts · OpenCode harness · one shot</text>
</svg>
</figure>

## The setup

- **Harness:** OpenCode, the same harness I use day to day.
- **Format:** One shot. No rerolls. What you get is what you get.
- **Tests:** 5 prompts picked to stress different muscles. Physics, design fidelity, complex UI, motion graphics, layout reproduction.
- **Spoiler:** I tried to run more tests. OpenCode + OpenRouter just refused to play nice with GLM for some of them. We work with what we got.

A note on cost and speed before we dive in. GLM was consistently faster and cheaper per run than Kimi. That's worth saying out loud. **If GLM had won on quality, cost per quality would have been a slam dunk.** It didn't. That matters too.

## 01. Particle fluid simulation

**The prompt.** Build a particle based fluid simulation with controls for gravity, viscosity, attract/repel, and edge containment. Should feel like fluid, not like dots flying around.

This is a physics test. Looks easy. Isn't. Getting particles to behave like a fluid means the model has to think about velocity damping, neighbor interactions, and how forces compose without going unstable.

**Kimi.** ~5 minutes to generate. The simulation works. Gravity responds when I crank it up, particles fall harder. Pull it down, they float. Attract pulls them in. Repel pushes them out. Not as polished as Opus's version (I tested that earlier) but it *works as advertised*.

**GLM.** ~1 minute to generate. Faster, cheaper. But the particles lose their minds. Gravity barely registers. Attract and repel basically don't function. Viscosity is the only control where you can sort of see something happening at the edges. It isn't a fluid. It's chaos with a UI strapped on.

> I genuinely sat there toggling GLM's gravity slider from -10 to +10 wondering if it was wired to anything at all. The slider moved. Nothing changed on screen. That was the moment I started getting suspicious that something was off with this model today.

<figure>
<svg viewBox="0 0 800 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Test 1 result: Kimi wins fluid simulation">
  <rect width="800" height="140" fill="#0a0a0a" rx="8"/>
  <text x="40" y="40" fill="#666" font-family="ui-monospace, monospace" font-size="12" letter-spacing="2">TEST 01 / FLUID SIMULATION</text>
  <text x="40" y="80" fill="#fff" font-family="Georgia, serif" font-size="28">Kimi: working physics</text>
  <text x="40" y="108" fill="#666" font-family="Georgia, serif" font-size="18" font-style="italic">GLM: chaos</text>
  <g transform="translate(680,70)">
    <rect x="-50" y="-25" width="100" height="50" fill="#f4c557" rx="4"/>
    <text x="0" y="6" fill="#0a0a0a" font-family="Georgia, serif" font-size="20" font-weight="bold" text-anchor="middle">KIMI</text>
  </g>
</svg>
</figure>

**Round 1: Kimi.**

## 02. NASA style solar system mission control

**The prompt.** Build a NASA style mission control UI for a solar system. Click planets to see orbital parameters, classification, equatorial radius. Should feel like real software, not a tutorial.

I'd run this one before in the Opus comparison, so I had a strong reference point.

**Kimi.** 11 minutes. Slower than I'd like. But the result, *chef's kiss*. The planets had **texture**. Earth looked like Earth. Mercury looked like Mercury. Venus had that yellowish atmospheric haze. You could click any planet, get the orbital period (Earth ≈ 365 days, accurate), classification, physical properties. Dismiss the panel, fly back, click another. It felt like software.

**GLM.** 1 minute. Lightning fast. But the planets were *literally just colored dots*. Earth was a blue dot. Mars was a red dot. That's it. No texture, no atmosphere, no character. The planets also moved so fast around the sun that clicking on them was basically an aim trainer. Orbital data was there if you could catch one, but the experience felt unfinished in a way that 1 minute of generation time explains.

Kimi's Earth had visible continents. Not photorealistic, but you could see the *idea* of land masses on a sphere. GLM's Earth was a blue circle. That contrast is the whole story of this round. Both models had the same instructions. One reached for richness. The other shipped the minimum viable globe.

<figure>
<svg viewBox="0 0 800 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Test 2 result: Kimi's textured Earth vs GLM's blue dot">
  <defs>
    <radialGradient id="earth" cx="0.4" cy="0.4">
      <stop offset="0%" stop-color="#5ba3d4"/>
      <stop offset="50%" stop-color="#2a6b9c"/>
      <stop offset="100%" stop-color="#0d3454"/>
    </radialGradient>
    <radialGradient id="dot" cx="0.5" cy="0.5">
      <stop offset="0%" stop-color="#3a6b9c"/>
      <stop offset="100%" stop-color="#1a4566"/>
    </radialGradient>
  </defs>
  <rect width="800" height="200" fill="#0a0a0a" rx="8"/>
  <text x="40" y="35" fill="#666" font-family="ui-monospace, monospace" font-size="12" letter-spacing="2">TEST 02 / SOLAR SYSTEM</text>
  <g transform="translate(160,110)">
    <circle r="42" fill="url(#earth)"/>
    <path d="M -20,-15 Q -10,-25 5,-18 Q 15,-10 10,5 Q 0,10 -15,2 Z" fill="#3d6b3d" opacity="0.85"/>
    <path d="M 8,8 Q 18,5 22,15 Q 18,22 10,20 Z" fill="#3d6b3d" opacity="0.8"/>
    <path d="M -25,10 Q -20,20 -10,18 Z" fill="#3d6b3d" opacity="0.75"/>
    <text x="0" y="70" fill="#fff" font-family="Georgia, serif" font-size="16" text-anchor="middle">Kimi's Earth</text>
    <text x="0" y="88" fill="#888" font-family="Georgia, serif" font-style="italic" font-size="12" text-anchor="middle">has continents</text>
  </g>
  <g transform="translate(440,110)">
    <circle r="42" fill="url(#dot)"/>
    <text x="0" y="70" fill="#fff" font-family="Georgia, serif" font-size="16" text-anchor="middle">GLM's Earth</text>
    <text x="0" y="88" fill="#888" font-family="Georgia, serif" font-style="italic" font-size="12" text-anchor="middle">is a blue dot</text>
  </g>
  <g transform="translate(680,100)">
    <rect x="-50" y="-25" width="100" height="50" fill="#f4c557" rx="4"/>
    <text x="0" y="6" fill="#0a0a0a" font-family="Georgia, serif" font-size="20" font-weight="bold" text-anchor="middle">KIMI</text>
  </g>
</svg>
</figure>

**Round 2: Kimi.** Score: 2 to 0.

## 03. Dashboard from a Dribbble screenshot

**The prompt.** Pasted a complex dashboard UI from Dribbble. "Build this." No further guidance.

A layout fidelity test. Can the model look at a designed interface and reproduce its structure, hierarchy, and visual language in one shot?

**Kimi.** Got most of it right. Messed up one section, a chart area where the styling fell apart. Layout structure was correct, color palette was close, typography was decent. That one botched section dragged the result down because dashboards are supposed to feel *whole*.

**GLM.** Nailed the structure. The whole thing held together. No section blew up. It wasn't a perfect 1:1 of the Dribbble shot (neither model was) but **as a usable, functional dashboard, GLM's version shipped better**. With one more pass and a tighter prompt, you could deploy it.

Kimi might have won this with a reroll. We're not doing rerolls. That's the deal. One shot, what you get is what you get. GLM showed up clean on the first try and that wins the round.

<figure>
<svg viewBox="0 0 800 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Test 3 result: GLM wins dashboard reproduction">
  <rect width="800" height="140" fill="#0a0a0a" rx="8"/>
  <text x="40" y="40" fill="#666" font-family="ui-monospace, monospace" font-size="12" letter-spacing="2">TEST 03 / DASHBOARD REPRO</text>
  <text x="40" y="80" fill="#fff" font-family="Georgia, serif" font-size="28">GLM held it together</text>
  <text x="40" y="108" fill="#666" font-family="Georgia, serif" font-size="18" font-style="italic">Kimi broke one panel</text>
  <g transform="translate(680,70)">
    <rect x="-50" y="-25" width="100" height="50" fill="#f4c557" rx="4"/>
    <text x="0" y="6" fill="#0a0a0a" font-family="Georgia, serif" font-size="20" font-weight="bold" text-anchor="middle">GLM</text>
  </g>
</svg>
</figure>

**Round 3: GLM.** Score: 2 to 1.

## 04. Remotion component

**The prompt.** Build a Remotion component with a date duration display and a clean motion design.

I've said this before and I'll say it again: **Opus owns Remotion.** Open weight models all miss something with motion graphics. They land somewhere between passable and fine, but never quite "yes, ship that."

**Kimi and GLM.** The output was almost identical. Same date format approach. Same general design language. Same "looks fine but you wouldn't put it on a client deliverable" vibe. I could not pick a winner. Both showed the exact same blind spot.

For comparison, when I ran this with Opus 4.7, the output was visibly different. Different date format, different design philosophy, different visual rhythm. There's something open weight models converge on for motion design that I haven't fully figured out yet. Probably a training data thing. Remotion tutorials online tend to look the same, and these models likely learned from the same well.

Side observation worth its own video: I want to do a dedicated Remotion comparison across all the open weight models, Kimi vs GLM vs Qwen vs DeepSeek, to see if any of them break the convergence.

<figure>
<svg viewBox="0 0 800 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Test 4 result: tie on Remotion">
  <rect width="800" height="140" fill="#0a0a0a" rx="8"/>
  <text x="40" y="40" fill="#666" font-family="ui-monospace, monospace" font-size="12" letter-spacing="2">TEST 04 / REMOTION</text>
  <text x="40" y="80" fill="#fff" font-family="Georgia, serif" font-size="28">Same convergence, same miss</text>
  <text x="40" y="108" fill="#666" font-family="Georgia, serif" font-size="18" font-style="italic">Opus still owns this category</text>
  <g transform="translate(680,70)">
    <rect x="-50" y="-25" width="100" height="50" fill="none" stroke="#f4c557" stroke-width="2" rx="4"/>
    <text x="0" y="6" fill="#f4c557" font-family="Georgia, serif" font-size="20" font-weight="bold" text-anchor="middle">TIE</text>
  </g>
</svg>
</figure>

**Round 4: Tie.** Score: 2 to 1, one tie.

## 05. Pathfinding maze visualizer

**The prompt.** Build a maze with a pathfinder. Click "race" and watch a dot navigate to its goal. If no path exists, say so.

**Kimi.** Built it. Maze worked, pathfinding worked, race button worked, "no path" message displayed correctly when I blocked all routes. Functional, complete, ships.

**GLM.** I could not get this test through. OpenCode + OpenRouter kept failing for hours when I tried to run GLM on this prompt. I don't know if it was a routing issue, a rate limit, or something specific to the model serving. After multiple retries across hours, it never completed. **That's a result in itself.** When you're shipping, "the model doesn't run reliably through my harness" is a real strike, even if it isn't the model's fault directly.

I gave GLM the benefit of the doubt on the other tests. Kimi shipped this one. GLM didn't.

<figure>
<svg viewBox="0 0 800 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Test 5 result: Kimi shipped the pathfinder">
  <rect width="800" height="140" fill="#0a0a0a" rx="8"/>
  <text x="40" y="40" fill="#666" font-family="ui-monospace, monospace" font-size="12" letter-spacing="2">TEST 05 / PATHFINDER</text>
  <text x="40" y="80" fill="#fff" font-family="Georgia, serif" font-size="28">Kimi shipped, GLM never ran</text>
  <text x="40" y="108" fill="#666" font-family="Georgia, serif" font-size="18" font-style="italic">harness reliability counts</text>
  <g transform="translate(680,70)">
    <rect x="-50" y="-25" width="100" height="50" fill="#f4c557" rx="4"/>
    <text x="0" y="6" fill="#0a0a0a" font-family="Georgia, serif" font-size="20" font-weight="bold" text-anchor="middle">KIMI</text>
  </g>
</svg>
</figure>

**Round 5: Kimi.**

## The scoreboard

<figure>
<svg viewBox="0 0 800 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Final scorecard: Kimi 3, GLM 1, one tie">
  <defs>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0a0a0a"/>
      <stop offset="100%" stop-color="#1a1410"/>
    </linearGradient>
    <linearGradient id="goldB" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f4c557"/>
      <stop offset="100%" stop-color="#c8932f"/>
    </linearGradient>
  </defs>
  <rect width="800" height="380" fill="url(#bg2)" rx="8"/>
  <text x="400" y="46" fill="#f4c557" font-family="Georgia, serif" font-size="14" font-style="italic" letter-spacing="3" text-anchor="middle">FINAL SCORECARD</text>
  <text x="40" y="100" fill="#666" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2">ROUND</text>
  <text x="380" y="100" fill="#666" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2" text-anchor="middle">KIMI K2.6</text>
  <text x="580" y="100" fill="#666" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2" text-anchor="middle">GLM-5.1</text>
  <text x="760" y="100" fill="#666" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2" text-anchor="end">WINNER</text>
  <line x1="40" y1="115" x2="760" y2="115" stroke="#2a1f17"/>
  <text x="40" y="148" fill="#fff" font-family="Georgia, serif" font-size="16">01 · Fluid Simulation</text>
  <circle cx="380" cy="143" r="10" fill="url(#goldB)"/>
  <circle cx="580" cy="143" r="10" fill="none" stroke="#444"/>
  <text x="760" y="148" fill="#f4c557" font-family="Georgia, serif" font-size="14" font-weight="bold" text-anchor="end">KIMI</text>
  <text x="40" y="183" fill="#fff" font-family="Georgia, serif" font-size="16">02 · Solar System</text>
  <circle cx="380" cy="178" r="10" fill="url(#goldB)"/>
  <circle cx="580" cy="178" r="10" fill="none" stroke="#444"/>
  <text x="760" y="183" fill="#f4c557" font-family="Georgia, serif" font-size="14" font-weight="bold" text-anchor="end">KIMI</text>
  <text x="40" y="218" fill="#fff" font-family="Georgia, serif" font-size="16">03 · Dashboard Repro</text>
  <circle cx="380" cy="213" r="10" fill="none" stroke="#444"/>
  <circle cx="580" cy="213" r="10" fill="url(#goldB)"/>
  <text x="760" y="218" fill="#f4c557" font-family="Georgia, serif" font-size="14" font-weight="bold" text-anchor="end">GLM</text>
  <text x="40" y="253" fill="#fff" font-family="Georgia, serif" font-size="16">04 · Remotion</text>
  <circle cx="380" cy="248" r="10" fill="none" stroke="#888"/>
  <circle cx="580" cy="248" r="10" fill="none" stroke="#888"/>
  <text x="760" y="253" fill="#888" font-family="Georgia, serif" font-size="14" font-style="italic" text-anchor="end">TIE</text>
  <text x="40" y="288" fill="#fff" font-family="Georgia, serif" font-size="16">05 · Pathfinder</text>
  <circle cx="380" cy="283" r="10" fill="url(#goldB)"/>
  <circle cx="580" cy="283" r="10" fill="none" stroke="#444"/>
  <text x="760" y="288" fill="#f4c557" font-family="Georgia, serif" font-size="14" font-weight="bold" text-anchor="end">KIMI</text>
  <line x1="40" y1="310" x2="760" y2="310" stroke="#2a1f17"/>
  <text x="40" y="348" fill="#fff" font-family="Georgia, serif" font-size="20" font-weight="bold">TOTAL</text>
  <text x="380" y="350" fill="url(#goldB)" font-family="Georgia, serif" font-size="32" font-weight="bold" text-anchor="middle">3</text>
  <text x="580" y="350" fill="#666" font-family="Georgia, serif" font-size="32" font-weight="bold" text-anchor="middle">1</text>
  <text x="760" y="350" fill="#888" font-family="Georgia, serif" font-style="italic" font-size="13" text-anchor="end">+ 1 tie</text>
</svg>
</figure>

## The verdict

**Kimi K2.6 takes it.** Not by a small margin: three clear wins, one tie, one loss.

Here's the part the score doesn't tell you: **GLM-5.1 should have been more competitive than this.** Two weeks ago it topped SWE-Bench Pro at 58.4, beating GPT-5.4, Opus 4.6, and Gemini 3.1 Pro on that benchmark. The benchmarks say frontier class. The output, today, on these tests, did not.

A few things could explain it.

1. **The benchmarks measure a different thing.** SWE-Bench Pro tests real GitHub issue resolution. My tests lean on creative execution: physics, visual richness, layout fidelity. GLM might be tuned harder for the bug fixing direction.
2. **Harness compatibility.** OpenCode is a harness in the Claude Code style. GLM was designed with Claude Code compatibility in mind, but maybe OpenCode's small differences cost it. The pathfinder test that just refused to run is a real signal here.
3. **It might have been an off day on Z.ai's serving infrastructure.** I don't know. I can only report what I saw.

What I *do* know: **for day to day work right now, in Hermes Agent / OpenClaw / OpenCode workflows, Kimi K2.6 is my open weight pick.** Not even close. It's faster to trust, more vivid in its outputs, and it ships when you tell it to ship.

GLM-5.1 is still a frontier class model on paper, and I want to test it again in a different harness before I write it off. But if you're picking *one* open weight model to put into your daily flow today, you pick Kimi.

<p class="pullquote">Kimi piloted. My open weight pick until something dethrones it.</p>

## Can you actually run either of these?

This is a canirunthis.ai post, so we have to ask the question.

Short answer: no. Not on a normal machine.

- **Kimi K2.6** is 1T total / 32B active. Even at INT4, you're looking at ~250GB on disk and a multi GPU rig (4× H100 territory) to serve it.
- **GLM-5.1** is 744B total / 40B active. Similar deal. INT4 still puts you in serious server hardware land.

For both, the realistic path is the API. K2.6 via Moonshot, GLM-5.1 via Z.ai. Both ship vLLM/SGLang support if you have the infra and need to self host for data residency reasons, and GLM's MIT license makes that legally cleaner.

If you want to know what models *your* hardware can actually run, that's literally what canirunthis.ai is for. Plug in your specs, get an honest answer.

## What's next

A few comparisons I want to run.

- **The dedicated Remotion showdown.** Kimi vs GLM vs Qwen vs DeepSeek, just on motion design. Why do open weight models converge here?
- **Local inference comparison.** Models that *do* fit on a Mac Mini M4 Pro. Different game, same rigor.
- **GLM-5.1 round two.** Direct API instead of OpenRouter, fresh harness, see if today was a fluke.

If there's a comparison you want to see, the YouTube version of this post is the best place to drop it.
