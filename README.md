# 🧠 Metacognition — 10 minutes a day

A small, private daily trainer for **metacognition** — the skill of noticing and
steering your own thinking. Ten focused minutes a day, built to strengthen the
things good thinking feeds into: **motivation, determination, intention,
communication, and courage**.

No accounts, no servers, no build step, no tracking. Everything you write stays
on your own device.

## How to use it

Just open **`index.html`** in any modern browser — on your laptop or your phone.
That's the whole install.

Want it to feel like a real app? Serve the folder and add it to your home screen:

```bash
# from the project folder, any one of these works:
python3 -m http.server 8000
# then visit http://localhost:8000
```

Then **Begin today's session** and follow the loop. Come back tomorrow.

## The daily loop

Each session is one full turn of the **Plan → Monitor → Evaluate** cycle that the
self-regulated-learning research keeps coming back to:

| Phase | ~time | What you do |
|-------|-------|-------------|
| **Arrive** | 1 min | A metacognitive pause — notice what your mind is actually doing |
| **Intend** | 2 min | Set the day's intention as a concrete "when X, I will Y" |
| **Train** | 4 min | The rotating skill exercise of the day |
| **Reflect** | 2 min | Monitor and evaluate something recent |
| **Seal** | 1 min | A one-line takeaway + rate your clarity and readiness |

The **Train** exercise rotates deterministically through a library of 19
evidence-grounded exercises spread across six themes, so you cycle through all of
them without repeats day to day. Examples:

- **Metacognition** — Assumption Audit, Three Perspectives, Name the Pattern, Strategy Review
- **Motivation** — The Why Ladder, Energy Map, Future Self
- **Determination** — WOOP, Smallest Next Step, Setback as Data
- **Intention** — Implementation Intention, The One Thing, Attention Budget
- **Communication** — Steelman, Listen on Purpose, One Clear Sentence
- **Courage** — Fear-Setting, Brave Micro-Act, What Would They Do

## Making it stick (the fun part)

- **Mind levels** you climb as sessions add up — from *Curious Mind* to *Mind Architect*.
- **Streak tracking** with milestone badges (3, 7, 14, 21, 30, 50, 100 days).
- A little **confetti** and a rotating encouragement every time you close the loop.
- A **Journal** that gathers every reflection so you can watch your thinking change.

## Your data

Saved in your browser's `localStorage` only. Nothing leaves the device. You can
**Export** your full journal as JSON from the Journal screen, or **erase
everything** from *The idea* screen.

## Project layout

```
index.html        # entry point — open this
styles.css        # all styling (calm, theme-tinted, light/dark aware)
js/
  data.js         # the content library: exercises, levels, copy
  storage.js      # private localStorage persistence + streaks
  app.js          # views, session flow, timer, confetti
```

Plain HTML/CSS/JavaScript with zero dependencies — easy to read, fork, and extend.
Add an exercise by dropping another object into the `EXERCISES` array in
`js/data.js`.

## The idea behind it

Metacognition is one of the most transferable skills there is: explicitly
practising it tends to improve learning and self-regulation across very different
tasks. Techniques like **implementation intentions** ("if X, then I will Y") and
**mental contrasting / WOOP** are among the most reliably effective ways to close
the gap between wanting and doing. This app turns those into short, repeatable
daily reps — because consistency, not intensity, is the active ingredient.
