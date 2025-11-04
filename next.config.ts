import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: false,
  serverExternalPackages: ["pino-pretty", "lokijs", "encoding"],
};

export default nextConfig;
