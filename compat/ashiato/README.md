# ashiato → @tazuna/db

ashiato は 0.4.0 で **@tazuna/db** に改名しました(打つコマンドは `tazuna-db`)。tazuna(AI チャットで開発する道具)と組んで使う DB の確認の道具として、名前を tazuna にそろえました。
このパッケージは、`npx ashiato ...` を `tazuna-db ...` として呼ぶだけの互換パッケージです(引数はそのまま。実行のたびに改名を知らせる 1 行を標準エラーに出します)。
`import ... from "ashiato/vite"` と `"ashiato/playwright"` も、@tazuna/db のものをそのまま返します。

```bash
npm install -D @tazuna/db          # 旧 npm install -D ashiato
npx tazuna-db schema --data        # 旧 npx ashiato schema --data
npx tazuna-db query checks/x.sql   # 旧 npx ashiato query checks/x.sql
npx tazuna-db verify checks/x.verify.md
```

```ts
import tazunaDb from "@tazuna/db/vite";                // 旧 import ashiato from "ashiato/vite"
import { test, expect } from "@tazuna/db/playwright";  // 旧 "ashiato/playwright"
test.use({ tazunaDb: { ignoreColumns: ["updated_at"] } }); // 旧 test.use({ ashiato: { ... } })
```

- 旧名のままでも動きます: 環境変数 `ASHIATO_DB_URL` など、記録の置き場 `.ashiato/`(`.tazuna-db/` が無ければそのまま使います)、`test.use({ ashiato: { ... } })`
- 使い方: https://github.com/ishibashi0112/ashiato#readme

ashiato was renamed to **@tazuna/db** (command: `tazuna-db`). This package only forwards to it.
