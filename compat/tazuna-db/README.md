# tazuna-db

`npx tazuna-db ...` で **@tazuna/db** を使うためのパッケージです。中身は、同じ版の @tazuna/db のコマンドを呼ぶだけです(@tazuna/db と同時に公開します)。

```bash
npx tazuna-db schema --data        # テスト用 DB のテーブル定義とデータの姿を docs/db/schema.md に
npx tazuna-db query checks/x.sql   # チャットの AI が書いた SELECT を参照専用で実行し、結果をコピー
npx tazuna-db verify checks/x.verify.md
```

プロジェクトに入れるときは `npm install -D @tazuna/db` です(Vite プラグイン `@tazuna/db/vite`、Playwright の `@tazuna/db/playwright` もこちら)。

- 使い方: https://github.com/ishibashi0112/ashiato#readme

The `tazuna-db` command of **@tazuna/db**, for `npx tazuna-db`. Install `@tazuna/db` in a project.
