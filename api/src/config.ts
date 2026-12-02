function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (value === undefined || value.trim() === "") {
    throw new Error(`${name}が設定されていません。`);
  }

  return value;
}

export function getPort(): number {
  const value = getRequiredEnv("PORT");

  if (!/^[0-9]+$/.test(value)) {
    throw new Error("PORTは1〜65535の整数で指定してください。");
  }

  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORTは1〜65535の整数で指定してください。");
  }

  return port;
}

export function getDatabaseUrl(): string {
  const value = getRequiredEnv("DATABASE_URL");
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error("DATABASE_URLの形式が正しくありません。");
  }

  if (
    !["postgresql:", "postgres:"].includes(url.protocol) ||
    url.hostname === "" ||
    url.username === "" ||
    url.password === "" ||
    url.pathname.length <= 1
  ) {
    throw new Error(
      "DATABASE_URLにPostgreSQLの接続先・ユーザー・パスワード・DB名を設定してください。"
    );
  }

  return value;
}