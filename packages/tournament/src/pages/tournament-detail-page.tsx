import { useState } from "react";
import { Trans, useArcParams, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Badge, Separator } from "@arcote.tech/arc-ds";
import { Settings } from "lucide-react";
import { useTournamentScope } from "../context";
import { useTeamScope } from "@turnieje-koszykarskie/team";

export default function TournamentDetailPage() {
  const { id } = useArcParams();
  const navigate = useArcNavigate();
  const tournamentScope = useTournamentScope();
  const teamScope = useTeamScope();

  const [tournament, loading] = tournamentScope.useQuery().tournament.get({ _id: id! });
  const [matches] = tournamentScope.useQuery().match.getByTournament({ tournamentId: id! });
  const [entries] = teamScope.useQuery().tournamentEntry.getByTournament({ tournamentId: id! });
  const [myTeams] = teamScope.useQuery().teamMember.getMyTeams();

  const teamCommands = teamScope.useMutation();

  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [entering, setEntering] = useState(false);

  if (loading) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        <Trans>Ładowanie...</Trans>
      </p>
    );
  }

  if (!tournament) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        <Trans>Turniej nie znaleziony</Trans>
      </p>
    );
  }

  const ownerTeams = (myTeams ?? []).filter((m) => m.role === "owner" && m.status === "active");

  const handleEnter = async () => {
    if (!selectedTeamId) return;
    setEntering(true);
    await teamCommands.tournamentEntry.enter({
      tournamentId: id!,
      teamId: selectedTeamId,
    });
    setSelectedTeamId("");
    setEntering(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">{tournament.name}</h1>
          {tournament.description && (
            <p className="text-sm text-muted-foreground mt-0.5">
              {tournament.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={tournament.status === "open" ? "default" : "secondary"}>
            {tournament.status}
          </Badge>
          <Button
            icon={Settings}
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/tournament/${id}/manage`)}
          />
        </div>
      </div>

      <Separator />

      {/* Zapisz drużynę */}
      {tournament.status === "open" && ownerTeams.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <Trans>Zapisz drużynę</Trans>
          </h2>
          <Box className="p-3 flex items-end gap-3">
            <div className="flex-1">
              <select
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
              >
                <option value="">Wybierz drużynę...</option>
                {ownerTeams.map((t) => (
                  <option key={t.teamId} value={t.teamId}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <Button
              label={<Trans>Zapisz</Trans>}
              size="sm"
              onClick={handleEnter}
              disabled={entering || !selectedTeamId}
            />
          </Box>
        </section>
      )}

      <Separator />

      {/* Zgłoszone drużyny */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Zgłoszone drużyny</Trans> ({entries?.length ?? 0})
        </h2>
        {(!entries || entries.length === 0) ? (
          <p className="text-sm text-muted-foreground">
            <Trans>Brak zgłoszonych drużyn</Trans>
          </p>
        ) : (
          <div className="space-y-2">
            {entries.map((e) => (
              <Box key={e._id} className="flex items-center justify-between p-3">
                <p className="text-sm font-medium">{e.teamId}</p>
                <Badge variant={e.status === "confirmed" ? "default" : "secondary"}>
                  {e.status}
                </Badge>
              </Box>
            ))}
          </div>
        )}
      </section>

      <Separator />

      {/* Mecze */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Mecze</Trans> ({matches?.length ?? 0})
        </h2>
        {(!matches || matches.length === 0) ? (
          <p className="text-sm text-muted-foreground">
            <Trans>Brak zaplanowanych meczy</Trans>
          </p>
        ) : (
          <div className="space-y-2">
            {matches.map((m) => (
              <Box key={m._id} className="flex items-center justify-between p-3">
                <div className="text-sm">
                  <span className="font-medium">{m.homeTeam}</span>
                  {" vs "}
                  <span className="font-medium">{m.awayTeam}</span>
                </div>
                <div className="flex items-center gap-2">
                  {m.homeScore != null && (
                    <span className="text-sm font-bold">
                      {m.homeScore} : {m.awayScore}
                    </span>
                  )}
                  <Badge variant="secondary">{m.status}</Badge>
                </div>
              </Box>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
