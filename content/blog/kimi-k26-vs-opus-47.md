---
title: "Kimi K2.6 vs Claude Opus 4.7"
description: "Five identical prompts, two harnesses. A frontier closed model against an open-weight underdog."
date: "2026-04-25"
---

Kimi K2.6 dropped two days ago and the benchmarks looked strong. I don't take benchmarks at face value. They get gamed, leaked into training, and rarely reflect the kind of work you hand a model on a Tuesday morning.

So I ran it head-to-head against Claude Opus 4.7. Five identical prompts, two harnesses.

K2.6 ran on **opencode** via OpenRouter. Opus 4.7 ran on **Claude Code**. These are the harnesses most people actually use, so this reflects the choice you'd make if you were picking a default for next week.

<figure>
<svg viewBox="0 0 720 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Final score: Kimi K2.6 wins 4 to 3">
  <defs>
    <linearGradient id="kimi-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ff8c5a"/>
      <stop offset="100%" stop-color="#ff5a1f"/>
    </linearGradient>
    <linearGradient id="opus-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#d4a8ff"/>
      <stop offset="100%" stop-color="#9b6dff"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="720" height="280" fill="#141416"/>
  <line x1="40" y1="36" x2="680" y2="36" stroke="#2a2a2e" stroke-width="1"/>
  <text x="40" y="26" font-family="JetBrains Mono, monospace" font-size="11" fill="#5a5a5f" letter-spacing="2">FINAL SCORE · 5 PROMPTS</text>
  <text x="40" y="90" font-family="Inter Tight, sans-serif" font-size="14" font-weight="700" fill="#ff6b35" letter-spacing="2">KIMI K2.6</text>
  <text x="40" y="200" font-family="Inter Tight, sans-serif" font-size="180" font-weight="800" fill="url(#kimi-grad)" letter-spacing="-8">4</text>
  <text x="40" y="240" font-family="JetBrains Mono, monospace" font-size="11" fill="#9a9a9f" letter-spacing="1">OPEN-WEIGHT · ~$0.40 PER RUN</text>
  <line x1="360" y1="60" x2="360" y2="240" stroke="#2a2a2e" stroke-width="1" stroke-dasharray="2,4"/>
  <text x="360" y="155" font-family="Inter Tight, sans-serif" font-size="14" font-weight="600" fill="#5a5a5f" text-anchor="middle">VS</text>
  <text x="680" y="90" font-family="Inter Tight, sans-serif" font-size="14" font-weight="700" fill="#c08fff" letter-spacing="2" text-anchor="end">OPUS 4.7</text>
  <text x="680" y="200" font-family="Inter Tight, sans-serif" font-size="180" font-weight="800" fill="url(#opus-grad)" letter-spacing="-8" text-anchor="end">3</text>
  <text x="680" y="240" font-family="JetBrains Mono, monospace" font-size="11" fill="#9a9a9f" letter-spacing="1" text-anchor="end">CLOSED · FRONTIER PRICING</text>
  <text x="40" y="265" font-family="JetBrains Mono, monospace" font-size="11" fill="#ff6b35" letter-spacing="2">→ WINNER</text>
</svg>
<figcaption>2 wins, 2 ties, 1 loss. Ties scored to both models.</figcaption>
</figure>

## The setup

Five prompts, each designed to stress a different part of the stack.

A real-time canvas physics simulation: 5,000 particles, mouse interaction, sliders for viscosity and gravity. The kind of thing where you can *feel* when a model gets the math wrong.

A pathfinding race: eight algorithms running in parallel on the same grid, with an interactive maze editor. Algorithm correctness plus visual taste, in one shot.

A 3D solar system in Three.js: clickable planets, orbital mechanics, smooth camera transitions, dressed up like a NASA mission control panel.

A Remotion explainer video about the rise of open source models: 40 seconds, 60fps, four scenes, multiple camera movements.

A one-shot recreation of a SaaS dashboard from a Dribbble shot, described to both models entirely in text. No image input.

The full prompts are at the end.

## 01. Fluid simulation

<div class="verdict">
  <div class="verdict-head">
    <span>Result</span>
    <span class="verdict-winner">Tie</span>
  </div>
  <div class="verdict-stats">
    <div class="verdict-stat">
      <div class="stat-name kimi">Kimi K2.6</div>
      <div class="stat-time">5m 18s</div>
    </div>
    <div class="verdict-stat">
      <div class="stat-name opus">Opus 4.7</div>
      <div class="stat-time">3m 06s</div>
    </div>
  </div>
</div>

Both models hit 60fps with 5,000 particles. Both got the physics right. Both let you crank gravity to zero and watch the particles float in a way that felt *physically believable*, not just animated.

The difference was small and subjective. Opus had more particles visible at the top of the simulation and let you shift-click to repel, a small interaction detail K2.6 didn't include. K2.6's UI looked different but worked the same.

I had to remind myself partway through that one of these models is **open-weight and an order of magnitude cheaper to run**. That reframes the test. When two models tie on capability, the cheaper one effectively wins. I'm scoring on output quality, not economics, so this one is a draw.

## 02. Pathfinding race

<div class="verdict">
  <div class="verdict-head">
    <span>Result</span>
    <span class="verdict-winner">Tie</span>
  </div>
  <div class="verdict-stats">
    <div class="verdict-stat">
      <div class="stat-name kimi">Kimi K2.6</div>
      <div class="stat-time">16m 00s</div>
    </div>
    <div class="verdict-stat">
      <div class="stat-name opus">Opus 4.7</div>
      <div class="stat-time">8m 14s</div>
    </div>
  </div>
</div>

Both models implemented all eight algorithms correctly. Both let you draw walls, drop start and end points, generate random mazes, and race the algorithms. Both worked on the first try.

K2.6 went with a barcode-style aesthetic I didn't expect and kind of liked. Opus played it safer.

One bit of weirdness: Opus looked like it was cheating on some maze layouts. I'd block its path and it would still find a way through. Smart? Yes. Suspiciously smart when the other algorithms in the same grid were stalling out? Also yes. Not enough to swing the verdict.

This one comes down to taste. Both tied on function. K2.6 one-shot it with no errors at a fraction of the price.

## 03. 3D solar system

<div class="verdict">
  <div class="verdict-head">
    <span>Result</span>
    <span class="verdict-winner kimi">Kimi K2.6 wins</span>
  </div>
  <div class="verdict-stats">
    <div class="verdict-stat">
      <div class="stat-name kimi">Kimi K2.6</div>
      <div class="stat-time">11m 00s</div>
    </div>
    <div class="verdict-stat">
      <div class="stat-name opus">Opus 4.7</div>
      <div class="stat-time">4m 00s</div>
    </div>
  </div>
</div>

This is where the gap got real.

Opus's version had **UI flicker**: a persistent visual glitch when navigating between planets. The orbital data was more detailed (Venus got 224.7 days versus K2.6's rounded 225), but I'm not buying precision at the cost of a buggy interface.

Then the thing that decided it: **Opus's planets were dots**. Colored spheres, no surface detail. K2.6's planets had texture. Earth looked like Earth. The sun glowed brighter when you zoomed close to it. Mercury, Venus, and Mars all had visual character. The difference between "here's a 3D scene" and "here's something that feels like mission control."

> The classification panel showed up. The orbital parameters showed up. When I pulled the camera close to the sun on K2.6's version, it bloomed. That's the kind of detail you don't get unless the model actually understood the brief.

Opus also dropped Saturn from its render. I had to scroll to find it, and when I did, it was flickering too. Clean win for K2.6.

<p class="pullquote">Opus's planets were dots. Kimi's had texture. A small detail that turns into a big one.</p>

## 04. Remotion explainer

<div class="verdict">
  <div class="verdict-head">
    <span>Result</span>
    <span class="verdict-winner opus">Opus 4.7 wins</span>
  </div>
  <div class="verdict-stats">
    <div class="verdict-stat">
      <div class="stat-name kimi">Kimi K2.6</div>
      <div class="stat-time">·</div>
    </div>
    <div class="verdict-stat">
      <div class="stat-name opus">Opus 4.7</div>
      <div class="stat-time">·</div>
    </div>
  </div>
</div>

This is my favorite test of the five, and the one Opus has historically dominated. Remotion is a code-driven motion graphics library. You're not generating animations so much as building them frame-precise with TypeScript, splines, springs, and timing math.

K2.6's output worked, but it wasn't impressive. I've used Remotion extensively and I know what good looks like. K2.6's was serviceable.

Opus skipped the *"closed models"* opening frame I'd written into the prompt, which was annoying. But the rest of the composition flowed better. Transitions felt choreographed instead of stitched, and the closing scene landed. **Opus wins this round easily.**

There's a reason Opus is the default for motion graphics work. This test confirmed it.

## 05. Dashboard recreation

<div class="verdict">
  <div class="verdict-head">
    <span>Result</span>
    <span class="verdict-winner kimi">Kimi K2.6 wins</span>
  </div>
  <div class="verdict-stats">
    <div class="verdict-stat">
      <div class="stat-name kimi">Kimi K2.6</div>
      <div class="stat-time">6m 20s</div>
    </div>
    <div class="verdict-stat">
      <div class="stat-name opus">Opus 4.7</div>
      <div class="stat-time">3m 19s</div>
    </div>
  </div>
</div>

I gave both models a Dribbble shot of a SaaS analytics dashboard, Nexus, charts, sidebar, the works, described entirely in text. No image input. Just the prompt.

Both pulled it off. Both surprised me. The bar charts animated on load. The grouped stacked bars rendered correctly. The sidebar had the right hierarchy. This is the kind of prompt that used to break models a year ago.

Where Opus fell apart: chart rendering was off in a few specific places. The half-donut at the bottom didn't quite work, and a few card sections had weird spacing. K2.6 handled the tab management cleanly (it sort of simulated the browser environment the prompt asked for) and the overall layout felt more cohesive on first paint.

Both lost points for not handling mobile responsiveness. I didn't ask for it in the prompt, so that's fair.

A tough call. They both did well. The fact that **K2.6 pulled this off in one shot**, at its price point, with no follow-up corrections, gives it the round.

## The verdict

<figure>
<svg viewBox="0 0 720 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Per-prompt breakdown">
  <rect x="0" y="0" width="720" height="380" fill="#141416"/>
  <line x1="40" y1="36" x2="680" y2="36" stroke="#2a2a2e" stroke-width="1"/>
  <text x="40" y="26" font-family="JetBrains Mono, monospace" font-size="11" fill="#5a5a5f" letter-spacing="2">PROMPT-BY-PROMPT</text>
  <text x="40" y="70" font-family="JetBrains Mono, monospace" font-size="10" fill="#5a5a5f" letter-spacing="1">#</text>
  <text x="80" y="70" font-family="JetBrains Mono, monospace" font-size="10" fill="#5a5a5f" letter-spacing="1">PROMPT</text>
  <text x="500" y="70" font-family="JetBrains Mono, monospace" font-size="10" fill="#5a5a5f" letter-spacing="1">RESULT</text>
  <text x="40" y="115" font-family="JetBrains Mono, monospace" font-size="13" fill="#5a5a5f">01</text>
  <text x="80" y="115" font-family="Inter Tight, sans-serif" font-size="15" fill="#ededed" font-weight="500">Fluid simulation</text>
  <rect x="500" y="100" width="160" height="22" rx="2" fill="#1c1c1f" stroke="#2a2a2e"/>
  <text x="580" y="116" font-family="JetBrains Mono, monospace" font-size="11" fill="#9a9a9f" letter-spacing="2" text-anchor="middle">TIE</text>
  <text x="40" y="155" font-family="JetBrains Mono, monospace" font-size="13" fill="#5a5a5f">02</text>
  <text x="80" y="155" font-family="Inter Tight, sans-serif" font-size="15" fill="#ededed" font-weight="500">Pathfinding race</text>
  <rect x="500" y="140" width="160" height="22" rx="2" fill="#1c1c1f" stroke="#2a2a2e"/>
  <text x="580" y="156" font-family="JetBrains Mono, monospace" font-size="11" fill="#9a9a9f" letter-spacing="2" text-anchor="middle">TIE</text>
  <text x="40" y="195" font-family="JetBrains Mono, monospace" font-size="13" fill="#5a5a5f">03</text>
  <text x="80" y="195" font-family="Inter Tight, sans-serif" font-size="15" fill="#ededed" font-weight="500">3D solar system</text>
  <rect x="500" y="180" width="160" height="22" rx="2" fill="rgba(255,107,53,0.14)" stroke="#ff6b35"/>
  <text x="580" y="196" font-family="JetBrains Mono, monospace" font-size="11" fill="#ff6b35" letter-spacing="2" font-weight="700" text-anchor="middle">KIMI K2.6</text>
  <text x="40" y="235" font-family="JetBrains Mono, monospace" font-size="13" fill="#5a5a5f">04</text>
  <text x="80" y="235" font-family="Inter Tight, sans-serif" font-size="15" fill="#ededed" font-weight="500">Remotion explainer</text>
  <rect x="500" y="220" width="160" height="22" rx="2" fill="rgba(192,143,255,0.14)" stroke="#c08fff"/>
  <text x="580" y="236" font-family="JetBrains Mono, monospace" font-size="11" fill="#c08fff" letter-spacing="2" font-weight="700" text-anchor="middle">OPUS 4.7</text>
  <text x="40" y="275" font-family="JetBrains Mono, monospace" font-size="13" fill="#5a5a5f">05</text>
  <text x="80" y="275" font-family="Inter Tight, sans-serif" font-size="15" fill="#ededed" font-weight="500">Dashboard recreation</text>
  <rect x="500" y="260" width="160" height="22" rx="2" fill="rgba(255,107,53,0.14)" stroke="#ff6b35"/>
  <text x="580" y="276" font-family="JetBrains Mono, monospace" font-size="11" fill="#ff6b35" letter-spacing="2" font-weight="700" text-anchor="middle">KIMI K2.6</text>
  <line x1="40" y1="305" x2="680" y2="305" stroke="#2a2a2e" stroke-width="1"/>
  <text x="80" y="335" font-family="Inter Tight, sans-serif" font-size="15" fill="#9a9a9f" font-weight="600" letter-spacing="1">TOTAL · 5 PROMPTS</text>
  <text x="500" y="335" font-family="JetBrains Mono, monospace" font-size="13" fill="#ff6b35" letter-spacing="1" font-weight="700">KIMI 4</text>
  <text x="580" y="335" font-family="JetBrains Mono, monospace" font-size="13" fill="#5a5a5f" letter-spacing="1">·</text>
  <text x="610" y="335" font-family="JetBrains Mono, monospace" font-size="13" fill="#c08fff" letter-spacing="1" font-weight="700">OPUS 3</text>
</svg>
<figcaption>Ties counted as a point for both models.</figcaption>
</figure>

Kimi K2.6 is the clear winner. Two outright wins, two ties, one loss. The loss was on Remotion, the one prompt I expected Opus to dominate because it always has.

The thing I keep coming back to: **Kimi K2.6 is open-weight**. Practically free, all things considered. It's not just keeping up with Opus 4.7, it's beating it on tasks where I expected the gap to be obvious. The 3D solar system is the example I'll keep telling people about. Opus gave me dots. Kimi gave me Earth.

Will I switch defaults? For most day-to-day work, probably yes. K2.6 needs a bit more prompting care to consistently hit the bar Opus hits effortlessly, but it's not far off. The cost difference matters when you're running hundreds of generations a week.

For motion graphics work I'm staying on Opus. That's not close.

For everything else, K2.6 has earned a serious look.

## What this means for local AI users

K2.6 isn't a local model. At its full size you're running it through OpenRouter or one of the hosted providers. The trend it represents is the one that matters: **open-weight models are catching up faster than the closed-source roadmap admits**.

Six months ago this comparison would have been a blowout. Today it's 4 to 3. A year from now the question won't be "can the open model match the frontier," it'll be "why am I still paying frontier prices."

If you're already running smaller models locally (Qwen, Gemma, Llama) and wondering when the open ecosystem becomes a real default, this comparison is your answer. For most tasks, we're already there. The rest is deployment.

---

Full prompts are available in the companion repo, linked from the video description on YouTube. Each one is reproducible end to end.
