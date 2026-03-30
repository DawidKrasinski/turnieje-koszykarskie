import { AuthProvider, ProtectedRoute, useAuth } from "@arcote.tech/arc-auth";
import { useArcRoute, useArcNavigate } from "@arcote.tech/platform";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { useUserScope } from "./scope";

export function AuthProviderWrapper({ children }: { children: ReactNode }) {
  const scope = useUserScope();
  const initialToken = scope.useToken();
  return (
    <AuthProvider
      onTokenChange={scope.setToken}
      initialToken={initialToken}
    >
      {children}
    </AuthProvider>
  );
}

export function ProtectedRouteWrapper({ children }: { children: ReactNode }) {
  const currentPath = useArcRoute();
  const navigate = useArcNavigate();

  if (currentPath.startsWith("/sign-in")) {
    return <>{children}</>;
  }

  return (
    <ProtectedRoute currentPath={currentPath} navigate={navigate}>
      <AccountValidator>{children}</AccountValidator>
    </ProtectedRoute>
  );
}

function AccountValidator({ children }: { children: ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useArcNavigate();
  const scope = useUserScope();

  const [account, loading] = scope.useQuery().userAccounts.getMe();

  useEffect(() => {
    if (!isAuthenticated || loading) return;
    if (account === undefined) {
      logout();
      navigate("/sign-in");
    }
  }, [isAuthenticated, loading, account, logout, navigate]);

  if (loading || account === undefined) {
    return null;
  }

  return <>{children}</>;
}
