import { useState } from "react";
import { Trans, useArcParams, useArcNavigate } from "@arcote.tech/platform";
import { Box, Button, Badge, Input, Separator } from "@arcote.tech/arc-ds";
import { Plus, ArrowLeft } from "lucide-react";
import { useTournamentScope } from "../context";
import { useTeamScope } from "@turnieje-koszykarskie/team";

export default function ManageTournamentPage() {
  const { id } = useArcParams();
  const navigate = useArcNavigate();
  const tournamentScope = useTournamentScope();
  const teamScope = useTeamScope();

  const [tournament, loading] = tournamentScope.useQuery().tournament.get({ _id: id! });
  const [entries] = teamScope.useQuery().tournamentEntry.getByTournament({ tournamentId: id! });
  const tournamentCommands = tournamentScope.useMutation();
  const teamCommands = teamScope.useMutation();

  const [homeTeam, setHomeTeam] = useState("");
  const [awayTeam, setAwayTeam] = useState("");
  const [creatingMatch, setCreatingMatch] = useState(false);

  if (loading || !tournament) {
    return (
      <p className="p-4 text-sm text-muted-foreground">
        <Trans>Ładowanie...</Trans>
      </p>
    );
  }

  const handleCreateMatch = async () => {
    if (!homeTeam.trim() || !awayTeam.trim()) return;
    setCreatingMatch(true);
    await tournamentCommands.match.createMatch({
      tournamentId: id!,
      homeTeam: homeTeam.trim(),
      awayTeam: awayTeam.trim(),
    });
    setHomeTeam("");
    setAwayTeam("");
    setCreatingMatch(false);
  };

  const handleConfirm = async (entryId: string) => {
    await teamCommands.tournamentEntry.changeStatus({
      _id: entryId,
      status: "confirmed",
    });
  };

  const handleReject = async (entryId: string) => {
    await teamCommands.tournamentEntry.changeStatus({
      _id: entryId,
      status: "rejected",
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <div className="flex items-center gap-3">
        <Button
          icon={ArrowLeft}
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/tournament/${id}`)}
        />
        <h1 className="text-lg font-semibold">
          <Trans>Zarządzaj:</Trans> {tournament.name}
        </h1>
      </div>

      <Separator />

      {/* Zgłoszenia drużyn */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Zgłoszenia drużyn</Trans>
        </h2>
        {(!entries || entries.length === 0) ? (
          <p className="text-sm text-muted-foreground">
            <Trans>Brak zgłoszeń</Trans>
          </p>
        ) : (
          <div className="space-y-2">
            {entries.map((e) => (
              <Box key={e._id} className="flex items-center justify-between p-3">
                <p className="text-sm font-medium">{e.teamId}</p>
                <div className="flex items-center gap-2">
                  <Badge variant={e.status === "confirmed" ? "default" : "secondary"}>
                    {e.status}
                  </Badge>
                  {e.status === "pending" && (
                    <>
                      <Button
                        label={<Trans>Potwierdź</Trans>}
                        size="xs"
                        onClick={() => handleConfirm(e._id)}
                      />
                      <Button
                        label={<Trans>Odrzuć</Trans>}
                        size="xs"
                        variant="ghost"
                        onClick={() => handleReject(e._id)}
                      />
                    </>
                  )}
                </div>
              </Box>
            ))}
          </div>
        )}
      </section>

      <Separator />

      {/* Dodawanie meczu */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Trans>Dodaj mecz</Trans>
        </h2>
        <Box className="p-3 space-y-3">
          <div className="flex gap-3">
            <Input
              placeholder="Drużyna gospodarz"
              value={homeTeam}
              onChange={(e) => setHomeTeam(e.target.value)}
            />
            <Input
              placeholder="Drużyna gość"
              value={awayTeam}
              onChange={(e) => setAwayTeam(e.target.value)}
            />
          </div>
          <Button
            icon={Plus}
            label={<Trans>Dodaj mecz</Trans>}
            size="sm"
            onClick={handleCreateMatch}
            disabled={creatingMatch || !homeTeam.trim() || !awayTeam.trim()}
          />
        </Box>
      </section>
    </div>
  );
}
