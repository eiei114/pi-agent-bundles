# Codex Release Engineer bundle

Bundle slug: `codex-release-engineer`

## Purpose

Expensive release/complex engineering fallback role after cheaper routes fail.

Codex toolkit: `@howaboua/pi-codex-conversion` 5.5 with `@howaboua/pi-codex-provider` 0.1.4 (requires Pi `>=1.10.0`). Configure toolkit settings with `/pcc` and provider settings with `/openai-codex`. The default VM Code mode exposes only `exec` and `wait`; call `exec_command`, `write_stdin`, `apply_patch`, `view_image`, other Pi extension tools, and MCP tools through `exec`. Run shell reads and commands with `tools.exec_command` and edits with `tools.apply_patch`; `read`, `bash`, `edit`, and `write` are not available in this mode. An existing `pi-codex-conversion.json` that still sets `compaction.continuity` to `notes` or `notes-and-compaction` stops every agent turn, including unattended runs. Before upgrading, set it to `compaction`, or load a Notes owner such as `npm:@howaboua/pi-agent-comms` explicitly.

## Resources

- `extensions/status.ts` — registers `/codex-release-engineer:bundle-status` for load verification.
- `skills/` — reserved for future agent-specific skills.

## Recommended Multica custom args

Use the installed Git package checkout, matching the iOS agent bundle pattern:

```txt
--no-extensions
-e ~/.pi/agent/git/github.com/eiei114/pi-agent-bundles/shared/extensions/agent-bundle-loader.ts
--agent-bundle codex-release-engineer
```

## Rules

- Do not store secrets in this bundle.
- Seed config only when missing; never overwrite human-edited config.
- Keep command names prefixed with `codex-release-engineer` to avoid global command collisions.
