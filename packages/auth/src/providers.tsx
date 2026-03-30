import { AuthProvider, ProtectedRoute, useAuth } from "@arcote.tech/arc-auth";
import { useArcRoute, useArcNavigate } from "@arcote.tech/platform";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { useUserScope } from "./scope";

/**
 * Wrapper: AuthProvider z bridge do platform model (setAuthToken).
 * Order: 0 — opakowuje wszystko.
 */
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

/**
 * Wrapper: ProtectedRoute z bridge do arc-ui router.
 * Order: 100 — wewnątrz AuthProvider.
 * Bypasses protection for /sign-in path.
 * Validates that the user account exists — if not, destroys token.
 */
export function ProtectedRouteWrapper({ children }: { children: ReactNode }) {
  const currentPath = useArcRoute();
  const navigate = useArcNavigate();

  // Don't protect auth pages and workspace creation
  if (
    currentPath.startsWith("/sign-in") ||
    currentPath.startsWith("/create-workspace") ||
    currentPath.startsWith("/pricing")
  ) {
    return <>{children}</>;
  }

  return (
    <ProtectedRoute currentPath={currentPath} navigate={navigate}>
      <AccountValidator>{children}</AccountValidator>
    </ProtectedRoute>
  );
}

/**
 * Validates that the authenticated user's account still exists in the DB.
 * If not (e.g. DB wiped), logs out and redirects to sign-in.
 * Only renders inside ProtectedRoute (user is authenticated).
 */
function AccountValidator({ children }: { children: ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useArcNavigate();
  const scope = useUserScope();

  const [account, loading] = scope.useQuery().userAccounts.getMe();

  useEffect(() => {
    if (!isAuthenticated || loading) return;

    // Query returned but no account found — token is stale
    if (account === undefined) {
      logout();
      navigate("/sign-in");
    }
  }, [isAuthenticated, loading, account, logout, navigate]);

  // While validating, show nothing (ProtectedRoute already shows loader initially)
  if (loading || account === undefined) {
    return null;
  }

  return <>{children}</>;
}
