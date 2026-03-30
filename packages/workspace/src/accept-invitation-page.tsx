import { Trans, useArcParams, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button } from "@arcote.tech/arc-ds";
import { UserPlus, AlertCircle } from "lucide-react";
import { useState } from "react";
import { useWorkspaceScope } from "./context";

export default function AcceptInvitationPage() {
  const { token } = useArcParams();
  const navigate = useArcNavigate();
  const scope = useWorkspaceScope();
  const commands = scope.useMutation();

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async () => {
    if (!token) return;
    setStatus("loading");

    const result = await commands.creatorWorkspaceInvitations.acceptInvitation({
      token,
    });

    if (result?.error) {
      setError(result.error);
      setStatus("error");
      return;
    }

    if (result?.token) {
      scope.setToken(result.token);
    }

    setStatus("success");
    setTimeout(() => navigate("/"), 1500);
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Box className="max-w-sm w-full p-6 space-y-4 text-center">
        {status === "success" ? (
          <>
            <UserPlus className="h-10 w-10 text-green-500 mx-auto" />
            <h1 className="text-lg font-semibold">
              <Trans>Dołączyłeś do workspace!</Trans>
            </h1>
            <p className="text-sm text-muted-foreground">
              <Trans>Przekierowywanie...</Trans>
            </p>
          </>
        ) : status === "error" ? (
          <>
            <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
            <h1 className="text-lg font-semibold">
              <Trans>Nie udało się dołączyć</Trans>
            </h1>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button
              label={<Trans>Wróć na stronę główną</Trans>}
              onClick={() => navigate("/")}
            />
          </>
        ) : (
          <>
            <UserPlus className="h-10 w-10 text-primary mx-auto" />
            <h1 className="text-lg font-semibold">
              <Trans>Zaproszenie do workspace</Trans>
            </h1>
            <p className="text-sm text-muted-foreground">
              <Trans>
                Kliknij poniżej, aby dołączyć do workspace.
              </Trans>
            </p>
            <Button
              label={<Trans>Dołącz</Trans>}
              icon={UserPlus}
              onClick={handleAccept}
              disabled={status === "loading"}
            />
          </>
        )}
      </Box>
    </div>
  );
}
