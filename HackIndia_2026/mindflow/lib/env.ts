/**
 * Environment variable validation for production deployments
 */

export function validateEnvironment(): void {
  const required = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    const isDev = process.env.NODE_ENV !== "production";
    if (!isDev) {
      throw new Error(
        `Missing required environment variables: ${missing.join(", ")}\n` +
        "Please check your .env.local file and the deployment environment."
      );
    }
  }
}

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
};
