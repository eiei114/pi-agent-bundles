# pi-agent-bundles

Git-distributed Pi package bundles for agent runtimes.

This repo is intentionally Git-only. It is not meant to be published to npm. Install it on every runtime that needs a bundle.

<a href="https://buymeacoffee.com/ekawano114m"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" width="217" height="60"></a>

## Install

```bash
pi install git:github.com/eiei114/pi-agent-bundles
```

For project-local install:

```bash
pi install git:github.com/eiei114/pi-agent-bundles -l
```

## Auto-sync latest release tag

`agent-bundle-loader` resolves the newest `v*` release tag, validates it in an isolated git worktree under `.bundle-releases/<commit>/`, and only then updates the active release pointer. The executing Pi install checkout is never checked out or mutated during activation.

- Default: sync at most once every 30 minutes (`PI_AGENT_BUNDLES_SYNC_MINUTES`)
- Disable: `PI_AGENT_BUNDLES_SYNC=0` (loads bundles from the installed checkout for local development)
- Force every run: `PI_AGENT_BUNDLES_SYNC=always`
- Activation stages the release in a versioned release root, runs `npm ci` and smoke there, then atomically updates `.bundle-git-sync.json`
- Runtime bundle imports come from the verified release root with a cache-busted `bundleCommit` query parameter
- Failed validation keeps the previous verified release pointer and never loads the candidate
- Concurrent activations are serialized with an exclusive lock (`.bundle-activation.lock`) that records pid/start time, refreshes heartbeat during long validation, and expires only when the owner is gone or heartbeat is stale
- Upgrading from `v0.8.3` or earlier: the first run can bootstrap from the installed checkout when HEAD matches an exact `v*` tag, `node_modules` is present, dependency smoke passes, and the working tree is clean except for an explicitly tolerated `package-lock.json`-only mutation; otherwise run with `PI_AGENT_BUNDLES_SYNC=always` once to prewarm a verified release root before strict loading applies

### Cursor Composer Core vs Connected rollout

- `cursor-composer-builder` intentionally remains Core-compatible for the first rollout.
- Moving live Multica agents from Builder/Core to `cursor-composer-connected` is a **breaking rollout**: Connected adds MCP and smart-fetch extensions that Core omits. Schedule agent-by-agent migration and keep Builder/Core available for rollback until Connected is verified in production.

## Bundled existing extensions

`pi-agent-bundles` now includes the extension packages previously repeated in Multica agent custom args:

- `pi-model-fallback`
- `pi-fff`
- `pi-fff-non-ascii-guard`
- `pi-smart-fetch`
- `pi-multica-spine`
- `@howaboua/pi-codex-conversion`
- `@howaboua/pi-codex-provider` `0.1.4` (paired with Codex Conversion `5.5.0`; `0.1.5+` requires Pi `>=1.11.0`)
- `@rahularya01/pi-cursor` (Cursor OAuth provider, loaded by Cursor bundles)
- `pi-cursor-embedded-compat` (retained for SDK switch-back)
- `pi-cursor-sdk` (retained for SDK switch-back)
- `@cursor/sdk` `1.0.31`
- `@connectrpc/connect` `1.7.0`
- `@bufbuild/protobuf` `1.10.0`
- `pi-mcp-adapter`

Install the Git package on each runtime, then point `-e` at Pi's documented Git checkout path. This keeps Multica config portable across runtimes, keeps `--no-extensions`, and avoids machine-local `C:/...` paths:

```txt
--no-extensions
-e ~/.pi/agent/git/github.com/eiei114/pi-agent-bundles/shared/extensions/agent-bundle-loader.ts
--agent-bundle <bundle-slug>
```

`--no-extensions` disables discovery but still permits explicit `-e` paths. The install step is therefore a runtime prerequisite: it creates the checkout consumed by `-e`. If a runtime reports `Extension path does not exist` or `Unknown option: --agent-bundle`, restore the checkout with the same install command:

```bash
pi install git:github.com/eiei114/pi-agent-bundles
```

Codex bundles now require Pi `>=1.10.0` (raised from the Pi `1.1.0` minimum of Codex Conversion 3.x). Codex toolkit settings moved to `/pcc`, provider settings/compaction/usage moved to `/openai-codex`, and the default VM Code mode exposes only `exec` and `wait` at top level while `exec_command`, `write_stdin`, `apply_patch`, `view_image`, other Pi extension tools, and MCP tools are called through `exec`. Run shell reads and commands with `tools.exec_command` and edits with `tools.apply_patch`; `read`, `bash`, `edit`, and `write` are not available in this mode. An existing `pi-codex-conversion.json` that still sets `compaction.continuity` to `notes` or `notes-and-compaction` stops every agent turn, including unattended runs. Before upgrading, set it to `compaction`, or load a Notes owner such as `npm:@howaboua/pi-agent-comms` explicitly. See `CHANGELOG.md` for the full behavior change list.

Verify before enabling scheduled work:

```bash
pi list
test -f ~/.pi/agent/git/github.com/eiei114/pi-agent-bundles/shared/extensions/agent-bundle-loader.ts
```

Cursor bundles load the single Cursor provider through `shared/extensions/load-cursor-oauth.mjs`: `@rahularya01/pi-cursor`, which authenticates with Cursor's own OAuth login (`/login cursor`, the Cursor app, or the Cursor CLI) and needs no API key. Load only one Cursor provider per runtime; the retained `shared/extensions/load-cursor-sdk.mjs` keeps the API-key SDK path available for an explicit switch-back run and is not imported by any bundle.

Both Cursor provider kinds must be exactly pinned. `npm run check:cursor-deps` verifies that `@rahularya01/pi-cursor` is pinned to an installed version with a loadable extension entry, and that the retained `pi-cursor-sdk` / `@cursor/sdk` pair is registered in the installed `pi-cursor-embedded-compat` registry; otherwise the SDK path would fail closed at provider startup.

Cursor bundles also apply bounded headless tuning defaults before the provider starts (`shared/extensions/cursor-tuning.mjs`): a parked mid-tool bridge now fails and retries within two minutes instead of holding the task slot for the package default of one hour. Explicit environment values win, including `0`.

## Included bundles

Each bundle has its own `bundles/<slug>/README.md` and unique `/<slug>:bundle-status` command.

- `multica-maintenance`
- `pi-ace`
- `pi-ace-balanced`
- `pi-ace-air`
- `pi-ace-turbo`
- `pi-spark-router`
- `pi-oss-orchestrator`
- `pi-extension-research-scout`
- `pi-glm-builder`
- `cursor-composer-builder`
- `cursor-composer-core`
- `cursor-composer-connected`
- `codex-release-engineer`
- `multica-intake-agent`
- `ios-cursor-builder`
- `ios-codex54-builder`
- `ios-codex55-fixer`
- `ios-codex55-planner`

## iOS agent bundles and MCP

Generic iOS Multica agents should use the dedicated iOS bundle slices:

- `ios-cursor-builder` — SwiftUI/UI-heavy implementation and visual verification
- `ios-codex54-builder` — stable implementation, SwiftPM/Xcode builds, tests
- `ios-codex55-fixer` — Xcode/SwiftPM/signing/build-log repair
- `ios-codex55-planner` — architecture, issue slicing, App Store/privacy/testing review

`pi-mcp-adapter` is bundled so agents can use MCP servers such as `xcodebuildmcp` without loading every MCP tool directly into the prompt. Each iOS bundle includes a secret-free `mcp.json` template, but Multica agents should store that JSON through `multica agent update --mcp-config-file bundles/<slug>/mcp.json` instead of passing a local `--mcp-config C:/...` path in custom args.

The iOS bundle README files intentionally use role-specific git-package args rather than loading the full extension set everywhere: Cursor/UI and Codex builder/fixer bundles include MCP, while the planner bundle keeps only planning/review essentials.

## Shared fallback seed

`shared/extensions/seed-model-fallback.ts` writes `model-fallback/config.json` only when missing. Existing user or project config is not overwritten.

Default seeded fallback config:

```json
{
  "version": 1,
  "enabled": true,
  "rules": [
    {
      "name": "multica-zai-to-deepseek-flash",
      "matchProviders": ["zai"],
      "statuses": [429, 500, 502, 503, 504],
      "fallback": { "provider": "deepseek", "model": "deepseek-v4-flash" }
    }
  ]
}
```

## Multiple bundles in one repo

Add more bundles under `bundles/<bundle-name>/extensions` or `bundles/<bundle-name>/skills`. For Multica agents, prefer adding the role to `shared/extensions/agent-bundle-loader.ts` and selecting it with `--agent-bundle <slug>` so the agent config stays portable.

See `docs/bundle-authoring.md` before adding or changing a bundle.


## Multica run guard

For assigned Multica issue runs, the bundle injects a guard that starts with `multica issue get <issue> --output json` and keeps the run on the assigned issue workflow instead of asking for a new instruction. The guard is shared infrastructure; it does not load any context-folding extension. `v0.5.0` originally shipped this guard together with `context-mode` anchor stripping, and `v0.10.0` removes `context-mode` entirely, so the anchor handling is gone too.
