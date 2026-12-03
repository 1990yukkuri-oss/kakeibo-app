import pg from "pg";
import type { Client } from "pg";
import { getDatabaseUrl, getSafeErrorMessage } from "../config.js";

async function main(): Promise<void> {
  let client: Client | undefined;
  let succeeded = false;

  try {
    client = new pg.Client({
      connectionString: getDatabaseUrl(),
      connectionTimeoutMillis: 5000,
      query_timeout: 5000,
      statement_timeout: 5000
    });

    client.on("error", (error) => {
      console.error("DBとの接続でエラーが発生しました。", getSafeErrorMessage(error));
      process.exitCode = 1;
    });

    await client.connect();

    const result = await client.query<{ value: number }>(
      "SELECT 1 AS value"
    );

    if (result.rows.length !== 1 || result.rows[0]?.value !== 1) {
      throw new Error("DB接続確認の結果が正しくありません。");
    }

    succeeded = true;
  } catch (error) {
    console.error(
      "DB接続確認に失敗しました。DBの起動状態と接続設定を確認してください。",
      getSafeErrorMessage(error)
    );
    process.exitCode = 1;
  } finally {
    if (client) {
      try {
        await client.end();
      } catch (error) {
        console.error("DB接続の終了処理に失敗しました。", getSafeErrorMessage(error));
        process.exitCode = 1;
      }
    }
  }

  if (succeeded && process.exitCode !== 1) {
    console.log("DB接続確認に成功しました。");
  }
}

await main();
