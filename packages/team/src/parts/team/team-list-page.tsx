import { Trans, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Badge, Separator } from "@arcote.tech/arc-ds";
import { Plus, Users, Mail } from "lucide-react";
import { useTeamScope } from "../../context";
import { useUserScope } from "@turnieje-koszykarskie/auth";

function TeamListItem({ teamId, role }: { teamId: string; role: string }) {
  const scope = useTeamScope();
  const navigate = useArcNavigate();
  const [team] = scope.useQuery().team.get({ _id: teamId });

  return (
    <Box
      className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
      onClick={() => navigate(`/team/${teamId}`)}
    >
      <div>
        <p className="font-medium">{team?.name ?? "..."}</p>
      </div>
      <Badge variant={role === "owner" ? "default" : "secondary"}>
        {role}
      </Badge>
    </Box>
  );
}

export default function TeamListPage() {
  const scope = useTeamScope();
  const navigate = useArcNavigate();
  const [memberships, loading] = scope.useQuery().teamMember.getMyTeams();
  const userScope = useUserScope();
  const [account] = userScope.useQuery().userAccounts.getMe();
  const [invitations] = scope
    .useQuery()
    .teamMember.getMyInvitations({ email: account?.email });
  const commands = scope.useMutation();

  const handleAccept = async (memberId: string) => {
    await commands.teamMember.acceptInvitation({ _id: memberId });
  };

  const activeMembers = (memberships ?? []).filter((m) => m.status === "active");

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">
          <Trans>Moje drużyny</Trans>
        </h1>
        <Button
          icon={Plus}
          label={<Trans>Nowa drużyna</Trans>}
          size="sm"
          onClick={() => navigate("/team/create")}
        />
      </div>

      {/* Zaproszenia */}
      {invitations && invitations.length > 0 && (
        <>
          <section className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              <Mail className="inline size-3.5 mr-1" />
              <Trans>Zaproszenia</Trans>
            </h2>
            {invitations.map((inv) => (
              <Box
                key={inv._id}
                className="flex items-center justify-between p-3"
              >
                <div>
                  <p className="text-sm font-medium">{inv.name}</p>
                  <p className="text-xs text-muted-foreground">
                    <Trans>Zaproszenie do drużyny</Trans>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    <Trans>Oczekuje</Trans>
                  </Badge>
                  <Button
                    label={<Trans>Dołącz</Trans>}
                    size="xs"
                    onClick={() => handleAccept(inv._id)}
                  />
                </div>
              </Box>
            ))}
          </section>
          <Separator />
        </>
      )}

      {loading && (
        <p className="text-sm text-muted-foreground">
          <Trans>Ładowanie...</Trans>
        </p>
      )}

      {!loading && activeMembers.length === 0 && (
        <Box className="p-8 text-center">
          <Users className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            <Trans>Nie masz jeszcze żadnych drużyn. Utwórz pierwszą!</Trans>
          </p>
        </Box>
      )}

      <div className="space-y-2">
        {activeMembers.map((m) => (
          <TeamListItem key={m._id} teamId={m.teamId} role={m.role} />
        ))}
      </div>
    </div>
  );
}
