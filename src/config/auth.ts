import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db.js";

const betterAuthUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:4001";
const betterAuthSecret =
  process.env.BETTER_AUTH_SECRET ?? "development-secret-change-in-production-32chars";
const isHttps = betterAuthUrl.startsWith("https://");

const trustedOrigins = (process.env.CORS_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
export const isGoogleAuthEnabled = Boolean(googleClientId && googleClientSecret);

export const auth = betterAuth({
  appName: "Mamoru",
  baseURL: betterAuthUrl,
  secret: betterAuthSecret,
  trustedOrigins,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: false,
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  ...(isGoogleAuthEnabled
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  advanced: {
    defaultCookieAttributes: {
      sameSite: isHttps ? "none" : "lax",
      secure: isHttps,
      httpOnly: true,
    },
  },
  user: {
    modelName: "msUser",
  },
  session: {
    modelName: "trSession",
  },
  account: {
    modelName: "msAccount",
  },
  verification: {
    modelName: "trVerification",
  },
});
