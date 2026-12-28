import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import modelFallback from "../../../node_modules/pi-model-fallback/extensions/index.ts";
import seedModelFallback from "../../../shared/extensions/seed-model-fallback.ts";
import fff from "../../../node_modules/pi-fff/index.ts";
import nonAsciiGuard from "../../../node_modules/pi-fff-non-ascii-guard/extensions/pi-fff-non-ascii-guard.ts";
import smartFetch from "../../../node_modules/pi-smart-fetch/dist/index.js";
import mcpAdapter from "../../../node_modules/pi-mcp-adapter/index.ts";
import multicaSpine from "../../../node_modules/pi-multica-spine/extensions/index.ts";
import postContextGuard from "../../../shared/multica-run-guard/extensions/multica-run-guard.ts";
import codexConversion from "../../../node_modules/@howaboua/pi-codex-conversion/dist/index.js";
import codexProvider from "../../../node_modules/@howaboua/pi-codex-provider/dist/index.js";
import status from "./status.ts";

export default async function IosCodex55FixerBundle(pi: ExtensionAPI) {
  await modelFallback(pi);
  await seedModelFallback(pi);
  await fff(pi);
  await nonAsciiGuard(pi);
  await smartFetch(pi);
  await mcpAdapter(pi);
  await multicaSpine(pi);
  await postContextGuard(pi);
  await codexConversion(pi);
  await codexProvider(pi);
  await status(pi);
}
