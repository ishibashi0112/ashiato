import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Names the package reads from the environment and the folder it keeps its files in.
 * Until 0.3.0 the package was called ashiato: the old names are still read, so that a project set up
 * for ashiato keeps working without changes.
 */

/** The command. */
export const COMMAND = "tazuna-db";

/** Environment variables: the name now, and the one ashiato read. */
const ENV = {
  url: ["TAZUNA_DB_URL", "ASHIATO_DB_URL"],
  browser: ["TAZUNA_DB_BROWSER", "ASHIATO_BROWSER"],
  recorder: ["TAZUNA_DB_RECORDER_URL", "ASHIATO_RECORDER_URL"],
  enabled: ["TAZUNA_DB", "ASHIATO"],
} as const;

/** An environment variable by its name now, else by the name ashiato read. */
export function fromEnv(name: keyof typeof ENV): string | undefined {
  const [now, before] = ENV[name];
  return process.env[now] ?? process.env[before];
}

/** The folder for recordings, the saved login and reports, relative to the current folder. */
export const STATE_DIR = ".tazuna-db";
/** The folder ashiato used. */
export const LEGACY_STATE_DIR = ".ashiato";

/**
 * The folder in use: `.tazuna-db`, or `.ashiato` when only that one is there (recordings made
 * with ashiato stay where they are; nothing is moved).
 */
export function stateDir(cwd = "."): string {
  return !existsSync(join(cwd, STATE_DIR)) && existsSync(join(cwd, LEGACY_STATE_DIR)) ? LEGACY_STATE_DIR : STATE_DIR;
}

/** A path in the folder in use, as typed in the terminal (`.tazuna-db/sessions`). */
export function statePath(...parts: string[]): string {
  return [stateDir(), ...parts].join("/");
}
