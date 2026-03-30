import { Trans, useI18n } from "@arcote.tech/platform";
import { Settings, Globe, Sun, Moon, LogOut, Check } from "lucide-react";
import { Button, Tooltip, Avatar, Separator } from "@arcote.tech/arc-ds";
import { useTheme, useToolbarExpand, useArcNavigate } from "@arcote.tech/platform";
import { useUserScope } from "@turnieje-koszykarskie/auth";

function useCurrentUser() {
  const scope = useUserScope();
  const [account, loading] = scope.useQuery().userAccounts.getMe();
  return {
    displayName: account?.displayName,
    email: account?.email,
    avatarUrl: account?.avatarUrl,
    isLoading: loading,
  };
}

function getInitials(name?: string, email?: string): string {
  if (name) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }
  if (email) return email[0].toUpperCase();
  return "?";
}

function SettingsPanel({ displayName, email, avatarUrl }: { displayName?: string; email?: string; avatarUrl?: string }) {
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, locales } = useI18n();
  const scope = useUserScope();
  const navigate = useArcNavigate();

  const handleLogout = () => {
    scope.setToken(null);
    navigate("/sign-in");
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 px-1">
        <Avatar src={avatarUrl} fallback={getInitials(displayName, email)} size="sm" />
        <div className="min-w-0">
          {displayName && (
            <p className="text-sm font-medium truncate">{displayName}</p>
          )}
          {email && (
            <p className="text-xs text-muted-foreground truncate">{email}</p>
          )}
        </div>
      </div>

      <Separator />

      <div>
        <p className="mb-1 text-xs font-medium text-muted-foreground">
          <Trans>Język</Trans>
        </p>
        <div className="flex gap-1">
          {Object.keys(locales).map((loc) => (
            <Button
              key={loc}
              icon={locale === loc ? Check : Globe}
              label={<Trans>{loc}</Trans>}
              variant={locale === loc ? "secondary" : "ghost"}
              isActive={locale === loc}
              onClick={() => setLocale(loc)}
            />
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <p className="mb-1 text-xs font-medium text-muted-foreground">
          <Trans>Motyw</Trans>
        </p>
        <div className="flex gap-1">
          <Button
            icon={Sun}
            label={<Trans>Jasny</Trans>}
            variant={theme === "light" ? "secondary" : "ghost"}
            isActive={theme === "light"}
            onClick={() => setTheme("light")}
          />
          <Button
            icon={Moon}
            label={<Trans>Ciemny</Trans>}
            variant={theme === "dark" ? "secondary" : "ghost"}
            isActive={theme === "dark"}
            onClick={() => setTheme("dark")}
          />
        </div>
      </div>

      <Separator />

      <Button
        icon={LogOut}
        label={<Trans>Wyloguj</Trans>}
        variant="ghost"
        displayMode="expanded"
        className="text-destructive"
        onClick={handleLogout}
      />
    </div>
  );
}

export function UserMenu() {
  const { toggle, expandedId } = useToolbarExpand();
  const isOpen = expandedId === "settings";
  const { displayName, email, avatarUrl, isLoading } = useCurrentUser();

  const initials = isLoading ? "..." : getInitials(displayName, email);
  const label = displayName ?? email ?? "";

  return (
    <div className="flex items-center gap-1">
      <Tooltip
        content={<Trans>Ustawienia konta, język i motyw</Trans>}
        side="bottom"
      >
        <button
          className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
          onClick={() => toggle("settings", <SettingsPanel displayName={displayName} email={email} avatarUrl={avatarUrl} />)}
        >
          <Avatar src={avatarUrl} fallback={initials} size="sm" />
          {label && (
            <span className="hidden text-sm font-medium sm:inline">
              {label}
            </span>
          )}
          <Settings
            className={`size-3.5 opacity-50 transition-transform ${isOpen ? "rotate-90" : ""}`}
          />
        </button>
      </Tooltip>
    </div>
  );
}
