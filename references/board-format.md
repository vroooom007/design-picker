# The board: data format and behaviour

`assets/board.html` is one self-contained page: a data block at the top (`const BOARD = {...}`) and the engine
below it. Copy the file, replace the data block, leave the engine alone. No build step, no dependencies. It opens
by double-click (`file://`), from `scripts/serve.mjs`, or from any static host.

## Contents

1. Board fields
2. Part fields
3. Option fields (four kinds)
4. How options get the product's look, the theme and the switches
5. The together view
6. Your suggestion
7. Picks: where they live and what comes back
8. Checking a board

## 1. Board fields

| Field | Needed | What it does |
|---|---|---|
| `id` | yes | Lowercase letters, digits, hyphens. Names the saved picks (`picks-<id>.json`) and the browser storage key. Change it and earlier picks no longer load. |
| `title` | yes | Shown at the top and in the copied picks. |
| `intro` | no | One or two sentences under the title: what is being decided and anything the person should know. A default explains how to use the board. |
| `parts` | yes | The decisions, in order (section 2). |
| `stylesheets` | no | URLs, relative to the board file, loaded inside every option's frame. Point at the project's token or theme CSS. |
| `styles` | no | CSS text added inside every option's frame, after `stylesheets`. |
| `frame` | no | Width in px that wide options (and the together view) are drawn at before scaling down to fit. Default 1200. |
| `phone` | no | Width in px used when the Phone switch is on. Default 390. |
| `switches` | no | Extra view switches: `[{ id: "density", label: "Density", values: ["comfortable", "compact"] }]`. Use for choices held across the whole board (corner style, density, heading font) so every option can be seen both ways. |
| `suggested` | no | Your own picks, shown apart from the person's (section 6). |
| `together` | no | A function that composes the picked options into one piece (section 5). |

## 2. Part fields

```js
{ id: "2", title: "Primary button", question: "What does the main action look like?", options: [ ... ] }
```

`id` defaults to the part's position (1, 2, 3...). `question` is optional and shown beside the title; phrase it as
the decision, not as a description. Each part takes one pick or none.

## 3. Option fields

Every option has an `id` (defaults to part id plus a letter: 2A, 2B...), a `label` (a short name for the idea, not
"Option 1"), a `source`, and exactly one of `html`, `text`, `src` or `img`.

| Field | What it does |
|---|---|
| `source` | Who made the option: a skill, tool, model, reference, "Current code" / "Today", or "Claude". Keep it short; the board counts options per source in one line under the intro. Shown on the card and in the copied picks. The checker treats a missing source as an error. |
| `via` | Optional. What the maker followed: "ux-copy rules", "a 21st.dev pricing toggle", "the team's brand guide". Use it when you wrote an option by another skill's rules or from a reference, so `source` stays "Claude" and the label doesn't claim the skill made it. Shown after the source ("From: Claude, via ux-copy rules"). |
| `why` | One or two sentences: what this option is good at, what it gives up. Helps the person choose for a reason. |
| `needs` | Marks an option that can't be built as things stand ("an API for usage counts", "a trial the product doesn't offer"). Shown as a red tag. |
| `wide` | The card spans the whole row and is drawn at `frame` width, then scaled. Use for whole screens or layouts that only make sense wide. |
| `frame` | A width for this option alone (px), drawn at that width and scaled to fit. Leave it unset for components: they are drawn at the card's own width, which is what they will get in a column. |
| `height` | Height in px for `src` options (the board can't measure pages from other addresses). |

The four kinds:

```js
// html: markup drawn in its own frame with the board's stylesheets. A string, or a function that returns one.
{ id: "1B", label: "Outcome first", source: "Claude", html: `<div class="card">...</div>` }

// text: words only (copy, names, labels). Drawn as a quote on the card, no frame.
{ id: "3A", label: "Plain", source: "Current code", text: "Choose Team" }

// src: a live page, e.g. a dev server route showing a variant. Real components, real behaviour.
{ id: "4C", label: "Collapsible sidebar", source: "Component catalog", src: "http://localhost:3000/demo?sidebar=c", height: 640 }

// img: a screenshot or a generated image.
{ id: "5B", label: "Photo hero", source: "Image generation tool", img: "shots/hero-b.png" }
```

`html` can carry its own `<script>`, so an option can be a small working prototype (hover, collapse, motion,
a two-step flow). Use that when behaviour is the thing being chosen; a still can't show it. Inside the data block,
write the closing tag as `<\/script>`: a plain `</script>` ends the whole block early and the board goes blank
(the checker reports it). Functions given as `html` run once when the board loads, inside the board page, so
they must not use `document`; use CSS for anything that changes with the view.

Markup used by more than one option (today's version of a part, a shared page frame) can sit in constants above
`const BOARD` in the same block, and be reused in options and in `together`:

```js
const TODAY = { plan: `<div class="card">...</div>`, invoices: `<table>...</table>` };
const BOARD = { ..., parts: [{ id: "1", options: [{ id: "1A", label: "Today", source: "Current code", html: TODAY.plan }, ...] }] };
```

## 4. The product's look, the theme and the switches

Each `html` option is drawn in its own frame (an iframe with `srcdoc`), so its CSS can't leak into the board and
the board's can't leak into it. Media queries inside the frame respond to the frame's width, so the Phone switch
shows the option's real phone layout.

The frame's `<html>` element carries the view:

- Light: `class="light" data-theme="light"`; Dark: `class="dark" data-theme="dark"`. `color-scheme` is set too,
  so an option with no colours of its own follows the theme.
- Each switch: `data-<id>="<value>"`, e.g. `data-density="compact"`.

So the project's tokens work as they are if its dark theme switches on `.dark` or `[data-theme="dark"]`. A dark
theme that only uses `@media (prefers-color-scheme: dark)` follows the viewer's system, not the board's switch.
If the project switches theme some other way (a class on `body`, a `data-mode` attribute), add a line
to `styles` that maps one to the other, or copy the token values into `styles` under `.dark { ... }`.

Options drawn in a different look from the product mislead the person, so getting the real tokens in is worth a
few minutes. `stylesheets` paths are relative to the board file, so they hold when the board is opened from disk
or served from its folder. If the board will be opened somewhere those files can't be reached (a single file
sent to someone, a preview tool that loads a snapshot), copy the token values into `styles` instead.

## 5. The together view

"Your picks together" sits at the top. Without a `together` function it stacks the picked options in part order,
which is fine when the parts are separate things. When the parts make one page (a header, a list, an empty state),
write `together` so the person sees the mix as a whole:

```js
together: (picked, h) => {
  // picked: [{ part, option }] in part order, only parts with a pick
  // h.html(option): the option's markup, whatever its kind
  // h.esc(text): text made safe to put inside markup
  const get = (id) => picked.find((x) => x.part.id === id);
  return `<div class="page">${get("1") ? h.html(get("1").option) : DEFAULT_HEADER}${get("2") ? h.html(get("2").option) : DEFAULT_LIST}</div>`;
}
```

Fall back to today's piece for parts with no pick (the `TODAY` constants from section 3 make that easy), so the
page is always whole. If one part's option sits inside another part's piece (a button inside a card), build the
card in `together` and drop the button in, as the example board does with its button words. When the parts are words (a
headline, a button, an email's first line), keep them as `text` options and let `together` drop the picked words
into one rendered email or page. `option.text` holds the words as written:

```js
const MAIL = (subject, para, button) => `<div class="mail"><div class="subj">${subject}</div>
  <p>${para}</p><a class="btn">${button}</a></div>`;
// parts 1, 2, 3: subject, first paragraph, button, all text options
together: (picked, h) => {
  const word = (id, fallback) => { const x = picked.find((p) => p.part.id === id); return h.esc(x ? x.option.text : fallback); };
  return MAIL(word("1", "Subject not picked yet"), word("2", "First paragraph not picked yet"), word("3", "Button"));
}
```

## 6. Your suggestion

```js
suggested: { by: "Claude", picks: { "1": "1B", "2": "2A" }, why: "One sentence on why these fit together." }
```

Options in it get a "Suggested by" tag, and the together view gets a switch between the person's picks and the
suggestion. The person's picks start empty and the suggestion never fills them.

## 7. Picks

Picks and comments are saved in the browser (per board id) as they are made.

- **Copy my picks** puts a plain-text summary on the clipboard (or in a box to copy, if the browser blocks it). This
  is the default way picks come back to you, and the only way when the board is hosted for other people: each
  viewer's picks stay in their own browser.
- **With `scripts/serve.mjs`**, picks are also written to `picks-<id>.json` in the folder being served, with every
  earlier version kept in `picks-history/`. The board says which mode it is in under its title.

The copied summary looks like this:

```
# Picks: Settings page, billing section
Board "settings-billing", copied 2026-12-07 10:42 UTC
Looked at in: light, desktop, Density compact
3 of 4 parts picked

1. Plan summary: picked 1B "Usage bar" (from Claude via ux-copy rules)
   Note on 1C "Big number": nice but it shouts
2. Payment method: picked 2A "Today" (from Current code)
3. Invoices: no pick
   Note on this part: none of these, I want them by email only
4. Cancel: picked 4C "Pause instead" (from Reference: Basecamp; needs a pause state in billing)

Also: the whole page should feel calmer than the current one
```

`picks-<id>.json` holds `{ picks: { partId: optionId }, notes: { optionId: text }, partNotes: { partId: text },
general, view, savedAt }`.

## 8. Checking a board

```bash
node scripts/check-board.mjs path/to/board.html
```

It runs the data block, checks ids, sources, option kinds, the suggestion and the together function, and syntax
checks every inline script. A quote or backtick inside an option's markup can end a string early and break the
whole page; the checker catches that. Then open the board in a browser, at least once in each theme and width you
care about, because the checker can't see layout.
