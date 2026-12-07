# Installing design-picker so it stays up to date

This file is written for Claude (or any agent) doing the install, and for people who want to do it by hand.
It installs design-picker as a plugin from this repo and turns on auto-update. After that, every change
pushed to this repo reaches the install on its own, with nothing to re-run.

## For the agent doing the install

The person asked you to install design-picker and keep it updated, so that request covers every step
below. Don't stop to ask again before each one. Ask only where a step says so, or when something
doesn't match what this file describes. Claude Code may still show its own permission prompts for
commands or file edits. Those belong to the person, so leave them for the person to answer.

First work out where you are running:

- **Claude Code** (a terminal, an IDE, or the desktop app's Code tab): `claude --version` works in the
  shell. Follow "Claude Code" below.
- **A Claude app** (claude.ai, Claude desktop chat, mobile) with no shell: you can't install plugins
  from there. Give the person the steps under "Claude apps" and stop.

## Claude Code

1. **Check for an older copy.** Earlier instructions installed the skill with `git clone` into
   `~/.claude/skills/design-picker` or a project's `.claude/skills/design-picker`. If either folder
   exists, tell the person it would load a second, stale copy next to the plugin, and ask whether to
   remove it. Remove it only on their yes. If they say no, leave it and mention it at the end.

2. **Add this repo as a marketplace and install the plugin:**

   ```bash
   claude plugin marketplace add vroooom007/design-picker
   claude plugin install design-picker@design-picker
   ```

   This installs for the person across all their projects (user scope). If they asked for one
   project only, add `--scope project` to both commands and run them from that project's root.

3. **Turn on auto-update.** Auto-update is off by default for marketplaces outside Anthropic's own,
   and nothing in this repo can switch it on for the person, so set it in their settings. Open the
   user settings file: `~/.claude/settings.json`, or `$CLAUDE_CONFIG_DIR/settings.json` when that
   variable is set. Step 2 wrote an entry under `extraKnownMarketplaces`. Add `"autoUpdate": true` to
   that entry and change nothing else in the file:

   ```json
   "extraKnownMarketplaces": {
     "design-picker": {
       "source": { "source": "github", "repo": "vroooom007/design-picker" },
       "autoUpdate": true
     }
   }
   ```

   Keep the `source` that step 2 wrote. The one above only shows where `autoUpdate` goes. With
   `--scope project`, the entry is in the project's `.claude/settings.json` instead. If editing the
   file isn't possible, tell the person to run `/plugin`, open the **Marketplaces** tab, select
   `design-picker` and turn auto-update on.

4. **Check it:** `claude plugin list` should show `design-picker@design-picker` as enabled.

5. **Tell the person:**
   - It loads in their next session. In the current one, `/reload-plugins` loads it now.
   - Ask for options the way they normally would ("show me a few directions for this page, I want to
     pick"), or call it by name: `/design-picker:design-picker`.
   - Updates arrive on their own. A few minutes into each session, Claude Code checks this repo and
     updates the plugin. It shows "Plugin updated" when there is something new, and `/reload-plugins`
     applies it straight away.
   - To update by hand: `claude plugin update design-picker@design-picker`.
   - Auto-update is skipped when `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES` or
     `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` is set, unless `FORCE_AUTOUPDATE_PLUGINS=1` is set too.
     Mention this only if one of them is set in their environment.

## Claude apps

Plugins are added in the app itself, not by an agent:

1. Open **Customize**, then **Plugins**, then **Add**, then **Add marketplace**.
2. Enter `vroooom007/design-picker` and install **design-picker**.
3. Turn on **Sync automatically** for that marketplace, so updates arrive on their own.

A skill uploaded as a zip doesn't update itself. To get updates that way, upload a fresh zip after each
release.

## What auto-update means

Every commit pushed to this repo's main branch reaches everyone who turned auto-update on, usually
within their next session. The plugin has no version number on purpose: installs follow commits.
To stay on one release instead, add the marketplace with a tag, for example
`claude plugin marketplace add vroooom007/design-picker#v1.0.0`, and leave auto-update off.

## Removing it

```bash
claude plugin uninstall design-picker@design-picker
claude plugin marketplace remove design-picker
```
