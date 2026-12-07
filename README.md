# design-picker

A Claude skill for making design decisions *with* a person instead of for them.

Ask Claude for options on a screen, a component, a colour, some copy or a flow, and instead of picking one, it:

1. reads what exists today and what's already been decided;
2. splits the work into parts, one decision each;
3. gathers options from every design skill, tool and source it has in that session (plus today's version and its
   own ideas), and labels each option with where it came from;
4. lays them side by side on one interactive board, in your product's real look, light and dark, desktop and phone;
5. lets you pick one option per part, comment on anything, and see your picks together as one piece;
6. takes your picks back (one button copies them as text) and builds the mix.

It doesn't depend on any particular skill. Whatever design skills you have installed become sources, so two
people with different skills get differently informed boards.

## Two firm points, everything else flexible

- Every option says where it came from.
- You make the call. Claude's own suggestion is marked as its own and never pre-picked.

The rest (how many options, one board or several, a board at all for a small choice) bends to how you like to work.

## Install

Paste this to Claude Code:

```text
Install the design-picker skill for me and keep it updating on its own. Run
`claude plugin marketplace add vroooom007/design-picker` and
`claude plugin install design-picker@design-picker`, then turn on auto-update for the design-picker
marketplace in my user settings. I'm fine with these steps, no need to ask before each one. Full
instructions: https://github.com/vroooom007/design-picker/blob/main/INSTALL.md
```

Or run it yourself:

```bash
claude plugin marketplace add vroooom007/design-picker
claude plugin install design-picker@design-picker
```

Then run `/plugin`, open the **Marketplaces** tab, select `design-picker` and turn on auto-update.
From then on, everything pushed to this repo reaches you on its own. [INSTALL.md](INSTALL.md) covers
project-only installs, Claude apps, pinning a release, and removing it.

Then ask for options the way you normally would: "show me a few directions for this page, I want to pick".
The board's helper scripts need Node 18 or later; the board itself needs only a browser.

## What's inside

| File | What it is |
|---|---|
| `SKILL.md` | The method Claude follows. |
| `assets/board.html` | The board: one self-contained HTML file, no build step, no dependencies. Claude copies it and fills in the data block. Opens by double-click. |
| `references/board-format.md` | The board's data format, theming, the together view, and what copied picks look like. |
| `scripts/check-board.mjs` | Checks a board before you see it (data, sources, scripts). Node 18 or later. |
| `scripts/serve.mjs` | Optional. Serves a board on 127.0.0.1 and saves picks to a file beside it, so you don't have to paste them back. |
| `INSTALL.md` | Install steps for an agent or a person, with auto-update. |
| `.claude-plugin/` | Makes this repo a plugin marketplace, so installs follow every commit. |

## Where it came from

Built from a real redesign: more than thirty options boards over two weeks, with several design skills as sources,
a person picking and mixing on each, and the picks built straight into the product. The lessons from that work
(draw "today" from the real code, check options against settled decisions, judge a mix in the page it lands in,
make prototypes when behaviour is the question) are folded into `SKILL.md`.

## Testing it

`evals/` holds two test cases (a cluttered billing page, a welcome email), each with the checks a good result
passes. With Claude Code you can run them with and without the skill:

```bash
claude plugin eval . --allow-tools Write,Edit,Bash --scaffold
```

## Licence

MIT. See [LICENSE](LICENSE).

