/**
 * What `ashiato` says before it forwards to tazuna-db (a pure function). The commands and their
 * arguments did not change in the rename: only the name.
 */

/** tazuna-db's commands, for the notice. */
const COMMANDS = ["tables", "record", "show", "export", "codegen", "checkpoint", "steps", "mcp", "schema", "query", "verify", "pack", "export-tests"];

/**
 * @param {readonly string[]} argv the arguments ashiato got
 * @returns {string}
 */
export function notice(argv) {
  const first = argv[0];
  const command = first !== undefined && COMMANDS.includes(first) ? `npx tazuna-db ${first}` : "npx tazuna-db";
  return `[ashiato] ashiato は @tazuna/db に改名しました(コマンドは tazuna-db)。同じ処理を ${command} で実行します。今後は ${command} を使ってください(renamed to @tazuna/db: use ${command})。`;
}
