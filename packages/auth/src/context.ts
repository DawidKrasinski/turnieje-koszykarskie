import { auth as createAuth } from "@arcote.tech/arc-auth";
import { string } from "@arcote.tech/arc";

const {
  context,
  accountId,
  token,
  Account,
  OAuthIdentity,
} = createAuth({
  name: "user",
  customFields: {
    displayName: string().minLength(1).maxLength(100),
    avatarUrl: string().optional(),
  },
  tokenFields: [] as const,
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

export { context, accountId, token, Account, OAuthIdentity };
