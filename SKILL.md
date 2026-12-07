---
name: design-picker
description: Make design decisions with a person instead of for them. Gather options from every design skill, tool and source available (plus today's version and Claude's own ideas), label each with where it came from, lay them side by side on one interactive board, and let the person pick and mix before anything is built. Use this whenever someone wants to choose between design directions or see alternatives, for a screen, page, component, layout, colour, type, motion, copy, naming or a flow, including phrasings like "give me options", "show me a few directions", "let me pick", "options board", "mix and match", "which would work better", "explore variants", or "I want a say in how this looks", even if they never say "board".
---

# Design picker

A way to make design calls *with* a person: options from several differently informed sources, side by side on
one board, the person picks and mixes, then the mix gets built.

Why it works: each design skill, tool or reference sees a problem through its own lens. Ask one source for five
options and you tend to get five versions of one idea. Ask several and you get real alternatives, and the person
can take the layout from one, the colour from another and the words from a third. Seeing them side by side, in the
product's real look, lets people decide in minutes what is hard to decide in a conversation.

## The two things that make it this method

Everything else in this file is a default that worked in practice. Change it, shrink it or skip it when the
person or the situation calls for something else. These two are the method itself:

1. **Every option says where it came from**: the skill, tool, model, reference, "today", or you. People weigh an
   idea partly by its source, and labels show when one source is crowding out the rest.
2. **The person makes the call.** Give your own view, clearly marked as yours and kept apart from their picks.
   Don't preselect, and don't build something other than what they picked without saying so first. If you think a
   pick is a mistake, say why once, then go with their decision.

## Fit it to the decision and the person

- **One small choice** (two labels, a single colour): a short labelled list in the chat may be all it needs.
- **Several related choices, or anything visual**: a board.
- **Behaviour** (hover, collapse, motion, a flow across steps): options as small working prototypes on the board.
  A still can't show how something moves.
- **The person says how they like to work** (fewer options, one screen at a time, several screens per round, no
  board, just build your pick): do that. Their way wins over this file.

## The flow

### 1. Understand what is open

- Read what exists before proposing anything: the code or files for the thing, its design system or tokens, and
  any record of decisions or rejected ideas. Draw "today" from the real code or a screenshot, not from memory; a
  board that misstates the current state sends the whole conversation the wrong way.
- Separate what is settled from what is open. Only open things get options. Picks from earlier rounds carry
  forward without being asked again, which is what makes later rounds fast.
- If what the screen holds (the content, how it grows with real data) isn't agreed, agree on that in words first.
  Pictures drawn on an unsettled structure tend to get "too much going on" or "it's boring" with no clear fix.

### 2. Split it into parts

A part is one decision someone can answer on its own: the card layout, the main button, the empty state, the
headline. Number them. Aim for parts that can be mixed freely; when a pick in one part depends on another, say so
on the option.

### 3. Gather options from different sources

- **See what you have this session**: skills, plugins, MCP tools (component catalogues, image generators, font
  tools, design files), subagents, web search. Choose the ones that bear on this decision. Don't assume any
  particular skill exists; work with what is there. With no design skills at all, today's version, references and
  your own options still make a useful board, labelled honestly.
- **Keep the sources independent.** Where you can, give each source the same short brief on its own (for example
  one subagent per skill), so the options don't drift toward one idea. When that isn't possible and you write
  every option yourself, say so in the board's intro; the person should know the sources shared one author.
- **Take the piece you need from each skill.** Many design skills want to run their whole process (direction,
  build, critique). Ask each for what this decision needs, such as its direction for the colour part or its
  component pattern for the card part, rather than letting one take over.
- **Label honestly when a skill gives rules, not options.** Some skills hand back principles or a checklist
  rather than finished options. Write the option yourself by those rules and label it that way (source "Claude",
  via "ux-copy rules"), so the label doesn't claim the skill made it. Keep `source` to who made the option and
  put the skill, rules or reference it followed in `via`; the board then groups sources into a short line
  instead of listing every wording.
- **Include today** wherever something exists. Keeping it is a real choice, and it is the baseline the others are
  judged against. When nothing exists yet, say so in the intro.
- **Check options against what is already decided or rejected** before they reach the board, so the board doesn't
  quietly reopen settled ground.
- **Make options differ in kind, not degree,** and say in a line what each is good at and what it gives up. Six
  options of equal weight give no reason to choose; if that happens, state the criteria first and cut to the ones
  that meet them. Two to four per part is usually plenty.
- **Mark what can't be built yet** (needs data, an API, a feature that doesn't exist) rather than leaving it out;
  the person may want it enough to change the plan.
- **Other models or people.** If the person wants views from another model or a colleague, write them a prompt to
  paste: the decision, the constraints, the facts that keep answers buildable. Add what comes back as options with
  that source on them.

### 4. Build the board

Copy `assets/board.html` into the project (for example `design-picker/<topic>/index.html`) and replace the data
block at the top of the file. `references/board-format.md` has every field; read it before writing the data. The
engine gives:

- one row per part, options side by side, each with its id, label, source and a line on why;
- one pick per part (or none), comments on any option, any part, and the whole board;
- light and dark, desktop and phone, and switches you define for choices held across the board;
- **Your picks together**: the picked options composed into one piece, so a mix is judged where it lands rather
  than alone in a card. When the parts make one page, write the `together` function so it builds that page;
- your suggestion as a separate set the person can preview without touching their picks;
- **Copy my picks**: a plain-text summary to paste back to you.

Draw options in the product's real look by loading its token CSS through `stylesheets` (or copying the tokens into
`styles`). An option in a generic look is judged on the wrong thing.

Then check it: `node scripts/check-board.mjs <board.html>`. Open it in a browser if you can and look at it in each
theme and width the person will use. Any switch you add should visibly change something on screen; one that
changes nothing looks broken.

### 5. Hand it over

Tell the person where the board is and how to open it (the file path to double-click, or
`node scripts/serve.mjs <folder>` if they want picks saved to a file you can read). In a line, say how many parts
there are and where the options came from. Your recommendation, if you have one, lives on the board and in your
message, clearly as yours. Say which views you actually looked at (light or dark, desktop or phone) and which you
didn't; the board offers all four, but a view nobody opened can still be broken. Keep the board's intro to one or
two sentences and put the rest (assumptions, caveats) in your message.

Picks come back one of two ways:

- **Pasted text** from Copy my picks. This is the default: it works with no setup, and it is the only way when the
  board is hosted for others to look at (each viewer's picks stay in their own browser).
- **`picks-<id>.json`** beside the board, when the person runs `scripts/serve.mjs`.

### 6. Read the picks, then build

- Read every pick and every note. Notes often say more than picks.
- If two picks clash, or a pick prefers "today" over the option meant to fix it, ask why before building; the
  answer usually names the real problem.
- Raise any disagreement once, with the reason, then build what they chose.
- Build the mix in the real product and show it. A board is a step, not the result: things read differently in
  place, and that is often when a second, smaller round is worth it.
- Write down what was picked and what was rejected wherever the project keeps decisions, so later rounds don't
  reopen them.

## Files

- `assets/board.html`: the board. Copy it, replace the data block.
- `references/board-format.md`: board, part and option fields; theme and switches; the together view; what the
  copied picks look like.
- `scripts/check-board.mjs`: checks a board's data and scripts before anyone sees it. Node 18 or later.
- `scripts/serve.mjs`: optional. Serves a board folder on 127.0.0.1 and saves picks to a file beside it.
