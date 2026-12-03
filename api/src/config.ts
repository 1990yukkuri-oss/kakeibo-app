class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

const safeErrorMessages: Readonly<Record<string, string>> = {
  EADDRINUSE: "指定されたポートは既に使用されています。",
  EACCES: "必要なアクセス権がありません。",
  ECONNREFUSED: "接続先が接続を受け付けていません。",
  ENOTFOUND: "接続先の名前を解決できません。",
  ETIMEDOUT: "接続がタイムアウトしました。",
  "28P01": "DBのユーザー名またはパスワードを確認してください。",
  "3D000": "指定されたDBが存在しません。"
};

export function getSafeErrorMessage(error: unknown): string {
  if (error instanceof ConfigurationError) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    const message = safeErrorMessages[error.code];

    if (typeof message === "string") {
      return `${error.code}: ${message}`;
    }
  }

  return "原因の詳細は表示できません。";
}

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (value === undefined || value.trim() === "") {
    throw new ConfigurationError(`${name}が設定されていません。`);
  }

  return value;
}

export function getPort(): number {
  const value = getRequiredEnv("PORT");

  if (!/^[0-9]+$/.test(value)) {
    throw new ConfigurationError("PORTは1〜65535の整数で指定してください。");
  }

  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ConfigurationError("PORTは1〜65535の整数で指定してください。");
  }

  return port;
}

export function getDatabaseUrl(): string {
  const value = getRequiredEnv("DATABASE_URL");
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new ConfigurationError("DATABASE_URLの形式が正しくありません。");
  }

  if (
    !["postgresql:", "postgres:"].includes(url.protocol) ||
    url.hostname === "" ||
    url.username === "" ||
    url.password === "" ||
    url.pathname.length <= 1
  ) {
    throw new ConfigurationError(
      "DATABASE_URLにPostgreSQLの接続先・ユーザー・パスワード・DB名を設定してください。"
    );
  }

  return value;
}
