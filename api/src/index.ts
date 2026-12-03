import express from "express";
import { getPort, getSafeErrorMessage } from "./config.js";

let port: number;

try {
  port = getPort();
} catch (error) {
  console.error("APIを起動できません。", getSafeErrorMessage(error));
  process.exit(1);
}

const app = express();

app.use((_request, response) => {
  response.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "指定されたAPIが見つかりません。",
      details: []
    }
  });
});

const server = app.listen(port, "0.0.0.0", (error?: Error) => {
  if (error) {
    console.error("APIを起動できません。", getSafeErrorMessage(error));
    process.exit(1);
  }

  console.log(`APIがポート${port}で起動しました。`);
});

server.on("error", (error) => {
  console.error("APIサーバーでエラーが発生しました。", getSafeErrorMessage(error));
  process.exit(1);
});

let shuttingDown = false;

function shutdown(): void {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log("APIを停止しています。");

  const timeout = setTimeout(() => {
    console.error("APIの停止がタイムアウトしました。");
    server.closeAllConnections();
    process.exit(1);
  }, 5000);

  timeout.unref();

  server.close((error) => {
    clearTimeout(timeout);

    if (error) {
      console.error("APIの停止中にエラーが発生しました。", getSafeErrorMessage(error));
      process.exit(1);
    }

    console.log("APIを停止しました。");
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
