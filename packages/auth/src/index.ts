import { module, page, wrapper, BlankLayout } from "@arcote.tech/platform";
import { lazy } from "react";
import { context, accountId, token, Account, OAuthIdentity } from "./context";
import { AuthProviderWrapper, ProtectedRouteWrapper } from "./providers";

const SignInPage = lazy(() => import("./sign-in-page"));

export const auth = module("auth")
  .context(context, "user")
  .public({
    signIn: page("/sign-in", SignInPage, { layout: BlankLayout }),
  })
  .private([
    wrapper(AuthProviderWrapper, { order: 0 }),
    wrapper(ProtectedRouteWrapper, { order: 100 }),
  ])
  .build({
    ids: { userId: accountId },
    tokens: { userToken: token },
    aggregates: { Account, OAuthIdentity },
  });

export type Auth = typeof auth;
export { token as userToken } from "./context";
export { useUserScope } from "./scope";
export const authEnabledProviders: string[] = ["google"];
