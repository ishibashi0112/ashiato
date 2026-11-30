/**
 * compat/tazuna-db and compat/ashiato: the packages that only forward to @tazuna/db (`npx tazuna-db`,
 * and the name before the rename). They are started here in a folder with a fake @tazuna/db.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { notice } from "../../../compat/ashiato/forward.js";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const read = (path: string) => JSON.parse(readFileSync(join(ROOT, path), "utf8")) as Manifest;

interface Manifest {
  name: string;
  version: string;
  bin: Record<string, string>;
  dependencies?: Record<string, string>;
  exports?: Record<string, unknown>;
  files?: string[];
  publishConfig?: { access?: string };
}

describe("package names", () => {
  const db = read("packages/db/package.json");

  it("@tazuna/db is public, its command is tazuna-db, and its package.json can be resolved (the forwarders read it)", () => {
    expect(db.name).toBe("@tazuna/db");
    expect(db.bin).toEqual({ "tazuna-db": "dist/bin.js" });
    expect(db.publishConfig?.access).toBe("public");
    expect(db.exports?.["./package.json"]).toBe("./package.json");
  });

  it("tazuna-db is published with @tazuna/db, at the same version, depending on exactly that version", () => {
    // npx keeps what it installed for a package: a range would leave `npx tazuna-db` on the first @tazuna/db it got
    const shim = read("compat/tazuna-db/package.json");
    expect(shim.name).toBe("tazuna-db");
    expect(shim.version).toBe(db.version);
    expect(shim.dependencies).toEqual({ "@tazuna/db": db.version });
    expect(shim.bin).toEqual({ "tazuna-db": "./cli.js" });
  });

  it("ashiato depends only on @tazuna/db, keeps its command and its import paths", () => {
    const shim = read("compat/ashiato/package.json");
    expect(shim.name).toBe("ashiato");
    expect(shim.bin).toEqual({ ashiato: "./cli.js" });
    expect(Object.keys(shim.dependencies ?? {})).toEqual(["@tazuna/db"]);
    // frozen at 0.4.0 (then deprecated): it isn't published again with each @tazuna/db
    expect(shim.dependencies?.["@tazuna/db"]).toBe(`^${shim.version}`);
    expect(Object.keys(shim.exports ?? {})).toEqual([".", "./vite", "./playwright"]);
    const files = readdirSync(join(ROOT, "compat", "ashiato"));
    for (const name of ["index", "vite", "playwright"]) {
      for (const ext of [".js", ".cjs", ".d.ts", ".d.cts"]) expect(files).toContain(name + ext);
    }
  });

  it("ashiato says it was renamed, with the command to use from now on", () => {
    expect(notice(["schema", "--data"])).toContain("同じ処理を npx tazuna-db schema で実行します");
    expect(notice([])).toContain("今後は npx tazuna-db を使ってください");
    expect(notice(["--version"])).toContain("npx tazuna-db を使ってください");
  });
});

describe("forwarding", () => {
  /** node_modules/<name> (the package under test) and a fake @tazuna/db that prints its arguments and ends with 3. */
  function install(name: "tazuna-db" | "ashiato"): string {
    const dir = mkdtempSync(join(tmpdir(), "tazuna-db-compat-"));
    const shim = join(dir, "node_modules", name);
    const db = join(dir, "node_modules", "@tazuna", "db");
    mkdirSync(shim, { recursive: true });
    mkdirSync(join(db, "dist"), { recursive: true });
    for (const file of readdirSync(join(ROOT, "compat", name))) copyFileSync(join(ROOT, "compat", name, file), join(shim, file));
    writeFileSync(join(db, "package.json"), JSON.stringify({ name: "@tazuna/db", version: "9.9.9", type: "module", bin: { "tazuna-db": "dist/bin.js" } }));
    writeFileSync(join(db, "dist", "bin.js"), "process.stdout.write(JSON.stringify(process.argv.slice(2)));\nprocess.exitCode = 3;\n");
    return shim;
  }

  it("tazuna-db passes the arguments as they are and ends with @tazuna/db's exit code, saying nothing", () => {
    const shim = install("tazuna-db");
    const result = spawnSync(process.execPath, [join(shim, "cli.js"), "query", "a b.sql", "$(echo x)"], { encoding: "utf8" });
    expect(result.status).toBe(3);
    expect(JSON.parse(result.stdout)).toEqual(["query", "a b.sql", "$(echo x)"]);
    expect(result.stderr).toBe("");
  });

  it("ashiato does the same after one line on stderr (stdout stays the command's: `ashiato mcp` speaks on it)", () => {
    const shim = install("ashiato");
    const result = spawnSync(process.execPath, [join(shim, "cli.js"), "mcp", "--db", "sqlite:./dev.db"], { encoding: "utf8" });
    expect(result.status).toBe(3);
    expect(JSON.parse(result.stdout)).toEqual(["mcp", "--db", "sqlite:./dev.db"]);
    expect(result.stderr).toContain("ashiato は @tazuna/db に改名しました");
    expect(result.stderr.trim().split("\n")).toHaveLength(1);
  });

  it("says what to install when @tazuna/db isn't there", () => {
    const lone = join(mkdtempSync(join(tmpdir(), "tazuna-db-compat-")), "node_modules", "tazuna-db");
    mkdirSync(lone, { recursive: true });
    for (const file of ["cli.js", "package.json"]) copyFileSync(join(ROOT, "compat", "tazuna-db", file), join(lone, file));
    // pnpm's scripts set NODE_PATH to the workspace's packages: leave it out, as a person's terminal does
    const { NODE_PATH: _, ...env } = process.env;
    const missing = spawnSync(process.execPath, [join(lone, "cli.js")], { encoding: "utf8", env });
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("npm install -D @tazuna/db");
  });
});
