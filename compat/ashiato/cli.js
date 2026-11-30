#!/usr/bin/env node
/**
 * ashiato — renamed to @tazuna/db (its command is tazuna-db) in 0.4.0. This package only forwards to it.
 * It says so on stderr, then starts the CLI of the @tazuna/db it depends on with the
 * same node and the same arguments (an argument array, no shell). The exit code is @tazuna/db's.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { notice } from "./forward.js";

/** The CLI of the @tazuna/db this package depends on. */
function cliPath() {
  const packageJson = createRequire(import.meta.url).resolve("@tazuna/db/package.json");
  const pkg = JSON.parse(readFileSync(packageJson, "utf8"));
  const bin = typeof pkg.bin === "string" ? pkg.bin : (pkg.bin?.["tazuna-db"] ?? "dist/bin.js");
  return resolve(dirname(packageJson), bin);
}

function main(argv) {
  process.stderr.write(notice(argv) + "\n");
  let cli;
  try {
    cli = cliPath();
  } catch (error) {
    process.stderr.write(`[ashiato] @tazuna/db is not installed (${error instanceof Error ? error.message : String(error)}). Run: npm install -D @tazuna/db\n`);
    return 1;
  }
  // Ctrl+C reaches the child too (a recording saves its session first): wait for it to end
  process.on("SIGINT", () => {});
  const result = spawnSync(process.execPath, [cli, ...argv], { stdio: "inherit" });
  if (result.error !== undefined) {
    process.stderr.write(`[ashiato] couldn't start @tazuna/db: ${result.error.message}\n`);
    return 1;
  }
  return result.status ?? 1;
}

process.exitCode = main(process.argv.slice(2));
