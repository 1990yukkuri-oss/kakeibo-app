import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AIエージェント向けのルールはリポジトリ直下のAGENTS.mdで管理するため、
  // Next.jsによるAGENTS.mdの自動生成を止める
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;