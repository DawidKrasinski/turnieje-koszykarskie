import { auth as createAuth } from "@arcote.tech/arc-auth";
import { string, stringEnum } from "@arcote.tech/arc";

const {
  context: rawContext,
  accountId,
  token,
  Account,
  OAuthIdentity,
} = createAuth({
  name: "user",
  customFields: {
    displayName: string().minLength(1).maxLength(100),
    avatarUrl: string().optional(),
    role: stringEnum(["user", "admin"]).default("user"),
  },
  tokenFields: ["role"] as const,
  secret: ONLY_SERVER ? process.env.USER_TOKEN_SECRET : undefined,
})
  .useOAuth({
    providers: ONLY_SERVER
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID ?? "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
          },
        }
      : undefined,
    baseUrl: ONLY_SERVER
      ? process.env.BASE_URL || "http://localhost:5005"
      : undefined,
  })
  .build();

const accounts = rawContext.get("userAccounts")!;
export const context = rawContext.replace(
  "userAccounts",
  accounts.withSeeds([
    {
      email: "przemek.krasinski@gmail.com",
      displayName: "Przemek",
      role: "admin",
      isEmailVerified: true,
      authMethod: "oauth",
      registeredAt: new Date(),
    },
  ]),
);

export { accountId, token, Account, OAuthIdentity };
